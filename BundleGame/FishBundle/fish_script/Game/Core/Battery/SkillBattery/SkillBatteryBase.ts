import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import GlobalUserData from "../../../../Data/GlobalUserData";
import { GameInterface } from "../../../../Utils/Global";
import GameDefine from "../../../Define/GameDefine";
import { EBatteryState, IBattery, IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameProxy } from "../../../GameProxy";
import BulletManager from "../../Bullet/BulletManager";
import { NormalFishManager } from "../../Fish/NormalFishManager";
import SkillFishManager from "../../Fish/SkillFishManager";
import Player from "../../Player/Player";
import { BatteryManager } from "../BatteryManager";


const {ccclass, property} = cc._decorator;

@ccclass
export default class SkillBatteryBase extends cc.Component implements IBattery{
    @property(cc.Node)
    awaitTime_l:cc.Node = null;
    @property(cc.Node)
    fireBtn:cc.Node = null;
    @property(cc.Node)
    battery:cc.Node = null;
    @property(cc.Node)
    bullet:cc.Node = null;

    state:EBatteryState = EBatteryState.NONE;
    originFirePos:cc.Vec2 = null;
    player:Player = null;
    scheduleCall:Function = null;
    nodeTween:cc.Tween = null;

    /**炮台类型 */
    type:number = -1;
    /**唯一id */
    private _ordinalId = null;
    public set ordinalId(value) {
        this._ordinalId = value;
    }
    batteryRotation:number = 0;
    /**持续时间 */
    private _durationTime: number = 0;
    public get durationTime(): number {
        return this._durationTime;
    }
    public set durationTime(value: number) {
        this._durationTime = value;
        if(value <= 0){
            SkillFishManager.getInstance().updateSkillBulletState(this.player,null,true);
            // this.changeBatteryToCom();
        }
        if(this.durationTime <= this.twoDurationTime){
            SkillFishManager.getInstance().updateSkillBulletState(this.player,GameDefine.ESkillButtleState.STAGETWO);
        }
        if(this.type == GameDefine.EBatteryType.BIT){
            if(value + 0.5 == 1.5){
                SkillFishManager.getInstance().updateSkillBulletState(this.player);
            }
        }
    }

    /**第二段持续时间 */
    twoDurationTime:number = 4.5;
    /**待机时间 */
    private _awaitTime: number = 0;
    public get awaitTime(): number {
        return this._awaitTime;
    }
    public set awaitTime(value: number) {
        this._awaitTime = value;
        this.awaitTime_l.getComponent(cc.Label).string = value + "";
        if(this.player.getIsPlayerSelf()){
            this.awaitTime_l.parent.active = true;
        }
        if(value < -2){
            this.changeBatteryToCom();
        }
        if(value < 1){
            this.awaitTime_l.parent.active = false;
            this.updateAutoAngle();
            this.reqShootBullet();
        }
    }
    /**更新时间 */
    private _updateTime: number = 0;
    public set updateTime(value: number) {
        this._updateTime = value;
    }
    /**唯一时间 */
    ordinalTime:number = 0;

    skillFish:IFishSkillFishInfo = null;

    onLoad(){
        // this.fireBtn.getChildByName("Background").getComponent(i18nSprite).setI18nPath(RES_PATH.BATTERY_SKILLBITSETUP);
    }

    onDestroy(){
        this.nodeTween?.stop()
        this.scheduleCall && this.unschedule(this.scheduleCall);
    }

    initSkillFishInfo(skillFish:IFishSkillFishInfo){
        this.skillFish = skillFish;
        this.ordinalId = skillFish.id;
        this.updateTime = this.player.getFishSkillFishInfo(this._ordinalId)?.updateTime;
    }

