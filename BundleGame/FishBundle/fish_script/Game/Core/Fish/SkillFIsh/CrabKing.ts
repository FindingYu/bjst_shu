import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass, property} = cc._decorator;

@ccclass
export default class CrabKing extends SkillFishBase {
    player: Player;
    crabKingNode:cc.Node = new cc.Node();
    skillFish:IFishSkillFishInfo = null;
    moveTime:number = 3;

    init(data:any,recovery:boolean){
        this.skillFish = data.skillFish;
        this.player = GameScene.getInstance().getPlayerByUid(data.playerId);
        
        if(recovery){
            this.loadSpine().then(()=>{
                //@ts-ignore
                let attackTime = this.crabKingNode.getComponent(sp.Skeleton)._skeleton.data.animations[1].duration;
                let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFish.deadTime)/1000 - 2;//2：死亡动画时间
                this.skillFish.curAttackNum = Math.ceil((deliver - this.moveTime)/attackTime) //3.66动画时长
                if(this.skillFish.curAttackNum < 0){
                    this.skillFish.curAttackNum = 0;
                }
                if(this.skillFish.curAttackNum >= this.skillFish.totalAttackNum){
                    this.attackFinish();
                    return;
                }
                let delayTime = deliver < 0.1 ? 0 : (this.skillFish.curAttackNum * attackTime) + this.moveTime - deliver;

                this.crabKingNode.setPosition(780,360);
                cc.tween(this.crabKingNode)
                    .delay(delayTime < 0 ? 0 : delayTime)
                    .call(()=>{
                        this.showAttackAnima();
                    })
                    .start();
            })

        }else{
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_mokuxiehuang_siwang,true);
            let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
            //播放死亡动画
            NormalFishManager.getInstance().diedFishByOrdinal(fish,this.player,true,()=>{
                this.loadSpine().then(()=>{
                    cc.tween(this.crabKingNode)
                        .to( this.moveTime , { y : 360 } )
                        .call(()=>{
                            this.showAttackAnima();
                        })
                        .start();
                })
            })
        }
    }

    private showAttackAnima(){
        if(cc.isValid(this.crabKingNode)){
            if(this.skillFish.curAttackNum == this.skillFish.totalAttackNum - 1){
                this.attackFinish();
                return;
            }

            EventDispatcher.notify(GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE, {playerId:this.player.getPlayId()});
            this.crabKingNode.getComponent(sp.Skeleton).setAnimation(1,"animation2",false);
            
            this.skillFish.curAttackNum += 1;
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_mokuxiehuang_gongji,true);
            this.crabKingNode.getComponent(sp.Skeleton).setEventListener(()=>{
                this.sendDataEvent();
            });
            this.crabKingNode.getComponent(sp.Skeleton).setCompleteListener((trackEntry)=>{
                let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                // if(animationName == "animation"){
                //     this.crabKingNode.getComponent(sp.Skeleton).setAnimation(1,"animation2",false);
                // }else 
                if(animationName == "animation2"){
                    this.showAttackAnima();
                }
            });
        }
    }

    private loadSpine():Promise<cc.Node>{
        return new Promise<cc.Node>((resolve, reject) => {
            this.crabKingNode.addComponent(sp.Skeleton);
            this.addChild(this.crabKingNode);
            this.crabKingNode.setPosition(780,1000);
            this.crabKingNode.getComponent(sp.Skeleton).premultipliedAlpha = false;
            // console.log("测试点 加载大螃蟹攻击动画 ", this.crabKingNode,RES_PATH.CRAB_KING_SPINE);
            SkillFishManager.getInstance().loadSpine(this.crabKingNode,RES_PATH.CRAB_KING_SPINE).then(()=>{
                this.crabKingNode.getComponent(sp.Skeleton).setAnimation(1,"animation",true);
                //@ts-ignore
                this.moveTime = this.crabKingNode.getComponent(sp.Skeleton)._skeleton.data.animations[0].duration || 3;
                resolve(this.crabKingNode);
            },()=>{
                // console.log("魔窟蟹皇动画加载失败");
                reject(null);
            })
        })
    }

    attackFinish(){
        this.crabKingNode.getComponent(sp.Skeleton).setAnimation(1,"animation",false);
        cc.tween(this.crabKingNode)
            .to( 1 , { y : 1000 } )
            .call(()=>{
                SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.CRAB_KING,this.skillFish.id);
                this.skillFish.curAttackNum += 1;
                this.sendDataEvent([]);
            })
            .start();
        // console.log("魔窟蟹皇技能释放完毕")
    }

    sendDataEvent(fishIdList:number[] = null){
        let _fishIdList = fishIdList || [];
        let playerIdL = [];
        
        if(!fishIdList){
            let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId)
            let range = skillFishInfo.rangeParameter[0].match(/\[(\S*)\]/)[1] //[150]
            let rangeType = skillFishInfo.rangeType[0]
            
            if(GameData.getIsBigFight()){
                playerIdL = BigFightMgr.getInstance().checkIntersection(this.player,GameDefine.HitRangeType.SCREEN,null,null);
            }

            if(this.player.getIsPlayerSelf() || (this.player.getAsRobot() && AIPlayerManager.getInstance().controlPower)){
                _fishIdList = SkillFishManager.getInstance().getFishByRange(cc.v3(0,0),range,rangeType);
            }else{
                playerIdL = [];
            }
        }
    
        let hitFishObj = {
            playerId: this.player.getPlayId(),
            attackNum: this.skillFish.curAttackNum,
            id: this.skillFish.id,
            fishId: _fishIdList,
            hitPlayerId:playerIdL
        }
        // console.log("测试点 魔窟蟹皇 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }

}
