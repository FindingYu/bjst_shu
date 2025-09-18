import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import GlobalCsvData, { EFishType, IRoom } from "../../../Data/GlobalCsvDatafish";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import AudioManager from "../../../Manager/AudioManager";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import TextConversManager from "../../../Manager/TextConversManager";
import GameDefine from "../../Define/GameDefine";
import { Behavior_Type, EBatteryState, FireInfo, IBehavior, IFishSkillFishInfo, ILockData, ISkillCDLongBehavior, ISkillCDShortBehavior, IWingSkillInfo } from "../../Define/GameInterface";
import NukeAimManeger from "../../GamePeri/TacticalNuke/NukeAimManeger";
import { GameProxy } from "../../GameProxy";
import { BatteryManager } from "../Battery/BatteryManager";
import SweepEndBattery from "../Battery/SkillBattery/SweepEndBattery";
import BulletManager from "../Bullet/BulletManager";
import { NormalFishManager } from "../Fish/NormalFishManager";
import SkillFishManager from "../Fish/SkillFishManager";
import SkillWingMgr from "../Wing/SkillWingMgr";
import GameData from "./GameData";
import BigFightMgr from "../BigFight/BigFightMgr";
import CommonBattery from "../Battery/NormalBattery/CommonBattery";
import MathUtil from "../../../Utils/MathUtils";
import { ROOM_ID } from "../../../Data/GlobalDefine";
import { GameScene } from "../../GameScene";


const { ccclass, property } = cc._decorator;

@ccclass('Player')
export default class Player {
    private _playId: number = 0;        //玩家ID
    private _playerPosId:number = -1;      //玩家所属炮台(玩家自己在服务器原始位置)
    private _batteryPos: number = -1;   //玩家所属炮台(个人视角转换后))
    private _playCoin: number = 0;      //玩家金币
    private _playName: string = "";     //玩家名字
    private _icon: string = "";         //玩家头像
    private _isRobot: boolean = false;  //是否是机器人
    private _playLevel: number = 0;     //玩家等级
    private _isPlayerSelf: boolean = false;     //是否是房主(自己)
    private _betChips: number = 0;      //玩家下注筹码   
    private _vipLevel: number = 0;      //玩家VIP等级
    private _diamonds: number = 0;        //钻石数
    private _drawCard: number = 0;        //兑换券数
    private _fokka: number = 0;        //福卡数
    private _fokka2: number = 0;        //福卡数2
    private _lockTime: number = 0;     //锁定标识剩余时间 
    private _frenzyTime: number = 0;   //光棱标识剩余时间 
    private _forzenNum: number = 0;     //冰冻卡 
    private _lockNum: number = 0;       //锁定卡 
    private _frenzyNum: number = 0;     //光棱卡 
    private _sumonNum: number = 0;      //召唤卡 
    private _batteryType: number = GameDefine.EBatteryType.COMMOM;   //当前炮台类型 0普通炮台
    private _batteryId: number = 0;     //玩家当前炮台id
    private _wingId: number = 0;        //玩家当前翅膀Id
    private _skillFish: Map<number,IFishSkillFishInfo> = new Map<number,IFishSkillFishInfo>();        //玩家拥有的技能鱼
    private _nukeBombId:number = 0;     //玩家使用核弹
    private _bombState:number = 0;      //核弹状态 1-准备 2-发射 3-击杀鱼 4-取消
    private _bombNum:number = 0;            //核弹个数
    private _bombHitState:boolean[] = [];    //核弹回收状态
    private _isBankruptcy: boolean = false; //玩家是否破产
    private _canSendBankrupt:boolean = true; //是否发送破产请求
    private _canSendFKBankrupt:boolean = true; //是否发送福卡破产请求
    private _energy:number = 0; //翅膀技能能量
    private _skillWing:Map<number,IWingSkillInfo> = new Map<number,IWingSkillInfo>(); //玩家的翅膀技能
    private _titleId:number = 0;
    private _state:number = 1; //0忙碌 1正常 2破产
    /**护盾截止时间 */
    private _defendTime:number = 0;
    /**破产时间 */
    private _bankruptTime:number = 0;
    /**上一次发射子弹时间搓 */
    private preShootTime:number = 0;      
    /**最大子弹数 */
    private bulletMaxNum:number = 0;
    /**最新发射的子弹ID,作为监听 */   
    private latestBulletId: number = 0;
    /**子弹id递增 */
    private bulletIdOffset: number = 0;
    /**新玩家进来默认行为 */
    public behavior:IBehavior = {type:Behavior_Type.Behavior_Stand,duration:0}
    /**玩家技能行为（光棱 锁定） */
    public skillCDlongBehavior:ISkillCDLongBehavior = null;
    /**玩家技能行为（冰冻 召唤） */
    public skillCDshortBehavior:ISkillCDShortBehavior = null;

