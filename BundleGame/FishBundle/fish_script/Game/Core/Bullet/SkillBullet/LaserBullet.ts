import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import { MapManager } from "../../../Map/MapManager";
import ShakeAction from "../../../Map/ShakeAction";
import SkillFishManager from "../../Fish/SkillFishManager";
import { NormalFishManager } from "../../Fish/NormalFishManager";
import BigFightMgr from "../../BigFight/BigFightMgr";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import AIPlayerManager from "../../Player/AIPlayerManager";

const {ccclass, property} = cc._decorator;

const ANIMALIST =  ["xuli","fashe","fashe2"]

@ccclass
export default class LaserBullet extends cc.Component {
    @property(cc.Node)
    laser_light:cc.Node = null;
    @property(cc.Node)
    laser:cc.Node = null;
    @property(cc.Node)
    cover:cc.Node = null;

    hitFishObj = {
        /**玩家id */
        playerId: null,
        /**阶段数 */
        attackNum: null,
        /**鱼唯一id */
        id: null,
        /**炸弹蟹爆炸范围内的鱼 */
        fishId: null,
        /**玩家id */
        hitPlayerId:null
    }

    /**子弹的攻击阶段数 -1为待机 0为移动到炮台 1 第一段动画，2 第二段动画*/
    attackNum:number = GameDefine.ESkillButtleState.NONE;

    //子弹所属玩家
    private playerId: number = 0;
    /**唯一id */
    private ordinalId = null;
    
    private tweenIndex:cc.Tween = null;
    private tweenIndex_1:cc.Tween = null;
    private scheduleIndex:Function = null;
    skillFish:IFishSkillFishInfo = null;

    bRange:cc.Vec2[] = [];
    /**射击方向单位向量 */
    nor:cc.Vec3 = null;
    /**炮口位置 */
    bulletPos:cc.Vec3 = null;

    attackPool:cc.NodePool = new cc.NodePool();

    bottomStartPos = null;
    bottomEndPos = null; 
    topStartPos = null;
    topEndPos = null; 
    middleStartPos = null;
    middleEndPos = null;

    laserWaitAudioId:number = null;
    laserAudioId:number = null;

    hitPlayer:Set<number> = new Set<number>();

    initSkillFishInfo(skillFish:IFishSkillFishInfo){
        this.skillFish = skillFish;
        this.ordinalId = skillFish.id;
    }
    
    //获取子弹所属玩家ID
    getPlayerId(): number {
        return this.playerId;
    }