    bindPlayer(player:Player){
        this.player = player;
        if(player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
    }

    setBatteryType(type:number){
        this.type = type;
        if(this.type == GameDefine.EBatteryType.LASER){
            this.twoDurationTime = 0;
        }
    }

    setOriginFirePos(pos:cc.Vec2){
        this.originFirePos = pos;
    }

    setBatteryDegree(degree: number): void {
        if(Math.abs(degree) > 85){
            return;
        }
        this.node.getChildByName("ctrl").angle = -degree;
        this.batteryRotation = degree;
    }

    /**获得炮台精灵的位置 */
    getBatteryPos(): cc.Vec3 {
        let tempWorldPos = this.node.convertToWorldSpaceAR(this.battery.position);
        let pos = this.node.parent.convertToNodeSpaceAR(tempWorldPos);
        return pos;
    }

    /**获得炮台子弹放置位置 */
    getPlaceButtlePos(): cc.Vec3 {
        let tempWorldPos = this.bullet.parent.convertToWorldSpaceAR(this.bullet.position);
        return this.node.parent.convertToNodeSpaceAR(tempWorldPos);
    }
    /**添加子弹 */
    addButtle(node:cc.Node){
        this.bullet.addChild(node);
        node.setPosition(0,0);
    }
    /**
     * 更新状态
     * @param fishInfo 技能鱼信息
     * @param time 时间
     */
    updateState(fishInfo?:IFishSkillFishInfo,time?:number){
        if(!fishInfo){
            this.durationTime = 0;
            return;
        }
        if(fishInfo.state == 0){//未发射
            this.state = GameInterface.EBatteryState.READY;
            SkillFishManager.getInstance().updateSkillBulletState(this.player,GameDefine.ESkillButtleState.READY);
            this.updateAwaitTIme(time);
        }else{//已经发射
            this.state = GameInterface.EBatteryState.RUNNING;
            this.updateDurationTime(time);
        }
    }
    /**更新待机时间 */
    updateAwaitTIme(time?:number){
        if(this.state != GameInterface.EBatteryState.READY){
            return;
        }
        if(!time){
            this.awaitTime = Math.floor(GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).awaitTime -1 - ((new Date().getTime() + window["gameData_ctr"].getSystemOffsetMs()) - Number(this._updateTime))/1000 + 0.5);
        }else{
            this.awaitTime = time;
        }
        this.unschedule(this.scheduleCall);
        this.updateATime(this.awaitTime,(_time:number)=>{
            this.awaitTime = _time;
        })
    }
    /**更新持续时间 */
    updateDurationTime(time?:number){
        if(this.state != GameInterface.EBatteryState.RUNNING){
            return;
        }
        if(this.type == GameDefine.EBatteryType.LASER){
            this.twoDurationTime = (GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).duration) * 0.5;
        }else{
            this.twoDurationTime = 4.5;
        }
        if(!time){
            this.durationTime = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).duration - ((new Date().getTime() + window["gameData_ctr"].getSystemOffsetMs()) - Number(this._updateTime))/1000 + this.twoDurationTime;
        }else{
            this.durationTime = time;
        }
        
        if(this.durationTime > this.twoDurationTime){
            SkillFishManager.getInstance().updateSkillBulletState(this.player,GameDefine.ESkillButtleState.STAGEONE);
        }
        this.hideFire();
        this.unschedule(this.scheduleCall);
        this.updateATime(this.durationTime,(_time:number)=>{
            this.durationTime = _time;
        },0.5)
    }

    updateATime(time:number,call:Function,interval:number = 1){
        if(time < 0){
            return;
        }
        this.ordinalTime = time;
        this.scheduleCall = (dt:number)=>{
            this.ordinalTime -= dt;
            if(interval == 1){
                this.ordinalTime = Math.floor(this.ordinalTime + 0.5);
            }
            
            if(this.ordinalTime <= 0){
                this.unschedule(this.scheduleCall)
            }
            call(this.ordinalTime);
        }
        this.schedule(this.scheduleCall,interval);
    }

    setOrdinalId(ordinalId:number){
        this.ordinalId = ordinalId;
    }
    /**自动释放的角度 */
    updateAutoAngle(){
        let pos = NormalFishManager.getInstance().getSkillFishLockPos();
        if(pos){
            let _pos = this.node.convertToNodeSpaceAR(cc.v2(pos));
            let angle = ((_pos.signAngle(cc.v2(1,0)) * 180) / Math.PI) + 90;
            this.batteryRotation = angle;
        }
    }

    // optional int32 id                   = 1;                    // 技能鱼Id
    // optional float angle                    = 2;                    // 角度
    /**请求发射 */
    reqShootBullet(){
        if(this.state == GameInterface.EBatteryState.READY){
            let data = {
                id : this._ordinalId,
                angle : this.batteryRotation,
                playerId: this.player.getPlayId()
            }
            GameProxy.getInstance().useSkillFish(data)
        }        
    }

    setOneDurationTime(time:number){
        this.twoDurationTime = time;
    }

    hideFire(){
        this.unschedule(this.scheduleCall);
        this.awaitTime_l.parent.active = false;
        // this.fireBtn.active = false;
    }
    /**改变炮台到普通炮台 */
    changeBatteryToCom(){
        this.player.setBatteryType(GameDefine.EBatteryType.COMMOM);
        this.unschedule(this.scheduleCall);
        BatteryManager.getInstance().changeBattery(this.player);
    }

    reconnection(skillInfo:IFishSkillFishInfo){
        this.initSkillFishInfo(skillInfo);
        this.unschedule(this.scheduleCall);
        this.twoDurationTime = 0;
        this.updateTime = skillInfo.state == 0 ? skillInfo.updateTime : skillInfo.state;
        this._ordinalId = skillInfo.id;
        this.updateState(skillInfo);
    }

    checkDurationTime(_updateTime:number):boolean{
        if(this.type == GameDefine.EBatteryType.LASER){
            this.twoDurationTime = (GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).duration) * 0.5;
        }else{
            this.twoDurationTime = 4.5;
        }
        let durationTime = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).duration - ((new Date().getTime() + window["gameData_ctr"].getSystemOffsetMs()) - Number(_updateTime))/1000 + this.twoDurationTime;
        if(durationTime < 0){
            this.changeBatteryToCom();
            return false;
        }
        return true;
    }

    resetBitBattery(){
        this.state = EBatteryState.NONE;
        this.node.getChildByName("ctrl").angle = 0;
        this.batteryRotation = 0;
        this.scheduleCall && this.unschedule(this.scheduleCall);
        this.updateTime = 0;
        this.awaitTime_l.getComponent(cc.Label).string = 0 + "";

        BulletManager.getInstance().getShootBitBulletArray()[this.player.getBatteryPosId()]?.resetBitBullet();
        BulletManager.getInstance().getShootLaserBulletArray()[this.player.getBatteryPosId()]?.resetBitBullet();
    }

    // ============================================================
    show():Promise<void>{
        return new Promise((resolve)=>{
            if(this.state != EBatteryState.INIT && this.state != EBatteryState.NONE){
                resolve();
                return;
            }
            this.node.active = true;
            this.nodeTween?.stop()
            this.nodeTween = cc.tween(this.node)
                .to(0.3 , { y : this.originFirePos.y})
                .call(()=>{
                    this.state = EBatteryState.READYING;
                    if(!this.player.getIsPlayerSelf()){
                        this.awaitTime_l.parent.active = false;
                        // this.fireBtn.active = false;
                    }else{
                        // this.awaitTime_l.active = true;
                        // this.fireBtn.active = true;
                    }
                    resolve();
                })
                .start();
        })
    }

    hide():Promise<void>{
        return new Promise((resolve)=>{
            this.nodeTween?.stop()
            this.nodeTween = cc.tween(this.node)
                .delay(0.5)
                .to(0.3 , { y : this.player.getBatteryPosId() > 1 ? 720 + this.node.height + 10 : 0 - this.node.height - 10})
                . call(()=>{
                    this.node.active = false;
                    this.node.angle = 0;
                    this.resetBitBattery()
                    resolve();
                })
                .start();
        })
    }

    quickShow(){
        if(this.state != EBatteryState.INIT && this.state != EBatteryState.NONE){
            return;
        }
        this.node.active = true;
        this.node.position = cc.v3(this.node.position.x,this.originFirePos.y)
        this.state = EBatteryState.READY;
        if(!this.player.getIsPlayerSelf()){
            this.awaitTime_l.parent.active = false;
            // this.fireBtn.active = false;
        }else{
            // this.fireBtn.active = true;
        }
    }

    quickHide(){
        this.resetBitBattery()

        this.node.position = cc.v3(this.node.position.x,this.player.getBatteryPosId() > 1 ? 720 + this.node.height + 10 : 0 - this.node.height - 10)
        this.node.active = false;
        this.node.angle = 0;
    }
}

