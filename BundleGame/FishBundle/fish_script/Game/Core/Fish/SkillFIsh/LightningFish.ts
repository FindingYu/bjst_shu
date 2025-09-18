import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import { GameScene } from "../../../GameScene";
import GameDefine from "../../../Define/GameDefine";
import SkillFishBase from "./SkillFishBase";
import BigFightMgr from "../../BigFight/BigFightMgr";
import GameData from "../../Player/GameData";
import { BatteryManager } from "../../Battery/BatteryManager";
import AIPlayerManager from "../../Player/AIPlayerManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class LightningFish extends SkillFishBase {

    init(data:any,recovery:boolean = false){
        if(recovery){
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.LIGHTNING_FISH,data.skillFish.id);
            return;
        }

        this.setPosition(0,0);
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(data.skillFish.fishId);
        let fish = NormalFishManager.getInstance().getFishByOrdinal(data.skillFish.id);
        
        let range = skillFishInfo.rangeParameter[0].match(/\[(\S*)\]/)[1];
        let rangeType = skillFishInfo.rangeType[0];
        let fishIdList = [];
        let playerIdL = [];
        
        if(GameData.getIsBigFight() && !recovery){
            playerIdL = BigFightMgr.getInstance().checkIntersection(player,GameDefine.HitRangeType.CIRCLE,fish.node.getPosition(),Number(range),false);
        }
        if((player.getIsPlayerSelf() || (player.getAsRobot() && AIPlayerManager.getInstance().controlPower)) && !recovery){
            fishIdList = SkillFishManager.getInstance().getFishByRange(fish.node.getPosition(),range,rangeType);
        }else{
            playerIdL = [];
        }
        
        let hitFishObj = {
            playerId: data.playerId,
            attackNum: data.skillFish.curAttackNum + 1,
            id: data.skillFish.id,
            fishId: fishIdList,
            hitPlayerId:playerIdL
        }
        // console.log("测试点 雷系 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }

    // int32 playerId                 = 1;                        // 打死鱼的玩家Id
    // FishBonusInfo bonusInfo        = 3;                        // 鱼的金额信息
    // int32 weaponType               = 4;                        // 武器类型 0-普通子弹
    // FishSkillFishInfo skillFish    = 5;                        // 打死技能鱼的信息  skill
    show(data:any){
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        let skillFish = NormalFishManager.getInstance().getFishByOrdinal(data.weaponType);
        if(!skillFish){
            return;
        }
        super.show(data);
        let skillFishPos = skillFish.node.position;
        skillFish.setFishOwner(player);
        skillFish.setFishIsGetByPlayer(true);

        this.loadSpine("skill1",2).then((node)=>{
            node.setPosition(skillFishPos);
        })

        if(skillFish.getSpineSwim()){
            skillFish.getSpineSwim().setAnimation(0, "lightning", false);
            skillFish.getSpineSwim().setCompleteListener((trackEntry) => {
                if(!cc.isValid(skillFish.node)){
                    return;
                }
                skillFish.playDeathAnimation();
                SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.LIGHTNING_FISH,data.weaponType);
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_shandianyu_baozha,true);
            });
        }

        let playerL:number[] = [];
        
        for (let info of data.bonusInfo) {
            if(info.type == 0){
                let fish = NormalFishManager.getInstance().getFishByOrdinal(info.id);
                if (fish != undefined) {
                    this.showLightning(skillFishPos,fish.node.position);
                } 
            }else{
                let _player = GameScene.getInstance().getPlayerByUid(info.id);
                if(_player){
                    let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
                    this.showLightning(skillFishPos,cc.v3(batteryPos.x , player.getBatteryPosId() > 1 ? -60 : 60));  
                    playerL.push(info.id);
                }
            }
        }

        BigFightMgr.getInstance().showBatteryAttack(playerL);

        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_shandianyu_shandian,true);
    }

    showLightning(startPos:cc.Vec3,endPos:cc.Vec3){
        let distance = cc.Vec2.distance(startPos, endPos);
        if(distance > 0){
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.LIGHTNINGFISH, function(res: cc.Prefab){
                if(cc.isValid(this)){
                    let LightningFish = cc.instantiate(res);
                    this.addChild(LightningFish);
                    LightningFish.setPosition(startPos);
                    LightningFish.children[0].height = distance;
                    let angle = cc.v2(endPos.sub(startPos)).signAngle(new cc.Vec2(0,1)) * 180/Math.PI;
                    LightningFish.angle = -angle;
                    this.loadSpine("skill2",1).then((node)=>{
                        node.setPosition(endPos);
                    })
                }
            }.bind(this));
        }
    }
    /**闪电受击特效 */
    loadSpine(animName:string,z:number):Promise<cc.Node>{
        return new Promise<cc.Node>((resolve, reject) => {
            let lightningSkill = new cc.Node();
            lightningSkill.addComponent(sp.Skeleton);
            this.addChild(lightningSkill,z);
            lightningSkill.getComponent(sp.Skeleton).premultipliedAlpha = false;
            SkillFishManager.getInstance().loadSpine(lightningSkill,RES_PATH.LIGHTNING_ATTACK).then(()=>{
                if(cc.isValid(lightningSkill)){
                    lightningSkill.getComponent(sp.Skeleton).setAnimation(0,animName,true);
                    resolve(lightningSkill);
                }
            });
        })
    }

    clear(){
    }
}
