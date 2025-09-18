import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import GameDefine from "../../../Define/GameDefine";
import { GameScene } from "../../../GameScene";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";
import GameData from "../../Player/GameData";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";

const {ccclass} = cc._decorator;

@ccclass
export default class BombFish extends SkillFishBase {

    private skillFishInfo:any = null
    private playerIdL:number[] = [];

    /**炸弹蟹击杀鱼 */
    init(data: any,recovery:boolean){
        this.skillFishInfo = data;

        if(recovery){
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.BOMB_FISH,this.skillFishInfo.skillFish.id);
            
            let hitFishObj = {
                playerId: this.skillFishInfo.playerId,
                attackNum: 1,
                id: this.skillFishInfo.skillFish.id,
                fishId: [],
                hitPlayerId:null
            }
            // console.log("测试点 炸弹蟹击杀鱼");
            SkillFishManager.getInstance().sendDataEvent(hitFishObj);
            return;
        }

        let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFishInfo.skillFish.id);
        let player = GameScene.getInstance().getPlayerByUid(this.skillFishInfo.playerId)

        let fishIdList = null;
        let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFishInfo.skillFish.fishId)
        let range = skillFishInfo.rangeParameter[0].match(/\[(\S*)\]/)[1] //[-1,300];[-1,500]2;2
        let rangeType = skillFishInfo.rangeType[0]
        let pos = fish.node.getPosition();
        this.playerIdL = [];

        if(GameData.getIsBigFight()){
            this.playerIdL = BigFightMgr.getInstance().checkIntersection(player,GameDefine.HitRangeType.CIRCLE,pos,Number(range),false);
        }

        if(player.getIsPlayerSelf() || (player.getAsRobot() && AIPlayerManager.getInstance().controlPower)){
            fishIdList = SkillFishManager.getInstance().getFishByRange(pos,range,rangeType); 
        }else{
            this.playerIdL = [];
        }
        
        let hitFishObj = {
            playerId: player.getPlayId(),
            attackNum: this.skillFishInfo.skillFish.curAttackNum + 1,
            id: this.skillFishInfo.skillFish.id,
            fishId: fishIdList,
            hitPlayerId:this.playerIdL
        }
       
        this.shwoBomb(pos,()=>{
            // console.log("测试点 炸弹蟹击杀鱼 ", hitFishObj);
            SkillFishManager.getInstance().sendDataEvent(hitFishObj);
        });
    }

    shwoBomb(pos:cc.Vec3,call:Function,isXuLi:boolean = true){
        let showAnim = (spAnim:sp.Skeleton)=>{
            if(isXuLi){
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zhadanxie_hongquan,true);
                spAnim.setAnimation(0,"xuli",false);
                spAnim.addAnimation(0,"baozha",false);
            }else{
                spAnim.setAnimation(0,"baozha",false);
            }
            if(!isXuLi){
                call();
            }
            spAnim.setCompleteListener((trackEntry) => {
                let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                if(animationName == "xuli"){
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_zhadanxie_baozha,true);
                    BigFightMgr.getInstance().showBatteryAttack(this.playerIdL);
                    call();
                }else if(animationName == "baozha"){
                    if (this.skillFishInfo) {
                        SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.BOMB_FISH,this.skillFishInfo.skillFish.id);
                    }else{
                        this.destroy()
                    }
                }
            });
        }
        let bombSpine = new cc.Node();
        bombSpine.addComponent(sp.Skeleton);
        this.addChild(bombSpine);
        bombSpine.setPosition(pos);
        let spAnim = bombSpine.getComponent(sp.Skeleton);
        spAnim.premultipliedAlpha = false;
        SkillFishManager.getInstance().loadSpine(bombSpine,RES_PATH.BOMB_CRAB_SPINE).then(()=>{
            showAnim(spAnim);
        },()=>{
            // console.log("加载爆炸动画失败")
            call();
        })
    }
}
