
import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { ProtoId } from "../../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import PoolManager from "../../../../Manager/PoolManager";
import GuidanceManager from "../../../../PersistNode/MemberNode/PlayerGuidance/GuidanceManager";
import { ShootInfo } from "../../../Define/GameInterface";
import { GameProxy } from "../../../GameProxy";
import { GameScene } from "../../../GameScene";
import GameResManager from "../../../Resource/GameResManager";
import SkillManager from "../../../Skill/SkillManger";
import { BatteryManager } from "../../Battery/BatteryManager";
import { NormalFishManager } from "../../Fish/NormalFishManager";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import BaseBullet from "../BaseBullet";
import BulletManager from "../BulletManager";

const { ccclass, property } = cc._decorator;

@ccclass()
export default class BulletCom extends BaseBullet {

    //有些炮弹可能有多颗子弹
    @property(cc.Prefab)
    bulletSpitePrefab: cc.Prefab = null;

    //有些炮弹可能是spine
    @property(cc.Prefab)
    bulletSpinePrefab: cc.Prefab = null;

    //美术炮口打点位置 用来做子弹射击初始位置
    private paokouPos:cc.Vec3[] = [];
    private batteryScale:number = 0;

    private bulletSpiteComp:cc.Node[] = [];

    private hitFish: any = null;
    private lockFish: any = null;
    private isWeapon: boolean = false;

    onLoad() {
        super.onLoad();
        this.init();
    }

    onDestroy(){
        PoolManager.getInstance().clearPool(this.bulletSpitePrefab.name);
        PoolManager.getInstance().clearPool(this.bulletSpinePrefab.name);
    }
    
    unuse(){
        for (let index = 0; index < this.bulletSpiteComp.length; index++) {
            PoolManager.getInstance().putNode(this.bulletSpiteComp[index]);
        }
        this.bulletSpiteComp.length = 0
        this.hitFish = null;
        this.lockFish = null;
        this.isWeapon = false;
    }

    reuse(){
    }

    init() {
        this.setBulletPrice(0);
        this.setPlayId(-1);
        this.setBulletLevel(0);
        this.setShootPos(null);
        this.setLockFishId(0);
        this.isWeapon = false;
    }

    shoot(shootInfo: ShootInfo, isWeapon: boolean): void {
        this.isWeapon = isWeapon;
        this.initFLightLine(shootInfo,isWeapon);
        this.node.setPosition(shootInfo.shootPos);
        this.setShootPos(shootInfo.shootPos);
        this.setBulletLevel(shootInfo.bulletLevel);
        this.setBulletPrice(shootInfo.chips);
        this.setPlayId(shootInfo.userId);
        this.setIsRobot(shootInfo.isRobot);
        this.setLockFishId(shootInfo.lockFishId);
        this.paokouPos = shootInfo.paokouPos
        this.batteryScale = shootInfo.scale

        //刷新子弹
        if (!isWeapon){
            this.refreshBulletSprite();
        }
        
        //获取锁定鱼
        if (this.lockFishId != 0) {
            this.lockFish = shootInfo.lockFish;
        }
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
        this.flightLine.x = shootInfo.shootPos.x;
        this.flightLine.y = shootInfo.shootPos.y;
        this.flightLine.direction = shootInfo.direction;
        this.setBulletId(shootInfo.bulletId);
        this.changeBulletDegree();
        this.setBulletIsLive(true);
    }

    public updateFrame(dt?: number): void {
        super.updateFrame(dt);
    }

    //刷新子弹
    refreshBulletSprite(): void {
        let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId())
        let batteryConf = window["config_ctr"].getBatteryConfById(player.getBatteryId())

