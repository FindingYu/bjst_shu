import { EBatteryState, FireInfo } from './Define/GameInterface';
import GameDefine from './Define/GameDefine';
import GlobalUserData from '../Data/GlobalUserData';
import { GAME_MSG_TYPE } from '../Config/MessageType';
import { GameProxy } from './GameProxy';
import { ProtoId } from '../Config/ProtoMsgTypefish';
import { BaseScene } from '../Base/BaseScene';
import GlobalCsvData from "../Data/GlobalCsvDatafish";
import Player from './Core/Player/Player';
import GameData from './Core/Player/GameData';
import { BatteryInfoManager } from './Core/Battery/BatteryInfoManager';
import { NormalFishManager } from './Core/Fish/NormalFishManager';
import BulletManager from './Core/Bullet/BulletManager';
import { BatteryManager } from './Core/Battery/BatteryManager';
import CommonBattery from './Core/Battery/NormalBattery/CommonBattery';
import { BatteryBetInfo } from './Core/Battery/BatteryInfo/BatteryBetInfo';
import SkillFishManager from './Core/Fish/SkillFishManager';
import JiesuanManager from './Notice/JiesuanTips/JiesuanManager';
import CoinManager from './Notice/CoinTips/CoinManager';
import ColorWheelManager from './Notice/ColorWheelTips/ColorWheelManager';
import SearchLight from './Core/Fish/SearchLight';
import NukeAimManeger from './GamePeri/TacticalNuke/NukeAimManeger';
import GlobalDataCenter from '../Data/GlobalDataCenter';
import { GameType, PLAYER_INFO_ITEM, ROOM_ID, SqlUtil_Key } from '../Data/GlobalDefine';
import GuidanceManager from '../PersistNode/MemberNode/PlayerGuidance/GuidanceManager';
import SkillWingMgr from './Core/Wing/SkillWingMgr';
import PropPrizeManager from './Notice/PropPrizeTips/PropPrizeManager';
import BigFightMgr from './Core/BigFight/BigFightMgr';
import { i18nMgr } from '../i18n/i18nMgr';
import AIPlayerManager from './Core/Player/AIPlayerManager';
import TextConversManager from '../Manager/TextConversManager';
import { SqlUtil } from '../Utils/Encrypt/SqlUtil';
import PopupManager from '../Manager/PopupManager';
import { LOGIN_CHANNEL } from '../Config/LoginConfig';
import GamePeriManager from './GamePeri/GamePeriManager';
import FishPathManager from './Resource/FishPathManager';
import { GameUIManager } from './Notice/GameUITips/GameUIManager';
import SkillManager from "./Skill/SkillManger";

const { ccclass, property } = cc._decorator;
const MAX_ANGLE = 130;
@ccclass()
export class GameScene extends BaseScene {
    private static instance: GameScene = null;

    //触摸检测节点
    @property(cc.Node)
    touchNode: cc.Node = null;

    //全屏阻隔事件节点
    @property(cc.Node)
    maskNode: cc.Node = null;

    //全屏灯光遮罩
    @property(cc.Node)
    MaskLight: cc.Node = null;

    //破产保护
    @property(cc.Node)
    po: cc.Node = null;

    @property(cc.Node)
    potip0: cc.Node = null;

    @property(cc.Node)
    potip1: cc.Node = null;

    @property(cc.Node)
    shopbtn: cc.Node = null;
    // @property(cc.Node)
    // GMTools: cc.Node = null;

    private scheduleUpdate: boolean = false;        //是否开启定时器
    private playerArray: Player[] = [];     //玩家
    private batteryRotation: number = 0;    //炮台旋转角度

    schFun:Function = null;

    public static getInstance(): GameScene {
        return GameScene.instance;
    }

    onLoad() {
        // super.onLoad();
        this.clearLockData();
        cc.director.getCollisionManager().enabled = true;
        cc.director.getPhysicsManager().enabled = true;

        GameScene.instance = this;

        
        
        
        // this.getNode("GMTools")
    }

    //领取破产奖励
    onclickpo() {
        GameProxy.getInstance().sendDataEvent(ProtoId.FishBankrupt,{type:1})
    }

    onGuanPo() {
        if (!window["net_ctr"].IS_H5){
            GameProxy.getInstance().sendDataEvent(ProtoId.FishBankrupt,{type:1})

            window["DD_LOG"].addWithMsg("fishshopclick","捕鱼破产保护点击商城")
            window["AssetsUtil"].showSecondUi("pre_shopMain");
            cc.game.emit("opensavebox","shop")
            this.po.active = false
        }
        
    }

    onGuanPo1() {
        this.po.active = false
        
    }

    //显示破产
    showPo(isShow:boolean){
        this.po.active = isShow
        if (window["net_ctr"].firstPay == 0) {
            this.potip0.active = true
            this.potip1.active = false
        }else{
            this.potip0.active = false
            this.potip1.active = true
        }

        this.shopbtn.active = !window["net_ctr"].IS_H5

        
    }

