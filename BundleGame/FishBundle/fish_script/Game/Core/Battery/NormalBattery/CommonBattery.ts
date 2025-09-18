import { BatteryManager } from "../BatteryManager";
import { BatteryBetInfo } from "../BatteryInfo/BatteryBetInfo";
import BatterySkillTips from "../BatteryInfo/BatterySkillTips";
import { EBatteryState, FireInfo, IBattery, IFishInfo, IFishPath, IFishPointPath } from "../../../Define/GameInterface";
import Player from "../../Player/Player";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH, ROOM_ID } from "../../../../Data/GlobalDefine";
import BulletManager from "../../Bullet/BulletManager";
import MathUtil from "../../../../Utils/MathUtils";
import { LineNode } from "../../Bullet/NormalBullet/LineNode";
import GameData from "../../Player/GameData";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import FishPathManager from "../../../Resource/FishPathManager";
import SkillManager from "../../../Skill/SkillManger";
import { GameScene } from "../../../GameScene";
import PopupManager from "../../../../Manager/PopupManager";
import GlobalUserData from "../../../../Data/GlobalUserData";
import { getTimeFormatDay } from "../../../../Utils/TimeUtil";
import { ProtoId } from "../../../../Config/ProtoMsgTypefish";
import { GameProxy } from "../../../GameProxy";
import AudioManager from "../../../../Manager/AudioManager";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import { NormalFishManager } from "../../Fish/NormalFishManager";
import ChatFood from "../PalyerInfo/ChatFood";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import { i18nMgr } from "../../../../i18n/i18nMgr";


const { ccclass, property } = cc._decorator;

@ccclass()
export default class CommonBattery extends cc.Component implements IBattery {
    //炮台节点
    @property(cc.Node)
    batteryComp: cc.Node = null;

    //炮台节点
    @property(cc.Node)
    wing: cc.Node = null;

    //锁定线的 父节点
    @property(cc.Node)
    lockLineParent: cc.Node = null;

    //炮台底座
    @property(cc.Node)
    batteryBg: cc.Node = null;

    //召唤标志
    @property(cc.Node)
    summonFlag: cc.Node = null;

    //锁定标志
    @property(cc.Node)
    lockFlagComp: cc.Node = null;

    //光棱标志
    @property(cc.Node)
    franzyFlagComp: cc.Node = null;

    //冰冻标志
    @property(cc.Node)
    frozenFlagComp: cc.Node = null;

    //炮倍数
    @property(cc.Label)
    currBetlvLabel: cc.Label = null;

    //选择倍数信息
    @property(cc.Node)
    betlnfo: (cc.Node) = null;

    //释放技能提示
    @property(cc.Node)     //技能icon
    skillTip: cc.Node = null;

    //光棱光灵
    @property(cc.Prefab)
    lightLinePrefab: cc.Prefab = null;
 
    //光灵受击动画
    @property(cc.Prefab)
    hitEffectPrefab: cc.Prefab = null;

    //提示我玩家标志
    @property(cc.Node)
    tipsSelf: cc.Node = null;

    /**提示破产 */
    @property(cc.Node)
    broke:cc.Node = null;
    /**发财金 */
    @property(cc.Node)
    facai:cc.Node = null;

    /**技能翅膀进度 */
    @property(cc.Sprite)
    wingProgress: cc.Sprite = null;
    /**技能翅膀进度满了 */
    @property(cc.Node)
    wingProgress1: cc.Node = null;
    
    /**翅膀释放技能位置 */
    @property(cc.Node)
    skillPos:cc.Node = null;

    /**大乱斗称号特效 */
    @property(sp.Skeleton)
    titleEffect:sp.Skeleton = null;

    /**护盾 */
    @property(sp.Skeleton)
    shield:sp.Skeleton = null;

    /**狂暴发射 */
    @property(sp.Skeleton)
    LineShoot:sp.Skeleton = null;

    /**狂暴底座资源 */
    @property(sp.SkeletonData)
    FrenzyFlagL:sp.SkeletonData[] = [];
    /**狂暴发射资源 */
    @property(sp.SkeletonData)
    LineShootL:sp.SkeletonData[] = [];
    /**狂暴受击资源 */
    @property(sp.SkeletonData)
    LightHItL:sp.SkeletonData[] = [];
    /**退出倒计时 */
    @property(cc.Node)
    outCountDown:cc.Node = null;

    /**自动开炮 */
    @property(cc.Node)
    autoButton:cc.Node = null;
    /**自动开炮关闭 */
    @property(cc.Node)
    autoButtonClose:cc.Node = null;
    /**炮台倍数选择 */
    @property(cc.Node)
    beishuChoose:cc.Node = null;
    /**破产倒计时 */
    @property(cc.Node)
    brokeCutTime:cc.Node = null;
    /**破产点击领取 */
    @property(cc.Node)
    brokeLinqu:cc.Node = null;
    /**破产发财金倒计时 */
    @property(cc.Node)
    brokefcjdjs:cc.Node = null;

    @property(cc.Prefab)
    checkPlayerInfoPrefab: cc.Prefab = null;
    @property(cc.Prefab)
    checkPlayerInfoOtherPrefab: cc.Prefab = null;
    @property(cc.Prefab)
    ChatFoodPrefab: cc.Prefab = null;
    @property(cc.Node)
    shiledBtn: cc.Node = null;

    //玩家
    player: Player = null;

