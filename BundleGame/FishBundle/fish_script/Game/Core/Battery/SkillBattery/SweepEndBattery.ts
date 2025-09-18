import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import { GameInterface } from "../../../../Utils/Global";
import GameDefine from "../../../Define/GameDefine";
import { EBatteryState, FireInfo, IBattery, IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameProxy } from "../../../GameProxy";
import BulletManager from "../../Bullet/BulletManager";
import { NormalFishManager } from "../../Fish/NormalFishManager";
import SkillFishManager from "../../Fish/SkillFishManager";
import Player from "../../Player/Player";
import { BatteryBetInfo } from "../BatteryInfo/BatteryBetInfo";
import { BatteryManager } from "../BatteryManager";
import CommonBattery from "../NormalBattery/CommonBattery";

const {ccclass, property} = cc._decorator;

@ccclass
export default class SweepEndBattery extends cc.Component implements IBattery {
    player:Player = null;
    originFirePos:cc.Vec2 = null;
    state:EBatteryState = EBatteryState.NONE;
    skillFish:IFishSkillFishInfo = null;
    scheduleCall:Function = null;
    batteryRotation:number = 0;

    time:number = 0;
    
    @property(cc.Node)
    battery_Effect:cc.Node = null;
    @property(cc.Node)
    SweepEndUI:cc.Node = null;
    @property(cc.Node)
    battery:cc.Node = null;
    /**秒 */
    @property(cc.Label)
    time_m:cc.Label = null;
    /**毫秒 */
    @property(cc.Label)
    time_h:cc.Label = null;
    /**倍数 */
    @property(cc.Label)
    ratio_l:cc.Label = null;
    /**积分 */
    @property(cc.Label)
    score_l:cc.Label = null;

    @property(cc.Node)
    addAnimaN:cc.Node = null;

    @property(cc.Node)
    ratio_s:cc.Node = null;
    @property(cc.Node)
    time_s:cc.Node = null;

    private obj:any = null
    private nodeTween:cc.Tween = null;
    private objTween:cc.Tween = null;

    bonusInfoL:number[] = [];

    isRun:boolean = false;

    onDestroy(){
        this.nodeTween?.stop()
        this.objTween?.stop()
        this.scheduleCall && this.unschedule(this.scheduleCall);
    }

    onLoad(){
        this.initI18n();
    }

    initI18n(){
        let num = 4;
        if(i18nMgr.getLanguage() == "en"){
            this.SweepEndUI.getChildByName("sweepEnd_0").setPosition(-142,57);
            this.SweepEndUI.getChildByName("sweepEnd_1").setPosition(-24,57);
            this.SweepEndUI.getChildByName("sweepEnd_2").setPosition(142,57);
            num = 3;
        }
        for (let index = 1; index <= num; index++) {
            this.SweepEndUI.getChildByName("sweepEnd_" + (index - 1)).getComponent(i18nSprite).setI18nPath(RES_PATH["SWEEPEND_HSMR" + index]);
        }

        

        this.ratio_s.getComponent(i18nSprite).setI18nPath(RES_PATH.SWEEPEND_BS);
        this.time_s.getComponent(i18nSprite).setI18nPath(RES_PATH.SWEEPEND_MS);
    }

    initSweepEndText(){
        if(this.player.getBatteryPosId() > 1){
            if(this.SweepEndUI.scaleY == -1) return;
            this.SweepEndUI.scaleY = -1;
            for (let index = 0; index < 4; index++) {
                let sweepEnd_text = this.SweepEndUI.getChildByName("sweepEnd_" + index);
                sweepEnd_text.setPosition(sweepEnd_text.x,-sweepEnd_text.y);
            }
        }
    }

    updateScore(data:any){
        for (let info of data.bonusInfo) {
            this.bonusInfoL.push(Number(info.bonus));
        }

        if(this.bonusInfoL.length <= 0) return;

        let scoll = ()=>{
            this.isRun = true;
            let tatolScore = Number(this.score_l.string);
            this.obj = {a:tatolScore}
            this.objTween?.stop()
            this.objTween = cc.tween(this.obj)
                .to(0.3, { a : Number(this.bonusInfoL[0]) + tatolScore } ,{progress : (start:any, end:any, current:any, t:any) => {
                    let val =  Number.parseInt((start + (end - start) * t) + "");
                    this.score_l.string = val + '';
                    }})
                .call(()=>{
                    this.isRun = false;
                    this.bonusInfoL.shift();
                    if(this.bonusInfoL.length > 0){
                        scoll();
                    }
                })
                .start();
        }

        if(!this.isRun){
            scoll();
        }
    }