    onDestroy() {
        // super.onDestroy();
        window["net_ctr"].askPlayInfo();
        GameScene.instance = null; 
    }
    initConfig(callFunc:Function = null){
        var _list = ["FishLineRouteConf", "FishRoomConf", "FishSettingConf", "FishBatteryConf", "FishWingConf", "FishSkillConf", "FishMapConf", "SkillConf"];
        var _index = 0;
        var _loadFunc = function(){
            var _url = _list[_index];
            _index++;
            if(_url){
                window["config_ctr"].loadJson(_url, function(){
                    _loadFunc();
                }.bind(this));
            }else{
                if(callFunc){
                    callFunc();
                }
            }
        };
        _loadFunc();
    }
    onEnable(): void {
        cc.game.emit("enterroom")
        window["AssetsUtil"].hideSecondUi("pre_choose_fishRoom");
        console.log("显示捕鱼长风景========================");
        window["AssetsUtil"].showPublicUi("pre_loadMask");
        this.initConfig(function(){
            FishPathManager.getInstance().loadCsvPathConfig(this, () => {
                window["AssetsUtil"].hidePublicUi("pre_loadMask");
                //请求进入房间
                console.log("请求进入房间");
                this.askEnterRoom();
            })
        }.bind(this))

    
        
        //
        this.registerListener();
        GameProxy.getInstance().registListener()
        this.initAllData();

        console.log("显示捕鱼界面");
        window["fish_public_ctr"].setUiParent(this.node.getChildByName("ui_parent"));
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("relogin", this.relogin, this);//重新登录
        cc.game.on("empty_room", this.emptyRoom, this);//房间不存在了

        console.log("GM检测开关")
        if(GameUIManager.getInstance().GMTools){
            if(window["net_ctr"].isOpenGM)
            {
                GameUIManager.getInstance().GMTools.active = true;
            }
            else{
                console.log("GM未打开")
            }
        }
        else{
            console.log("找不到GM工具")
        }

        this.iscansend = true
        // this.onsencoin()
    }

    iscansend = false
    onsencoin(){
        // let gold = 0
        let data = {context:"{coin:"+String(window["gameData_ctr"].getPlayerInfo().gold)+"}"}
        
        if(this.iscansend){
            console.log("通知服务器当前身上的钱")
            this.scheduleOnce(function(){
                this.onsencoin()
                if(window["net_ctr"].getRoomId() > 0){
                    GameProxy.getInstance().sendCoinToServer(data)
                }
                
            },3)
        }
    }
    onDisable(): void {
        this.iscansend = false
        cc.game.emit("backhall")
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("relogin", this.relogin, this);
        cc.game.off("empty_room", this.emptyRoom, this);
        GameProxy.getInstance().unRegistListener();
        this.unregisterListener();
        this.playerArray.length = 0;
        GuidanceManager.getInstance().hideGuidance()
        if(window["public_ctr"].allowPlayMusicBg()){
            //
            window["AssetsUtil"].playMusicBg("hall_bg");
        }else{
            
        }
    }
    clearLockData(){
        GameData.clearLockData();
    }
    hideDesk(){
       //  console.log("测试点 捕鱼切换后台 断开链接"); // 100010 105003
        // GameProxy.getInstance().syncStateReq(0);
        BatteryManager.getInstance().reqShootBullet();
        this.resetScene();
    }
    showDesk(){
        
    }
    //重新登录
    relogin(){
        // console.log("测试点 捕鱼切换前台 重新登录");
        GameProxy.getInstance().syncStateReq(1)//通知服务器可以同步子弹信息  
        GameProxy.getInstance().syncRoomReq(1);//同步房间信息
    }
    //房间空了，退出。
    emptyRoom(errorCode:any){
        this.resetScene();
        var _tipMsg = window["config_ctr"].getNetLanguageMsg("tips_ErrorCode_" + errorCode);
        if(_tipMsg){
            // window["public_ctr"].showTipWin(_tipMsg, function(){
            //     let player = this.getPlayerByUid(window["net_ctr"].getPlayId());
            //     if(player){
            //         BatteryManager.getInstance().initBatteryRoom(player.getBatteryPosId());
            //         BulletManager.getInstance().removeBitBullt(player.getBatteryPosId());
            //         BatteryInfoManager.getInstance().leaveByPosId(player.getBatteryPosId());
            //     }else{
            //         console.log("测试点 没找到自己");
            //     }
                

            //     window["net_ctr"].setRoomId(-1);
            //     GameScene.getInstance().resetScene();
            //     window["AssetsUtil"].deleBundleUi("pre_fish_main");
            //     window["AssetsUtil"].showSecondUi("pre_choose_fishRoom");
            //     cc.game.emit("flushHallMoney");
            //     console.log("离开房间请求更新金币")
            //     window["net_ctr"].askPlayInfo();
                

            // }.bind(this), null, 1);

            let player = this.getPlayerByUid(window["net_ctr"].getPlayId());
            if(player){
                BatteryManager.getInstance().initBatteryRoom(player.getBatteryPosId());
                BulletManager.getInstance().removeBitBullt(player.getBatteryPosId());
                BatteryInfoManager.getInstance().leaveByPosId(player.getBatteryPosId());
            }else{
                console.log("测试点 没找到自己");
            }
            

            window["net_ctr"].setRoomId(-1);
            GameScene.getInstance().resetScene();
            window["AssetsUtil"].deleBundleUi("pre_fish_main");
            window["AssetsUtil"].showSecondUi("pre_choose_fishRoom");
            cc.game.emit("flushHallMoney");
            console.log("离开房间请求更新金币")
            window["net_ctr"].askPlayInfo();
        }
    }
    //请求进入房间
    askEnterRoom(){
        // console.log("测试点 请求进入房间");
        window["net_ctr"].askMsg(6001, {
            roomType: window["net_ctr"].getRoomType(),
            reqType: 0,
            reqPos: 0
        });
    }
    //添加监听
    registerListener() {
        this.touchNode.on(cc.Node.EventType.TOUCH_START, this.touchEventCallFunc, this);
        this.touchNode.on(cc.Node.EventType.TOUCH_MOVE, this.touchEventCallFunc, this);
        this.touchNode.on(cc.Node.EventType.TOUCH_END, this.touchEventCallFunc, this);
        this.touchNode.on(cc.Node.EventType.TOUCH_CANCEL, this.touchEventCallFunc, this);
        
        this.addEventListener(GAME_MSG_TYPE.MSG_USER_LOCK, this.proMsgEvent, this);
        this.addEventListener(GAME_MSG_TYPE.MSG_USER_LOCK_END, this.proMsgEvent, this);
        this.addEventListener(GAME_MSG_TYPE.MSG_USER_FRENZY, this.proMsgEvent, this);
        this.addEventListener(GAME_MSG_TYPE.MSG_USER_FRENZY_END, this.proMsgEvent, this);
    }
    unregisterListener() {
        this.touchNode.off(cc.Node.EventType.TOUCH_START, this.touchEventCallFunc, this);
        this.touchNode.off(cc.Node.EventType.TOUCH_MOVE, this.touchEventCallFunc, this);
        this.touchNode.off(cc.Node.EventType.TOUCH_END, this.touchEventCallFunc, this);
        this.touchNode.off(cc.Node.EventType.TOUCH_CANCEL, this.touchEventCallFunc, this);
        
    }
    //初始化所有数据
    private initAllData() {
        this.initPlayerData();
        this.batteryRotation = 0;
        this.scheduleUpdate = false;
        GameData.initData();
    }

