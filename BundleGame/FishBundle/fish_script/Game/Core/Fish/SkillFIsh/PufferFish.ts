import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass, property} = cc._decorator;

@ccclass
export default class PufferFish extends SkillFishBase{

    ratio_Num:cc.Node = null;

    skillFishInfo:any = null

    fishNodePos:cc.Vec3 = null;
    
    init(data:any,recovery:boolean){
        this.skillFishInfo = data;
        if(recovery){
            this.sendDataEvent([]);
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.BOMB_PUFFER,data.skillFish.id);
            return;
        }
        let fish = NormalFishManager.getInstance().getFishByOrdinal(data.skillFish.id);
        this.fishNodePos = fish.node.position;
        SkillFishManager.getInstance().showCommonBomb(this.fishNodePos,()=>{
            this.sendDataEvent();
        },true);
        
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zhadanhetun_bianda,true);

        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.RATIO_NUM, function(res: cc.Prefab){
            if(cc.isValid(this)){
                this.ratio_Num = cc.instantiate(res);
                this.addChild(this.ratio_Num);
                this.setPosition(this.fishNodePos);
                this.showRatioAnim(data.skillFish);
            }
        }.bind(this));
    }

    showRatioAnim(skillFish:IFishSkillFishInfo){
        let last:cc.Node = null;
        if(cc.isValid(this.ratio_Num)){
            let tatolNum = 15;
            let playNum = 1;
            let finish = false;
            cc.director.getScheduler().enableForTarget(this);
            cc.director.getScheduler().schedule(()=>{
                if(playNum > tatolNum){
                    finish = true;
                }
                let _ratio = playNum % 3 == 0 ? 3 : playNum % 3;
                if(cc.isValid(last)){
                    last.active = false;
                }
                last = this.ratio_Num.getChildByName("ratio"+_ratio);
                last.active = true;
                if(finish){
                    if(_ratio == skillFish.ratio[0]){
                        cc.tween(this.ratio_Num)
                            .to( 0.1 , { scale : 4 } )
                            .to( 0.1 , { scale : 1.7 } )
                            .delay(1)
                            .call(()=>{
                                SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.BOMB_PUFFER,skillFish.id);
                            })
                            .start();
                        cc.director.getScheduler().unscheduleAllForTarget(this);
                    }
                }
                playNum += 1;
            },this,0.05);
        }
    }

    sendDataEvent(fishList?:any){
        let fishIdList = fishList;
        let playerIdL = [];
        let player = GameScene.getInstance().getPlayerByUid(this.skillFishInfo.playerId);
        let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFishInfo.skillFish.fishId)
        let range = skillFishInfo.rangeParameter[0].match(/\[(\S*)\]/)[1] //[-1,300];[-1,500]2;2
        let rangeType = skillFishInfo.rangeType[0]
        
        if(GameData.getIsBigFight()&&!fishList){
            playerIdL = BigFightMgr.getInstance().checkIntersection(player,GameDefine.HitRangeType.CIRCLE,this.fishNodePos,Number(range));
        }

        if((player.getIsPlayerSelf() || (player.getAsRobot() && AIPlayerManager.getInstance().controlPower)) && !fishList){
            fishIdList = SkillFishManager.getInstance().getFishByRange(this.fishNodePos,range,rangeType);
        }else{
            playerIdL = [];
        }

        let hitFishObj = {
            playerId: this.skillFishInfo.playerId,
            attackNum: 1,
            id: this.skillFishInfo.skillFish.id,
            fishId: fishIdList,
            hitPlayerId:playerIdL
        }
        // console.log("测试点 河豚 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }

    clear(){
        cc.director.getScheduler().unscheduleAllForTarget(this);
    }
}