        this.bulletSpiteComp = []
        for (let index = 0; index < this.paokouPos.length; index++) {
            if (batteryConf.gunImg == batteryConf.gunImgPackage) {
                let bulletSpite = PoolManager.getInstance().getNode(this.bulletSpitePrefab);
                this.bulletSpiteComp.push(bulletSpite)
                this.node.addChild(bulletSpite)
                bulletSpite.position = cc.v3(this.paokouPos[index].x * this.batteryScale,10);
                // console.log("测试点 刷新子弹 Sprite ", batteryConf.bulletImg);
                GameResManager.getInstance().loadBulletRes(batteryConf.bulletImg).then((bulletData:cc.SpriteFrame)=>{
                    if (this.getBulletIsLive() && cc.isValid(bulletSpite)) {
                        bulletSpite.getComponent(cc.Sprite).spriteFrame = bulletData;
                    }
                },()=>{
                    // console.error(`${batteryConf.name} 子弹图片加载失败  +>>>> `);
                });
            }else{
                let bulletSpine = PoolManager.getInstance().getNode(this.bulletSpinePrefab);
                this.bulletSpiteComp.push(bulletSpine)
                this.node.addChild(bulletSpine)
                bulletSpine.position = cc.v3(this.paokouPos[index].x * this.batteryScale,10);
                // console.log("测试点 刷新子弹 spine ", batteryConf.bulletImg);
                GameResManager.getInstance().loadbulletSpineRes(batteryConf.bulletImg).then((bulletData:sp.SkeletonData)=>{
                    if (this.getBulletIsLive() && cc.isValid(bulletSpine)) {
                        bulletSpine.getComponent(sp.Skeleton).skeletonData = bulletData;

                        // @ts-ignore
                        if (bulletData._skeletonCache.animations.length > 0) {
                            // @ts-ignore
                            let animation = bulletData._skeletonCache.animations[0]
                            bulletSpine.getComponent(sp.Skeleton).setAnimation(0,animation.name,true);
                        }
                    }
                },()=>{
                    // console.error(`${batteryConf.name} 子弹spine加载失败  +>>>> `);
                });
            }
        }
    }

    /**
     * 当碰撞产生的时候调用
     * @param   other 产生碰撞的另一个碰撞组件
     * @param   self  产生碰撞的自身的碰撞组件
     */
    async onCollisionEnter(other: any): Promise<void> {
        if (other.getFishIsLive() && this.getBulletIsLive()) {
            if (this.getLockFishId() != 0 && this.getLockFishId() != other.getFishOrdinal()) return;
            this.hitFish = other;
            //播放动画
            if (!this.isWeapon){
                this.createBulletAni();
            } 
            this.setBulletIsLive(false);
            PoolManager.getInstance().putNode(this.node);

            let fishIds = [other.getFishOrdinal()];
            if(other.getFishInfo().guidance){ //新手引导鱼
                if(this.getLockFishId() == other.getFishOrdinal()){
                    if(!other.getRun()){
                        if(other.getGuidanceFrozenStopIime() > 0){
                        }else{
                            let passTime = Number(new Date().getTime()) - other.getGuidanceLockStopIime()
                            other.setBirthTime(other.getCreateTime() + passTime)
                            other.playFishSwim(true);  
                        }
                    }
                    if(other.getGuidanceLockHitCount() > 0){
                        other.setGuidanceLockHitCount(other.getGuidanceLockHitCount() - 1)
                    }else{
                        GuidanceManager.getInstance().showGuidance()
                        /**引导锁定停止CD */
                        let skillType = PLAYER_INFO_ITEM.LOCK
                        let player = GameScene.getInstance().getPlayerSelf()
                        let coolDown = window["config_ctr"].getSkillConfById(skillType).coolDown
                        SkillManager.getInstance().playSkill(skillType,coolDown,0);
                        EventDispatcher.notify(GAME_MSG_TYPE.MSG_USER_LOCK_END, { playId: player.getPlayId(), type: skillType });
                    }
                }

                let player = GameScene.getInstance().getPlayerSelf()
                player?.setbulletMaxNum(player?.getBulletMaxNum() - 1);
            }else{
                //只发自己的碰撞子弹，别人的不管
                let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId())
                if (this.getPlayerId() == window["net_ctr"].getPlayId() || 
                    (this.getIsRobot() && AIPlayerManager.getInstance().controlPower)) {
                    let hitFishObj = {
                        bulletId: this.getBulletId(),
                        fishId: fishIds[0],
                        playerId: this.getPlayerId()
                    }

                    // if (this.getPlayerId() == window["net_ctr"].getPlayId())
                    // {
                    //     // console.log("子弹碰撞ID-----------------------")
                    //     console.log(hitFishObj.bulletId)
                    // }
                    
                    GameProxy.getInstance().sendDataEvent(ProtoId.HIT_FISH, hitFishObj);
                    player?.setbulletMaxNum(player?.getBulletMaxNum() - 1);
                }
            }

            NormalFishManager.getInstance().hitFishPlayHitAmin(fishIds)
        }
    }

    //根据锁定鱼的位置 调整子弹的路径角度
    updateLockAngle(): boolean {
        if(!this.lockFish||!this.lockFish.getFishOrdinal) 
        {
            
            return;
        }
        if (this.lockFish.getFishIsLive() && 
            this.getLockFishId() == this.lockFish.getFishOrdinal()) {
            let fishPos = this.lockFish.getLockPos();
            if (fishPos) {
                let slope = (fishPos.y - this.flightLine.y) / (fishPos.x - this.flightLine.x);
                this.flightLine.k = slope;
                this.flightLine.degree = Math.atan(this.flightLine.k);
                if (fishPos.x - this.flightLine.x > 0) {
                    this.flightLine.direction = 1;
                } else {
                    this.flightLine.direction = 0;
                }
                this.changeBulletDegree();
                return false
            }else{
                this.setBulletIsLive(false);
                PoolManager.getInstance().putNode(this.node);
                if (this.getPlayerId() == window["net_ctr"].getPlayId() || 
                    (this.getIsRobot() && AIPlayerManager.getInstance().controlPower)) {
                    let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId())
                    player?.setbulletMaxNum(player?.getBulletMaxNum() - 1);
                    let hitFishObj = {
                        bulletId: this.getBulletId(),
                        fishId: this.getLockFishId(),
                        playerId: this.getPlayerId()
                    }
                    GameProxy.getInstance().sendDataEvent(ProtoId.HIT_FISH, hitFishObj);
                }

                return true
            }
        }

        this.setBulletIsLive(false);
        PoolManager.getInstance().putNode(this.node);
        let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId())
        player?.setbulletMaxNum(player?.getBulletMaxNum() - 1);
        return true
    }

    //创建动画(鱼网)
    createBulletAni(): void {
        //显示渔网 显示气泡
        let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId());
        if(!player) return;
        let bulletWorldPos = this.node.parent.convertToWorldSpaceAR(this.node.position);
        BulletManager.getInstance().creatBulletNetAndPao(bulletWorldPos,player)
    }
}