    /**是否开启自动射击 */
    private _openAutoShoot: boolean = false;      
    /**是否开启长按自动射击 */
    private _openAutoTouchShoot: boolean = false; 
    /**用户自己选择锁定鱼 */
    private _userSelfLock: boolean = false;     
    /**是否开启锁定 */   
    private _isLocked: boolean = false;  
    /**用户锁定鱼的打击坐标 */          
    private _lockShootPos = cc.v3(0, 0);        
    /**用户之前锁定的id */   
    private _lastSelfLockOrdinal = 0;   
    /**锁定数据 */
    private lockData = <ILockData>{};
    /**炮倍数 */
    private cannon:number[] = []          
    private roomCfg:IRoom = null;
    /**击破的物品 */
    private itemChange:{id:number,num:string}[] = []

    /**模拟新上桌机器人停顿5s再有行为 */
    setPlayData(data: any, batteryPosId: number, isSelf: boolean = false,newPlayer:boolean = false) {
        console.log("初始化玩家数据 ", data);
        if(newPlayer) this.behavior = {type:Behavior_Type.Behavior_Stand,duration:5}
        this.roomCfg = window["config_ctr"].getFishRoomMsg();
        this.setIsPlayerSelf(isSelf);
        this.setPlayId(data.playerIcon.playerId);
        this.setBatteryPosId(batteryPosId);
        this.setPlayerPosId(data.position)
        this.setDiamonds(0);
        this.setPlayCoin(data.gold, isSelf);
        this.setPlayName(data.playerIcon.name);
        this.setPlayIcon(data.playerIcon.icon)
        this.setAsRobot(data.isReboot);
        this.setPlayerLevel(1);
        this.setBetChips(data.bulletMulti);
        this.setVipLevel(1);
        this.setDrawCard(0)
        this.setFuka(0);
        this.setFrozenNum(0);
        this.setLockNum(0);
        this.setSmonNum(0);
        this.setFrenzyNum(0);
        this.setLockTime(0)
        this.setFrenzyTime(0);
        this.setBatteryId(data.gunId);
        this.setWingId(data.wingId);
        this._skillFish.clear();
        this._skillWing.clear();
        this.setNukeBombId(0);
        this.setNukeBombState(0);
        this.setBombNum(0);
        this.setBatteryType(GameDefine.EBatteryType.COMMOM);
        this.setEnergy(0);
        this.setTitleId(0);
        this.setDefendTime(0);
        this.setBankruptTime(0)
        this.setOpenAutoTouchShoot(false);
        this.setUserSelfLock(false);
        this.setIsLocked(false);
        this.setLastSelfLockOrdinal(0)
        this.initLockData();
        this.setState(1)
        this.setCanSendBankrupt(true);
        this.setCanSendFKBankrupt(true);
        this.setCannon()
        this.itemChange.length = 0;
        if(data.playerIcon.playerId == window["net_ctr"].getPlayId()){
            // console.log("测试点 玩家自己初始化锁定状态");
            let _losckInfo = GameData.initLockSelectInfo();
            if(_losckInfo){
                if(_losckInfo.isOpen){
                    // onsole.log("测试点 设置玩家已锁定");
                    this.setIsLocked(true);
                    this.setFrenzyTime(1);
                }
            }
            cc.game.emit("flushCoin");
        }
        cc.game.emit("flushBattery");
    }

    getRoomConf(){
        if(!this.roomCfg){
            console.log("设置房间配置信息++++");
            this.roomCfg = window["config_ctr"].getFishRoomMsg();
        }
        return this.roomCfg;
    }

    /**检测是否打死功能鱼 或发射核弹（炮台异步加载 需要炮台加载完成再调用） */
    checkSkillFishAndBomb(data: any,isSelf: boolean = false){
        /**恢复功能鱼 */
        for (let index = 0; index < data.skillFish.length; index++) {
            const skillFish = data.skillFish[index];
            SkillFishManager.getInstance().addFishSkillFishInfo({playerId:data.playerId,skillFish:skillFish});

            let fishInfo = GlobalCsvData.getInstance().getFishInfoById(skillFish.fishId);
            if (fishInfo.rewardType != 0) { //有彩带的要减去彩带上的鱼币数
                this.updateCoin(-Number(skillFish.totalGold),isSelf);
            }
        }
        /**恢复功能翅膀 */
        if(data?.skillWing > 0){
            for (let index = 0; index < data.skillWing.length; index++) {
                const skillWing = data.skillWing[index];
                SkillWingMgr.getInstance().addSkillWing(this,skillWing,true);
            }
        }
        
        /**核弹状态 */
        // console.log(`恢复核弹状态 = ${this._bombState} 核弹id = ${this._nukeBombId}  核弹状态 1-准备 2-发射 3-击杀鱼 4-取消`)
        if (this._bombState == GameDefine.BombUseState.LAUNCH || this._bombState == GameDefine.BombUseState.SETUP) { 
            this.setBatteryType(GameDefine.EBatteryType.NUKEBOMB)
            
            let pos = cc.v3(0,0)
            if (this._bombState == GameDefine.BombUseState.LAUNCH ) { //发射状态 恢复有炮架没有炮弹
                pos = null
            }

            BatteryManager.getInstance().changeBattery(this,true,pos).then((battery)=>{
                if(!battery || this.getBatteryType() != GameDefine.EBatteryType.NUKEBOMB ||
                    this._bombState == GameDefine.BombUseState.SETUP) return;

                let bombData = {
                    playerId: data.playerId,
                    state: GameDefine.BombUseState.LAUNCH,
                    bombId: data.bombId,
                } 
                battery.initBombData(bombData)
                NukeAimManeger.getInstance()?.showAim(bombData)
            });
        }else{
            NukeAimManeger.getInstance()?.deleteAim(data.playerId)
        }
    }