    /**玩家基础信息 */
    checkPlayerInfo: cc.Node = null;
    /**玩家请求美食 */
    chatFood: cc.Node = null;

    state: EBatteryState = EBatteryState.NONE;

    //初始位置
    private originPos: cc.Vec3 = cc.v3(0, 0);
    private summonOriginPos: cc.Vec3 = cc.v3(0, 0);

    private batteryFirHeight: number = 0;
    private lockTime: number = 0;
    private frenzyTime: number = 0;

    private bankruptTime:number = 0;
    private bankruptTimeTimer:any = null;

    private ctrlTween:cc.Tween = null;
    private paoBoneNodePos:cc.Vec3[] = [];

    private gameText:cc.Node = null;
    private objTween:cc.Tween = null;
    private wingTween:cc.Tween = null;
    private selfTween:cc.Tween = null;

    private stopPopShop:boolean = false;
    private lightLevel:number = 1;

    private countDownFun:Function = null;
    private shieldTime:number = 60;

    onLoad() {
        this.franzyFlagComp.active = false
        this.lockFlagComp.active = false
        this.frozenFlagComp.active = false
        this.summonFlag.active = true
        this.summonFlag.opacity = 0
        this.betlnfo.active = true
        this.skillTip.active = true
        this.currBetlvLabel.node.parent.active = true
        this.node.active = false
        this.originPos = this.batteryComp.position;
        this.summonOriginPos = this.summonFlag.position
        this.lockLineParent.position = this.batteryComp.position
        this.franzyFlagComp.position = this.batteryComp.position
        this.tipsSelf.active = false
        this.broke.active = false
        this.facai.active = false
        this.paoBoneNodePos = []
        this.shieldTime = 0;

        this.wingProgress.node.on("click",this.requestUseSkillWing,this);
        this.shiledBtn.on("click",this.requestUseShield,this);
        this.initI18n();
    }

    initI18n(){
        this.autoButton.getComponent(i18nSprite).setI18nPath(RES_PATH.BATTERY_AUTOFIRE);
        this.autoButtonClose.getComponent(i18nSprite).setI18nPath(RES_PATH.BATTERY_AUTOFIRECLOSE);
        this.beishuChoose.getComponent(i18nSprite).setI18nPath(RES_PATH.BATTERY_BEISHUCHOOSE);
        this.brokeCutTime.getComponent(i18nSprite).setI18nPath(RES_PATH.BATTERY_BROKENCUTTIME);
        this.brokeLinqu.getComponent(i18nSprite).setI18nPath(RES_PATH.BATTERY_BROKENLINQU);
        this.brokefcjdjs.getComponent(i18nSprite).setI18nPath(RES_PATH.BATTERY_BROKENFCJDJS);
        this.broke.getComponent(i18nSprite).setI18nPath(RES_PATH.BATTERY_BROKEN);
        this.tipsSelf.getChildByName("mine").getComponent(i18nSprite).setI18nPath(RES_PATH.BATTERY_NZZL);
        if(i18nMgr.getLanguage() == "en"){
            this.outCountDown.getChildByName("time").x += 70;
        }
    }