    start(){
        BatteryInfoManager.getInstance().bindPlayerArray(this.playerArray); //炮台的玩家信息 ui 绑定玩家数据
    }

///////////////////////////////////////////////////////////////////////////////
//进入大厅 切换前后台开关
///////////////////////////////////////////////////////////////////////////////
    //进入大厅加载完成
    setGameLoaded() {
        // console.log("+++++++++++幕布揭开 场景加载完毕+++++++++++")
        GuidanceManager.getInstance().startGuidance()
        GameProxy.getInstance().setGameLoaded()
        GameProxy.getInstance().sendDataEvent(ProtoId.TASK_GET_LIST,{});
        AIPlayerManager.getInstance().setGameLoaded()
        this.openAllUpdate();
    }

    //游戏中切换后台 清理场景 
    onPauseGame(): void {
        if (this.scheduleUpdate) {  /**正式进入场景 切换后台重置 */
            // console.log("正式进入场景 切换后台重置")

            // super.onPauseGame()
            GameProxy.getInstance().syncStateReq(0)
            this.resetScene()
        }
        // this.hideMaskLight();
    }

    //清理大厅
    resetScene():void {
        NormalFishManager.getInstance()?.clearAllFish();
        BulletManager.getInstance()?.clearAllBullet();
        BatteryManager.getInstance()?.clearAllBattery();
        BatteryInfoManager.getInstance()?.cleanAllBatteryInfo();
        NormalFishManager.getInstance()?.resetLockFish();
        SkillFishManager.getInstance()?.clearAllSkillFish();
        SkillWingMgr.getInstance()?.clearAllSkilWing();
        JiesuanManager.getInstance()?.clearRibbon();
        CoinManager.getInstance()?.clear();
        ColorWheelManager.getInstance()?.clearWheel();
        NukeAimManeger.getInstance()?.clearNukeBomb();
        GlobalDataCenter.getInstance()?.clearAllData();
        PropPrizeManager.getInstance()?.clearAllProp();
        BigFightMgr.getInstance()?.clear();
        // this.scheduleUpdate = false;

        //点击换房按钮关闭锁定
        
    }

    //游戏中切换回来 恢复场景 
    onRestoreGame(): void {
        if (this.scheduleUpdate) {  /**游戏中切换回来 恢复场景 */
            //console.log("游戏中切换回来 恢复场景 ")
            // super.onRestoreGame()
            GameProxy.getInstance().syncStateReq(1)
            GameProxy.getInstance().syncRoomReq(1);
        }
        
    }
///////////////////////////////////////////////////////////////////////////////

    //初始化4个玩家数据
    private initPlayerData() {
        for (let i = 0; i < GameDefine.TOTAL_BATTERY_NUMBER; i++) {
            let player = new Player();
            this.playerArray.push(player);
        }
    }

    private proMsgEvent(name: string, data: any) {
        // console.log("测试点 GameScene proMsgEvent");
        switch (name) {
            case GAME_MSG_TYPE.MSG_USER_LOCK:
            case GAME_MSG_TYPE.MSG_USER_FRENZY:
                this.openLock(data);
                break;
            case GAME_MSG_TYPE.MSG_USER_LOCK_END:
            case GAME_MSG_TYPE.MSG_USER_FRENZY_END:
                this.closeLock(data);
                break;
        }
    }

