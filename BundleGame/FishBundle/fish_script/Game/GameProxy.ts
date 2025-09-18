import { SCENE_NAME } from "../Base/BaseScene";
import { GAME_MSG_TYPE } from "../Config/MessageType";
import { ProtoId } from "../Config/ProtoMsgTypefish";
import GlobalCsvData from "../Data/GlobalCsvDatafish";
import GlobalDataCenter from "../Data/GlobalDataCenter";
import GlobalUserData from "../Data/GlobalUserData";
// import HallManager from "../Hall/HallManager";
import { BundleMgr } from "../Manager/BundleManager";
import EventDispatcher from "../Manager/EventDispatcher";
import GameDefine from "./Define/GameDefine";
import { IFishDeadNotice, IFishInfo, IKillFish, IMap, IWingSkillInfo } from "./Define/GameInterface";
import { BatteryInfoManager } from "./Core/Battery/BatteryInfoManager";
import { BatteryManager } from "./Core/Battery/BatteryManager";
import CommonBattery from "./Core/Battery/NormalBattery/CommonBattery";
import BulletManager from "./Core/Bullet/BulletManager";
import { NormalFishManager } from "./Core/Fish/NormalFishManager";
import SkillFishManager from "./Core/Fish/SkillFishManager";
import GameData from "./Core/Player/GameData";
import Player from "./Core/Player/Player";
import { GameScene } from "./GameScene";
import { MapManager } from "./Map/MapManager";
import SkillManager from "./Skill/SkillManger";
import CoinManager, { ECoinType } from "./Notice/CoinTips/CoinManager";
import PropPrizeManager from "./Notice/PropPrizeTips/PropPrizeManager";
import ColorWheelManager from "./Notice/ColorWheelTips/ColorWheelManager";
// import HallProxy from "../Hall/HallProxy";
import AudioManager from "../Manager/AudioManager";
import { AUDIO_RES_PATH } from "../Data/GlobalAudioDefine";
import JiesuanManager from "./Notice/JiesuanTips/JiesuanManager";
import SweepEndBattery from "./Core/Battery/SkillBattery/SweepEndBattery";
import GamePeriManager from "./GamePeri/GamePeriManager";
import PersistRootManager from "../PersistNode/PersistRootManager";
import NukeAimManeger from "./GamePeri/TacticalNuke/NukeAimManeger";
import NukeBombBattery from "./Core/Battery/SkillBattery/NukeBombBattery";
// import { HallScene } from "../Hall/HallScene";
import PopupManager from "../Manager/PopupManager";
import { GameUIManager } from "./Notice/GameUITips/GameUIManager";
import { BUNDLE_GAME, BUNDLE_HALL_LAYER, GameType, PLAYER_INFO_ITEM, ROOM_ID } from "../Data/GlobalDefine";
import { LoginProxy } from "../Login/LoginProxy";
import SkillWingMgr from "./Core/Wing/SkillWingMgr";
import { i18nMgr } from "../i18n/i18nMgr";
import TCYInterface from "../SDK/TCYInterface";
// import ChatManager from "../Hall/HallLayer/ChatARank/Chat/ChatManager";
import ShakeAction from "./Map/ShakeAction";
import GameResManager from "./Resource/GameResManager";
/**单帧创建最多鱼数 超过分帧创建 */
const MAX_FISH = 5

const { ccclass } = cc._decorator;
@ccclass()
export class GameProxy {

    /** 是否注册消息监听 */
    private registListenered: boolean = false;
    /**场景没准备好前 缓存消息 */
    private msgDataCache:any[] = [];
    /**游戏加载完毕 */
    public gameLoaded:boolean = false;
    /**缓存鱼数据 一次创建太多卡顿 */
    private cacheFishData:IFishInfo[] = []

    //单例为了 获取缓存的服务器数据
    private static _instance: GameProxy = null!;
    public static getInstance(): GameProxy {
        if (this._instance == null) {
            this._instance = new GameProxy();
        }
        return this._instance;
    }

    private loginGameTime:number = 0;

    /**定时器每帧检测缓存鱼数据 创建鱼 */
    constructor(){
        setInterval(() => {
            for (let index = 0; index < MAX_FISH; index++) {
                let fishInfo = this.cacheFishData.pop()
                if(fishInfo){
                    NormalFishManager.getInstance()?.createFish(fishInfo);
                }else{
                    break
                }
            }
        },1000/60);
    }

    /**注册服务主动推送消息事件 */
    registListener() {
        if (this.registListenered) return
        this.registListenered = true
        console.log("++注册服务主动推送消息事件++")
        cc.game.on("6001", this.proEnterGameRoom, this);//进入房间
        cc.game.on("6002", this.resExitRoom, this);//退出房间
        cc.game.on("6003", this.proSyncRoom, this);//请求同步房间
        cc.game.on("6004", this.resChangeMulti, this);//更换炮倍
        cc.game.on("6005", this.resShoot, this);//发射子弹
        cc.game.on("6006", this.resHitFish, this);//击中鱼
        cc.game.on("6007", this.resCreateFish, this);//产生新鱼通知
        cc.game.on("6008", this.resChangeMap, this);//切换地图通知
        cc.game.on("6009", this.resDieFish, this);//鱼死亡通知
        cc.game.on("6010", this.resBullback, this);//子弹回收
        cc.game.on("6011", this.resEnterRoom, this);//进入房间
        cc.game.on("6012", this.resSyncState, this);//同步玩家状态
        cc.game.on("6013", this.resUseFrozen, this);//玩家使用冰冻
        cc.game.on("6014", this.resUseLock, this);//玩家使用锁定
        cc.game.on("6015", this.resUseFrenzy, this);//玩家使用光棱
        cc.game.on("6016", this.resUseSummon, this);//玩家使用召唤
        cc.game.on("6017", this.resUseBoom, this);//玩家使用核弹
        cc.game.on("6019", this.resAddFish, this);//通知鱼来了
        cc.game.on("6020", this.resHighFish, this);//高倍提示通知
        cc.game.on("6023", this.resUseFishSkill, this);//玩家使用功能鱼(比如 钻头蟹之类)
        cc.game.on("6024", this.resOverFishSkill, this);//通知玩家技能鱼结束
        cc.game.on("6025", this.resChat, this);//玩家房间内聊天
        cc.game.on("6026", this.resFishSyncFrame, this);//玩家帧同步
        cc.game.on("6027", this.resChangeSkillFish, this);//技能鱼变化通知
        cc.game.on("6028", this.resFishBreak, this);//鱼击破通知
        cc.game.on("1029", this.resChangeCurrent, this);//玩家当前炮台翅膀变化
        cc.game.on("1016", this.resPlayerBank, this);//玩家破产补助
        cc.game.on("1007", this.resFlushPlayMsg, this);//刷新玩家信息
        // cc.game.on("2208", this.resGreatDraw, this);//鸿福巨奖抽奖
        cc.game.on("2001", this.playerPropertyChange, this);//玩家属性变化
        cc.game.on("6039", this.resChangeDesk, this);//换桌
        cc.game.on("6040", this.S2CFishBankrupt, this);//破产保护
    }