    setPlayId(playId: number) {
        this.playerId = playId;
        if(this.playerId == window["net_ctr"].getPlayId()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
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

    move(pos:cc.Vec3):Promise<void>{
        return new Promise<void>((resolve) => {
            if(this.attackNum !== GameDefine.ESkillButtleState.STANDBY){
                return;
            }
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_jiguangpao_zhuangbei,true);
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

    /**
     * 
     * @param attackNum 攻击阶段
     * @returns 
     */
    async updateState(attackNum:number,backCall?:Function){
        if(this.attackNum == attackNum){
            return;
        }
        switch (attackNum) {
            case GameDefine.ESkillButtleState.STAGEONE:
                this.laser_light.active = true;
                this.cover.active = false;
                this.attackNum = attackNum;
                this.updateAnima();
                this.initLine();
                if(this.getPlayerId() == window["net_ctr"].getPlayId()){
                    this.tweenIndex = MapManager.getInstance().node.getComponent(ShakeAction).startShake2(0);
                }
                break;
            case GameDefine.ESkillButtleState.STAGETWO:
                this.laser_light.active = true;
                this.cover.active = false;
                this.attackNum = attackNum;
                this.updateAnima();
                this.initLine();
                break;
            case 0://炮台准备好可以发射
                this.attackNum = GameDefine.ESkillButtleState.READY;
                this.laser_light.active = true;
                if(this.getPlayerId() == window["net_ctr"].getPlayId()){
                    this.cover.active = true;
                }
                this.updateAnima();
                this.showCover();
                if(this.laserWaitAudioId) return;
                this.laserWaitAudioId = await AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_jiguangpao_dengdaifashe,true,true);
                break;
            default:
                this.attackNum = 3;
                this.sendDataEvent([],null);
                this.laser_light.active = false;
                this.tweenIndex?.stop();
                SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.LASER_FISH,this.ordinalId);
                this.unschedule(this.scheduleIndex);
                this.scheduleIndex = null;
                SkillFishManager.getInstance().clearAttackNode(this.ordinalId);
                if(this.laserAudioId){
                    AudioManager.getInstance().stopEffect(this.laserAudioId);
                    this.laserAudioId = null;
                }
                if(this.laserWaitAudioId){
                    AudioManager.getInstance().stopEffect(this.laserWaitAudioId);
                    this.laserWaitAudioId = null;
                }
                break
        }
    }
    /**初始化一次函数和垂直方向一次函数 */
    initLine(){
        this.bRange = [];
        let range = Number(GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).rangeParameter[this.attackNum - 1].match(/\,(\S*)\]/)[1]);//[-1,300];[-1,500]2;2
        if(!this.nor){
            this.bulletPos = this.node.parent.position;
            this.nor = this.bulletPos.normalize();//炮口位置 一个非零向量(x,y)，则它相对坐标轴逆时针转90度的正交向量为(-y,x),顺时针转90度的正交向量为(y,-x)。
            this.bulletPos.addSelf(this.nor.mul(125));
        }
        
        let pos1 = this.bulletPos.add((new cc.Vec3(this.nor.y,-this.nor.x)).mul(range/2));
        let pos2 = pos1.add(this.nor.mul(cc.view.getDesignResolutionSize().width));
        let pos4 = this.bulletPos.add((new cc.Vec3(-this.nor.y,this.nor.x)).mul(range/2));
        let pos3 = pos4.add(this.nor.mul(cc.view.getDesignResolutionSize().width));

        pos1 = this.node.parent.parent.convertToWorldSpaceAR(pos1);//右下 逆时针
        pos2 = this.node.parent.parent.convertToWorldSpaceAR(pos2);
        pos3 = this.node.parent.parent.convertToWorldSpaceAR(pos3);
        pos4 = this.node.parent.parent.convertToWorldSpaceAR(pos4);
        this.bRange.push(cc.v2(pos1))
        this.bRange.push(cc.v2(pos2))
        this.bRange.push(cc.v2(pos3))
        this.bRange.push(cc.v2(pos4))
    }

    showCover(){
        this.cover.scaleX = 0.1;
        this.tweenIndex_1 = cc.tween(this.cover)
            .to( 0.2 , { scaleX : 1 })
            .start();
    }