    //触摸事件回调
    private touchEventCallFunc(touch: cc.Event.EventTouch) {
        let touchPos = touch.getLocation();
        let tempPos = BatteryManager.getInstance().node.convertToNodeSpaceAR(cc.v3(touchPos.x, touchPos.y));
        switch (touch.type) {
            case cc.Node.EventType.TOUCH_START:
                // EventDispatcher.notify(GAME_MSG_TYPE.EVENT_CLICK_START, {});

                if(this.getPlayerSelf()?.getPlayerIsProHit()){
                    if (this.getPlayerSelf()?.getIsLocked()){ //锁定选择锁定鱼
                        this.touchChooseFish(touch)
                    }
                }else{
                    if(this.getPlayerSelf().getBatteryType() == GameDefine.EBatteryType.COMMOM){
                        //打死某些需要看放技能的功能鱼 限制射击
                        let skillfishName = this.getPlayerSelf().getIsProHit()
                        if (skillfishName != "") {
                            window["fish_public_ctr"].showTips(`"${skillfishName}${i18nMgr._getLabel("tips_skillstopshoot")}`)
                        }

                        return
                    }else{
                        let batteryType = this.getPlayerSelf().getBatteryType();
                        let posId = this.getPlayerSelf().getBatteryPosId();
                        if(batteryType == GameDefine.EBatteryType.SWEEPEND){ //横扫末日
                            if(BatteryManager.getInstance().getBatteryState(posId,batteryType) != EBatteryState.READY){
                                //横扫末日没准备好
                                return;
                            }
                        }else if(batteryType == GameDefine.EBatteryType.BIT || 
                            batteryType == GameDefine.EBatteryType.LASER){  //激光 钻头 移动发射方向
                            if(BatteryManager.getInstance().getBatteryState(posId,batteryType) == EBatteryState.READY){
                                BatteryManager.getInstance().setBatteryDegree(this.changeBatteryAngle(tempPos,posId,batteryType),posId,batteryType);
                            }else{
                                return;
                            }
                        }else {
                            //新增功能炮台
                        }
                    }
                }

                this.batteryRotation = this.changeBatteryAngle(tempPos,this.getPlayerSelf().getBatteryPosId(),this.getPlayerSelf().getBatteryType());

                if (this.getPlayerSelf()?.getOpenAutoShoot()) return; //开启自动不能点射
                this.getPlayerSelf()?.setOpenAutoTouchShoot(true);
                break;
            case cc.Node.EventType.TOUCH_MOVE:
                if(this.getPlayerSelf()?.getPlayerIsProHit()){

                }else{
                    if(this.getPlayerSelf().getBatteryType() == GameDefine.EBatteryType.COMMOM){
                        //打死需要看放技能的功能鱼
                        return
                    }else{
                        let batteryType = this.getPlayerSelf().getBatteryType();
                        let posId = this.getPlayerSelf().getBatteryPosId();
                        if(batteryType == GameDefine.EBatteryType.SWEEPEND){ //横扫末日
                            if(BatteryManager.getInstance().getBatteryState(posId,batteryType) != EBatteryState.READY){
                                //横扫末日没准备好
                                return;
                            }
                        }else if(batteryType == GameDefine.EBatteryType.BIT || 
                            batteryType == GameDefine.EBatteryType.LASER){  //激光 钻头 移动发射方向
                            if(BatteryManager.getInstance().getBatteryState(posId,batteryType) == EBatteryState.READY){
                                BatteryManager.getInstance().setBatteryDegree(this.changeBatteryAngle(tempPos,posId,batteryType),posId,batteryType);
                            }else{
                                return;
                            }
                        }else {
                            //新增功能炮台
                        }
                    }
                }

                this.batteryRotation = this.changeBatteryAngle(tempPos,this.getPlayerSelf().getBatteryPosId(),this.getPlayerSelf().getBatteryType());
                break;
            case cc.Node.EventType.TOUCH_CANCEL:
            case cc.Node.EventType.TOUCH_END:
                this.getPlayerSelf()?.setOpenAutoTouchShoot(false); //停止长按自动射击
                this.setOpenAutoShoot(tempPos);
                BatteryManager.getInstance().reqShootBullet();
                break;
        }
    }

    setOpenAutoShoot(pos){
        if(GameData.getLockSelectInfo().isOpen){
            // console.log("测试点 setOpenAutoShoot 111 ");
            GameScene.getInstance().getPlayerSelf()?.setOpenAutoShoot(GameData.getLockSelectInfo().modelType == 2);
            GameData.getLockSelectInfo().autoPos = pos;
        }
    }
//////////////////////////////////////////////////////////////////////////////////
//选择鱼
//////////////////////////////////////////////////////////////////////////////////
    private touchChooseFish(touch: cc.Event.EventTouch){
        if(!GlobalUserData.getGuidanceComplete()) return

        var fishMap = NormalFishManager.getInstance().getFishMap();
        for (var key in fishMap) {
            let fish = fishMap[key];
            if (fish.getFishIsLive() && fish.getSpineIsLoaded() && fish.touchEventChoose(touch)) {
                break
            }
        }
    }

//////////////////////////////////////////////////////////////////////////////////
//锁定射击
//////////////////////////////////////////////////////////////////////////////////
    private openLock(data: any) {
        let player = this.getPlayerByUid(data.playId);
        if(player){
            player.setIsLocked(true);

            if (data.type == PLAYER_INFO_ITEM.LOCK) {
                player.setLockTime(data.remainTime);
            } else if (data.type == PLAYER_INFO_ITEM.FRENZY) {
                player.setFrenzyTime(data.remainTime);
            }
        }
        
    }

    