    /**注销服务主动推送消息事件 */
    unRegistListener() {
        console.log("++注销服务主动推送消息事件++")
        this.registListenered = false
        this.gameLoaded = false
        this.cacheFishData.length = 0
        cc.game.off("6001", this.proEnterGameRoom, this);//进入房间
        cc.game.off("6002", this.resExitRoom, this);//退出房间
        cc.game.off("6003", this.proSyncRoom, this);//请求同步房间
        cc.game.off("6004", this.resChangeMulti, this);//更换炮倍
        cc.game.off("6005", this.resShoot, this);//发射子弹
        cc.game.off("6006", this.resHitFish, this);//击中鱼
        cc.game.off("6007", this.resCreateFish, this);//产生新鱼通知
        cc.game.off("6008", this.resChangeMap, this);//切换地图通知
        cc.game.off("6009", this.resDieFish, this);//鱼死亡通知
        cc.game.off("6011", this.resEnterRoom, this);//进入房间
        cc.game.off("6012", this.resSyncState, this);//同步玩家状态
        cc.game.off("6013", this.resUseFrozen, this);//玩家使用冰冻
        cc.game.off("6014", this.resUseLock, this);//玩家使用锁定
        cc.game.off("6015", this.resUseFrenzy, this);//玩家使用光棱
        cc.game.off("6016", this.resUseSummon, this);//玩家使用召唤
        cc.game.off("6017", this.resUseBoom, this);//玩家使用核弹
        cc.game.off("6019", this.resAddFish, this);//通知鱼来了
        cc.game.off("6020", this.resHighFish, this);//高倍提示通知
        cc.game.off("6023", this.resUseFishSkill, this);//玩家使用功能鱼(比如 钻头蟹之类)
        cc.game.off("6024", this.resOverFishSkill, this);//通知玩家技能鱼结束
        cc.game.off("6025", this.resChat, this);//玩家房间内聊天
        cc.game.off("6026", this.resFishSyncFrame, this);//玩家帧同步
        cc.game.off("6027", this.resChangeSkillFish, this);//技能鱼变化通知
        cc.game.off("6028", this.resFishBreak, this);//鱼击破通知
        cc.game.off("1029", this.resChangeCurrent, this);//玩家当前炮台翅膀变化
        cc.game.off("1016", this.resPlayerBank, this);//玩家破产补助
        cc.game.off("1007", this.resFlushPlayMsg, this);//刷新玩家信息
        // cc.game.off("2208", this.resGreatDraw, this);//鸿福巨奖抽奖
        cc.game.off("2001", this.playerPropertyChange, this);//玩家属性变化
        cc.game.off("6039", this.resChangeDesk, this);//换桌
        cc.game.off("6040", this.S2CFishBankrupt, this);//破产保护
    }
    private sendData(cmd: number, data: any, pingPong: boolean = true) {
        window["net_ctr"].askMsg(cmd, data);
    }
    private sendDataNoCall(cmd: number, data: any, pingPong: boolean = true) {
        window["net_ctr"].askMsg(cmd, data);
    }
    resFlushPlayMsg(data:any){
        window["gameData_ctr"].getPlayerInfo().gold = data.playerInfo.gold;
        cc.game.emit("flushCoin");
    }
//发送数据event接口
    sendDataEvent(cmd: number, data: any) {
        switch (cmd) {
            case ProtoId.HIT_FISH:
                // console.log("客户端请求击中鱼："+data.bulletId)
                this.hitFishReq(cmd, data);
                break;
            case ProtoId.ENTER_GAME_ROOM:
                this.loginGameReq(data);
                break;
            case ProtoId.SHOOT_BULLET:
                // console.log("客户端请求发射子弹："+data.bulletId)
                this.bulletInfoReq(data);
                break;
            case ProtoId.USER_FROZEN:
                this.forzenReq(data);
                break;
            case ProtoId.USER_LOCK:
                console.log("测试 发送锁定请求 1");
                this.useLockReq(data);
                break;
            case ProtoId.USER_FRENZY:
                this.useFrenzyReq(data);
                break;
            case ProtoId.USER_SUMMON:
                this.useSummonReq(data);
                break;
            case ProtoId.FISH_USE_BOMB:
                this.useBombReq(data);
                break;
            case ProtoId.CHANGE_MULTI:
                this.changeMultiReq(data);
                break;
            case ProtoId.QUIT_GAME_ROOM:
                this.quitGameReq();
                break;
            case ProtoId.FISHSILLFISHHit_NOTICE:
                this.fishKillHitReq(data);
                break;
            case ProtoId.FISHSKILLFISH_USE:
                this.useSkillFish(data);
                break
            case ProtoId.USE_GM_TOOl:
                this.useGmSummonFish(data)
                break;
            case ProtoId.FISHSYNC_FRAME:
                this.fishSynFrame(data)
                break;
            case ProtoId.TASK_GET_LIST:
                this.TaskGetList()
                break;
            case ProtoId.TASK_RECEIVE_REWARD:
                this.TaskReceiveReward(data)
                break;
            case ProtoId.USER_PALYER_BANK_RUPT:
                this.playerBankrupt(data)
                break;
            case ProtoId.ACTIVE_FOOD:
                this.getActiveFood(data)
                break;
            case ProtoId.FISH_PLAYER_CHAT:
                this.playerChat(data)
                break;
            case ProtoId.USER_GET_ITEMLIST:
                this.getItemList(data)
                break;
            case ProtoId.FISH_USE_SKILLWING:
                this.useSkillWing();
                break;
            case ProtoId.FISH_WING_SKILLHIT:
                this.skillWingHitFish(data);
                break;
            case ProtoId.FISH_SKILL_WINGREPORT:
                this.skillWingReport(data);
                break;
            case ProtoId.FISH_USE_DEFEND:
                this.requestUseShield(data)
                break;
            case ProtoId.FishBankrupt:
                this.C2SFishBankrupt(data)
                break;
                
            // case ProtoId.FISH_GOLD_CARRY:
            //     this.requestFishGoldCarry(data)
            //     break;
                
        }
    }

//处理收到的数据
    reviceData(cmd: number, data: any) {

    }
    //玩家进入房间通知
    resEnterRoom(data:any){
        this.initPlayerBattery(data.playerInfo, false, false, true);
    }
    //发射子弹
    resShoot(data:any){
        this.proCreateullet(data);
        this.proBulletHitFish(data);
    }
    //产生新鱼通知
    resCreateFish(data:any){
        this.proCreateFish(data.fishInfo);
    }
    //更换炮台
    resChangeMulti(data:any){
        this.proChangeMulti(data);
    }
    //退出房间
    resExitRoom(data:any){
        
        this.proQuitRoom(data);
    }
    //鱼死亡通知
    resDieFish(data:any){
        this.proHitFish(data);
    }
    //鱼死亡通知
    resBullback(data:any){
        this.proBullback(data);
    }
    
    //切换地图通知
    resChangeMap(data:any){
        this.proMapChange(data.mapInfo);
    }
    //使用冰冻技能
    resUseFrozen(data:any){
        this.proSkill(6013, data);
    }
    //使用锁定
    resUseLock(data:any){
        this.proSkill(6014, data);
    }
    //使用召唤
    resUseSummon(data:any){
        this.proSkill(6016, data);
    }
    //使用光棱
    resUseFrenzy(data:any){
        this.proSkill(6015, data);
    }
    //使用核弹
    resUseBoom(data:any){
        this.proUseBomb(data);
    }
    //同步玩家状态
    resSyncState(data:any){
        this.proSyncState(data);
    }
    //玩家使用功能鱼(比如 钻头蟹之类)
    resUseFishSkill(data:any){
        this.proUseSkillFish(data);
    }
    //通知玩家技能鱼结束
    resOverFishSkill(data:any){
        // this.isduanxian = false
        // this.duanfish.push(element1.fishId)
        for (let index = 0; index < this.duanfish.length; index++) {
            let element = this.duanfish[index];
            if(data.skillFishId == element){
                let player1 = GameScene.getInstance().getPlayerByUid(data.playerId)
                player1.setPlayCoin1(Number(data.totalGold));
                BatteryInfoManager.getInstance().updateCoinText(player1.getBatteryPosId(),player1.getPlayCoin())
                
                this.duanfish.splice(index, 1);
                break
            }
            
        }

        if(this.duanfish.length == 0){
            GamePeriManager.getInstance().showRightBtnPanle1();
        }
        // if(this.isduanxian){
            
        // }
        // this.isduanxian = false

        this.proSkillFishOver(data);
    }
    //通知鱼来了
    resAddFish(data:any){
        GameUIManager.getInstance().showFishComming(data);
    }
    //高倍提示通知
    resHighFish(data:any){
        // GameUIManager.getInstance().showKillBossTip(data);
    }
    //换桌
    resChangeDesk(data:any){
        // console.log("测试点 换桌 ---------------------------------- ");
        //清理房间资源
        GameScene.getInstance()?.resetScene();
        //重新请求房间数据
        this.proEnterGameRoom(data);
    }
    //技能鱼变化通知
    resChangeSkillFish(data:any){
        this.proSkillFishChange(data);
    }
    //玩家帧同步
    resFishSyncFrame(data:any){
        this.proFishSynFrame(data);
    }
    //鱼击破通知
    resFishBreak(data:any){
        this.proBreakFish(data)
    }
    //玩家当前炮台翅膀变化
    resChangeCurrent(data:any){
        BatteryManager.getInstance().changePlayerItem(data);
    }
    //玩家破产补助
    resPlayerBank(data:any){
        this.proPlayerBankRupt(data);
    }
    //鸿福巨奖抽奖
    resGreatDraw(data:any){
        this.proHongFu(data);
    }
    //房间内玩家聊天
    resChat(data:any){
        this.proPlayerChat(data)
    }
    //击中鱼
    resHitFish(data:any){
        this.proBulletHitFish(data);
    }
    /**加载成功 之前缓存消息立马响应 */
    setGameLoaded(){
        this.gameLoaded = true
        for (let index = 0; index < this.msgDataCache.length; index++) {
            const cacheItem = this.msgDataCache[index];
            this.reviceData(cacheItem.cmd,cacheItem.data)
        }

        this.msgDataCache = []
    }

    

    //玩家数据变化接口
    proSkillFishChange(data: any) {
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;
        
        let fishType = GlobalCsvData.getInstance().getFishSkillConfById(player.getFishSkillFishInfo(data.skillFishId).fishId)?.type;
        for (let obj of data.playerProp) {
            switch (obj.changeIndex) {
                case GameDefine.EFishSkillInfo.ADDTIME:
                    // console.log("玩家技能鱼时间变化=>>>" + obj.changeValue);
                    if(fishType == GameDefine.SKILLFISHTYPE.SWEEP_END_FIST){
                        let battery = BatteryManager.getInstance().getBatteryByPosID<SweepEndBattery>(player.getBatteryPosId(),GameDefine.EBatteryType.SWEEPEND);
                        battery?.addTime(Number(obj.changeValue),obj.value);
                    }
                   break;
                case GameDefine.EFishSkillInfo.POWER:
                    // console.log("玩家技能鱼倍率变化=>>>" + obj.changeValue);
                    if(fishType == GameDefine.SKILLFISHTYPE.SWEEP_END_FIST){
                        let battery = BatteryManager.getInstance().getBatteryByPosID<SweepEndBattery>(player.getBatteryPosId(),GameDefine.EBatteryType.SWEEPEND);
                        battery?.addRatio(Number(obj.changeValue),obj.value);
                    }
                    break;
            }
        }
    }

    proFishSynFrame(data: any){
        if(!data.context) return;
        let pos = data.context.split("|")
        NukeAimManeger.getInstance().setAimPos(data.playerId,cc.v3(pos[0],pos[1]))
    }

    proSkillFishOver(data:any){
        console.log("测试点 服务器通知技能鱼结束 " + data.skillFishId)
        data.totalGold = (data.totalGold);
        data.rewardGold = (data.rewardGold);
        data.betNum = (data.betNum);
        SkillFishManager.getInstance().proOtherSkillFishOver(data)
        SkillFishManager.getInstance().proSkillFishOver(data);
    }

