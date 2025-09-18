import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import ComputePos from "../../../../Utils/ComputePos";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo, ShootInfo } from "../../../Define/GameInterface";
import { MapManager } from "../../../Map/MapManager";
import ShakeAction from "../../../Map/ShakeAction";
import { BatteryManager } from "../../Battery/BatteryManager";
import SkillFishManager from "../../Fish/SkillFishManager";
import Player from "../../Player/Player";
import BaseBullet from "../BaseBullet";
import BulletManager from "../BulletManager";
import { GameScene } from "../../../GameScene";
import GameData from "../../Player/GameData";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class BitBullet extends BaseBullet {
    @property(cc.Node)
    bullet:cc.Node = null;

    @property(cc.Node)
    ctrl:cc.Node = null;

    @property(cc.MotionStreak)
    tuoWei:cc.MotionStreak = null;

    /**子弹的攻击阶段数 -1为待机 0为移动到炮台 1 第一段动画，2 第二段动画*/
    attackNum:number = GameDefine.ESkillButtleState.NONE;

    originFirePos:cc.Vec3 = null;

    private _isRun: boolean = false;
    public get isRun(): boolean {
        return this._isRun;
    }
    public set isRun(value: boolean) {
        this._isRun = value;
    }

    private _isCollision: boolean = false;
    public get isCollision(): boolean {
        return this._isCollision;
    }

    private ordinalId = null;
    private attackSpine:cc.Node = null;
    /**受击动画上次播放时间 间隔0.2秒*/
    private attackTiem:number = 0;

    speed:number = 40 * 60 /60;

    hitFishObj = {
        /**玩家id */
        playerId: null,
        /**阶段数 */
        attackNum: null,
        /**鱼唯一id */
        id: null,
        /**激光蟹射击范围内的鱼 */
        fishId: null,
        /**击中玩家id */
        hitPlayerId: null
    }

    private _cur_angle: number = null;
    public get cur_angle(): number {
        return this._cur_angle;
    }
    private _cur_pos: cc.Vec3 = null;
    public get cur_pos(): cc.Vec3 {
        return this._cur_pos;
    }
    /**当前剩余时间 */
    private _cur_time: number = null;
    public get cur_time(): number {
        return this._cur_time;
    }
    
    private tweenIndex:cc.Tween = null;

    skillFish:IFishSkillFishInfo = null;

    bitWaitAudioId:number = null;
    bitAudioId:number = null;
    bitBombId:number = null;

    initSkillFishInfo(skillFish:IFishSkillFishInfo){
        this.skillFish = skillFish;
        this.ordinalId = skillFish.id;
    }

    move(pos:cc.Vec3):Promise<void>{
        return new Promise<void>((resolve, reject) => {
            if(this.attackNum !== GameDefine.ESkillButtleState.STANDBY){
                return;
            }
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zuantoupao_zhuangbei,true);
            let dis = GameScene.getInstance().getPlayerByUid(this.getPlayerId()).getBatteryPosId() > 1 ? -60 : 60 ;
            cc.tween(this.node)
                    .to(0.5 , { position : new cc.Vec3(pos.x,pos.y + dis) })
                    .delay(0.2)
                    .to(0.2 , { position : new cc.Vec3(pos.x,pos.y) })
                    .call(()=>{
                        this.node.active = true;
                        resolve()
                    })
                    .start();
        })
    }

    Shoot(shootInfo: ShootInfo): void {
        this.initFLightLine(shootInfo,false,this.speed);
        this.setPlayId(shootInfo.userId);
        if (shootInfo.direction < 2) {
            this.flightLine.k = shootInfo.slope;
            this.flightLine.degree = Math.atan(this.flightLine.k);
        } else {
            if (shootInfo.direction == 2) {
                this.flightLine.degree = 90;
            } else if (shootInfo.direction == 3) {
                this.flightLine.degree = -90;
            }
        }
        this.flightLine.x = this.originFirePos.x;
        this.flightLine.y = this.originFirePos.y;
        this.flightLine.direction = shootInfo.direction;
        this.changeBulletDegree();
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zuantoupao_fashe,true);
    }

    /**
     * 
     * @param attackNum 攻击阶段
     * @param isMust 是否必须爆炸
     * @returns 
     */
    async updateState(attackNum:number,isMust:boolean = false,backCall?:Function){
        if(isMust){
            this.showBomb();
            backCall();
            this.resetBitBullet();
            this._cur_angle = null;
            this._cur_pos = null;
            this._cur_time = 0;
            return
        }
        if(this.attackNum == attackNum){
            return;
        }
        switch (attackNum) {
            case GameDefine.ESkillButtleState.STAGEONE:
                this.isRun = true;
                this.node.active = true;
                this._isCollision = true;
                this.bullet.getComponent(sp.Skeleton).setAnimation(0,"anim2",true);
                this.attackNum = GameDefine.ESkillButtleState.STAGEONE;
                this.tuoWei.node.active = true;
                if(this.bitWaitAudioId){
                    AudioManager.getInstance().stopEffect(this.bitWaitAudioId);
                    this.bitWaitAudioId = null;
                }
                break;
            case GameDefine.ESkillButtleState.STAGETWO:
                this.isRun = true;
                this.node.active = true;
                this._isCollision = false;
                this.bullet.getComponent(sp.Skeleton).setAnimation(0,"anim3",true);
                this.setFlightLineSpeed(0.3);
                this.attackNum = GameDefine.ESkillButtleState.STAGETWO;
                this.tuoWei.node.active = true;
                this.showAnim();
                if(this.bitBombId) return;
                this.bitBombId = await AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_zuantoupao_bianhong,true,true);
                break;
            case GameDefine.ESkillButtleState.READY:
                this.attackNum = GameDefine.ESkillButtleState.READY;
                if(this.bitWaitAudioId) return;
                this.bitWaitAudioId = await AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zuantoupao_dengdaifashe,true,true);
                break;
            default:
                let width = (cc.view.getDesignResolutionSize().width - cc.view.getVisibleSize().width)/2;
                if(this.node.position.x - width > cc.view.getVisibleSize().width * 0.3 && this.node.position.x - width < cc.view.getVisibleSize().width * 0.7
                    &&this.node.position.y > cc.view.getVisibleSize().height * 0.3 && this.node.position.y < cc.view.getVisibleSize().height * 0.7){
                        this.showBomb();
                        backCall();
                        this.resetBitBullet();
                        this._cur_angle = null;
                        this._cur_pos = null;
                        this._cur_time = 0;
                    }
                break
        }
    }

    //每一帧改变子弹的位置
    changeBulletPos(dt?: number): void {
        super.changeBulletPos(dt);
        this.savePos();
        this._cur_time += dt || 0;
    }

    /**
     * 当碰撞产生的时候调用
     * @param   other 产生碰撞的另一个碰撞组件
     * @param   self  产生碰撞的自身的碰撞组件
     */
    onCollisionEnter(other: any): void {
        let curTime = new Date().getTime();
        other.playHitAmin();
        if(( curTime- this.attackTiem >= 0.2||this.attackTiem == 0)){
            if(this.attackTiem == 0){
                this.attackTiem = curTime;
            }
            this.loadAttack();
        }
        let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId())
        if(player?.getIsPlayerSelf() || (player?.getAsRobot() && AIPlayerManager.getInstance().controlPower)){
            this.hitFishObj = {
                playerId: this.getPlayerId(),
                attackNum: this.attackNum,
                id: this.ordinalId,
                fishId:[other.getFishOrdinal()],
                hitPlayerId: null
            }
            // console.log("测试点 当碰撞产生的时候调用 onCollisionEnter");
            SkillFishManager.getInstance().sendDataEvent(this.hitFishObj);
        }
    }
    
    onCollisionFight(){
        if(!GameData.getIsBigFight()){
            return;
        }

        let playerIdL = BigFightMgr.getInstance().checkIntersection(GameScene.getInstance().getPlayerByUid(this.getPlayerId()),GameDefine.HitRangeType.NONE,this.node.position,null);

        let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId())
        if(player?.getIsPlayerSelf() || (player?.getAsRobot() && AIPlayerManager.getInstance().controlPower)){
            this.hitFishObj = {
                playerId: this.getPlayerId(),
                attackNum: this.attackNum,
                id: this.ordinalId,
                fishId:null,
                hitPlayerId:playerIdL
            }
            // console.log("测试点 当碰撞产生的时候调用 onCollisionFight");
            SkillFishManager.getInstance().sendDataEvent(this.hitFishObj);
        }
    }

    /**第二段动画缩放效果 */
    showAnim(time:number = 4.5){
        this.tweenIndex?.stop();
        this.tweenIndex = cc.tween(this.ctrl)
            .to( time ,{ scale : 1.5 } )
            .start();
    }
    /**加载通用爆炸 */
    showBomb(){
        if(this.bitBombId){
            AudioManager.getInstance().stopEffect(this.bitBombId);
            this.bitBombId = null;
        }
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_zhadanxie_baozha,true);

        let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId)
        let range = skillFishInfo.rangeParameter[1].match(/\[(\S*)\]/)[1]; //[-1,300];[-1,500]2;2 
        let rangeType = skillFishInfo.rangeType[1]
        if(GameData.getIsBigFight()){
            this.hitFishObj.hitPlayerId = BigFightMgr.getInstance().checkIntersection(GameScene.getInstance().getPlayerByUid(this.getPlayerId()),GameDefine.HitRangeType.CIRCLE,this.node.position,Number(range));
        }

        let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId())
        if(player?.getIsPlayerSelf() || (player?.getAsRobot() && AIPlayerManager.getInstance().controlPower)){
            this.hitFishObj.fishId = SkillFishManager.getInstance().getFishByRange(this.node.position,range,rangeType);
        }else{
            this.hitFishObj.fishId = null;
            this.hitFishObj.hitPlayerId = [];
        }
        this.hitFishObj.attackNum = GameDefine.ESkillButtleState.STAGETWO;
        SkillFishManager.getInstance().showCommonBomb(this.node.position,()=>{
            // console.log("测试点 当碰撞产生的时候调用 showBomb");
            SkillFishManager.getInstance().sendDataEvent(this.hitFishObj)
        },false);
    }
    /**加载受击动画 */
    loadAttack(){
        if(cc.isValid(this.attackSpine)){
            this.attackSpine.active = true;
            this.attackSpine.getComponent(sp.Skeleton).setAnimation(0,"animation",false);
            this.attackSpine.setPosition(this.node.position);
            this.attackSpine.angle = this.node.angle;
        }else{
            window["AssetsUtil"].loadBundleSpine("FishBundle", RES_PATH.BIT_CRAB_ATTACK, function(res:sp.SkeletonData){
                if (cc.isValid(BulletManager.getInstance().node)) {
                    this.attackSpine = new cc.Node();
                    this.attackSpine.name = "attack";
                    let attack = this.attackSpine.addComponent(sp.Skeleton);
                    attack.premultipliedAlpha = false;
                    BulletManager.getInstance().node.addChild(this.attackSpine,2);
                    attack.skeletonData = res;
                    attack.setAnimation(0,"animation",false);
                    this.attackSpine.setPosition(this.node.position);
                    this.attackSpine.angle = this.node.angle;
                }
            }.bind(this));
        }
    }

    /**设置子弹角度 */
    changeBulletDegree(dt?: number): void {
        if(this.attackNum !==  GameDefine.ESkillButtleState.STAGETWO){
            super.changeBulletDegree(dt)
        }else{
            this.setXAndYAdd(dt);
        }
        if(dt){
            if(this.getPlayerId() == window["net_ctr"].getPlayId()){
                MapManager.getInstance().node.getComponent(ShakeAction).startShake1();
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_zuantoupao_pengzhuang,true);
            }
        }
    }
    
    /**保存世界位置 */
    setOriginFirePos(pos:cc.Vec3){
        this.originFirePos = pos;
    }
    /**
     * @param ordinalId 鱼唯一id
     */
    setOrdinalId(ordinalId:number){
        this.ordinalId = ordinalId;
    }

    getOrdinalId():number{
        return this.ordinalId;
    }

    savePos(){
        this._cur_angle = this.node.angle;
        this._cur_pos = this.node.position;
    }

    reconnection(player:Player,skillInfo:IFishSkillFishInfo,pos:cc.Vec3){
        this.initSkillFishInfo(skillInfo);
        if(this.isRun){
            let _angle = this.cur_angle ? -(this.cur_angle + 90) : (player.getBatteryPosId() > 1 ? -skillInfo.angle - 90 : skillInfo.angle - 90);
            if(_angle < -180){
                _angle = 360 - Math.abs(_angle);
            }
            let _pos = this.cur_pos ? this.cur_pos : pos;
            let _time = Math.floor(((new Date().getTime() + window["gameData_ctr"].getSystemOffsetMs()) - Number(skillInfo.state))/1000);//已经开始多久了

            this.node.active = false;
            this.attackNum = GameDefine.ESkillButtleState.NONE;
            let computePos:ComputePos = new ComputePos(20);
            let buttlInfo = null;
            let duration = GlobalCsvData.getInstance().getFishSkillConfById(skillInfo.fishId).duration;
            if(duration - _time <= 0){
                if(this._cur_time != 0){
                    if(this._cur_time < duration){
                        computePos.drawRayCast(_angle,(duration - this._cur_time)* 60,cc.v2(_pos),(info)=>{
                            buttlInfo = info;
                        });
                    }
                    let computePos_1:ComputePos = new ComputePos(20 * 0.3);
                    let infoAngle = _angle;
                    let infoPos = _pos;
                    let infoTime = duration + 4.5 - this._cur_time;
                    if(buttlInfo){
                        infoAngle = buttlInfo.angle;
                        infoPos = buttlInfo.pos;
                        infoTime = _time - duration;
                    }
                    computePos_1.drawRayCast(infoAngle,infoTime * 60,cc.v2(infoPos),(info)=>{
                        buttlInfo = info;
                    });
                    computePos_1 = null;
                }else{
                    computePos.drawRayCast(_angle,duration * 60,cc.v2(_pos),(info)=>{
                        buttlInfo = info;
                    });
                    if(!buttlInfo){
                        buttlInfo = { angle:-45,pos:new cc.Vec3(700,340)};
                    }
                    let computePos_1:ComputePos = new ComputePos(20 * 0.3);
                    computePos_1.drawRayCast(buttlInfo.angle,(duration + 4.5 - _time) * 60,buttlInfo.pos,(info)=>{
                        buttlInfo = info;
                    });
                    computePos_1 = null;
                }
            }else{
                _time -= (this._cur_time || 0);
                computePos.drawRayCast(_angle,_time * 60,cc.v2(_pos),(info)=>{
                    buttlInfo = info;
                });
            }
            if(!buttlInfo){
                buttlInfo = { angle:-45,pos:new cc.Vec3(700,340) };
            }else{
                buttlInfo.angle = -(buttlInfo.angle + 90);
                if(buttlInfo.angle < -180){
                    buttlInfo.angle = 360 - Math.abs(buttlInfo.angle);
                }
            }
            this.node.setPosition(buttlInfo.pos);
            this.originFirePos = buttlInfo.pos;
            this.Shoot(BatteryManager.getInstance().getBitBulletShootInfo(player,buttlInfo.angle))
            this.node.active = true;
            computePos = null;
        }
    }
    testLife(){
        if(this.node){
            return true;
        }else{
            return false;
        }
    }
    resetBitBullet(){
        this.skillFish = null;
        this.attackNum = GameDefine.ESkillButtleState.NONE;
        this.originFirePos = null;
        this.ordinalId = -1;
        this.isRun = false;
        this._isCollision = false;
        this.node.angle = 0;
        this.attackTiem = 0
        this.bullet.getComponent(sp.Skeleton).setAnimation(0,"anim1",true);
        this.tweenIndex?.stop();
        this.node.active = false;
        this.tuoWei.node.active = false;
        this.ctrl.scale = 1;
        if(cc.isValid(this.attackSpine)){
            this.attackSpine.active = false;
        }
        if(this.bitWaitAudioId){
            AudioManager.getInstance().stopEffect(this.bitWaitAudioId);
            this.bitWaitAudioId = null;
        }
        if(this.bitBombId){
            AudioManager.getInstance().stopEffect(this.bitBombId);
            this.bitBombId = null;
        }
    }
}   