    //取消锁定
    private closeLock(data: any) {
        let player = this.getPlayerByUid(data.playId);
        if(!player){
            return;
        }
        BatteryManager.getInstance().setBatteryFlag(data.type, player.getBatteryPosId());
        
        if (player.getIsPlayerSelf()) {
            if(!GameData.getLockSelectInfo().isOpen || GameData.getLockSelectInfo().modelType != 1){
                // console.log("测试点 isOpen 666 ");
                NormalFishManager.getInstance().resetLockFish()
                NormalFishManager.getInstance().resetlockAnimateStart()
                player.setIsLocked(false);
            }
        }else if(player.getAsRobot()){
            player.initLockData();
            player.setIsLocked(false);
        }

        if (data.type == PLAYER_INFO_ITEM.LOCK) {
            player.setLockTime(0);
        } else if (data.type == PLAYER_INFO_ITEM.FRENZY) {
            player.setFrenzyTime(0);
        }
    }

//////////////////////////////////////////////////////////////////////////////////
//发射子弹
//////////////////////////////////////////////////////////////////////////////////
    //收到子弹网络消息
    public syncBullet(data: any) {
        // console.log("测试点 收到子弹网络消息 ", data);
        let player: Player = this.getPlayerByUid(data.playerId);
        if (!player) return;

        let lockFishId = data.fishId;
        let lockFish = NormalFishManager.getInstance().getFishByOrdinal(lockFishId);
        if (lockFish && cc.isValid(lockFish.node)) {
            lockFish.setFishIsLocked(true)
        }

        /**其他正常玩家 和 不是我控制的机器人需要同步自己 */
        if (!player.getIsPlayerSelf()) {
            if(!player.getAsRobot() || (player.getAsRobot() && !AIPlayerManager.getInstance().controlPower)){
                let fireInfo = <FireInfo>{
                    degree: data.angle,
                    batteryPosId: player.getBatteryPosId(),
                    lockFishId: lockFishId,
                    bulletId: data.bulletId,
                    playerPosId: player.getBatteryPosId(),
                    lockFish: lockFish,
                };
                player.setLockFishId(lockFishId);
                BatteryManager.getInstance().batteryShoot(fireInfo, player.getIsFrenzy());
            }
        }
    }

    //改变炮台的方向
    changeBatteryAngle(touchPos: any,batteryPosId:any,type:number = GameDefine.EBatteryType.COMMOM) {
        let localPos = BatteryManager.getInstance().getBatteryPosByType(batteryPosId,type);
        let slope = BatteryManager.getInstance().getSlope(localPos, touchPos); //斜率
        let degree = Math.atan(slope) * 180 / Math.PI; //角度
        if (batteryPosId < 2) {
            if (touchPos.x - localPos.x > 0) {
                degree = 90 - degree;
            } else {
                degree = -90 - degree;
            }
        } else {
            if (touchPos.x - localPos.x > 0) {
                degree = 90 + degree;
            } else {
                degree = - 90 + degree;
            }
        }

        if (degree <= -MAX_ANGLE) {
            degree = -MAX_ANGLE;
        } else if (degree >= MAX_ANGLE) {
            degree = MAX_ANGLE;
        }
        // console.log("degree: ",degree)
        return degree;
    }

//////////////////////////////////////////////////////////////////////////////////
    //光棱锁定状态
    updateLockLineRotation() {
        for (let player of this.playerArray) {
            if (player.getIsFrenzy()) { //开启光棱
                if (player.getIsPlayerSelf()) {
                    //检测玩家是否破产
                    let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(player.getBatteryPosId())
                    if (cc.isValid(battery)) {
                        if (player.limitShoot() || !player.getPlayerIsProHit()) {
                            // console.log("测试点 setLockLineShow 自己关闭 222");
                            battery.setLockLineShow(null);
                        }else{
                            let lockFish = NormalFishManager.getInstance().getFishByOrdinal(player.getLockFishId())
                            if (lockFish && cc.isValid(lockFish.node) && lockFish.getSpineIsLoaded()) {
                                let _lockPos = player.getLockShootPos();
                                if(_lockPos){
                                    let rotation = this.changeBatteryAngle(_lockPos, player.getBatteryPosId());
                                    BatteryManager.getInstance().setBatteryDegree(rotation, player.getBatteryPosId());
                                    // console.log("测试点 setLockLineShow 自己开启 _lockPos", _lockPos);
                                    battery.setLockLineShow(_lockPos);
                                }
                                
                            } else {
                                // console.log("测试点 setLockLineShow 自己关闭 333");
                                battery.setLockLineShow(null);
                            }
                        }
                    }
                } else {
                    // console.log("别人锁定鱼id =====",player.getLockFishId())
                    let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(player.getBatteryPosId())
                    if (cc.isValid(battery)) {
                        if (!player.getPlayerIsProHit() || player.getIsBankruptcy()) {
                        
                            battery.setLockLineShow(null);
                        }else{
                            let lockFish = NormalFishManager.getInstance().getFishByOrdinal(player.getLockFishId())
                            if (lockFish && cc.isValid(lockFish.node) && lockFish.getSpineIsLoaded()) {
                                // console.log("找到目标射击")
                                let lockShootPos = lockFish.getLockPos();
                                if (lockShootPos) {
                                    // console.log("射击目标在屏幕内")
                                    let rotation = this.changeBatteryAngle(lockShootPos,player.getBatteryPosId());
                                    BatteryManager.getInstance().setBatteryDegree(rotation, player.getBatteryPosId());
                     
                                    battery.setLockLineShow(lockShootPos);
                                }else{
                                    // console.log("射击目标在屏幕外")
                            
                                    battery.setLockLineShow(null);
                                }
                            } else {
                                // console.log("没有目标射击")
                                battery.setLockLineShow(null);
                            }
                        } 
                    }
                }
            } else {
                let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(player.getBatteryPosId())
                if (cc.isValid(battery)) {
                    if(battery.getPlayer().getIsPlayerSelf()){
                        if(!GameData.getLockSelectInfo().isOpen){
                            // console.log("测试点 setLockLineShow 自己关闭111");
                            battery.setLockLineShow(null);
                            // console.log("测试点 =======================");
                        }
                    }else{
                        // console.log("测试点 setLockLineShow 别人关闭111");
                        battery.setLockLineShow(null);
                    }
                    
                    
                }
            }
        }
    }
    