    setLoginGameTime(time:number){
        this.loginGameTime = time;
    }

    //进入房间
    loginGameReq(roomType:any,reqType:any = null,reqPos:any = null,roomId:number = null) {
        let time = (new Date()).getTime();
        if(time - this.loginGameTime < 3000){
            return;
        }
        this.loginGameTime = time;

        let cmd = ProtoId.ENTER_GAME_ROOM;
        let sendData = {
            roomType: roomType,
            reqType : reqType,
            reqPos : reqPos,
            roomId : roomId,
        }
        // console.log(`+++++++++++发送${cmd}进入房间+++++++++++`)
        this.sendData(cmd, sendData);
    }
    proEnterGameRoom(data:any){
        console.log("进入房间 ", data);
        if (typeof data == "number") {
            console.log("错误信息 ", data);
        }else{
            console.log("设置好房间ID",data.roomInfo,data.roomInfo.roomId)
            window["net_ctr"].setRoomId(data.roomInfo.roomId);
            GlobalUserData.gameType = GameType.FISH;
            GameData.setIsBigFight(window["net_ctr"].getRoomType());
            GlobalUserData.getEnterRooms().add(window["net_ctr"].getRoomType());
            this.syncStateReq(1);//同步玩家状态
            this.syncRoomReq(0);//同步房间信息
        }
    }
    //离开房间
    async quitGameRoom(bundle?:any,scene?:any,roomType?:number,percent?:number){
        this.unRegistListener()
        if (GameScene.getInstance()) {
            if(GameScene.getInstance().getPlayerSelf()){
                window["net_ctr"].askPlayInfo();
                // ChatManager.getInstance().roomChat.length = 0
                EventDispatcher.notify(GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM, window["net_ctr"].getPlayId());
            }
            SkillFishManager.getInstance().clearAllSkillFish();
            SkillWingMgr.getInstance().clearAllSkilWing();
            AudioManager.getInstance().stopAll();

            if(GlobalUserData.getGuidanceComplete()){
                // console.log("++++++++在捕鱼房间 退出捕鱼房间 返回大厅++++++++++")
                
                /**默认返回大厅 */
                let bundleName = BUNDLE_HALL_LAYER
                if (bundle) bundleName = bundle;
                let sceneName = SCENE_NAME.HALL_SCENE
                if(GlobalUserData.lastSceneName == SCENE_NAME.FISH_ROOM_SCENE || GlobalUserData.lastSceneName == SCENE_NAME.HALL_SCENE){
                    sceneName = GlobalUserData.lastSceneName;
                }
                
                if(GlobalUserData.lastSceneName == SCENE_NAME.FK_ROOM_SCENE && !scene){
                    bundleName = BUNDLE_GAME;
                    sceneName = GlobalUserData.lastSceneName;
                }

                if(scene) sceneName = scene;

                if(roomType){
                    this.switchScene(bundleName,sceneName,percent);
                }else{
                    let data = null;
                    if(sceneName == SCENE_NAME.FK_ROOM_SCENE){
                        data = window["config_ctr"].getFishRoomMsg().roomType;
                    }
                    // HallManager.getInstance().loadSecenByName(sceneName,data);
                    GlobalUserData.setRoomId(-1);
                    GameData.setIsBigFight(-1);
                }
                // window["net_ctr"].askPlayInfo();
            }else{
                // console.log("++++++++新手引导没有完成 返回登录界面++++++++++")
                LoginProxy.getInstance().backLoginScene()
            }
        }else{
			// console.log("++++++++不在捕鱼房间 已经在大厅 隐藏加载界面++++++++++")
            let loadingNode = window["fish_public_ctr"].showLoadingUI();
            loadingNode.hideLoad()
            window["net_ctr"].askPlayInfo();
            // HallProxy.getInstance().preSynchronization()
            // HallScene.getInstance()?.initHallScene(true);
        }
    }

    async switchScene(bundleName:any,sceneName:any,percent:number){
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.init();
        GameData.isShowGame = false;
        loadingNode.setLoadCallBack(
            (resolve:Function,progress:Function)=>{
                BundleMgr.getInstance().preloadScene(bundleName, sceneName, 
                    (finished: number, total: number, item: cc.AssetManager.RequestItem) =>{
                        if(finished/total < 1){
                            progress(finished/total);
                        }
                },()=>{        
                    resolve(()=>{
                        progress(1);
                        // HallManager.getInstance().loadGameScene();
                        GameData.isShowGame = true;
                    });
                }
            );
        }, percent == null ? 100 : percent);
        loadingNode.startLoad();
    }

    //请求同步房间信息
    syncRoomReq(type:any) {  //type 0 第一次进入  1 切换前后台
        let sendData = {
            type: type
        }
        let cmd = 6003;
        // console.log(`+++++++++++发送${cmd}同步状态${type}+++++++++++`)
        this.sendData(cmd, sendData);
    }

    isduanxian = false
    duanfish = []
    async proSyncRoom(data:any){ 
        if (typeof data == "number") {
            window["public_ctr"].showTipWin(i18nMgr._getLabel("tipswin_moveroom"), function(){
                this.quitGameRoom();
            }.bind(this), null, 1);
        }else{
            BulletManager.getInstance()?.clearnEff();
            GameScene.getInstance().resetScene()
            
            // HallProxy.getInstance().preSynchronization();
            if (data.type == 0) { //初始化进房间
                this.isduanxian = false
                this.duanfish = []
                GameData.isShowGame = false;
                let loadingNode = await window["fish_public_ctr"].showLoadingUI();

                //清除技能鱼
                SkillFishManager.getInstance()?.clearAllSkillFish();
                BulletManager.getInstance()?.clearAllBullet();
                SkillFishManager.getInstance()?.clearAllEff();
                // BulletManager.getInstance()?.clearnEff();
                // BulletManager.getInstance().node?.removeAllChildren()
                // for (let index = 0; index < 4; index++) {
                //     BatteryManager.getInstance().initBatteryRoom(index);
                //     BulletManager.getInstance().removeBitBullt(index);
                //     BatteryInfoManager.getInstance().leaveByPosId(index);
                    
                // }


                loadingNode.setLoadCallBack((resolve: Function, progress: Function) => {
                    NormalFishManager.getInstance().setSystemOffsetMs(window["gameData_ctr"].getSystemOffsetMs())
                    this.proCreateFish(data.fishInfo);
                    progress(1)
                    resolve();
                }, 70);

                loadingNode.setLoadCallBack(async (resolve: Function, progress: Function) => {
                    this.proPlayerData(data,resolve,progress);
                }, 90);

                loadingNode.setLoadCallBack((resolve: Function, progress: Function) => {
                    MapManager.getInstance().initMapInfo(data.mapInfo,()=>{
                        resolve && resolve()
                        if(!GameScene.getInstance().getPlayerSelf()){
                            return;
                        }
                        let player = GameScene.getInstance().getPlayerSelf();
                        if(!player) return;
                        let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(player.getBatteryPosId());
                        if(!battery) return;
                        battery.refreshTitleRes(player.getTitleId(),true);
                        cc.tween(battery.node)
                            .delay(0.5)
                            .call(()=>{
                                GameData.isShowGame = true;
                                GameScene.getInstance().showGame();
                                let isshowPo = false
                                for (let index = 0; index < data.playerInfo.length; index++) {
                                    const element = data.playerInfo[index];
                                    if(element.playerIcon.playerId == window["net_ctr"].getPlayId()){
                                        if(element.bankrupt == 1){
                                            console.log("显示破产保护")
                                            isshowPo = true
                                        }
                                    }
                                    
                                }
                                GameScene.getInstance().showPo(isshowPo);
                            })
                            .start();
                    },progress);
                }, 100);

                loadingNode.startLoad();
            }else{    //切换前后台进房间
                // console.log("测试点 isOpen 333 ");
                GameResManager.getInstance().clear()
                ColorWheelManager.getInstance().clearWheel1()
                CoinManager.getInstance().clear()
                console.log("cleanduanxiancleanduanxiancleanduanxian")
                GameUIManager.getInstance().cleanduanxian()
                MapManager.getInstance().node.getComponent(ShakeAction).clearnShake()
                GameUIManager.getInstance().clearBossKillDealy()
                
                
                GameScene.getInstance()?.getPlayerSelf().setOpenAutoShoot(GameData.getLockSelectInfo().isOpen && GameData.getLockSelectInfo().modelType == 2);
                NormalFishManager.getInstance().setSystemOffsetMs(window["gameData_ctr"].getSystemOffsetMs())
                this.proCreateFish(data.fishInfo);
                this.proPlayerData(data);
                MapManager.getInstance().initMapInfo(data.mapInfo);
                EventDispatcher.notify(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA);

                // 是否还有技能鱼在身上
                for (let index = 0; index < data.playerInfo.length; index++) {
                    const element = data.playerInfo[index];
                    if(element.playerIcon.playerId == window["net_ctr"].getPlayId()){
                        if(element.skillFish.length == 0){
                            console.log("同步房间数据。断线重连,身上没有技能鱼")
                            BulletManager.getInstance()?.clearnEff();
                        }
                        else
                        {
                            this.duanfish = []
                            for (let index1 = 0; index1 < element.skillFish.length; index1++) {
                                const element1 = element.skillFish[index1];
                                console.log("同步房间数据。断线重连,身上有技能鱼",element1)
                                console.log("技能鱼金币",-1*element1.totalGold,window["gameData_ctr"].getPlayerInfo().gold)
                                this.isduanxian = true
                                this.duanfish.push(element1.id)
                                let player1 = GameScene.getInstance().getPlayerByUid(element.playerIcon.playerId)
                                // if(element1.fishInfo.fishId == 100209){
                                //     player1.setPlayCoin1(-1*Number(element1.totalGold));
                                //     BatteryInfoManager.getInstance().updateCoinText(player1.getBatteryPosId(),player1.getPlayCoin())
                                // }
                                GamePeriManager.getInstance().hideRightBtnPanle1()
                                
                            }
                            
                        }
                    }
                    
                }
                
            }

            if(data.machineNo > 0){
                GameData.machineNo = data.machineNo;
                cc.game.emit("flushRoomTip");
            }
            GameData.initLockSelectInfo();
            console.log("后台回来关闭锁定",SkillManager.getInstance().isLockFish)
            if(SkillManager.getInstance().isLockFish == false){
                
                cc.game.emit("closeTheLock");
            }

            // if(data.bankrupt)
            let isshowPo = false
            for (let index = 0; index < data.playerInfo.length; index++) {
                const element = data.playerInfo[index];
                if(element.playerIcon.playerId == window["net_ctr"].getPlayId()){
                    if(element.bankrupt == 1){
                        console.log("显示破产保护")
                        isshowPo = true
                    }
                }
                
            }
            GameScene.getInstance().showPo(isshowPo);


        }
    }
    