    setSkillFishInfo(data:any,recovery:boolean = false){
        this.skillFish = data;
        this.ratio_l.string = "x" + (this.skillFish.power || 1) + "";
        let time:string = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).duration + "";
        if(recovery){
            time = Number(Number(time) - ((new Date().getTime() + window["gameData_ctr"].getSystemOffsetMs()) - this.skillFish.deadTime)/1000 + 2.25 + this.skillFish.addTime).toFixed(1);//2.25炮台移动和动画时间
        }
        this.score_l.string = data.totalGold + "";
        this.time = Number(time);
        let timeList = time.split(".");
        this.time_m.string = timeList[0] + ".";
        this.time_h.string = timeList[1] || 0 + "";
        this.updateTimePos();
        this.updateDurationTime();
    }

    updateDurationTime(){
        if(this.time < 0){
            this.useOver();
            return;
        }
        this.unschedule(this.scheduleCall);
        this.scheduleCall = (dt:number)=>{
            this.time -= dt;
            if(this.time <= 0){
                this.time_m.string = "0.";
                this.time_h.string = "0";
                this.useOver();
                return;
            }
            this.time_m.string = Math.floor(this.time) + ".";
            this.time_h.string = this.time.toFixed(1).split(".")[1];
            this.updateTimePos();
        }
        this.schedule(this.scheduleCall,0.1);
    }

    updateTimePos(){
        if(Number(this.time_m.string) >= 10){
            this.time_m.node.setPosition(14,this.time_m.node.position.y);
            this.time_h.node.setPosition(19,this.time_m.node.position.y);
        }else{
            this.time_m.node.setPosition(7,this.time_m.node.position.y);
            this.time_h.node.setPosition(12,this.time_m.node.position.y);
        }
    }

    addTime(time:number,fishId:number){
        this.time += time;
        this.showAddAnima("+" + time + "秒",fishId,this.node.x + 100);
    }

    addRatio(ratio:number,fishId:number){
        this.ratio_l.string = "x" + (Number(this.ratio_l.string.substr(1,this.ratio_l.string.length - 1)) + ratio) + "";
        this.showAddAnima("x" + ratio,fishId,this.node.x - 100);
    }

    showAddAnima(str:string,fishId:number,posX:number){
        let fishNode:cc.Node = NormalFishManager.getInstance().getFishByOrdinal(fishId).node;
        if(cc.isValid(fishNode)){
            let node = cc.instantiate(this.addAnimaN);
            this.node.parent.parent.addChild(node);
            node.setPosition(fishNode.position);
            node.getChildByName("ratio_l").getComponent(cc.Label).string = str;

            cc.tween(node)
                .delay(0.5)
                .to( 0.5 , { position : new cc.Vec3(posX,this.node.y) } )
                .delay(0.3)
                .call(()=>{
                    node?.destroy();
                })
                .start();
        }
    }

    hideInit(){
        this.battery_Effect.active = false;
        this.SweepEndUI.active = false;
        this.battery.getComponent(sp.Skeleton).setAnimation(1,"anim1",false);
    }
    /**显示ui 播放动画 */
    showInit(){
        this.battery_Effect.active = true;
        this.SweepEndUI.active = true;
        this.node.getComponent(cc.Animation).playAdditive();
    }
    /**隐藏横扫末日字 */
    hideSweepEndText(){
        for (let index = 0; index < 4; index++) {
            this.SweepEndUI.getChildByName("sweepEnd_" + index).active = false;
        }
    }

    bindPlayer(player:Player){
        this.player = player;
        if(player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
        this.initSweepEndText();
    }

    setOriginFirePos(pos:cc.Vec2){
        this.originFirePos = pos;
    }

    /**获得炮台精灵的位置 */
    getBatteryPos(): cc.Vec3 {
        let tempWorldPos = this.battery.parent.convertToWorldSpaceAR(this.battery.position);
        let pos = cc.v3(this.node.parent.convertToNodeSpaceAR(tempWorldPos));
        return pos;
    }

    setBatteryDegree(degree: number): void {
        this.battery.angle = -degree;
        this.batteryRotation = degree;
    }

    getBatteryFirHeight():number{
        return this.battery.height / 2;
    }

    shootBullet(fireInfo: FireInfo): void {
        let chips = 0;
        let bulletLevel = 0;
        BulletManager.getInstance().creatBullet(GameDefine.EBulletType.SWEEPEND).then((bullet)=>{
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
                lockFish: fireInfo.lockFish
            };
            bullet.setSkillFishInfo(this.skillFish);
            bullet.shoot(shootInfo,false);
        });
       
        this.reqShootBullet();
        let skeleton = this.battery.getComponent(sp.Skeleton)
        let spineData: any = skeleton.skeletonData;
        let durtion = spineData._skeletonCache.animations[0].duration;
        skeleton.setAnimation(1, "anim2", false);

        let batteryConf = window["config_ctr"].getBatteryConfById(this.player.getBatteryId())
        if (batteryConf) {
            let shootSpeed = 1/batteryConf.fireSpeed
            skeleton.timeScale = durtion/shootSpeed
        }
    }

    // optional int32 id    = 1;                    // 技能鱼Id
    // optional float angle = 2;                    // 角度
    /**请求发射 */
    reqShootBullet(){
        if(!this.player.getIsPlayerSelf()){
            return;
        }
        if(this.state == GameInterface.EBatteryState.READY){
            let data = {
                id : this.skillFish.id,
                angle : this.batteryRotation,
                playerId: this.player.getPlayId()
            }
            GameProxy.getInstance().useSkillFish(data)
        }        
    }

    resetSweepEndBattery(){
        this.batteryRotation = 0;
        this.battery.angle = 0;
        this.time_m.string = "0.";
        this.time_h.string = "0";
        this.score_l.string = "0";
        this.state = EBatteryState.NONE;
        this.scheduleCall && this.unschedule(this.scheduleCall);
    }

    useOver(){
        this.state = EBatteryState.OVER;
        this.scheduleCall && this.unschedule(this.scheduleCall);
        this.scheduleOnce(()=>{
            this.sendDataEvent();
        },1)
    }

    sendDataEvent(){
        let hitFishObj = {
            playerId: this.player.getPlayId(),
            attackNum: 2,
            id: this.skillFish.id,
            fishId: null,
            hitPlayerId: null
        }
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }

    // ====================================================
    show():Promise<void>{
        return new Promise((resolve)=>{
            if(this.state != EBatteryState.INIT && this.state != EBatteryState.NONE){
                resolve();
                return;
            }
            this.hideInit();
            this.node.active = true;
            this.nodeTween?.stop()
            this.nodeTween =  cc.tween(this.node)
                .to(0.3 , { y : this.originFirePos.y})
                .delay(0.2)
                .call(()=>{
                    if(this.player.getIsPlayerSelf()){
                        BatteryManager.getInstance().getBatteryBetInfoById(this.player.getPlayId())?.hideAuto();
                    }
                    this.showInit();
                })
                .delay(1.25)
                .call(()=>{
                    this.state = EBatteryState.READY;
                    this.hideSweepEndText();
                    resolve();  
                })
                .start();
        })
    }

    hide():Promise<void>{
        return new Promise((resolve)=>{
            this.nodeTween?.stop()
            this.nodeTween =  cc.tween(this.node)
                .delay(0.5)
                .to(0.3 , { y : this.player.getBatteryPosId() > 1 ? 720 + this.node.height + 10 : 0 - this.node.height - 10})
                .call(()=>{
                    this.node.active = false;
                    this.node.angle = 0;
                    this.hideInit();
                    this.resetSweepEndBattery()
                    resolve();
                })
                .start();
        })
    }

    move():Promise<void>{
        return new Promise((resolve)=>{
            if(this.state != EBatteryState.INIT && this.state != EBatteryState.NONE){
                resolve();
                return;
            }
            this.hideInit();
            this.node.active = true;
            this.nodeTween?.stop()
            this.nodeTween = cc.tween(this.node)
                .delay(0.3)
                .to(0.5 , { position : cc.v3(this.originFirePos)} , { easing: 'expoOut' } )
                .delay(0.2)
                .call(()=>{
                    if(this.player.getIsPlayerSelf()){
                        BatteryManager.getInstance().getBatteryBetInfoById(this.player.getPlayId())?.hideAuto();
                    }
                    this.showInit();
                })
                .delay(1.25)
                .call(()=>{
                    this.state = EBatteryState.READY;
                    this.hideSweepEndText();
                    resolve();
                })
                .start();
        })
    }

    quickShow(){
        if(this.state != EBatteryState.INIT && this.state != EBatteryState.NONE){
            return;
        }

        this.hideInit();
        this.node.active = true;
        this.node.position = cc.v3(this.node.position.x,this.originFirePos.y)
        if(this.player.getIsPlayerSelf()){
            BatteryManager.getInstance().getBatteryBetInfoById(this.player.getPlayId())?.hideAuto();
        }
        this.showInit();
        this.state = EBatteryState.READY;
        this.hideSweepEndText();
    }

    quickHide(){
        this.resetSweepEndBattery()

        this.scheduleCall && this.unschedule(this.scheduleCall);
        this.node.position = cc.v3(this.node.position.x,this.player.getBatteryPosId() > 1 ? 720 + this.node.height + 10 : 0 - this.node.height - 10)

        this.node.active = false;
        this.node.angle = 0;
        this.hideInit();
    }
}