    start(){
        this.lockFlagComp.getComponent(cc.Animation).play("LockAnim");
        this.createLightEffect()
        // console.log("测试点 start 111  ");
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, this.response, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_SHOP_BUY,this.response,this);
        EventDispatcher.register(GAME_MSG_TYPE.MSG_GOLDCOIN_CHANGE, this.response, this);
        // console.log("测试点 start 222  ");
    }

    onDestroy() {
        // console.log("测试点 onDestroy 111  ");
        this.selfTween?.stop()
        this.ctrlTween?.stop()
        this.objTween?.stop();
        this.bankruptTimeTimer && clearInterval(this.bankruptTimeTimer)
        this.removeGameText();
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_SHOP_BUY, this);
        EventDispatcher.remove(GAME_MSG_TYPE.MSG_GOLDCOIN_CHANGE, this);
        // console.log("测试点 onDestroy 222  ");
    }
    onEnable(): void {
        cc.game.on("flushBattery", this.flushBattery, this);
    }
    onDisable(): void {
        cc.game.off("flushBattery", this.flushBattery, this); 
    }
    response(eventName:string,data:any){
        if (eventName == GAME_MSG_TYPE.EVENT_SHOP_BUY) {
            this.stopPopShop = true
        }else if (eventName == GAME_MSG_TYPE.EVENT_CLICK_START){
            if(this.player.getIsPlayerSelf()){
                this.betlnfo.getComponent(BatteryBetInfo).setPanelIn()
            }
        }else if (eventName == GAME_MSG_TYPE.MSG_GOLDCOIN_CHANGE){
            if(this.player.getPlayCoin() > 0){
                this.facai.active = false;
            }
        }
    }

    setBatteryDegree(degree: number): void {
        let lightNode = this.lockLineParent.getChildByName("LightNode");
        
        if(cc.isValid(lightNode) && lightNode.active){
            this.wing.angle = -degree*15/90;
            if(this.player.getPlayId() == window["net_ctr"].getPlayId()){
                //自己
                lightNode.opacity = 255;
            }else{
                //别人
                lightNode.opacity = 100;
            }
        }else{
            let obj = {a:this.wing.angle}
            this.objTween?.stop()
            this.objTween =  cc.tween(obj)
                .to(0.3, { a: -degree*15/90} ,{progress : (start:any, end:any, current:any, t:any) => {
                        this.wing.angle = start + (end - start) * t;
                    }})
            .start()
        }

        this.batteryComp.angle = -degree;
        this.lockLineParent.angle = -degree;
    }

    //获得炮台精灵的位置
    getBatteryPos(): cc.Vec3 {
        let tempWorldPos = this.node.getChildByName("Ctrl").convertToWorldSpaceAR(this.originPos);
        let pos = cc.v3(this.node.parent.convertToNodeSpaceAR(tempWorldPos));
        return pos;
    }

    //获取炮口垂直高度
    getBatteryFirHeight(): number {
        return this.batteryFirHeight;
    }


    refreshBatteryRes(id: number = 0) {
        return new Promise((resolve, rejcet) => {
            this.player.setBatteryId(id);
            let batteryConf = window["config_ctr"].getBatteryConfById(id)
            if (batteryConf) {
                var _scale = batteryConf.scale/100;
                console.log("炮台大小 ", _scale);
                this.batteryComp.scale = _scale;
                let skeleton = this.batteryComp.getComponent(sp.Skeleton);
                let _gunUrl = "gun_" + id;
                console.log("炮台spine资源 ", _gunUrl);
                window["AssetsUtil"].loadBundleSpine("FishBundle", _gunUrl, function(asset: sp.SkeletonData){
                    if (cc.isValid(this.node)) {
                        skeleton.skeletonData = asset;
                        skeleton.setAnimation(0, "standby", true);
                        this.shiledBtn.setPosition(this.batteryComp.x + (this.batteryComp.width/2 * this.batteryComp.scale) + 20,this.batteryComp.y + (this.batteryComp.height/2 * this.batteryComp.scale) + 25);
                        this.analysisPaoBones()
                        resolve(true);
                    }else{
                        console.log("节点无效 ， 炮台spine加载失败");
                    }
                }.bind(this));
            }else{
                rejcet("");
            }
        })
    }

    //计算骨骼节点
    analysisPaoBones(){
        this.paoBoneNodePos = []
        let idx = 1
        while(true){
            let boneName = "pao_" + idx
            let boneNode = this.batteryComp.getComponent(sp.Skeleton).findBone(boneName);
            if (boneNode) {
                this.paoBoneNodePos.push(cc.v3(boneNode.x, boneNode.y))
                idx++
            }else{
                break
            }
        }
    }
    flushBattery(playId: any){
        if(playId){

        }
    }
    async setPlayer(player: Player) {
        this.player = player;
        if(this.player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
        let gunHeight = 0
        let batteryConf = window["config_ctr"].getBatteryConfById(this.player.getBatteryId())
        if (batteryConf) {
            gunHeight = batteryConf.gunHeight
        }
        this.batteryFirHeight = (this.batteryComp.getContentSize().height*0.5 + gunHeight)*this.batteryComp.scale;
        // this.lightLevel = GlobalCsvData.getInstance().getVipConfById(player.getVipLevel()).furiousLv;

        this.updateLightLv();

        if(this.player.getIsPlayerSelf() && GameData.getIsBigFight()){
            this.shiledBtn.active = true;
            this.updateShieldNum();
        }else{
            this.shiledBtn.active = false;
        }
        this.betlnfo.getComponent(BatteryBetInfo).setPlayer(player);
    }

    getPlayer():Player{
        return this.player;
    }

    showbetlnfo(){
        this.node.active = true
        if (this.player.getIsPlayerSelf()) {  //自己把炮倍加减显示 
            this.betlnfo.active = true
            this.tipsSelf.active = true
        }
        else{
            this.betlnfo.active = false

            if(window["net_ctr"].getRoomType() == ROOM_ID.FK_BIG_FIGHT){
                 this.player.setIsBankruptcy( this.player.getPlayCoin() <= 0 ||  this.player.getFuka() <= 0,0);
            }else{
                 this.player.setIsBankruptcy( this.player.getPlayCoin() <= 0 ,0);//其他人初始化设置是否破产
            }
        }
    }

    shootBullet(fireInfo: FireInfo, isWeapon: boolean = false, shortOfMoney:boolean = false): void {
        if (!shortOfMoney) {
            let chips = 0;
            let bulletLevel = 0;
            BulletManager.getInstance().creatBullet().then((bullet)=>{
                let shootInfo = {
                    shootPos: fireInfo.firePos,
                    slope: fireInfo.slope,
                    direction: fireInfo.direction,
                    bulletLevel: bulletLevel,
                    chips: chips,
                    userId: this.player.getPlayId(),
                    isRobot: this.player.getAsRobot(),
                    fishId: fireInfo.fishId,
                    bulletId: fireInfo.bulletId,
                    lockFishId: fireInfo.lockFishId,
                    lockFish: fireInfo.lockFish,
                    scale: this.batteryComp.scale,
                    paokouPos : this.paoBoneNodePos
                };

                bullet.shoot(shootInfo, isWeapon);
            });
        }else{
            //金币不足

        }

        if(!this.selfTween){
            this.selfTween = cc.tween(this.tipsSelf)
            .delay(2.0)
            .to(0.5,{opacity:0} )
            .start();
        }

        if (!isWeapon) { //光棱状态
            let skeleton = this.batteryComp.getComponent(sp.Skeleton)
            let spineData: any = skeleton.skeletonData;
            let durtion = spineData._skeletonCache.animations[0].duration;
            skeleton.setAnimation(0, "fire", false);

            skeleton.setTrackCompleteListener(skeleton.getCurrent(0),(trackEntry:any, loopCount:any) => {
                skeleton.setAnimation(0, "standby", true);
            });

            let batteryConf = window["config_ctr"].getBatteryConfById(this.player.getBatteryId())
            if (batteryConf) {
                let shootSpeed = 1/batteryConf.fireSpeed
                if (isWeapon) { //光棱
                    shootSpeed = 1/batteryConf.fireViolent
                }
                skeleton.timeScale = durtion/shootSpeed
            }
        }
    }

    //切换了标签页 后台的时候 或者 断线回来 或者 刷新可能换了人
    refreshBattery(player: any): void {
        this.setPlayer(player);
    }

    setCurrBetLv(betlv: number) {
        this.player.setBetChips(betlv);
        // console.log("测试点 setCurrBetLv ", betlv);
        this.currBetlvLabel.string = betlv + "";
        if(this.player.getIsPlayerSelf()){
            this.betlnfo.getComponent(BatteryBetInfo).setChooseBetlv(betlv);
        }
        let cannon = this.player.getCannon();
        let idx = cannon.indexOf(betlv);
        if(idx < 0){
            idx = 0;
        }
        var _battery = this.player.getRoomConf().battery;
        if(!_battery){
            _battery = "";
        }
        var _batteryList = _battery.split(";");
        var _batteryMsg = _batteryList[idx];
        if(!_batteryMsg){
            _batteryMsg = "";
        }
        var _batteryId = _batteryMsg.split("|")[0];
        var _wingId = _batteryMsg.split("|")[1];
        if(!_batteryId){
            _batteryId = 202001;
            _wingId = 203104;
        }
        this.refreshBatteryRes(_batteryId);
        this.refreshWingRes(_wingId);
        this.showbetlnfo();
    }

    setChatFood(chatData:any){
        if (cc.isValid(this.chatFood)) {
            this.chatFood.getComponent(ChatFood).setInfo(chatData.context,this.skillTip.scaleY)
        }else{
            this.chatFood = cc.instantiate(this.ChatFoodPrefab);
            this.node.addChild(this.chatFood)
            this.chatFood.position = cc.v3(0,226)
            this.chatFood.setScale(1, this.skillTip.scaleY);
            this.chatFood.getComponent(ChatFood).setInfo(chatData.context,this.skillTip.scaleY)
        }
    }

    //创建光棱光节点
    createLightEffect() {
        //创建光凌
        // console.log("测试点 创建光棱光节点");
        let LightNode = cc.instantiate(this.lightLinePrefab);
        // console.log("测试点 创建光棱光节点 111 ");
        this.lockLineParent.addChild(LightNode);
        // console.log("测试点 创建光棱光节点 222 ");
        let LineShoot = this.lockLineParent.getChildByName("LineShoot")
        // console.log("测试点 创建光棱光节点 333 ");
        LineShoot.position = cc.v3(LineShoot.position.x,this.batteryFirHeight + 20)
        // console.log("测试点 创建光棱光节点 444 ");
        LineShoot.active = false;
        LightNode.setPosition(0, LineShoot.position.y);
        LightNode.zIndex = LineShoot.zIndex - 1;
        // console.log("测试点 创建光棱光节点 555 ");
        let lightLineComp = LightNode.getComponent(LineNode);
        lightLineComp.node.angle = 90;
        lightLineComp.initData(this.getBatteryPos(), LineShoot.position.y, this.player);
        // console.log("测试点 创建光棱光节点 666 ");
        //创建受击动画
        let LightHitEffect = cc.instantiate(this.hitEffectPrefab);
        // console.log("测试点 创建光棱光节点 777 ");
        this.lockLineParent.addChild(LightHitEffect);
        // console.log("测试点 创建光棱光节点 888 ");
        
        this.updateLightLv();

        // console.log("测试点 创建光棱光节点 999 ");
        LightHitEffect.active = false;
        LightHitEffect.zIndex = LineShoot.zIndex;
    }

    updateLightLv(){
        let lightNode = this.lockLineParent.getChildByName("LightNode");
        if(cc.isValid(lightNode)){
            lightNode.getComponent(LineNode).setLightLevel(this.lightLevel);
            let LightHitEffect = this.lockLineParent.getChildByName("LightHitEffect");
            LightHitEffect.getComponent(sp.Skeleton).skeletonData = this.LightHItL[this.lightLevel - 1];
            let skeleton = LightHitEffect.getComponent(sp.Skeleton)
            let track = skeleton.setAnimation(0, "animation", true);
            if (track) {
                // 注册动画的结束回调
                skeleton.setTrackCompleteListener(track,() => {
                    LightHitEffect.angle = MathUtil.GetRandomNum(0,360)
                });
            }

            this.franzyFlagComp.getComponent(sp.Skeleton).skeletonData = this.FrenzyFlagL[this.lightLevel - 1];
            this.franzyFlagComp.getComponent(sp.Skeleton).setAnimation(0,"animation",true);
            
            this.LineShoot.skeletonData = this.LineShootL[this.lightLevel - 1];
        }
    }

    setLockLineShow(amiPos: cc.Vec3) {
        let lightNode = this.lockLineParent.getChildByName("LightNode");
        let LightHitEffect = this.lockLineParent.getChildByName("LightHitEffect");
        if(this.player.getIsPlayerSelf()){
            // console.log("测试点 setLockLineShow amiPos 111", amiPos);
        }
        if (lightNode) {
            let lightComp = lightNode.getComponent(LineNode);
            if (amiPos) {
                lightComp.setLineLength(amiPos);
                LightHitEffect.setPosition(0, lightComp.getWidth() + this.LineShoot.node.position.y);

                lightNode.active = true;
                LightHitEffect.active = true;
                this.LineShoot.node.active = true;
                this.LineShoot.setAnimation(0,"animation",true);
                if(this.player.getIsPlayerSelf()){
                    SkillManager.getInstance().startFrenzyAudio();
                }
            }else{
                // lightComp.setLineLength();

                lightNode.active = false;
                LightHitEffect.active = false;
                this.LineShoot.node.active = false;
                if(this.player.getIsPlayerSelf()){
                    SkillManager.getInstance().stopFrenzyAudio();    
                }
            }
        }
    }

    /**设置破产状态 */
    setBankruptcy(bankRupt:boolean,bankruptTime:number){

    }

    /**显示破产倒计时 */
    showOutCountDown(){
        return;
        let countDownTime = window["config_ctr"].getFishRoomMsg()?.bankruptQuit;
        if(countDownTime == null||countDownTime == -1) return;

        if(this.broke.active){
            this.outCountDown.active = true;
            if(this.player.getBatteryPosId() > 1){
                this.outCountDown.scaleY = -1;
            }

            this.unschedule(this.countDownFun);
            this.countDownFun = ()=>{
                if(cc.isValid(this.node)){
                    let countDown = this.player.getBankruptTimeOver();
                    this.outCountDown.name = countDown + "";
                    this.outCountDown.getChildByName("time").getComponent(cc.Label).string = countDown +"";
                    if(countDown <= 0){
                        this.outCountDown.active = false;
                        this.unschedule(this.countDownFun);
                        return;
                    }
                }else{
                    this.unschedule(this.countDownFun);
                }
            }
            this.countDownFun();
            this.schedule(this.countDownFun,1);
        }else{
            this.unschedule(this.countDownFun);
            this.outCountDown.active = false;
        }
    }

    async bankRuptPopWin(callback?:Function){

    }

    caculateEndTime(bankruptTime:number){
        this.bankruptTime = Math.floor((bankruptTime - (Number(new Date().getTime()) + Number(window["gameData_ctr"].getSystemOffsetMs())))/1000)
        if (this.bankruptTime <= 0) {
            this.facai.getChildByName("djlq").active = true
            this.facai.getChildByName("djs").active = false
        }else{
            this.facai.getChildByName("djs").getChildByName("time").getComponent(cc.Label).string = getTimeFormatDay(this.bankruptTime)
            this.bankruptTimeTimer && clearInterval(this.bankruptTimeTimer)
            this.bankruptTimeTimer = setInterval(() => {
                this.bankruptTime = Math.floor((bankruptTime - (Number(new Date().getTime()) + Number(window["gameData_ctr"].getSystemOffsetMs())))/1000)
                this.facai.getChildByName("djs").getChildByName("time").getComponent(cc.Label).string = getTimeFormatDay(this.bankruptTime)
                if (this.bankruptTime <= 0) {
                    this.bankruptTime = 0

                    this.facai.getChildByName("djlq").active = true
                    this.facai.getChildByName("djs").active = false
                    clearInterval(this.bankruptTimeTimer)
                }
            },1000);
        }
    }

    /**领取破产奖励 */
    getBankruptPrize(){
        if(!PopupManager.getInstance().checkInterval(false,500)) return;

        if (this.facai.getChildByName("djs").active) {
            this.bankRuptPopWin()
        }else{
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_click_facaijin,true);

            // console.log("破产领取奖励")
            let rewardObj = {
                type: 1, //0-获取数据 1-领取
            } 
            GameProxy.getInstance().sendDataEvent(ProtoId.USER_PALYER_BANK_RUPT,rewardObj);
            this.facai.active = false;
        }
    }

    updateShieldNum(){
        this.shiledBtn.getChildByName("shieldNum").getComponent(cc.Label).string = GlobalUserData.getItemInfo(PLAYER_INFO_ITEM.SHIELD).num + "";
    }
