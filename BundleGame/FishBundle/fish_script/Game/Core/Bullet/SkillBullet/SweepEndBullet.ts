import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import AudioManager from "../../../../Manager/AudioManager";
import PoolManager from "../../../../Manager/PoolManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo, ShootInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import BigFightMgr from "../../BigFight/BigFightMgr";
import { NormalFishManager } from "../../Fish/NormalFishManager";
import SkillFishManager from "../../Fish/SkillFishManager";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import BaseBullet from "../BaseBullet";

const {ccclass, property} = cc._decorator;

@ccclass
export default class SweepEndBullet extends BaseBullet {
    private hitFish:any = null;
    private skillFish:IFishSkillFishInfo = null;

    @property(cc.Node)
    bullet:cc.Node = null;
    @property(cc.Node)
    hitNet:cc.Node = null;

    setSkillFishInfo(data:any){
        this.skillFish = data;
    }

    shoot(shootInfo: ShootInfo, isWeapon: boolean): void {
        this.initFLightLine(shootInfo,false);
        this.node.setPosition(shootInfo.shootPos);
        this.setShootPos(shootInfo.shootPos);
        this.setPlayId(shootInfo.userId);   

        this.bullet.active = true;
        this.bullet.getComponent(sp.Skeleton).setAnimation(1,"animation",true);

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

    /**
     * 当碰撞产生的时候调用
     * @param   other 产生碰撞的另一个碰撞组件
     * @param   self  产生碰撞的自身的碰撞组件
     */
    onCollisionEnter(other: any): void {
        if (other.getFishIsLive() && this.getBulletIsLive()) {
            this.hitFish = other;
            this.setBulletIsLive(false);
            //播放动画
            this.createBulletAni();

            //只发自己的碰撞子弹，别人的不管
            let fishIds = [this.hitFish.getFishOrdinal()];
            let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId())
            if (player?.getIsPlayerSelf() || (player?.getAsRobot() && AIPlayerManager.getInstance().controlPower)) {
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hengsaomori_huobao,true);
                this.sendDataEvent(this.hitFish.getFishOrdinal());
            }
            NormalFishManager.getInstance().hitFishPlayHitAmin(fishIds)
        }
    }

    onCollisionFight(){
        if(!GameData.getIsBigFight()){
            return;
        }

        //只发自己的碰撞子弹，别人的不管
        let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId())
        let playerIdL = BigFightMgr.getInstance().checkIntersection(player,GameDefine.HitRangeType.NONE,this.node.position,null);
        if (player.getIsPlayerSelf() || (player.getAsRobot() && AIPlayerManager.getInstance().controlPower)) {
            if(playerIdL.length > 0){
                this.setBulletIsLive(false);
                
                //播放动画
                this.createBulletAni();

                let hitFishObj = {
                    playerId: this.getPlayerId(),
                    attackNum: 1,
                    id: this.skillFish.id,
                    fishId:null,
                    hitPlayerId:playerIdL
                }
                // console.log("测试点 当碰撞产生的时候调用 onCollisionFight");
                SkillFishManager.getInstance().sendDataEvent(hitFishObj);
            }
        }
    }

    createBulletAni(){
        this.bullet.active = false;
        this.hitNet.active = true;
        this.hitNet.angle = MathUtil.GetRandomNum(0,360);
        this.hitNet.getComponent(sp.Skeleton).setAnimation(1,"animation",true);
        this.hitNet.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
            this.hitNet.getComponent(sp.Skeleton).clearTracks();
            this.hitNet.active = false;
            PoolManager.getInstance().putNode(this.node);
            let player = GameScene.getInstance().getPlayerByUid(this.getPlayerId())
            player?.setbulletMaxNum(player.getBulletMaxNum() - 1);
        });
    }
    /**技能鱼击中鱼 */
    sendDataEvent(ordinalId:number){
        let hitFishObj = {
            playerId: this.getPlayerId(),
            attackNum: 1,
            id: this.skillFish.id,
            fishId: [ordinalId]
        }
        // console.log("测试点 当碰撞产生的时候调用 技能鱼击中鱼");
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }
}