    //打开所有的定时调度器 
    openAllUpdate() {
        this.scheduleUpdate = true;
        this.closeMaskTouch()
    }

    closeMaskTouch() {
        this.maskNode.active = false;
    }

    openMaskTouch() {
        this.maskNode.active = true;
    }

    getOpenMaskTouch(){
        return this.maskNode.active
    }

    update(dt: number) {
        if (this.scheduleUpdate) {
            // HallManager.getInstance().setGameTime(dt);
            this.getPlayerSelf()?.checkBankRupt()

            NormalFishManager.getInstance().updateFish(dt);
            BulletManager.getInstance().updateBullet(dt);
            BatteryManager.getInstance().updateUI();
            /**玩家炮是普通炮 并且不限制发炮 */
            if(this.getPlayerSelf()?.getPlayerIsProHit()){
                // console.log("测试点 getPlayerIsProHit 111");
                 //普通炮台可以发射
                if (this.getPlayerSelf()?.getIsLocked()){ //选择锁定
                    // console.log("测试点 getIsLocked 222");
                    if (this.getPlayerSelf()?.getLockFishId() != 0 ) {
                        // console.log("测试点 getLockFishId 333");
                        if (this.getPlayerSelf()?.limitShoot()) {
                            // console.log("测试点 limitShoot 444");
                            NormalFishManager.getInstance().resetLockFish()
                            this.getPlayerSelf()?.setUserSelfLock(false);
                            if(this.getPlayerSelf()?.getShortOfMoney()){
                                //金币不足
                                window["public_ctr"].showWaitTip("金币不足");
                                // window["net_ctr"].askPlayInfo();
                            }
                        }else{
                            // console.log("测试点 limitShoot 555");
                            this.batteryRotation = this.changeBatteryAngle(this.getPlayerSelf()?.getLockShootPos(), this.getPlayerSelf()?.getBatteryPosId());
                            this.getPlayerSelf()?.shoot(this.batteryRotation, this.getPlayerSelf()?.getLockFishId());
                        }
                    }else{
                        // console.log("测试点 limitShoot bbbbbbbbbbb");
                        if (this.getPlayerSelf()?.limitShoot()) {
                            // console.log("测试点 limitShoot aaaaaa");
                            if (this.getPlayerSelf()?.getOpenAutoTouchShoot()) { //触摸自动
                                // console.log("测试点 limitShoot 666");
                                this.getPlayerSelf()?.shoot(this.batteryRotation, this.getPlayerSelf()?.getLockFishId());
                                this.getPlayerSelf()?.setOpenAutoTouchShoot(false);
                            }
                        }
                    }
                }else{
                    if (this.getPlayerSelf()?.getOpenAutoTouchShoot()) { //触摸自动
                        // console.log("测试点 limitShoot 777");
                        this.getPlayerSelf()?.shoot(this.batteryRotation, this.getPlayerSelf()?.getLockFishId());
                        if (this.getPlayerSelf()?.limitShoot() || GuidanceManager.getInstance().limitShoot()) {
                            this.getPlayerSelf()?.setOpenAutoTouchShoot(false);
                        }
                    }
    
                    if (this.getPlayerSelf()?.getOpenAutoShoot()) { //按钮自动
                        // console.log("测试点 limitShoot 888");
                        NormalFishManager.getInstance().updateLockAnimation(GameData.getLockSelectInfo().autoPos);
                        this.getPlayerSelf()?.shoot(this.batteryRotation, this.getPlayerSelf()?.getLockFishId());
                        if (this.getPlayerSelf()?.limitShoot()) {
                            BatteryManager.getInstance().getBatteryBetInfoById(this.getPlayerSelf()?.getPlayId())?.hideAuto()
                        }
                    }
                }
            }else{
                if(this.getPlayerSelf()?.getBatteryType() == GameDefine.EBatteryType.COMMOM){
                    //打死需要看放技能的功能鱼
                }else{
                    if(this.getPlayerSelf().getBatteryType() == GameDefine.EBatteryType.SWEEPEND){
                        if (this.getPlayerSelf()?.getOpenAutoTouchShoot()) { //触摸自动
                            // console.log("测试点 limitShoot 999");
                            this.getPlayerSelf()?.shoot(this.batteryRotation, this.getPlayerSelf()?.getLockFishId());
                        }
                    }else{//激光 钻头 移动发射方向
                        
                    }
                }
            }

            this.updateLockLineRotation();
        }
    }

    public getPlayerSelf(): Player {
        return this.getPlayerByUid(window["net_ctr"].getPlayId());
    }

    //通过玩家位置获取玩家
    public getPlayerByIndex(index: number): Player {
        return this.playerArray[index];
    }