/////////////////////////////////////////////////////////////////////////////////////
//更新技能状态
/////////////////////////////////////////////////////////////////////////////////////

    //设置锁定标识
    setBatteryFlag(type: any, time: number = 0,flag: boolean = false, action: boolean = false,fishInfo: IFishInfo = null,callBack:Function = null) {
        if (action) {
            this.skillTip.getComponent(BatterySkillTips).startAction(this.node.getChildByName("Ctrl").position,type);
        }
        
        // if (type == PLAYER_INFO_ITEM.LOCK) {          //锁定
        //     this.lockFlagComp.active = flag;
        //     this.lockTime = time;
        // } else 
        if (type == PLAYER_INFO_ITEM.FRENZY || type == PLAYER_INFO_ITEM.LOCK) {  //光棱
            if(!flag){
                if(this.player.getLockTime() > 0){
                    return;
                }
            }
            this.frenzyTime = time;
            this.franzyFlagComp.active = flag
            this.franzyFlagComp.getComponent(sp.Skeleton).setAnimation(0, "animation", true);
            // if(flag){
            //     this.lockFlagComp.active = false;
            // }else{
            //     if(this.player.getLockTime() > 0){
            //         this.lockFlagComp.active = true;
            //     }
            // }
        } else if (type == PLAYER_INFO_ITEM.FROZEN) {  //冰冻
            this.frozenFlagComp.active = flag
            this.frozenFlagComp.getComponent(sp.Skeleton).setAnimation(0, "animation", false);
        } else if (type == PLAYER_INFO_ITEM.SUMMON) {  //召唤
            this.startSummonAction(fishInfo,callBack)
        }
    }

    /** 解析鱼线 创建是异步 创建完成前播放死亡出问题*/
    analysisPathAllPoints(fishInfo: IFishInfo):cc.Vec3 {
        let pathId = fishInfo.pathId;
        
        let fishPathObj: IFishPath = null;
        let fishPointPath: IFishPointPath = null;
        if (fishInfo.route != undefined) {  //召唤鱼是服务器下发鱼线
            fishPathObj = FishPathManager.getInstance().parseCustomPath(fishInfo);
            if (fishPathObj == null) return;
            fishPointPath = FishPathManager.getInstance().generatePathPoints(pathId, fishPathObj.pathArray, false);
        } 
        let pathAllPoints = fishPointPath.pathAllPoints;
        let pos:cc.Vec3 = cc.v3(0,0)
        if (GameScene.getInstance().getPlayerSelf()?.getPlayerPosId() > 1) {
            pos = cc.v3(pathAllPoints[0].x, cc.view.getDesignResolutionSize().height - pathAllPoints[0].y);
        }else{
            pos = pathAllPoints[0]
        }
        return NormalFishManager.getInstance().node.convertToWorldSpaceAR(pos)
    }

    //召唤鱼
    startSummonAction(fishInfo: IFishInfo,callBack:Function) {
        let summonFlag = cc.instantiate(this.summonFlag)
        summonFlag.position = this.summonOriginPos
        summonFlag.scale = 0.1
        summonFlag.parent = this.summonFlag.parent

        let poins = this.analysisPathAllPoints(fishInfo);
        let _pos = cc.v3(this.summonFlag.parent.convertToNodeSpaceAR(poins));
        let moveTo = cc.tween().to(0.45, { position: _pos });
        let fadeIn = cc.tween().to(0.45, { opacity: 255 });
        let scaleBig = cc.tween().to(0.45, { scale: 1 });

        let scaleToSmall = cc.tween().to(0.15, { scale: 0.1 });
        let fadeOut = cc.tween().to(0.15, { opacity: 0 });

        cc.tween(summonFlag).parallel(moveTo, fadeIn,scaleBig).delay(0.1).parallel(scaleToSmall, fadeOut).call(() => {
            if(cc.isValid(summonFlag)){
                summonFlag.destroy()
                callBack()
            }
        }).start();
    }

    //锁定更新
    proLockUpdate(dt: number){
        // console.log("测试点 锁定更新");
        // if (this.lockTime > 0) {
        //     this.lockTime -= dt;
        //     if (this.lockTime <= 0) {
        //         this.lockTime = 0;
        //         EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_LOCK_END, { playId: this.player.getPlayId(), type: PLAYER_INFO_ITEM.LOCK });
        //     }
        // }
    }

    //光棱更新
    proFrenzyUpdate(dt: number){
        // console.log("测试点 光棱更新");
        // if (this.frenzyTime > 0) {
        //     this.frenzyTime -= dt;
        //     if (this.frenzyTime <= 0) {
        //         this.frenzyTime = 0;
        //         EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_FRENZY_END, { playId: this.player.getPlayId(), type: PLAYER_INFO_ITEM.FRENZY });
        //     }
        // }
    }

    update(dt: number) {
       this.proLockUpdate(dt)
       this.proFrenzyUpdate(dt)
    }

    showBackpackUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        if(this.player.getIsPlayerSelf()){
            if(GlobalUserData.getGuidanceComplete()){
                PopupManager.getInstance().showBackpackUI();
            }
        }else{
            this.showCheckBasicInfo()
        }
    }

    /**鸿福巨奖其他玩家看到的文字 */
    loadGameText(){
        let batteryPos = BatteryManager.getInstance().batteryPosArray[this.player.getBatteryPosId()];
        let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
        this.player.getBatteryPosId() > 1 ? pos.y -=  180 : pos.y +=  180;
        i18nMgr._getSprite(RES_PATH.GAME_SCENE_HONGFU_TEXT, (spriteFrame) => {
            if(cc.isValid(this.node) && spriteFrame && cc.isValid(BatteryManager.getInstance().node)){
                this.gameText = new cc.Node();
                this.gameText.addComponent(cc.Sprite);
                this.gameText.getComponent(cc.Sprite).spriteFrame = spriteFrame;
                BatteryManager.getInstance().node.addChild(this.gameText);
                this.gameText.setPosition(pos);
            }
        });
    }

    removeGameText(){
        this.gameText?.destroy();
    }

    getGameText():cc.Node{
        return this.gameText;
    }

    refreshWingRes(id: number = 0) {
        // console.log("测试点 翅膀设置 refreshWingRes");
        if(id == null || id <= 0){
            this.wing.active = false;
            return;
        } 
        
        let skeleton = this.wing.getComponent(sp.Skeleton)
        this.wing.active = false;

        window["AssetsUtil"].loadBundleSpine("FishBundle", RES_PATH.WING_SPINE.replace(/%d/g,id+""), function(asset: sp.SkeletonData){
            if (cc.isValid(this.node)) {
                this.wing.active = true;
                skeleton.skeletonData = asset;
                skeleton.setAnimation(0, "animation", true);
            }
        }.bind(this));

        let wingSkill = GlobalCsvData.getInstance().getWingSkillConfById(this.player.getWingId());
        if(!wingSkill){//不是技能翅膀
            this.wingProgress.fillRange = 0;
            this.wingTween?.stop();
            this.wingTween = null;
            this.wingProgress1.opacity = 0;
            return
        }else{
            window["AssetsUtil"].loadBundleImg("FishBundle", this.player.getWingId(), null, function(asset: cc.SpriteFrame){
                if (cc.isValid(this.node)) {
                    this.wingProgress.spriteFrame = asset;
                    this.wingProgress1.getComponent(cc.Sprite).spriteFrame = asset;
                }
            }.bind(this));
        }

        this.updateWingEnergy();
    }

    updateWingEnergy(){
        return;
        let wingSkill = GlobalCsvData.getInstance().getWingSkillConfById(this.player.getWingId());
        if(!wingSkill){//不是技能翅膀
            this.wingProgress.fillRange = 0;
            this.wingTween?.stop();
            this.wingTween = null;
            this.wingProgress1.opacity = 0;
            return
        }

        this.wingProgress.fillRange = this.player.getEnergy()/(GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType()).wingMulti * wingSkill.energy);//7200 能量系数
        if(this.wingProgress.fillRange >= 1){
            if(this.wingTween) return;
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chibang_jimannuqi,false);

            this.wingTween = cc.tween(this.wingProgress1)
                .repeatForever(
                    cc.tween().to(0.5 , { opacity : 255 })
                        .to(0.5 , { opacity : 0 })
                )
                .start();
        }else{
            this.wingTween?.stop();
            this.wingTween = null;
            this.wingProgress1.opacity = 0;
        }
    }

    requestUseSkillWing(){
        // if(GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType()).wingMulti > 0 && this.wingProgress.fillRange >= 1 && this.player.getIsPlayerSelf()&&!this.player.getSkillWing().get(this.player.getWingId())){
        //     GameProxy.getInstance().useSkillWing();
        // }
    }
    
    requestUseShield(){
        if(!PopupManager.getInstance().checkInterval(true,500)) return;

        if(GlobalUserData.getItemInfo(PLAYER_INFO_ITEM.SHIELD).num <= 0){
            PopupManager.getInstance().showRevengeGiftUI(null);
            return;
        } 

        let curDate = Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs());
        let lastTime = curDate - this.player.getDefendTime();
        if(lastTime < 0){
            // PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_useshield").replace("%s",Math.ceil(-lastTime/1000) + ""))
        }else{
            GameProxy.getInstance().sendDataEvent(ProtoId.FISH_USE_DEFEND, this.player.getPlayId());
        }
    }

    useWingSkill(){
        let wingSpine = this.wing.getComponent(sp.Skeleton);
        wingSpine.setAnimation(0, "skill", false);
        wingSpine.setCompleteListener((trackEntry) => {
            let animationName = trackEntry.animation ? trackEntry.animation.name : "";
            if(animationName == "skill"){
                wingSpine.setAnimation(0, "animation", true);
            }
        })
    }

    getUseSkillWingPos(){
        return this.wing.convertToWorldSpaceAR(this.skillPos.position);
    }

    refreshTitleRes(id: number = 0,isFrist:boolean = false) {
        if(!id || id <= 0){
            return ;
        }

        if(this.player.getBatteryPosId() > 1){
            this.titleEffect.node.scaleY = -1;
        }

        let showAnima = ()=>{
            let delayTime = 0;
            if(isFrist){
                delayTime = 0.5;
            }

            cc.tween(this.titleEffect.node)
                .delay(delayTime)
                .call(()=>{
                    this.titleEffect.node.active = true;

                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_xzh_zhanxian,true);
                    
                    this.titleEffect.setAnimation(0,"appear",false);
                    this.titleEffect.setCompleteListener((trackEntry) => {
                        let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                        if(animationName == "appear"){
                            this.titleEffect.setAnimation(0,"loop",true);
                            cc.tween(this.titleEffect.node)
                                .delay(2)
                                .parallel(
                                    cc.tween(this.titleEffect.node).to(0.3 , { scaleX : 1.1 }),
                                    cc.tween(this.titleEffect.node).to(0.3 , { scaleY : (this.titleEffect.node.scaleY < 0 ? -1.1 : 1.1)}),
                                )
                                .parallel(
                                    cc.tween(this.titleEffect.node).to(0.3 , { scaleX : 0 }),
                                    cc.tween(this.titleEffect.node).to(0.3 , { scaleY : 0 }),
                                )
                                .start();
                        }
                    }); 
                })
                .start();
        }

        i18nMgr._getSpine(RES_PATH.TITLE_SPINE + id,(asset)=>{
            if (asset) {
                if (cc.isValid(this.node)) {
                    this.titleEffect.skeletonData = asset;
                    showAnima();
                }
            } 
        })
    }

    showShake(isLoop:boolean = false){
        if(!cc.isValid(this.batteryComp)) return;

        let animState = this.batteryComp.getComponent(cc.Animation).getAnimationState("BatteryShakeAnim");
        if(animState.isPlaying) return;

        if(isLoop){
            animState.wrapMode = cc.WrapMode.Loop;
        }else{
            animState.wrapMode = cc.WrapMode.Normal;
        }

        this.batteryComp.getComponent(cc.Animation).playAdditive();
    }

    hideShake(){
        this.batteryComp?.getComponent(cc.Animation).stop();
    }

    updateShield(){
        if(!cc.isValid(this.node)) return;

        let curDate = Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs());
        let lastTime = curDate - this.player.getDefendTime();
        if(lastTime >= 0){
            if(this.shield.node.active || this.shield.animation == null){
                this.shiledBtn.getChildByName("time").getComponent(cc.Sprite).fillRange = 0;
                if(this.shield.getCurrent(0) && this.shield.animation != "disappear"){
                    this.shield.setAnimation(0,"disappear",false);
                }
            }
        }else{
            let fillRange = (-lastTime/1000)/this.shieldTime;
            if(fillRange < 0){
                fillRange == 0;
            }
            if(fillRange > 1){
                fillRange == 1;
            }
            this.shiledBtn.getChildByName("time").getComponent(cc.Sprite).fillRange = (-lastTime/1000)/this.shieldTime;

            if(!GameData.isShowGame || this.shield.animation == null) return;
            if(!this.shield.node.active || (this.shield.animation != "appear" && this.shield.animation != "loop")){
                this.shield.node.active = true;

                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hudun_chuxian,true);

                this.shield.setAnimation(0,"appear",false);
                this.shield.setCompleteListener((trackEntry) => {
                    let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                    if(animationName == "appear"){
                        this.shield.setAnimation(0,"loop",true);
                    }else if(animationName == "disappear"){
                        this.shield.node.active = false;
                    }
                })
            }
        }
    }