    async updateAnima(){
        if(this.attackNum > ANIMALIST.length - 1||this.attackNum < 0) return;
        this.laser_light.getComponent(sp.Skeleton).setAnimation(0,ANIMALIST[this.attackNum],true);
        if(this.laserWaitAudioId&&this.attackNum != 0){
            AudioManager.getInstance().stopEffect(this.laserWaitAudioId);
            this.laserWaitAudioId = null;
        }
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_jiguangpao_fashe,true);
    }

    checkCollision(player:Player){
        if(this.attackNum == GameDefine.ESkillButtleState.STAGEONE||this.attackNum == GameDefine.ESkillButtleState.STAGETWO){   
            let width = cc.view.getDesignResolutionSize().width;
            this.middleStartPos = this.node.parent.parent.convertToWorldSpaceAR(this.bulletPos);
            this.middleEndPos = this.middleStartPos.add(cc.v3(this.bRange[1].sub(this.bRange[0]).normalize().mul(width)));
            if(this.attackNum == GameDefine.ESkillButtleState.STAGETWO){
                this.bottomStartPos = this.node.parent.parent.convertToWorldSpaceAR(this.bulletPos.add((new cc.Vec3(this.nor.y,-this.nor.x)).mul(150)));
                this.bottomEndPos = this.bottomStartPos.add(this.middleEndPos.sub(this.middleStartPos).normalize().mul(width)); 
                this.topStartPos = this.node.parent.parent.convertToWorldSpaceAR(this.bulletPos.add((new cc.Vec3(-this.nor.y,this.nor.x)).mul(150)));
                this.topEndPos = this.topStartPos.add((this.middleEndPos.sub(this.middleStartPos).normalize()).mul(width));   
            }
            if(this.scheduleIndex){
                return;
            }

            let batteryConf = window["config_ctr"].getBatteryConfById(GameScene.getInstance().getPlayerByUid(this.getPlayerId()).getBatteryId());
            let shootSpeed = 1/batteryConf.fireSpeed * 1000;

            let startTime = shootSpeed;
            this.scheduleIndex = (dt:any)=>{
                if(!cc.isValid(SkillFishManager.getInstance().node)||!cc.isValid(this.node)) return;
                let fishIdList:number[] = [];
                startTime += dt * 1000;
                let fishMap = NormalFishManager.getInstance().getFishMap();

                let playerIdL = [];
                if(GameData.getIsBigFight()){
                    playerIdL = BigFightMgr.getInstance().checkIntersection(GameScene.getInstance().getPlayerByUid(this.playerId),GameDefine.HitRangeType.RECT,null,this.bRange,false);
                    BigFightMgr.getInstance().showBatteryAttack(playerIdL,true);
                    playerIdL.forEach(element => {
                        this.hitPlayer.add(element);
                    });
                }

                for (let key in fishMap) {
                    let fish = fishMap[key];
                    if((player.getIsPlayerSelf() || (player.getAsRobot() && AIPlayerManager.getInstance().controlPower)) || startTime >= shootSpeed){
                        if (fish.getFishIsLive() && fish.getSpineIsLoaded()) {
                            let collider = cc.Intersection.polygonPolygon(fish.getCollider().world.points,this.bRange);
                            if(collider){
                                fishIdList.push(fish.getFishOrdinal());
                            }
                        }
                    }

                    let id = fish.getFishOrdinal();
                    let pos1 = fish.segmentsIntrH(cc.v2(this.middleStartPos),cc.v2(this.middleEndPos));
                    let isAttack = false;
                    let attackMap = SkillFishManager.getInstance().getLaserFishById(this.ordinalId)?.attackMap;
                    if(!attackMap) return;
                    if(!pos1){
                        pos1 = fish.segmentsIntrH(cc.v2(this.middleStartPos),cc.v2(this.middleEndPos));
                    }
                    if(pos1){
                        isAttack = true;
                        if(attackMap.has(id + "_2")){
                            attackMap.get(id + "_2").setPosition(pos1); 
                        }else{
                            this.loadAttack(pos1,id,"_2");// 顺时针 2 中间线 1下面线 3 上面线
                        }
                        fish.playHitAmin();
                    }

                    if(this.bottomStartPos){
                        let pos2 = fish.segmentsIntrH(cc.v2(this.bottomStartPos),cc.v2(this.bottomEndPos));
                        let pos3 = fish.segmentsIntrH(cc.v2(this.topStartPos),cc.v2(this.topEndPos));
                        if(!pos2){
                            pos2 = fish.segmentsIntrV(cc.v2(this.bottomStartPos),cc.v2(this.bottomEndPos));
                        }
                        if(pos2){
                            isAttack = true;
                            if(attackMap.has(id + "_1")){
                                attackMap.get(id + "_1").setPosition(pos2);
                            }else{
                                this.loadAttack(pos2,id,"_1");
                            }
                            fish.playHitAmin();
                        }
                        if(!pos3){
                            pos3 = fish.segmentsIntrV(cc.v2(this.topStartPos),cc.v2(this.topEndPos));
                        }
                        if(pos3){
                            isAttack = true;
                            if(attackMap.has(id + "_3")){
                                attackMap.get(id + "_3").setPosition(pos3); 
                            }else{
                                this.loadAttack(pos3,id,"_3");
                            }
                            fish.playHitAmin();
                        }
                    }
                    if(!isAttack){
                        SkillFishManager.getInstance().deleteAttack(id,this.ordinalId);
                    }
                }
                if(!this.scheduleIndex){
                    SkillFishManager.getInstance().clearAttackNode(this.ordinalId);
                }
                if(startTime >= shootSpeed){
                    this.sendDataEvent(fishIdList,playerIdL);
                    startTime = 0;
                }
            }
            this.schedule(this.scheduleIndex,0);
        }
    }

    /**加载受击动画 */
    loadAttack(pos:cc.Vec2,id:number,tag:string){
        if(!cc.isValid(SkillFishManager.getInstance().getLaserFishById(this.ordinalId))){
            return;
        }
        let attack:cc.Node = null;
        let attackMap = SkillFishManager.getInstance().getLaserFishById(this.ordinalId).attackMap;
        let attackPool = SkillFishManager.getInstance().getLaserFishById(this.ordinalId).attackPool;
        if(attackPool.size() > 0){
            attack = attackPool.get();
            if(attack.parent){
                attack.removeFromParent();
            }
            
            SkillFishManager.getInstance().getLaserFishById(this.ordinalId).addChild(attack);
            attack.setPosition(pos);
            let attackSpine = attack.getComponent(sp.Skeleton);
            attackSpine.setAnimation(0,"animation",true);
            attack.name = "attack";
            attackMap.set(id + tag,attack);
        }else{
            attack = new cc.Node();
            attackMap.set(id + tag,attack);

            window["AssetsUtil"].loadBundleSpine("FishBundle", RES_PATH.LASER_CRAB_ATTACK, function(res: sp.SkeletonData){
                if (cc.isValid(SkillFishManager.getInstance().getLaserFishById(this.ordinalId))&&cc.isValid(attack)) {
                    if(attack.parent){
                        attack.removeFromParent();
                    }
                    attack.name = "attack";
                    attack.addComponent(sp.Skeleton);
                    SkillFishManager.getInstance().getLaserFishById(this.ordinalId).addChild(attack);
                    attack.setPosition(pos);
                    attack.getComponent(sp.Skeleton).skeletonData = res
                    let spAnim = attack.getComponent(sp.Skeleton);
                    spAnim.premultipliedAlpha = false;
                    spAnim.setAnimation(0,"animation",true);
                }
            }.bind(this));
        }
    }

    sendDataEvent(fishList:number[],playerIdL:number[]){
        this.hitFishObj = {
            playerId: this.playerId,
            attackNum: this.attackNum,
            id: this.ordinalId,
            fishId:fishList,
            hitPlayerId:playerIdL
        }
        // console.log("测试点 当碰撞产生的时候调用 sendDataEvent");
        SkillFishManager.getInstance().sendDataEvent(this.hitFishObj);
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
        this.node.angle = 0;
        this.laser_light.getComponent(sp.Skeleton).setAnimation(0,ANIMALIST[0],true);
        this.node.active = false;
        this.cover.active = false;
        this.laser_light.active = false;
        this.cover.scaleX = 1;
        this.tweenIndex?.stop();
        this.tweenIndex_1?.stop();
        this.unschedule(this.scheduleIndex);
        this.scheduleIndex = null;
        this.nor = null;
        this.bulletPos = null;
        this.bottomStartPos = null;
        this.bottomEndPos = null; 
        this.topStartPos = null;
        this.topEndPos = null; 
        this.middleStartPos = null;
        this.middleEndPos = null;
        this.hitPlayer.forEach((playerId)=>{
            let player = GameScene.getInstance().getPlayerByUid(playerId);
            BigFightMgr.getInstance().hideBatteryA(player);
        })
        this.hitPlayer.clear();
        SkillFishManager.getInstance().clearAttackNode(this.ordinalId);
        this.ordinalId = -1;
        if(this.laserAudioId){
            AudioManager.getInstance().stopEffect(this.laserAudioId);
            this.laserAudioId = null;
        }
        if(this.laserWaitAudioId){
            AudioManager.getInstance().stopEffect(this.laserWaitAudioId);
            this.laserWaitAudioId = null;
        }
    }
}