    //离开房间
    quitGameReq() {
        let cmd = ProtoId.QUIT_GAME_ROOM;
        this.sendData(cmd, {});
    }

    async proQuitRoom(data: any) {
        
        if (data.roomId != window["net_ctr"].getRoomId()) return;

        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;

        //退出房间取消锁定状态
        // GameScene.getInstance().endlockchangroom(data.playerId)
        
        

        player.setState(0) //玩家退出 玩家数据不会清理 状态改成忙碌失去控制AI权
        if (!player.getIsPlayerSelf()) {
            EventDispatcher.notify(GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM, data.playerId);
            BatteryManager.getInstance().initBatteryRoom(player.getBatteryPosId());
            BulletManager.getInstance().removeBitBullt(player.getBatteryPosId());
            BatteryInfoManager.getInstance().leaveByPosId(player.getBatteryPosId());
        } else {
            
            // // 0-自己离开 1-系统维护 2-长时间挂机
            if (data.reason == 1) {

                window["public_ctr"].showTipWin(i18nMgr._getLabel("tipswin_serverfixmove"), function(){
                    let data = {
                        name:"SendMessageToUnity",
                        messagekey:"CloseFishWeb"
                    }
                    window.postMessage(JSON.stringify(data),"*");
                }.bind(this), null, 1);

            }else if (data.reason == 2) {

                window["public_ctr"].showTipWin(i18nMgr._getLabel("tipswin_moveroom"), function(){
                    this.quitGameRoom();
                }.bind(this), null, 1);

            }
            
            // else if (data.reason == 4) {
            // }else{
            //     // this.quitGameRoom();
            // }
        }
    }

    //修改倍数
    changeMultiReq(data: any) {
        this.sendData(ProtoId.CHANGE_MULTI, data);
    }

    //领取破产奖励
    C2SFishBankrupt(data: any){
        this.sendData(ProtoId.FishBankrupt, data);
    }

    //有人领取破产奖励
    S2CFishBankrupt(data:any){
        if (data.type == 2) 
        {
            console.log("通知领取破产奖励",data)
            GameScene.getInstance().showPo(true);
        }
        else
        {
            

            let player = GameScene.getInstance().getPlayerByUid(data.playerId);
            
            let addCoin = 0
            for (let index = 0; index < data.reward.length; index++) {
                let element = data.reward[index];
                addCoin = addCoin + Number(element.num)
            }
            if(player)
            {
                player.updateCoin(addCoin,player.getIsPlayerSelf());
                BatteryInfoManager.getInstance().updateCoinText(player.getBatteryPosId(),player.getPlayCoin());
            }

            if(data.playerId == window["net_ctr"].getPlayId()){
                GameScene.getInstance().showPo(false);
            }
        }
    }
    
    proChangeMulti(data: any) {
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;

        BatteryManager.getInstance().setBatteryBetLv(player.getBatteryPosId(), data.multi);
    }

    //加载完毕 通知服务器可以同步子弹信息  //0忙碌 1正常 2破产
    syncStateReq(state:number) {
        this.setLoginGameTime(0);
        let cmd = ProtoId.SYNC_STATE;
        this.sendData(cmd, { state: state });

        let player = GameScene.getInstance().getPlayerSelf();
        player?.setState(state);
    }

    //处理同步状态
    proSyncState(data: any){
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;
        
        player.setState(data.state)
        if (data.state == 0 || data.state == 2) { //玩家切换后台 有狂暴锁定鱼id清理 激光不会乱放
            player.setLockFishId(0)
        }
    }

    //子弹请求
    hitFishReq(cmd: number, data: any) {
        this.sendDataNoCall(cmd, data);
    }

    useSkillFish(data:any){
        this.sendData(ProtoId.FISHSKILLFISH_USE, data);
    }

    proUseSkillFish(data:any){
        if (typeof data === "number") {
            return;
        }
        GlobalDataCenter.getInstance().cacheData(ProtoId.FISHSKILLFISH_USE.toFixed() + data.id,data);
        BatteryManager.getInstance().shootSkillButtle(data);
    }

    //处理进入房间消息
    proPlayerData(data: any, resolve?: Function,progress?: Function) {
        // GameData.greatProgress = Number(data.greatProgress);//玩家鸿福巨奖进度
        // GamePeriManager.getInstance().updateHongFuPro();

        




        console.log("测试点 玩家列表 111 ", JSON.stringify(data.playerInfo));
        //初始化玩家 先用自己确定炮台位置摆放 
        let playerData = [];
        let playerInfo = data.playerInfo;
        let findMe:boolean = false;
        for (let obj of playerInfo) {
            if (obj.playerIcon.playerId == window["net_ctr"].getPlayId()) {
                console.log("先添加自己")
                playerData.push(obj)
                findMe = true;
                break;
            }
        }
        for (let obj of playerInfo) {
            if (obj.playerIcon.playerId != window["net_ctr"].getPlayId()) {
                console.log("添加其他用户")
                playerData.push(obj)
            }
        }
        console.log("测试点 玩家列表 222 ", JSON.stringify(playerData));
        let index = 0
        let initPlayer = async (index:number)=>{
            let obj = playerData[index];
            
            if (obj) {
                console.log("测试点 ----------------------- ");
                console.log("测试点 玩家数据 ", obj);
                console.log("测试点 下标 ", index);
                console.log("测试点 ----------------------- ");
                await this.initPlayerBattery(obj, index == 0, findMe, false).then(()=>{
                    ++index;
                    progress && progress(index/playerData.length)
                    initPlayer(index);
                }) 
            }else{
                if (resolve) { //加载炮台完毕 幕布解开
                    resolve && resolve()
                    GameScene.getInstance().setGameLoaded(); 
                }
            }
        }

        initPlayer(index)

        //点击换房按钮关闭锁定
        console.log("点击换房按钮关闭锁定")
        cc.game.emit("closeTheLock");
    }

    //初始化自己数据
    initPlayerBattery(data: any, isSelf:boolean = false, findMe:boolean = false, newPlayer:boolean = false) {

        // if (!GameScene.getInstance().getPlayerSelf())
        // {
        //     setTimeout(()=>{
        //         this.initPlayerBattery(data, isSelf, findMe, newPlayer);
        //     },1000);
        // }
        

        


        data.gold = data.gold;
        for (let index = 0; index < data.skillFish.length; index++) {
            // console.log("打死了功能鱼",fishInfo.name);
            data.skillFish[index].totalGold = (data.skillFish[index].totalGold);
            data.skillFish[index].betNum = (data.skillFish[index].betNum);
            // data.gold = data.gold - data.skillFish[index].totalGold
        }
        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_GOIN_GAME_ROOM, data.playerId);