///////////////////////////////////////////////////////////////////////////
/**操作玩家信息显示 */
///////////////////////////////////////////////////////////////////////////

    showCheckBasicInfo(){
        // BatteryManager.getInstance().hideAllBasicInfo(this);

        // if(this.player.getIsPlayerSelf()){
        //     if (cc.isValid(this.checkPlayerInfo)) {
        //         this.checkPlayerInfo.active = !this.checkPlayerInfo.active
        //         this.checkPlayerInfo.getComponent(CheckPlayerInfo).setPlayerInfo(this.player)
        //     }else{
        //         this.checkPlayerInfo = cc.instantiate(this.checkPlayerInfoPrefab);
        //         this.node.addChild(this.checkPlayerInfo)
        //         this.checkPlayerInfo.position = cc.v3(0,188 + this.checkPlayerInfo.height/2)
        //         this.checkPlayerInfo.setScale(1, this.skillTip.scaleY);
        //         this.checkPlayerInfo.getComponent(CheckPlayerInfo).setPlayerInfo(this.player)
        //     }
        // }else{
        //     if (cc.isValid(this.checkPlayerInfo)) {
        //         this.checkPlayerInfo.active = !this.checkPlayerInfo.active
        //         this.checkPlayerInfo.getComponent(CheckOtherPlayerInfo).setPlayerInfo(this.player)
        //     }else{
        //         this.checkPlayerInfo = cc.instantiate(this.checkPlayerInfoOtherPrefab);
        //         this.node.addChild(this.checkPlayerInfo)
        //         this.checkPlayerInfo.position = cc.v3(0,188 + this.checkPlayerInfo.height/2)
        //         this.checkPlayerInfo.setScale(1, this.skillTip.scaleY);
        //         this.checkPlayerInfo.getComponent(CheckOtherPlayerInfo).setPlayerInfo(this.player)
        //     }
        // }
    }

    hideCheckBasicInfo(){
        if (cc.isValid(this.checkPlayerInfo)) {
            this.checkPlayerInfo.active = false
        }
    }
    