    /**
     * 玩家炮是普通炮 并且不限制发炮
     */
     getPlayerIsProHit(){
        if(GameData.getIsBigFight()){
            let isAttack = BigFightMgr.getInstance().checkBatteryA(this.getBatteryPosId());
            if (isAttack) return false;
        }
        return this.getIsProHit() == "" && this.getBatteryType() == GameDefine.EBatteryType.COMMOM && 
            BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(this.getBatteryPosId(),GameDefine.EBatteryType.COMMOM)?.state == EBatteryState.READY && GameData.getGuideLimitHit().length == 0;
    }


    /**限制我射击 */
    limitShoot(){
        var _shortOfMoney = this.getShortOfMoney();
        var _robot = this.getAsRobot();
        var _state = this.getState();
        var _type = _shortOfMoney || (_robot && _state == 3);
        return _type;
    }

    //判断上一次子弹发射时间
    //判断这次射击是否合法
    private isShootAvailable() {
        let batteryConf = window["config_ctr"].getBatteryConfById(this.getBatteryId())
        if (batteryConf) {
            let shootSpeed = 1/batteryConf.fireSpeed;
            let currTime = new Date().getTime();
            if (currTime - this.preShootTime >= shootSpeed*1000) {
                this.preShootTime = currTime;
                return true;
            }
        }
        
        return false;
    }

    //射击子弹
    shoot(batteryRotation: number,lockFishId: number): void {
        if (!this.isShootAvailable())  return; //子弹发送间隔限制
        if (this.getBulletMaxNum() >= GameDefine.MAX_BULLET_LVE) return; //子弹个数限制
        this.latestBulletId = (this.getPlayerPosId() + 1) * 100000 + this.bulletIdOffset;
        if(this._playCoin <= 0) {
            window["public_ctr"].showWaitTip("金币不足");
            // window["net_ctr"].askPlayInfo();
            return
        };

        if(!this.getIsFrenzy() && this.getIsPlayerSelf()){ //自己开炮放音效
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_paotai_kaipao,true);
        }
        