        return new Promise(async (resolve)=>{
            let batteryId = 0;
            if (isSelf) {
                // +6003
                //前端的位置标识 0左下角 1右下角 2左上角 3右上角
                console.log("测试点 座位号 111 ", data.position);
                batteryId = data.position % 2;
            }else{
                console.log("测试点 座位号 222 ", data.position);
                console.log("测试点 myPos ", GameScene.getInstance().getPlayerSelf()?.getPlayerPosId());
                if(!GameScene.getInstance().getPlayerSelf()){
                    console.log("测试点 自己坐进去 ", data.playerIcon.name);
                    //自己坐进去
                    if (data.position < 2) {
                        batteryId = data.position;
                    } else {
                        batteryId = data.position < 2 ? data.position + 2 : data.position - 2;
                    }
                }else{
                    //别人坐进去
                    console.log("测试点 别人坐进去 ", data.playerIcon.name);
                    if (GameScene.getInstance().getPlayerSelf()?.getPlayerPosId() < 2) {
                        batteryId = data.position;
                    } else {
                        batteryId = data.position < 2 ? data.position + 2 : data.position - 2;
                    }
                }
                // if(data.playerId == window["net_ctr"].getPlayId()){
                    
                // }else{
                    
                // }
                
            }
            console.log("测试点 batteryId ", batteryId);
            //创建跑台并初始化 和 绑定玩家数据
            let player = GameScene.getInstance().getPlayerByIndex(batteryId);
            player.setPlayData(data, batteryId, isSelf,newPlayer);
            if(player.getIsPlayerSelf()){
                SkillManager.getInstance().setPlayer(player);
            }
            // console.log("测试点 开始绑定炮台数据 111");
            let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(batteryId);
            if (battery == undefined) {
                // console.log("测试点 开始绑定炮台数据 222");
                //将炮台和玩家绑定
                await BatteryManager.getInstance().bindPlayer2Battery(player, batteryId)
                //创建炮台信息UI显示
                player.checkSkillFishAndBomb(data, isSelf)
                BatteryInfoManager.getInstance().createInfoUIByPos(batteryId, player);

                battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(player.getBatteryPosId());
            } else {
                // console.log("测试点 开始绑定炮台数据 333");
                player.checkSkillFishAndBomb(data, isSelf)
                //有炮台的可能中途是换了人进房间在同一个炮台位置
                battery.refreshBattery(player);
                //创建炮台信息UI显示
                BatteryInfoManager.getInstance().createInfoUIByPos(batteryId, player);

                if(player.getBatteryType() == GameDefine.EBatteryType.COMMOM){
                    BatteryManager.getInstance().changeBattery(player,true).then(()=>{
                    });
                }
                battery.setCurrBetLv(data.bulletMulti);
            }

            if(!player.getIsPlayerSelf()&&!findMe){
                battery.refreshTitleRes(player.getTitleId(),true);
            }
            
            if (isSelf) {
                SkillManager.getInstance().setSkillNum(PLAYER_INFO_ITEM.FROZEN, data.frozen);
                SkillManager.getInstance().setSkillNum(PLAYER_INFO_ITEM.LOCK, data.lock);
                SkillManager.getInstance().setSkillNum(PLAYER_INFO_ITEM.FRENZY, data.frenzy);
                SkillManager.getInstance().setSkillNum(PLAYER_INFO_ITEM.SUMMON, data.summon);
                GamePeriManager.getInstance().initUI();//界面需要获取玩家信息
                GameUIManager.getInstance().initUI();
            }
            resolve(true)
        })
    }

    /*************************************
    @brief         向服务器发送发射子弹的信息
    @userID        所属玩家ID
    @type          子弹类型
    @slope         发射角度
    @chips         当前下注筹码
    @fishId        锁定鱼的ID
    *************************************/
    public bulletInfoReq(data: any) {
        // console.log("测试点 开火 ", GameData.getCurBullet());
        // let player = GameScene.getInstance().getPlayerSelf();
        // if(player){
        //     player.updateCoin(GameData.getCurBullet(), true);
        // }
        this.sendData(ProtoId.SHOOT_BULLET, data);
    }

    // 子弹回收
    proBullback(data: any)
    {
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        
        if(player)
        {
            if (player.getIsPlayerSelf())
            {
                console.log("收到服务器子弹回收:")
            }
            player.updateCoin(data.costGold,player.getIsPlayerSelf());
            BatteryInfoManager.getInstance().updateCoinText(player.getBatteryPosId(),player.getPlayCoin());
        }
    }

    proBulletHitFish(data: any) {
        // console.log("击中鱼"); // costGold
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(player){
            // data.costGold = GameData.getCoinRateByNum(data.costGold);
            if (player.getIsPlayerSelf()) {
                if (data.costGold > 0) {
                    //由于网络阻塞 服务器认为子弹过于频繁 驳回
                    player.setbulletMaxNum(player.getBulletMaxNum() - 1);
                }else if (data.costGold == 0) {
                    player.setIsBankruptcy(true);
                    player.setbulletMaxNum(player.getBulletMaxNum() - 1);
                }else{
                    // console.log("服务端返回发射子弹ID："+data.bulletId)
                    MapManager.getInstance().goldCount = data.goldLeft;
                    player.updateCoin(data.costGold, player.getIsPlayerSelf());
                    BatteryInfoManager.getInstance().updateCoinText(player.getBatteryPosId(),player.getPlayCoin());
                }
            } else {
                player.updateCoin(data.costGold,player.getIsPlayerSelf());
                BatteryInfoManager.getInstance().updateCoinText(player.getBatteryPosId(),player.getPlayCoin());
            }
        }
    }

    //收到子弹网络消息
    private proCreateullet(data: any) {
        let player: Player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player){
           //  console.log("测试点 收到子弹网络消息 玩家不存在");
            return;
        }

        if (player.getIsPlayerSelf()) {
            if (data.costGold > 0) {
                //由于网络阻塞 服务器认为子弹过于频繁 驳回
                // console.log("测试点 111 由于网络阻塞 服务器认为子弹过于频繁 驳回");
                BulletManager.getInstance().removeBulletById(data.bulletId,data.playerId)
                player.setbulletMaxNum(player.getBulletMaxNum() - 1);
            }else if (data.costGold == 0) {
                //服务器发现破产 驳回
                // console.log("测试点 222 服务器发现破产 驳回");
                BulletManager.getInstance().removeBulletById(data.bulletId,data.playerId)
                player.setbulletMaxNum(player.getBulletMaxNum() - 1);
            }else{
                // console.log("测试点 333 subBulletNum");
                GameData.subBulletNum();
            }
        } else {
            // console.log("测试点 444 syncBullet");
            GameScene.getInstance().syncBullet(data);
        }
    }

    //同步创建鱼
    proCreateFish(data: any) {
        for (let fishObj of data) {
            let fishInfo = <IFishInfo>{
                type: fishObj.fishId,
                pathId: fishObj.pathId,
                id: fishObj.id,
                birthTime: fishObj.createTime,
                frozen_st: fishObj.frozenTime,
                history_frozen: fishObj.historyFrozen,
                foodId: fishObj.foodId,
                route: fishObj.route,
                gameItem: fishObj.gameItem,
                ratio: fishObj.ratio
            }
            if(data.length >= MAX_FISH){
                this.cacheFishData.push(fishInfo)
            }else{
                NormalFishManager.getInstance()?.createFish(fishInfo);
            }
        }
    }

    

    /**处理击中鱼 */
    proHitFish(data:IFishDeadNotice) {
        NormalFishManager.getInstance().playFishDeadAudio(data);
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;

        for (let info of data.bonusInfo) {
            info.bonus = (info.bonus);
            info.betNum = (info.betNum);
        }

        let skillFishArray = []
        for (let index = 0; index < data.skillFish.length; index++) {
            // console.log("打死了功能鱼",fishInfo.name);
            data.skillFish[index].totalGold = (data.skillFish[index].totalGold);
            data.skillFish[index].betNum = (data.skillFish[index].betNum);
            skillFishArray.push(data.skillFish[index].id)
            SkillFishManager.getInstance().addFishSkillFishInfo({playerId:data.playerId,skillFish:data.skillFish[index]}); //为了和恢复对局统一流程改成这样
        }

        if (data.weaponType == 0) {
            // console.log("子弹打死普通鱼")
            this.proDiedFish(data,skillFishArray)
        }else{  //鱼的唯一id
            if (player.getNukeBombId() == data.weaponType) { 
                // console.log("核弹打死普通鱼",data.weaponType,data.bonusInfo.length)
                this.proNukeDiedFish(data,skillFishArray);
            }else if(GlobalCsvData.getInstance().getWingSkillConfById(data.weaponType)){
                SkillWingMgr.getInstance().proSkillWingHit(data);
                this.proDiedFish(data,skillFishArray)
            }else{
                // console.log("功能鱼打死普通鱼",data.weaponType,data.bonusInfo.length)
                let skillFish = player.getFishSkillFishInfo(data.weaponType)
                if (skillFish) {
                    let fishId = skillFish.fishId;
                    let fishType = GlobalCsvData.getInstance().getFishSkillConfById(fishId).type;
                    SkillFishManager.getInstance().showSkillFish(data);
                    if(NormalFishManager.getInstance().isSpiritFish(fishId)){ //精灵鱼不立即死
                    }else if(fishType == GameDefine.SKILLFISHTYPE.LIGHTNING_FISH){
                        if (!JiesuanManager.getInstance().showRibbon(data)) {
                            this.proDiedFish(data,skillFishArray,true);
                        }
                    }else if(fishType == GameDefine.SKILLFISHTYPE.DEVOUR_WORLD){
                    }else if(fishType == GameDefine.SKILLFISHTYPE.SWEEP_END_FIST){
                        this.proDiedFish(data,skillFishArray,true)
                    }else if(fishType == GameDefine.SKILLFISHTYPE.ABYSS_DEMONS){
                    }else if(fishType == GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE){  
                    }else if(fishType == GameDefine.SKILLFISHTYPE.FLAME_PHOENIX){
                        JiesuanManager.getInstance().showRibbon(data,true,false);
                    }else{
                        if (!JiesuanManager.getInstance().showRibbon(data)) {
                            this.proDiedFish(data,skillFishArray,true);
                        }
                    }
                }
            }
        }

        for (let info of data.bonusInfo) {
            //----------------------------------------------
            if(player.getIsPlayerSelf()){
                if(GameData.getLockSelectInfo().isOpen && GameData.getLockSelectInfo().isBigReward){
                    // console.log("测试点 isOpen 444 ");
                    GameData.getLockSelectInfo().bigRewardNum = info.ratio;
                }
            }
            //----------------------------------------------
            /**获取道具流程 */
            if(info.items.length > 0){
                if(info.type == 1){
                    /**福卡大乱斗获取击落玩家道具流程 */
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_daoju_diaoluo,true);
                    for (let index = 0; index < info.items.length; index++) {
                        PropPrizeManager.getInstance().dropFKItemPrize(info.items,index,info.id,player.getPlayId())
                    }
                }else{
                    let fish = NormalFishManager.getInstance().getFishByOrdinal(info.id);
                    if(fish && cc.isValid(fish.node)){
                        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_daoju_diaoluo,true);
                        for (let index = 0; index < info.items.length; index++) {
                            let isShowColor = ColorWheelManager.getInstance().getIsShowColorWheelItem(info.items[index].changeIndex,info.items[index].changeValue);
                            PropPrizeManager.getInstance().dropItemPrize(info.items,index,fish,player.getPlayId(),false,isShowColor)
                        }
                    }
                }
            }
        }
    }

    /**
     * 功能鱼打死的鱼
     */
    proDiedFish(data: IFishDeadNotice,skillFishArray:any,skillFish:boolean = false){
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;

        //炮台位置
        let batteryPos = new cc.Vec3(BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()].x,BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()].y);
        if(batteryPos.y > 360){
            batteryPos.y -= 60;
        }else{
            batteryPos.y += 60;
        }

        for (let info of data.bonusInfo) {
            let fish = NormalFishManager.getInstance().getFishByOrdinal(info.id);
            if(skillFishArray.indexOf(info.id) === -1){
                if ((fish && cc.isValid(fish.node)) || info.type == 1) {
                    let srcPos = null;
                    if(info.type == 1){
                        let _player = GameScene.getInstance().getPlayerByUid(info.id);
                        if(!_player){
                            BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(info.bonus));
                        }
                        let batteryPos = BatteryManager.getInstance().batteryPosArray[_player.getBatteryPosId()];
                        srcPos = cc.v2(batteryPos.x , batteryPos.y + (_player.getBatteryPosId() > 1 ? -60 : 60));
                    }else{
                        srcPos = fish.node.getPosition();
                    }
                    /**显示获取金币*/
                    let showCoinData = <IKillFish>{
                        player: player,
                        fishId: fish?.getFishType() || info.id,
                        fishGameId: info.id,
                        srcPos: srcPos,
                        destPos: batteryPos,
                        bonus: info.bonus,
                        great: info.great,
                        weaponType : data.weaponType,
                        multi : info.multi,
                        type : info.type,
                        betNum : info.betNum
                    };

                    if(fish){
                        if(fish.getFishResId() == GameDefine.FISHID.RICH_TREE){
                            SkillFishManager.getInstance().addRichTree(showCoinData);
                        }
                        // else if(fish.getFishResId() == GameDefine.FISHID.TREASURE_BOWL){
                        //     SkillFishManager.getInstance().addTreasureBowl(showCoinData);
                        // }
                        else{
                            let fishInfo = GlobalCsvData.getInstance().getFishInfoById(fish.getFishType())
                            if(fishInfo){
                                if(fishInfo.fishDish <= 1){ /**鱼盘彩盘 1.无彩盘 2.数字+条幅 3.固定数字+鱼 4.跳动数字+鱼 */
                                    if (skillFish) {
                                        CoinManager.getInstance().showCoinAnima(showCoinData,()=>{
                                            BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(info.bonus));
                                        },ECoinType.GOLD_COIN)
                                    }else{
                                        CoinManager.getInstance().showCoinAnima(showCoinData,()=>{
                                            BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(info.bonus));
                                        })
                                    }
                                }else{
                                    if (skillFish) {
                                        CoinManager.getInstance().showCoinAnima(showCoinData,()=>{},ECoinType.GOLD_COIN) 
                                    }else{
                                        CoinManager.getInstance().showCoinAnima(showCoinData,()=>{}) 
                                    }
                                    ColorWheelManager.getInstance().addWheelData(info.bonus,player.getPlayId(),fish.getFishType(),
                                        fish.getFishOrdinal(),null,()=>{
                                            BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(info.bonus));
                                    },info.betNum)

                                    
                                }
                            }
    
                            /**鱼死亡 */
                            NormalFishManager.getInstance().diedFishByOrdinal(fish, player);
                        }
                    }else{
                        CoinManager.getInstance().showCoinAnima(showCoinData,()=>{
                            BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(info.bonus));
                        },ECoinType.GOLD_COIN)
                    }               
                }else{
                    // console.log("鱼死亡 还没创建")
                    if(info.type == 0){
                        NormalFishManager.getInstance().addDeadFishOrdinal(info.id)
                    }
                }
            }
        }
    }

    /**
     * 核弹打死鱼死亡
     */
     proNukeDiedFish(data: any,skillFishArray:any){
        // console.log("鱼死亡 走死鱼逻辑")
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;

        if(data.bonusInfo.length > 0){
            //炮台位置
            let batteryPos = new cc.Vec3(BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()].x,BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()].y);
            if(batteryPos.y > 360){
                batteryPos.y -= 60;
            }else{
                batteryPos.y += 60;
            }

            let showNukeWheel = ()=>{
                player.setBombHitState(data.attackNum - 1)
                let key =  ProtoId.FISH_USE_BOMB.toFixed() + data.playerId.toFixed()
                let bombData = GlobalDataCenter.getInstance().getDataByKey(key);
                if (bombData ) {
                    // console.log("核弹增加",Number(bombData.realGold[data.attackNum - 1]))
                    ColorWheelManager.getInstance().addNukeWheelData(bombData.totalGold[data.attackNum - 1],bombData.playerId,bombData.bombId,()=>{
                        BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(bombData.realGold[data.attackNum - 1]));
                    })
                }
            }

            let deadFishCount = 0
            let showFishCount = 0
            for (let index = 0; index < data.bonusInfo.length; index++) {
                let info = data.bonusInfo[index];
                let fish = NormalFishManager.getInstance().getFishByOrdinal(info.id);
                if(skillFishArray.indexOf(info.id) === -1){
                    if (fish && cc.isValid(fish.node)) {
                        /**显示获取金币*/
                        let showCoinData = <IKillFish>{
                            player: player,
                            fishId: fish.getFishType(),
                            fishGameId: fish.getFishOrdinal(),
                            srcPos: fish.node.getPosition(),
                            destPos: batteryPos,
                            bonus: info.bonus,
                            great: info.great,
                            weaponType : data.weaponType,
                        };
                        
                        let fishInfo = GlobalCsvData.getInstance().getFishInfoById(fish.getFishType())
                        if(fishInfo){
                            deadFishCount += 1
                            CoinManager.getInstance().showCoinAnima(showCoinData,()=>{
                                showFishCount += 1
                                if (showFishCount == deadFishCount) {
                                    showNukeWheel()
                                }
                            })
                        }

                        /**鱼死亡 */
                        NormalFishManager.getInstance().diedFishByOrdinal(fish, player);
                    }else{
                        // console.log("鱼死亡 还没创建")
                        NormalFishManager.getInstance().addDeadFishOrdinal(info.id)
                    }
                }
            }
        }else{
            player.setBombHitState(data.attackNum - 1)
        }
    }

    /**
     * 击破
     * @param data 
     */
    proBreakFish(data :any)
    {
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;

        let fish = NormalFishManager.getInstance().getFishByOrdinal(data.bonusInfo.id);
        //炮台位置
        let batteryPos = new cc.Vec3(BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()].x,BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()].y);
        if(batteryPos.y > 360){
            batteryPos.y -= 60;
        }else{
            batteryPos.y += 60;
        }

        if (fish && cc.isValid(fish.node)) {
            // console.log("鱼击破 走击破逻辑")

            /**显示获取金币*/
            let bonus = (data.bonusInfo.bonus);
            let showCoinData = <IKillFish>{
                player: player,
                fishId: fish.getFishType(),
                fishGameId: fish.getFishOrdinal(),
                srcPos: fish.node.getPosition(),
                destPos: batteryPos,
                bonus: bonus,
                great: data.bonusInfo.great,
                weaponType : data.weaponType,
            };

            let fishInfo = GlobalCsvData.getInstance().getFishInfoById(fish.getFishType())
            
            if(fishInfo){
                if(fishInfo.fishDish <= 1){ /**鱼盘彩盘 1.无彩盘 2.数字+条幅 3.固定数字+鱼 4.跳动数字+鱼 */
                    CoinManager.getInstance().showCoinAnima(showCoinData,()=>{
                        BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(bonus));
                    })  
                }else{
                    CoinManager.getInstance().showCoinAnima(showCoinData,()=>{}) 
                    ColorWheelManager.getInstance().addWheelData(bonus,player.getPlayId(),
                        fish.getFishType(),fish.getFishOrdinal(),null,()=>{
                            BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(bonus));
                        })
                }
            }  
            
            /**获取道具流程 */
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_daoju_diaoluo,true);
            for (let index = 0; index < data.bonusInfo.items.length; index++) {
                data.bonusInfo.items[index].changeValue = (Number(data.bonusInfo.items[index].changeValue));
                PropPrizeManager.getInstance().dropItemPrize(data.bonusInfo.items,index,fish,player.getPlayId(),true)
            }

            this.playBreakAudio(fish.getFishType());
        }else{
            // console.log("鱼击破 还没创建")
            NormalFishManager.getInstance().addDeadFishOrdinal(data.bonusInfo.id)
        }
    }

    playBreakAudio(fishId:number){
        let resID = GlobalCsvData.getInstance().getFishInfoById(fishId)?.resId;
        if(resID == GameDefine.FISHID.RICH_TREE || resID == GameDefine.FISHID.TREASURE_BOWL){
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_jubaopen_jipo,true);
        }
    }

    //收到切换场景
    proMapChange(data: any) {
        MapManager.getInstance().switchMapInfo(<IMap>data);
    }

    //释放冰冻技能
    forzenReq(data: any): void {
        this.sendData(ProtoId.USER_FROZEN, data, false);
    }

    //锁定技能
    useLockReq(data: any): void {
        // console.log("测试点 发送锁定请求 3");
        this.sendData(ProtoId.USER_LOCK, data, false);
    }

    //狂暴技能
    useFrenzyReq(data: any): void {
        // console.log("测试点 狂暴技能");
        this.sendData(ProtoId.USER_FRENZY, data, false);
    }

    //召唤技能
    useSummonReq(data: any): void {
        this.sendData(ProtoId.USER_SUMMON, data, false);
    }

    //使用核弹
    useBombReq(data: any): void {
        this.sendData(ProtoId.FISH_USE_BOMB, data, false);
    }

    //处理技能
    proSkill(cmd: number, data: any, recovery: boolean = false): void {
        // console.log("测试点 处理技能 ");
        let nowDate = new Date().getTime() + window["gameData_ctr"].getSystemOffsetMs();
        let startTime = Number(data.startTime);
        let remainTime = 0;
        let skillType = 0;
        switch (cmd) {
            case ProtoId.USER_FROZEN: //冰冻
                skillType = PLAYER_INFO_ITEM.FROZEN
                if (typeof data === "number") {
                    window["fish_public_ctr"].showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`))
                }else{
                    let player = GameScene.getInstance().getPlayerByUid(data.playerId);
                    if(!player) return;

                    if (player.getIsPlayerSelf()) {
                        let coolDown = window["config_ctr"].getSkillConfById(skillType).coolDown
                        SkillManager.getInstance().playSkill(skillType,coolDown,coolDown);
                    }
                    NormalFishManager.getInstance().forzenFish(data.fishInfo);
                    BatteryManager.getInstance().setBatteryFlag(skillType, player.getBatteryPosId(),remainTime,true,!recovery);
                }   
               
                break;
            case ProtoId.USER_LOCK: //锁定
                // console.log("测试 发送锁定请求 4");
                skillType = PLAYER_INFO_ITEM.LOCK
                if (typeof data === "number") {
                    window["fish_public_ctr"].showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`))
                    let player = GameScene.getInstance().getPlayerByUid(window["net_ctr"].getPlayId());
                    if(!player) return;

                    if (player.getIsPlayerSelf()) {
                        SkillManager.getInstance().stopAutoBuffer(skillType);
                    }

                    EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_LOCK_END, { playId: player.getPlayId(), type: skillType });
                }else{
                    // console.log("锁定======开始时间",data.startTime)
                    let player = GameScene.getInstance().getPlayerByUid(data.playerId);
                    if(!player) return;

                    remainTime = 99999999;
                    if (GameData.getLockSelectInfo().isOpen && GameData.getLockSelectInfo().modelType == 1) {
                        // console.log("测试点 开启锁定======")
                        // console.log("测试点 isOpen 555 ");
                        if (player.getIsPlayerSelf()) {
                            let coolDown = window["config_ctr"].getSkillConfById(skillType).coolDown
                            SkillManager.getInstance().playSkill(skillType,coolDown,remainTime);
                        }
                        EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_LOCK,{ playId: player.getPlayId(), type: skillType ,remainTime });
                        BatteryManager.getInstance().setBatteryFlag(skillType, player.getBatteryPosId(),remainTime,true,!recovery);
                    }else{
                        // console.log("停止锁定======")
                        remainTime = -1;
                        if (player.getIsPlayerSelf()) {
                            let coolDown = window["config_ctr"].getSkillConfById(skillType).coolDown
                            SkillManager.getInstance().playSkill(skillType,coolDown,remainTime);
                        }

                        EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_LOCK_END, { playId: player.getPlayId(), type: skillType });
                    }
                }
                break;
            case ProtoId.USER_SUMMON: //召唤
                skillType = PLAYER_INFO_ITEM.SUMMON
                if (typeof data === "number") {
                    window["fish_public_ctr"].showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`))
                }else{
                    let fishData = data.fish;
                    let fishInfo = <IFishInfo>{
                        type: fishData.fishId,
                        pathId: fishData.pathId,
                        id: fishData.id,
                        birthTime: fishData.createTime,
                        frozen_st: fishData.frozenTime,
                        history_frozen: fishData.historyFrozen,
                        foodId: fishData.foodId,
                        route: fishData.route,
                        ratio: fishData.ratio
                    }
                    // console.log(`路线  = ` + fishData.route);
                    let player = GameScene.getInstance().getPlayerByUid(data.playerId);
                    if(!player) return;

                    if (player.getIsPlayerSelf()) {
                        let coolDown = window["config_ctr"].getSkillConfById(skillType).coolDown
                        SkillManager.getInstance().playSkill(skillType,coolDown,coolDown);
                    }
                            
                    BatteryManager.getInstance().setBatteryFlag(skillType, player.getBatteryPosId(),0,true,!recovery,fishInfo,() => {
                        NormalFishManager.getInstance().createFish(fishInfo,true); //召唤鱼立即出来
                    }); //召唤时间字段用作鱼id
                }
                break;
            case ProtoId.USER_FRENZY: //光棱
                skillType = PLAYER_INFO_ITEM.FRENZY
                if (typeof data === "number") {
                    window["fish_public_ctr"].showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`))
                    let player = GameScene.getInstance().getPlayerByUid(window["net_ctr"].getPlayId());
                    if(!player) return;

                    if (player.getIsPlayerSelf()) {
                        SkillManager.getInstance().stopAutoBuffer(skillType);
                    }

                    EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_FRENZY_END, { playId: player.getPlayId(), type: skillType });
                }else {
                    // console.log("测试点 光棱======开始时间", startTime)
                    let player = GameScene.getInstance().getPlayerByUid(data.playerId);
                    if(!player) return;

                    remainTime = 99999;

                    if (remainTime > 0.1 && player.getLockTime() > 0) {//同时开了锁定和狂暴才会有狂暴锁定效果
                        
                        if (player.getIsPlayerSelf()) {
                            let coolDown = window["config_ctr"].getSkillConfById(skillType).coolDown
                            SkillManager.getInstance().playSkill(skillType, coolDown, remainTime);
                        }
                        // console.log("测试点 开启狂暴=====")
                        EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_FRENZY,{ playId: player.getPlayId(), type: skillType ,remainTime });
                        BatteryManager.getInstance().setBatteryFlag(skillType, player.getBatteryPosId(),remainTime,true, !recovery);
                    }else{
                        remainTime = -1;
                        // console.log("测试点 停止狂暴======")
                        if (player.getIsPlayerSelf()) {
                            let coolDown = window["config_ctr"].getSkillConfById(skillType).coolDown
                            SkillManager.getInstance().playSkill(skillType,coolDown,remainTime);
                        }

                        EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_FRENZY_END, { playId: player.getPlayId(), type: skillType });
                    }
                }
                break;
        }
    }

    //使用核弹
    proUseBomb(data: any){
        // console.log(`玩家 ${data.playerId} 使用核弹${data.state}  1-准备 2-发射 3-击杀鱼 4-取消 `,)
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;

        player.setNukeBombId(data.bombId)
        player.setNukeBombState(data.state)
        switch (data.state) {
            case GameDefine.BombUseState.LAUNCH:
                player.setBatteryType(GameDefine.EBatteryType.NUKEBOMB)
                BatteryManager.getInstance().changeBattery(player).then((battery)=>{
                    if(!battery || player.getBatteryType() != GameDefine.EBatteryType.NUKEBOMB) return;
                    battery.initBombData(data)
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hedan_zhuangbei,true);
                    NukeAimManeger.getInstance().showAim(data)
                });
                break;
            case GameDefine.BombUseState.SETUP:
                NukeAimManeger.getInstance().setupAim(data.playerId,data.num);
                break;
            case GameDefine.BombUseState.HIT:
                // console.log("收到核弹回包 恢复普通炮台")
                let battery = BatteryManager.getInstance().getBatteryByPosID<NukeBombBattery>(player.getBatteryPosId(),GameDefine.EBatteryType.NUKEBOMB);
                if(!battery){
                    return;
                }
                player.setNukeBombId(0)
                battery.changeBatteryToCom();
                NukeAimManeger.getInstance().deleteAim(data.playerId)

                if (data.fishNum > 0) {
                    // console.log(`+++++核弹打死鱼获`)
                    let exist = false //没有回收到位
                    for (let index = 0; index < player.getBombHitState().length; index++) {
                        if(player.getBombHitState()[index]){
                            // console.log("核弹增加",data.realGold[index])
                            ColorWheelManager.getInstance().addNukeWheelData(data.totalGold[index],data.playerId,data.bombId,()=>{
                                BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(data.realGold[index]));
                            })
                        }else{
                            exist = true
                        }
                    }

                    if(exist){
                        GlobalDataCenter.getInstance().cacheData(ProtoId.FISH_USE_BOMB.toFixed() + data.playerId.toFixed(),data);
                    }
                }else{
                    // console.log(`-----核弹没打死鱼获`)
                    for (let index = 0; index < data.totalGold.length; index++) {
                        // console.log("核弹增加",Number(data.realGold[data.attackNum - 1]))
                        ColorWheelManager.getInstance().addNukeWheelData(data.totalGold[index],data.playerId,data.bombId,()=>{
                            BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(data.realGold[index]));
                        })
                    }
                }
                break;
            case GameDefine.BombUseState.CANCLE:
                player.setNukeBombId(0)
                BatteryManager.getInstance().getBatteryByPosID<NukeBombBattery>(player.getBatteryPosId(),GameDefine.EBatteryType.NUKEBOMB).changeBatteryToCom();
                NukeAimManeger.getInstance().deleteAim(data.playerId)
                break;
            default:
                break;
        }
    }

    /**玩家数据变化接口*/
    playerPropertyChange(name:string,itemData :any) {
        // console.log("测试点 玩家数据变化接口 ", itemData);
        if(!GameScene.getInstance()) return;
        let player = GameScene.getInstance().getPlayerByUid(itemData.playerId);
        if(!player) return;
        switch (itemData.changeIndex) {
            case PLAYER_INFO_ITEM.GOLD:
                if (player.getIsPlayerSelf()) {
                    return;
                }

                player.updateCoin(parseInt(itemData.changeValue),player.getIsPlayerSelf());
                BatteryInfoManager.getInstance().updateCoinText(player.getBatteryPosId(),player.getPlayCoin())
                break;
            case PLAYER_INFO_ITEM.BULLET:
                player.updateCoin(parseInt(itemData.changeValue),player.getIsPlayerSelf());
                BatteryInfoManager.getInstance().updateCoinText(player.getBatteryPosId(),player.getPlayCoin())
                break;
        }
    }

    // optional int32 type                     = 1;                    // 类型 0-获取数据 1-领取
    // optional int32 playerId                 = 2;                    // 玩家Id
    // optional int64 gold                     = 3;                    // 金币数
    // optional int64 bankruptTime             = 4;                    // 破产截止时间 -1-无次数
    // repeated RewardInfo reward              = 5;                    // 奖品数据
    // optional double fokka                   = 6;                    // 福卡数
    /**处理玩家破产请求反馈 */
    proPlayerBankRupt(data:any){
        // console.log("处理查询破产",data.type,data.gold); 
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;
        let haveMe:boolean = false;
        if (data.type == 0) {
            if (data.gold <= 0) {
                player.setPlayCoin(data.gold,player.getIsPlayerSelf());
                player.setBankruptTime(new Date(Number(new Date().getTime()) + Number(window["gameData_ctr"].getSystemOffsetMs())).getTime());
                BatteryInfoManager.getInstance().updateCoinText(player.getBatteryPosId(),player.getPlayCoin())
            }else{
                //我自己满足没有任何引起收入进项 就能用服务器同步的金币数
                if(GameScene.getInstance().checkMeCanBank()){
                    player.setPlayCoin(data.gold,player.getIsPlayerSelf());
                    BatteryInfoManager.getInstance().updateCoinText(player.getBatteryPosId(),player.getPlayCoin())
                }else{
                    haveMe = true;
                }
            }
        }else if(data.type == 2){
            player.setCanSendFKBankrupt(true);
            if (data.fokka <= 0) {
                player.setBankruptTime(new Date(Number(new Date().getTime()) + Number(window["gameData_ctr"].getSystemOffsetMs())).getTime());
                BatteryInfoManager.getInstance().updateFukaText(player.getBatteryPosId(),player.getFuka());
            }else{
                if(player.getIsPlayerSelf()&&player.checkFKBankRupt()){
                    player.setFuka(data.fokka);
                    BatteryInfoManager.getInstance().updateFukaText(player.getBatteryPosId(),player.getFuka());
                }
            }
        }else{
            GlobalUserData.setBankruptNum(GlobalUserData.getBankruptNum() + 1);
            PopupManager.getInstance().showPrizeUI(data.reward)
        }

        if(data.type == 0 || data.type == 2){
            if(!haveMe){
                if(window["net_ctr"].getRoomType() == ROOM_ID.FK_BIG_FIGHT){
                    player.setIsBankruptcy(player.getPlayCoin() <= 0 || player.getFuka() <= 0,data.bankruptTime);
                }else{
                    player.setIsBankruptcy(player.getPlayCoin() <= 0 ,data.bankruptTime);
                }
            }
            
            /**破产停止锁定和射击 防止领了破产奖励 又破产 */
            if(player.getIsBankruptcy() && player.getIsPlayerSelf()){
                if(player.getIsLocked() || player.getIsFrenzy()){
                    let coolDown = window["config_ctr"].getSkillConfById(PLAYER_INFO_ITEM.FRENZY).coolDown
                    SkillManager.getInstance().playSkill(PLAYER_INFO_ITEM.FRENZY,coolDown,0);
                    SkillManager.getInstance().playSkill(PLAYER_INFO_ITEM.LOCK, coolDown,0);

                    EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_FRENZY_END, { playId: player.getPlayId(), type: PLAYER_INFO_ITEM.FRENZY });
                    EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_LOCK_END, { playId: player.getPlayId(), type: PLAYER_INFO_ITEM.LOCK });
                }
            }
        }
    }

    /**处理美食 */
    proActiveFood(data:any){
        // console.log("处理美食数据"); 
        if(data.type == 0){ //类型 0-获取数据 1-兑换
            EventDispatcher.notify(GAME_MSG_TYPE.EVENT_ACTIVE_FOOD,data);
        } 
    }

    proHongFu(data){
        if (typeof data === "number") {
            window["fish_public_ctr"].showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }
        if(data.type == 1 && data.rewardType >= 1 && data.rewardType <= 4){
            BatteryManager.getInstance().loadGameText(data.playerId);
        }else if(data.type == 2){
            let player = GameScene.getInstance().getPlayerByUid(data.playerId);
            if(player.getIsPlayerSelf()) return;
            
            ColorWheelManager.getInstance().showWheel(Number(data.reward[0].num),player.getPlayId(),GameDefine.FISHID.TREASURE_BOWL,99999999,"wenzi_hfjj0"+data.rewardType);
            if(cc.isValid(BatteryManager.getInstance().getGameText(data.playerId))){
                BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(data.reward[0].num));
            }
            BatteryManager.getInstance().removeGameText(data.playerId);
        }
    }

    proPlayerChat(data:any){
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;

        BatteryManager.getInstance().setBatteryChat(player.getBatteryPosId(), data);
    }

    /**处理获取道具 */
    proUserGetItem(data:any){
        // console.log("获取道具"); 
        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_USER_GET_ITEMLIST,data);
    }
    
    fishKillHitReq(data:any){//
        // console.log("测试点 fishKillHitReq");
        this.sendDataNoCall(ProtoId.FISHSILLFISHHit_NOTICE, data);
    }

    useGmSummonFish(data:any){
        this.sendDataNoCall(ProtoId.USE_GM_TOOl, {type:2,param:data});
    }

    fishSynFrame(data:any){
        this.sendData(ProtoId.FISHSYNC_FRAME, data);
    }

    sendCoinToServer(data:any){
        this.sendData(ProtoId.FISH_SERVER_COIN, data);
    }

    TaskGetList(){
        // this.sendData(ProtoId.TASK_GET_LIST, {});
    }

    TaskReceiveReward(data:any){
        this.sendData(ProtoId.TASK_RECEIVE_REWARD, data);
    }

    playerBankrupt(data:any){
        if(GameData.getIsGoldRoom()){
            // this.sendDataEvent(ProtoId.FISH_GOLD_CARRY,0);
        }else{
            this.sendData(ProtoId.USER_PALYER_BANK_RUPT, data);
        }
    }

    getActiveFood(data:any){
        this.sendData(ProtoId.ACTIVE_FOOD, data);
    }

    playerChat(data:any){
        this.sendData(ProtoId.FISH_PLAYER_CHAT,data);
    }

    getItemList(data:any){
        this.sendData(ProtoId.USER_GET_ITEMLIST,data);
    }

    useSkillWing(){
        this.sendData(ProtoId.FISH_USE_SKILLWING,null);
    }

    proUseSkillWing(data:{playerId:number,wingSkill:IWingSkillInfo}){
        let player:Player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;
        SkillWingMgr.getInstance().addSkillWing(player,data.wingSkill);
    }

    skillWingHitFish(data:any){
        this.sendDataNoCall(ProtoId.FISH_WING_SKILLHIT, data);
    }

    skillWingReport(data:any){
        this.sendData(ProtoId.FISH_SKILL_WINGREPORT, data);
    }

    requestUseShield(playerId:number){
        this.sendData(ProtoId.FISH_USE_DEFEND, {playerId:playerId});
    }

    /**
     *  type                     = 1;                        // 类型 0-查询 1-增加
     */
    requestFishGoldCarry(type:number){
        // this.sendData(ProtoId.FISH_GOLD_CARRY, {type:type});
    }

    /**
     * optional int32 type                     = 1;                        // 类型 0-查询 1-增加
        optional int32 playerId                 = 2;                        // 玩家Id
        optional int64 goldCarry                = 3;                        // 携带货币
     */
    proFishGoldCarry(data){
        if(data.type == 0){
            // this.proPlayerBankRupt(data,true);
        }else{
            let reward:any[] = [] 
            let itemData = {
                id : PLAYER_INFO_ITEM.BULLET,
                num : data.goldCarry
            }

            reward.push(itemData)
            PopupManager.getInstance().showPrizeUI(reward);
        }
    }

    requestChangeRoom(){
        //清理房间资源
        GameScene.getInstance()?.resetScene();
        this.sendData(ProtoId.FISH_CHANGE_ROOM,null);
    }

    proChangeRoom(data:any){
        if(!data.roomInfo.roomId || data.roomInfo.roomId <= 0) return;
        

        GlobalUserData.setRoomId(data.roomInfo.roomId);
        GlobalUserData.gameType = data.roomInfo.gameType;
        GameData.setIsBigFight(window["net_ctr"].getRoomType());
        GlobalUserData.getEnterRooms().add(window["net_ctr"].getRoomType());
        if(GameScene.getInstance()){
            this.quitGameRoom(null, null, window["net_ctr"].getRoomType(), 0);
        }else{
            // HallManager.getInstance().loadGameScene(20);
        }
    }
}