////////////////////////////////////////////////////////////////////////////

    show():Promise<any>{
        return new Promise((resolve)=>{
            this.ctrlTween?.stop()
            this.ctrlTween = cc.tween(this.node.getChildByName("Ctrl"))
            .to(0.3 , { y : 0})
            . call(()=>{
                if(GameScene.getInstance().getPlayerSelf()?.getOpenAutoShoot()){
                    this.betlnfo.getComponent(BatteryBetInfo).openAuto()
                }else{
                    this.betlnfo.getComponent(BatteryBetInfo).hideAuto()
                }
                this.state = EBatteryState.READY;
                resolve(null);
            })
            .start();
        })
    }

    hide():Promise<any>{
        return new Promise((resolve)=>{
            this.ctrlTween?.stop()
            this.ctrlTween = cc.tween(this.node.getChildByName("Ctrl"))
                .to(0.3 , { y : -this.node.getChildByName("Ctrl").height})
                . call(()=>{
                    this.state = EBatteryState.NONE;
                    resolve(null);
                })
                .start();

                this.betlnfo?.getComponent(BatteryBetInfo).hidePaneL();
        })
    }

    quickShow(){
        this.node.getChildByName("Ctrl").position = cc.v3(0,0)
        // if(GameScene.getInstance().getPlayerSelf().getOpenAutoShoot()){
        //     this.betlnfo.getComponent(BatteryBetInfo).openAuto()
        // }else{
        //     this.betlnfo.getComponent(BatteryBetInfo).hideAuto()
        // }
        this.state = EBatteryState.READY;
    }

    quickHide(){
        this.node.getChildByName("Ctrl").position = cc.v3(0,-this.node.getChildByName("Ctrl").height)
        this.state = EBatteryState.NONE;

        this.removeGameText();
        this.hideShake();
    }
}