        let lockFish = NormalFishManager.getInstance().getFishByOrdinal(lockFishId);
        let fireInfo = <FireInfo>{
            degree: batteryRotation,
            batteryPosId: this.getBatteryPosId(),
            lockFishId: lockFishId,
            lockFish: lockFish,
            bulletId: this.latestBulletId
        };
        if (this.getShortOfMoney()){
            window["public_ctr"].showWaitTip("金币不足");
            // window["net_ctr"].askPlayInfo();
            //金币显示0 暂停发射子弹
            GameProxy.getInstance().syncStateReq(2)
            BatteryManager.getInstance().batteryShoot(fireInfo, this.getIsFrenzy(), true);
        }else{
            let _frenzy = this.getIsFrenzy();
            // console.log("测试点 子弹发射 ", _frenzy);
            BatteryManager.getInstance().batteryShoot(fireInfo, _frenzy); //子弹发射
            let bulletInfo = {
                bulletId: this.latestBulletId,
                angle: batteryRotation,
                fishId: lockFishId,
                playerId: this.getPlayId(),
            }

            // if(this.getIsPlayerSelf())
            // {
            //     // console.log("子弹ID打印----------------------------------------------")
            //     console.log(bulletInfo)
            // }
            GameProxy.getInstance().sendDataEvent(ProtoId.SHOOT_BULLET, bulletInfo);
            this.bulletIdOffset++;
            this.setbulletMaxNum(this.getBulletMaxNum() + 1);
        }
    }

    /**获取破产状态 */
    checkBankRupt(){
        if (this._playCoin <= 0 && this._canSendBankrupt && !this.getIsBankruptcy() && GameScene.getInstance().checkMeCanBank()) {
            let ownBullet = false
            let bulletArray = BulletManager.getInstance().getShootBulletArray();
            for (let i = 0; i < bulletArray.length; i++) {
                let bullet = bulletArray[i];
                if (bullet.getPlayerId() == this.getPlayId()) {
                    ownBullet = true
                    break
                }
            }
        
            if (!ownBullet) {
                this._canSendBankrupt = false
                this.setIsBankruptcy(true);
            }
        }
    }

    checkFKBankRupt(cb?:Function){
        return false;
    }

    /**没有引发金币变动的收入 */
    checkNoIncome(){
        if (this._skillFish.size <= 0 && this._skillWing.size <= 0 && this._batteryType == GameDefine.EBatteryType.COMMOM) {
            return true
        }

        return false
    }

    //钻石数
    public setDiamonds(diamonds: number) {
        this._diamonds = diamonds;

        // if(this.getIsPlayerSelf()){
        //     GlobalUserData.getPlayerInfo().diamond = diamonds;
        // }
    }

    public getDiamonds() {
        return this._diamonds;
    }

    //玩家ID
    public setPlayId(id: number) {
        this._playId = id;
    }

    public getPlayId(): number {
        return this._playId;
    }

    public setVipLevel(level: number) {
        this._vipLevel = level;
    }

    public getVipLevel() {
        return this._vipLevel;
    }

    public getBatteryPosId(): number {
        return this._batteryPos;
    }

    //玩家所属炮台位置
    public setBatteryPosId(pos: number) {
        this._batteryPos = pos;
    }

    public getPlayerPosId(): number {
        return this._playerPosId;
    }

    //玩家所属炮台位置
    public setPlayerPosId(pos: number) {
        this._playerPosId = pos;
    }

    public getPlayCoin(): number {
        return this._playCoin;
    }

    //玩家金币
    public setPlayCoin1(coin: number) {
        console.log("技能鱼结束。更新金币通知",coin,this._playCoin)
        this._playCoin = this._playCoin + coin;
        console.log("更新后的金币:",this._playCoin)
        this.notifyCoinChange()
        
        
    }

    //玩家金币
    public setPlayCoin(coin: number, isSelf: boolean) {
        if(!isNaN(coin)){
            // coin = GameData.getCoinRateByNum(coin * GameData.coinRate);
            this._playCoin = coin;
            this.notifyCoinChange()
        }
    }
    public setCoin(coin: number){
        this._playCoin = coin;
    }
    /**
     * 金币动画播放后更新
     * @param coin 
     * @param isSelf 
     */
    public updateCoin(coin:number,isSelf: boolean){
        
        this.setPlayCoin(MathUtil.floatSubtract(Number(this._playCoin), Number(coin), 2), isSelf);
        if(isSelf && Number(coin) > 0){
            let data = {context:"{addcoin:" + String(coin) + ",coin:"+String(window["gameData_ctr"].getPlayerInfo().gold)+"}"}
            GameProxy.getInstance().sendCoinToServer(data)
        }
    }

    /**金币改变通知 */
    notifyCoinChange(){
        if (this.getIsPlayerSelf()) {
            // console.log("金币改变通知 ", this.getPlayCoin());
            EventDispatcher.notify(GAME_MSG_TYPE.MSG_GOLDCOIN_CHANGE, this.getPlayCoin());
            window["gameData_ctr"].getPlayerInfo().gold = this._playCoin;
            // if(window["gameData_ctr"].getPlayerInfo().gold < 0){
            //     window["gameData_ctr"].getPlayerInfo().gold  = 0;
            //     window["net_ctr"].askPlayInfo();
            // }
        }

        if (this._playCoin > 0) {
            if(this._isBankruptcy){
                if(window["net_ctr"].getRoomType() == ROOM_ID.FK_BIG_FIGHT){
                    if(this._fokka > 0){
                        this.setIsBankruptcy(false);
                    }
                }else{
                    this.setIsBankruptcy(false);
                }
            }
            
            if (this.getIsPlayerSelf()) {
                this._canSendBankrupt = true
            }
        }
    }

    public getPlayIcon(): string {
        return this._icon;
    }

    //玩家头像
    public setPlayIcon(icon: string) {
        this._icon = icon;
    }

    public getPlayName(): string {
        return this._playName;
    }

    //玩家名字
    public setPlayName(name: string) {
        this._playName = name;
    }

    public getAsRobot(): boolean {
        return this._isRobot;
    }

    //是否是機器人
    public setAsRobot(robot: boolean) {
        this._isRobot = robot;
    }

    public getPlayerLevel(): number {
        return this._playLevel;
    }

    public setPlayerLevel(level: number) {
        this._playLevel = level;
    }

    //玩家ID
    setIsPlayerSelf(isTrue: boolean): void {
        isTrue !== undefined ? isTrue : false;
        this._isPlayerSelf = isTrue;
    }
    getIsPlayerSelf(): boolean {
        if(this._playId == window["net_ctr"].getPlayId()){
            return true;
        }
        // return this._isPlayerSelf;
        return false
    }

    //玩家筹码 1,2,3
    setBetChips(chips: number): void {
        this._betChips = chips;
    }
    getBetChips(): number {
        return this._betChips;
    }

    //锁定时间
    setLockTime(time: number): void {
        this._lockTime = time;
    }
    getLockTime(): number {
        return this._lockTime;
    }

    //光棱时间
    setFrenzyTime(time: number): void {
        this._frenzyTime = time;
    }

    getFrenzyTime(): number {
        return this._frenzyTime;
    }

    getIsFrenzy(): boolean {
        return this._frenzyTime > 0 || this._lockTime > 0;//锁定也是狂暴特效
    }
    
    setFrozenNum(num: number) {
        this._forzenNum = num;
    }

    getFrozenNum() {
        return this._forzenNum;
    }

    setLockNum(num: number) {
        this._lockNum = num;
    }

    getLockNum() {
        return this._lockNum;
    }

    setSmonNum(num: number) {
        this._sumonNum = num;
    }

    getSumonNum() {
        return this._sumonNum;
    }

    setFrenzyNum(num: number) {
        this._frenzyNum = num;
    }

    getFrenzyNum() {
        return this._frenzyNum;
    }

    /**设置炮台类型 */
    setBatteryType(type: number){
        if(type !== GameDefine.EBatteryType.COMMOM){
            if(type == GameDefine.EBatteryType.BIT || 
                type == GameDefine.EBatteryType.LASER || 
                type == GameDefine.EBatteryType.SWEEPEND ||
                type == GameDefine.EBatteryType.NUKEBOMB){
                this._batteryType = type;
            }
        }else{
            this._batteryType = GameDefine.EBatteryType.COMMOM;
        }

        if (this._batteryType != GameDefine.EBatteryType.COMMOM) {
            if(this._batteryType == GameDefine.EBatteryType.NUKEBOMB || 
                this._batteryType == GameDefine.EBatteryType.BIT){
                this.setIsBankruptcy(false)
            }else{
                this.setIsBankruptcy(false)
                if (this.getIsPlayerSelf()) {
                    this._canSendBankrupt = true
                }
            }
        }
    }

    getBatteryType():number{
        return this._batteryType;
    }

    /**是否允许射击 普通炮台 并且不被功能鱼限制 */
    getIsProHit(): string{
        let allowHit = ""
        this._skillFish.forEach(function(value,key){
            let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(value.fishId)
            if (skillFishInfo.prohibitHit == 1 ) { /** 释放技能期间禁止开炮 0：允许开炮 1：禁止开炮*/
                allowHit = TextConversManager.getInstance().getFishNameById(skillFishInfo.id)[0];
            }
        });

        this._skillWing.forEach(function(value,key){
            let skillWingInfo = GlobalCsvData.getInstance().getWingSkillConfById(value.wingId)
            if (skillWingInfo.disableFire == 1 ) { /** 释放技能期间禁止开炮 0：允许开炮 1：禁止开炮*/
                allowHit =TextConversManager.getInstance().getItemNameById(skillWingInfo.id)[0];
            }
        });

        return allowHit
    }

    /**玩家的炮台id*/
    setBatteryId(id: number) {
        if(id == null || id < 200001) {
            return;
        }
        
        this._batteryId = id;
    }

    getBatteryId():number {
        return this._batteryId;
    }

    /**玩家的翅膀id*/
    setWingId(id: number) {
        this._wingId = id;
    }

    getWingId():number {
        return GlobalCsvData.getInstance().getVipConfById(this._vipLevel)?.wingId;
    }
    
    /**玩家拥有的技能鱼 */
    setFishSkillFishInfo(data:any){
        this._skillFish.set(data.id,data);
        this.setBatteryType(GlobalCsvData.getInstance().getFishSkillConfById(data.fishId).type);//现在每个人只有一个技能鱼信息

        this.setIsBankruptcy(false)
        if(this.getIsPlayerSelf()){
            GameScene.getInstance().showRightBtnPanle(this._skillFish.size || this.bulletMaxNum);
        }
    }
    /**
     * 获取玩家拥有的技能鱼
     * @param id 鱼的唯一id
     */
    getFishSkillFishInfo(id?:number):IFishSkillFishInfo{
        return this._skillFish.get(id);
    }

    /**
     * 获取玩家拥有的技能鱼
     */
    getFishSkillFishInfoMap():Map<number,IFishSkillFishInfo>{
        return this._skillFish;
    }

    /**
     * 大乱斗可以攻击玩家的技能鱼
     */
    getIsFishSkillAttack():Boolean{
        let find = false;
        this._skillFish.forEach((skillFishInfo)=>{
            let fishConf = GlobalCsvData.getInstance().getFishSkillConfById(skillFishInfo.fishId);
            if(fishConf.type != GameDefine.SKILLFISHTYPE.TREASURE_BOWL&&fishConf.type != GameDefine.SKILLFISHTYPE.RICH_TREE
                &&fishConf.type != GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE&&fishConf.type != GameDefine.SKILLFISHTYPE.CYCLONE_FISH&&fishConf.type != GameDefine.SKILLFISHTYPE.BIG_WINNER)
                find = true;
        })

        return find;
    }

    /**
     * 删除玩家拥有的技能鱼
     * @param id 鱼的id
     */
    delFishSkillFishInfo(id:number){
        this._skillFish.delete(id);
        if(this._skillFish.size <= 0 && this.getIsPlayerSelf()){
            if(!GameData.getIsGoldRoom()){
                EventDispatcher.notify(GAME_MSG_TYPE.MSG_GOLDCOIN_CHANGE, this.getPlayCoin());//通知金币变化，是否可以显示跳转房间
            }
            this._canSendBankrupt = true
        }
        if(this.getIsPlayerSelf()){
            GameScene.getInstance().showRightBtnPanle(this._skillFish.size || this.bulletMaxNum);
        }
    }

    /**设置玩家核弹id */
    setNukeBombId(id:number){
        this._nukeBombId = id
    }

    /**获取玩家核弹id */
    getNukeBombId(){
        return this._nukeBombId
    }

    /**设置玩家核弹状态 */
    setNukeBombState(state:number){
        this._bombState = state
    }

    /**获取玩家核弹id */
    getNukeBombState(){
        return this._bombState
    }

    /**设置玩家核弹id */
    setBombNum(bombNum:number){
        this._bombNum = bombNum
        this._bombHitState = []
        for (let index = 0; index < bombNum; index++) {
            this._bombHitState[index] = false
        }
    }

    /**获取玩家核弹id */
    getBombNum(){
        return this._bombNum
    }

    /**设置核弹回收状态 */
    setBombHitState(idx:number){
        if(this._bombHitState.length <= 0){
            for (let index = 0; index < this._bombNum; index++) {
                this._bombHitState[index] = false
            } 
        }

        this._bombHitState[idx] = true
    }

    /**获取核弹回收状态 */
    getBombHitState(){
        return this._bombHitState
    }

    //是否破产
    getIsBankruptcy(){
        return false;
    }

    //暂时金币数为0
    getShortOfMoney(){
        return this._playCoin <= 0
    }

    //设置破产状态
    setIsBankruptcy(value: boolean,bankruptTime:number = 0) {
        if (!value) {
            this._isBankruptcy = value;
            BatteryManager.getInstance().setBatteryBankRupt(this._batteryPos,value,bankruptTime);
        }else{
            if (this._skillFish.size <= 0 && this._skillWing.size <= 0 &&
                this._batteryType == GameDefine.EBatteryType.COMMOM) {
                    if(this._playCoin > 0){
                        return;
                    }
                    this._isBankruptcy = value;
                    BatteryManager.getInstance().setBatteryBankRupt(this._batteryPos,value,bankruptTime);
            }
        }
    }
    
    /**获取翅膀能量 */
    getEnergy(){
        return Number(this._energy);
    }

    //设置翅膀能量
    setEnergy(value: number) {
        let wingSkill = GlobalCsvData.getInstance().getWingSkillConfById(this.getWingId());
        if(!wingSkill || this.getRoomConf().wingMulti <= 0) return;

        this._energy = value;
        let max = this.getRoomConf().wingMulti * wingSkill.energy;
        if(this._energy > max){
            this._energy = max;
        }
    }

    /**技能翅膀 */
    getSkillWing(){
        return this._skillWing;
    }

    /**删除技能翅膀 */
    delSkillWing(wingId:number){
        this._skillWing.delete(wingId);

        if(this._skillWing.size <= 0 && this.getIsPlayerSelf()){
            EventDispatcher.notify(GAME_MSG_TYPE.MSG_GOLDCOIN_CHANGE, this.getPlayCoin());//通知金币变化，是否可以显示跳转房间
            this._canSendBankrupt = true
        }
    }

    //技能翅膀
    setSkillWing(data:IWingSkillInfo) {
        this._skillWing.set(data.wingId,data);

        this.setIsBankruptcy(false)
    }

    //兑换券数量
    setDrawCard(num:number) {
        this._drawCard = num;
    }

    getDrawCard():number{
        return this._drawCard;
    }

    /**
     * 红包动画播放后更新
     * @param num 
     */
     public updateFuka(num :number){
        // this.setFuka(Number(this._fokka) + Number(num));
    }

    //福卡数量
    setFuka(num:number) {
        // this._fokka = MathUtil.goldtoFixed(num);
        // if (this.getIsPlayerSelf()) {
        //     GlobalUserData.getPlayerInfo().fuKa = this._fokka;
        //     EventDispatcher.notify(GAME_MSG_TYPE.MSG_RED_ENVELOPES_CHANGE,this._fokka);
        // }
    }

    getFuka():number{
        return 0;
    }
    
    //称号_
    setTitleId(num:number) {
        // this._titleId = num;
    }

    getTitleId():number{
        return 0;
    }

    /**护盾截止时间 */
    setDefendTime(num:number) {
        this._defendTime = num;
    }
    /**护盾截止时间 */
    getDefendTime():number{
        return this._defendTime;
    }

    /**破产时间 */
    setBankruptTime(num:number) {
        this._bankruptTime = num;
    }

    getBankruptTime():number{
        return this._bankruptTime;
    }

    getBankruptTimeOver():number{
        // let countDownTime = GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType())?.bankruptQuit;
        // if(countDownTime == null||countDownTime == -1){
        //     return -1;
        // };

        // let curTime = new Date(Number(new Date().getTime()) + Number(window["gameData_ctr"].getSystemOffsetMs())).getTime();

        // return Number.parseInt((countDownTime -  (curTime - this.getBankruptTime())/1000) + "");
        return 0;
    }

    /**设置最大字段数 */
    setbulletMaxNum(num: number){
        this.bulletMaxNum = num
        if(this.getIsPlayerSelf()){
            GameScene.getInstance().showRightBtnPanle(this._skillFish.size || this.bulletMaxNum);
        }
    }

    getBulletMaxNum(){
        return this.bulletMaxNum
    }

    /**状态 0忙碌 1正常 2破产 3机器人禁止开炮 */
    setState(state: number){
        // console.log(`${this.getPlayName()} 状态 ${state}  //0忙碌 1正常 2破产 3机器人禁止开炮`)
        this._state = state
    }

    getState(){
        return this._state
    }

    //是否开启自动射击
    getOpenAutoShoot() {
        return this._openAutoShoot;
    }

    setOpenAutoShoot(value: boolean) {
        this._openAutoShoot = value;
    }

     //是否开启长按自动射击
    getOpenAutoTouchShoot() {
        return this._openAutoTouchShoot;
    }

    setOpenAutoTouchShoot(value: boolean) {
        this._openAutoTouchShoot = value;
    }

    //是否选择锁定鱼
    setUserSelfLock(lock: boolean) {
        this._userSelfLock = lock;
    }

    getUserSelfLock() {
        return this._userSelfLock;
    }

    //是否开启锁定
    getIsLocked() {
        return this._isLocked;
    }

    //设置锁定状态
    setIsLocked(value: boolean) {
        this._isLocked = value;
    }

    //获取锁定位置
    getLockShootPos() {
        return this._lockShootPos;
    }

    //设置锁定位置
    setLockShootPos(value: cc.Vec3) {
        // console.log("测试点 设置锁定位置", value);
        this._lockShootPos = value;
    }

    setCanSendBankrupt(sendBankrupt:boolean){
        this._canSendBankrupt = sendBankrupt
    }

    setCanSendFKBankrupt(sendBankrupt:boolean){
        this._canSendFKBankrupt = sendBankrupt
    }

    /**设置炮倍数 */
    setCannon(){
        this.cannon = this.getRoomConf().cannon.split(";");
        for(let i in this.cannon){
            this.cannon[i] -= 0;
        }
    }

    getCannon(){
        if(this.cannon.length <= 0){
            this.setCannon();
        }
        return this.cannon;
    }
    
    changeCannon(){
        this.setCannon();
        if(window["config_ctr"].getFishRoomMsg()?.gunCoefficient){
            let fireLevel = Number(this._playCoin/window["config_ctr"].getFishRoomMsg().gunCoefficient) 
            if(!isNaN(fireLevel)){
                fireLevel = Math.floor(fireLevel/this.cannon[0])
                fireLevel = Math.max(0,fireLevel)
                fireLevel = Math.min(this.cannon.length - 1,fireLevel)

                let changeType = MathUtil.GetRandomNum(0,100);
                if(changeType <= 50){ //不动

                }else if(changeType <= 85){ //保守
                    GameProxy.getInstance().sendDataEvent(ProtoId.CHANGE_MULTI,{multi:this.cannon[fireLevel]-0, playerId:this.getPlayId()});
                }else { //激进
                    GameProxy.getInstance().sendDataEvent(ProtoId.CHANGE_MULTI,{multi:this.cannon[this.cannon.length - 1]-0, playerId:this.getPlayId()});
                }
            }
        }
    }

    //用户上次锁定鱼id
    getLastSelfLockOrdinal() {
        return this._lastSelfLockOrdinal;
    }

    //设置锁定位置
    setLastSelfLockOrdinal(id: any) {
        this._lastSelfLockOrdinal = id;
    }

    setLockFishId(fishId: number) {
        this.lockData.lockedFishOrdinal = fishId;
    }

    //获取被锁鱼的编号
    getLockFishId() {
        return this.lockData.lockedFishOrdinal;
    }

    //获取被锁鱼的Type
    getLockFishType() {
        return this.lockData.lockedFishType;
    };

    //获取被锁鱼的pay
    getLockFishPay() {
        return this.lockData.lockPay;
    };

    initLockData() {
        this.lockData.lockedFishOrdinal = 0;
        this.lockData.lockedFishType = 0;
        this.lockData.lockPay = 0;
    }

    //更新锁定鱼的数据
    refreshLockData(fishOrdinal: number, fishType: number, lockPay: number) {
        this.lockData.lockedFishOrdinal = fishOrdinal;
        this.lockData.lockedFishType = fishType;
        this.lockData.lockPay = lockPay;
    }

    /**机器人获取锁定鱼 */
    getLockFish() {
        let batteryPos = BatteryManager.getInstance().getBatteryPosByType(this.getBatteryPosId());
        let firHeight = BatteryManager.getInstance().getBatteryFirHeightByType(this.getBatteryPosId());
        let fishMap = NormalFishManager.getInstance().getFishMap()

        /**最大值鱼 */
        let choosePay = ()=>{
            let pay = 0
            let fishLock = null;
            for (let key in fishMap) {
                let fish = fishMap[key];
                if (fish.getFishIsLive() && fish.getCalculationLockPos() && MathUtil.dist(fish.getLockPos(), batteryPos) > firHeight) {
                    if (fish.getFishPay() > pay) {
                        pay = fish.getFishPay();
                        fishLock = fish 
                    }
                }
            }

            return fishLock
        }

        /**随机鱼 */
        let chooseRandom = ()=>{
            let _fishMap: { [index: string]: any } = {};
            for (let key in fishMap) {
                let fish = fishMap[key];
                if (fish.getFishIsLive() && fish.getCalculationLockPos() && 
                    MathUtil.dist(fish.getLockPos(), batteryPos) > firHeight) {
                    _fishMap[key] = fish;
                }
            }

            let idx = MathUtil.GetRandomNum(0,Object.keys(_fishMap).length - 1);
            let pay = 0
            for (let key in _fishMap) {
                let fish = _fishMap[key];
                if (pay == idx) {
                    return fish
                }else{
                    pay += 1
                }
            }

            return null
        }

        /**boss鱼 */
        let chooseBoss = ()=>{
            let _fishMap: { [index: string]: any } = {};
            for (let key in fishMap) {
                let fish = fishMap[key];
                let fishConfig = GlobalCsvData.getInstance().getFishInfoById(fish.getFishType())
                if(fishConfig){
                    if ( fishConfig.fishType >= EFishType.ROOM_BOSS && fish.getFishIsLive() && fish.getCalculationLockPos() && MathUtil.dist(fish.getLockPos(), batteryPos) > firHeight) {
                        _fishMap[key] = fish;
                    }
                }
            }

            let idx = MathUtil.GetRandomNum(0,Object.keys(_fishMap).length - 1);
            let pay = 0
            for (let key in _fishMap) {
                let fish = _fishMap[key];
                if (pay == idx) {
                    return fish
                }else{
                    pay += 1
                }
            }

            return null
        }

        let fishLock = null
        let chooseType = MathUtil.GetRandomNum(0,100);
        if(chooseType <= 25){  //随机鱼
            fishLock = chooseRandom()
        }else if(chooseType == 70){ //最大值鱼
            fishLock = choosePay()
        }else{ //boss鱼
            fishLock = chooseBoss()
            if(!fishLock){
                fishLock = choosePay()
            }
        }

        if(fishLock){
            this.refreshLockData(fishLock.getFishOrdinal(), fishLock.getFishType(), fishLock.getFishPay())
        }

        return fishLock
    }

    setItemChange(item:any){
        this.itemChange.push(item);
    }

    delItemChange(id:number,num:any){
        for (let index = 0; index < this.itemChange.length; index++) {
            const element = this.itemChange[index];
            if(element.id == id && element.num == num){
                this.itemChange.splice(index,1);
                break;
            }
        }
    }

    getItemChangeById(id:number):{id:number,num:string}[]{
        let item:{id:number,num:string}[] = [];
        for (let index = 0; index < this.itemChange.length; index++) {
            const element = this.itemChange[index];
            if(element.id == id){
                item.push(element);
            }
        }

        return item;
    }
}