    public endlockchangroom(playerid:number){
        // if(window["net_ctr"].getPlayId() == playerid){
        //     let data = {
        //         playId:playerid,
        //         type:
        //     }
        //     this.closeLock(data);
            
        // }
    }

    public getPlayerByUid(uid: number) {
        if(!this.playerArray){
            // console.log("测试点 playerArray 为空111");
            return;
        }
        if(!this.playerArray.length){
            // console.log("测试点 playerArray 为空222");
            return;
        }

        // console.log("房间内有多少玩家",this.playerArray)
        for (let i = 0; i < this.playerArray.length; i++) {
            if (this.playerArray[i].getPlayId() == uid) {
                return this.playerArray[i];
            }
        }
        console.log("没有找到玩家  " + uid)
        return null;
    }

    //获取玩家列表
    public getPlayerArray(): Player[] {
        return this.playerArray;
    }

    requestQuitGame(isMust:boolean = false){
        if(this.checkProQuitGame() || isMust){
            GameProxy.getInstance().sendDataEvent(ProtoId.QUIT_GAME_ROOM,{});
            return true;
        }

        return false;
    }

    requestChangeRoom(){
        if(this.checkProQuitGame()){
            GameProxy.getInstance().requestChangeRoom();

            return true;
        }
        
        return false;
    }

    checkProQuitGame():boolean{
        let allowQuit = ""
        for (let player of this.playerArray) {
            if (player.getIsPlayerSelf()) {
                let skillFishInfoMap = player.getFishSkillFishInfoMap()
                
                skillFishInfoMap.forEach(function(value,key){
                    let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(value.fishId)
                    if (skillFishInfo.prohibitQuit == 1 || skillFishInfo.prohibitQuit == 2) { /** 禁止主动退出 0：允许退出 1：禁止自己 2：禁止所有玩家*/
                        allowQuit = TextConversManager.getInstance().getFishNameById(skillFishInfo.id)[0];
                    }
                });
            }else{
                let skillFishInfoMap = player.getFishSkillFishInfoMap()
                skillFishInfoMap.forEach(function(value,key){
                    let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(value.fishId)
                    if (skillFishInfo.prohibitQuit == 2) { /** 禁止主动退出 0：允许退出 1：禁止自己 2：禁止所有玩家*/
                        allowQuit = TextConversManager.getInstance().getFishNameById(skillFishInfo.id)[0];
                    }
                });
            }

            let skillWingInfoMap = player.getSkillWing();
            skillWingInfoMap.forEach(function(value,key){
                let skillWingInfo = GlobalCsvData.getInstance().getWingSkillConfById(value.wingId)
                if (player.getIsPlayerSelf()) {
                    if (skillWingInfo.disableGameExit == 1 || skillWingInfo.disableGameExit == 2) { /** 禁止主动退出 0：允许退出 1：禁止自己 2：禁止所有玩家*/
                        allowQuit = TextConversManager.getInstance().getItemNameById(skillWingInfo.id)[0];
                    }
                }else{
                    if (skillWingInfo.disableGameExit == 2) { /** 禁止主动退出 0：允许退出 1：禁止自己 2：禁止所有玩家*/
                        allowQuit = TextConversManager.getInstance().getItemNameById(skillWingInfo.id)[0];
                    }
                }
             });
            if (allowQuit != "") {
                break
            }
        }

        

        if (allowQuit == "") {
            if(GameData.getIsBigFight()){
                for (let index = 0; index < this.playerArray.length; index++) {
                    if(this.playerArray[index].getIsFishSkillAttack()||this.playerArray[index].getSkillWing()?.size > 0){
                        window["fish_public_ctr"].showTips(i18nMgr._getLabel("tips_skillstopexit"));
                        return false;
                    }
                }
                return true;
            }
            return true;
        }else{
            window["fish_public_ctr"].showTips(`${allowQuit}${i18nMgr._getLabel("tips_skillplayexit")}`)
            return false;
        }
    }

    async loginResponse(cmd:any,data:any) {
        // super.loginResponse(cmd,data);
        if (typeof data === "number") {
            // console.log("+++++++++++游戏房间界面 重连登录失败+++++++++++++++++++")
        } else {
            // console.log("+++++++++++游戏房间界面 重连登录成功+++++++++++++++++++")
            if (data.roomId > 0) {
                // console.log("+++++++++++恢复房间++++++++++++++")
                this.resetScene()
                // this.restorePopup(data)
                GlobalUserData.setRoomId(data.roomId);
                GlobalUserData.gameType = GameType.FISH;
                GameData.setIsBigFight(window["net_ctr"].getRoomType());
                GameProxy.getInstance().syncStateReq(1)

                let loadingNode = await window["fish_public_ctr"].showLoadingUI();
                if(loadingNode.node.active){ //加载界面存在 还是第一次进入
                    GameProxy.getInstance().syncRoomReq(0);
                }else{
                    GameProxy.getInstance().syncRoomReq(1);
                }
            }else{
                // console.log("+++++++++++返回大厅++++++++++++++")
                GameProxy.getInstance().quitGameRoom();
            }
        }
    }

    setMaskOpacity(opacity:number){
        this.MaskLight.opacity = opacity;
    }

    /**传入世界坐标 */
    showMaskLight(pos?:cc.Vec2,isFrist?:boolean){
        if(!cc.isValid(this.MaskLight)) return;
        if(!this.MaskLight.active&&isFrist){
            this.MaskLight.opacity = 0;
            cc.tween(this.MaskLight)
                .to( 0.3 , { opacity : 170 } )
                .start();
        }else{
            this.MaskLight.opacity = 170;
        }

        this.MaskLight.active = true;
        this.MaskLight.getComponent(SearchLight).showLight(pos);
    }

    hideMaskLight(isFrist?:boolean){
        if(!cc.isValid(this.MaskLight)) return;
        if(!this.MaskLight.active){
            return;
        }
        if(isFrist){
            cc.tween(this.MaskLight)
                .to( 0.3 , { opacity : 0 } )
                .call(()=>{
                    this.MaskLight.active = false;
                    this.MaskLight.getComponent(SearchLight).hideLight();
                })
                .start();
        }else{
            this.MaskLight.active = false;
            this.MaskLight.getComponent(SearchLight).hideLight();
        }
    }

    haveSkillWing(){
        return this.getPlayerSelf().getSkillWing().size > 0;
    }

    checkGoogleEva(){
        if(window["config"].param.channel == LOGIN_CHANNEL.OVERSEAS ||
            window["config"].param.channel == LOGIN_CHANNEL.XIYOU){
            if(cc.sys.platform == cc.sys.ANDROID){
                if(GlobalUserData.getEvluateRoomId() != "true"){
                    let roomIdL = GlobalUserData.getEvluateRoomId().split("|");
                    if(window["net_ctr"].getRoomType() > ROOM_ID.LAVA_GIANT_TURTLE && window["net_ctr"].getRoomType() <= ROOM_ID.BEIMING_KUNPENG){
                        if(roomIdL.includes(window["net_ctr"].getRoomType() + "")){
                            return;
                        }
                        let evluateRoomId = GlobalUserData.getEvluateRoomId()
                        evluateRoomId += window["net_ctr"].getRoomType() + "|";
                        GlobalUserData.setEvluateRoomId(evluateRoomId)
                        SqlUtil.set(SqlUtil_Key.EVA_ROOMID,GlobalUserData.getEvluateRoomId() );
                        PopupManager.getInstance().showGoogleEvaluateUI();
                    }
                }
            }
        }
    }

    getPlayerNum():number{
        let tatol = 0
        let norBatteryArray = BatteryManager.getInstance().getNorBatteryArray()
        for (let key in norBatteryArray) {
            if(norBatteryArray[key]){
                tatol++; 
            }
        }

        return tatol;
    }

    showGame(){
        this.showAutoFireTips();
        this.showLuckFKGuide();
    }

    showAutoFireTips(){
        if(!GlobalUserData.getGuidanceComplete()){
            return;
        }
        let seconds = GlobalUserData.getAutoFirenTime();
        if(seconds > 0){
            let h = Number.parseInt((seconds / 3600 % 24) + "");//小时
            let m = Number.parseInt((seconds / 60 % 60) + "");//分钟
            let s = Number.parseInt((seconds % 60) + "");//秒 
            let str = i18nMgr._getLabel("autofire_tips") + (h > 9 ? h : "0" + h) + ":" + (m > 9 ? m : "0" + m) + ":" + (s > 9 ? s : "0" + s);
            window["fish_public_ctr"].showTips(str,null,2.5);
        }
    }

    showLuckFKGuide(){
        // if(GameData.getIsDiamondsRoom()&&!GlobalUserData.getFkLuckGuide().has("1")){
        //     TriggerGuideIdMgr.getInstance().showLuckFKGuide(1);
        // }
    }
    /**检测自己能不能破产 */
    checkMeCanBank(){
        let player = this.getPlayerSelf();
        if(!player){
            return false;
        }
        return player.getIsPlayerSelf() && player.checkNoIncome() && !CoinManager.getInstance().checkMyselfCoin() &&
        !ColorWheelManager.getInstance().checkMyselfWheel() &&
        !JiesuanManager.getInstance().checkMyselfBanner() && BatteryInfoManager.getInstance().getBatteryInfoShowCoin(player.getBatteryPosId())?.size <= 0 
        && player.getItemChangeById(GameData.getIsGoldRoom() ? PLAYER_INFO_ITEM.PACKET : PLAYER_INFO_ITEM.GOLD).length <= 0
    }

    /**玩家当前炮倍数变化 */
    updateBetLock(bullet,isinit:boolean,id:number){
        let lastBullet = GameData.getCurBullet();
        if(isinit){
            lastBullet = 0;
        }
        GameData.setCurBullet(bullet);
        let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(this.getPlayerSelf()?.getBatteryPosId());
        battery?.betlnfo.getComponent(BatteryBetInfo).updateBetLock(lastBullet,id);
    }

    showRightBtnPanle(num:number){
        if(num <= 0){
            if(this.schFun){
                this.unschedule(this.schFun);
            }
            this.schFun = ()=>{
                let player = this.getPlayerSelf();
                if(player){
                    let _fishMap = player.getFishSkillFishInfoMap();
                    if(_fishMap){
                        if((_fishMap.size <= 0 && player.getBulletMaxNum() <= 0) && !this.getPlayerSelf()?.getOpenAutoTouchShoot()){
                            GamePeriManager.getInstance().showRightBtnPanle(0);
                            
                        }
                    }
                }else{
                    GamePeriManager.getInstance().showRightBtnPanle(0);
                }
            }
            this.scheduleOnce(this.schFun,1)
        }else{
            GamePeriManager.getInstance().showRightBtnPanle(num);
        }
    }
}