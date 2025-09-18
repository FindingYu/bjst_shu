import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import { MapManager } from "../../../Map/MapManager";
import ShakeAction from "../../../Map/ShakeAction";
import GameResManager from "../../../Resource/GameResManager";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass} = cc._decorator;

const SPEED = 15;

@ccclass
export default class FireUnicorn extends SkillFishBase {
    skillFish:IFishSkillFishInfo = null;
    /**true 左到右 false 右到左 */
    direction:boolean = true;
    player: Player = null;
    fishNode:cc.Node = null;
    /**烈火麒麟火柱 attack */
    fireUnicorn_1:cc.Node = new cc.Node();
    /**烈火麒麟脚下光圈 attack */
    fireUnicorn_2:cc.Node = new cc.Node();

    audioId:Boolean = null;

    stopPosX:number = 0;

    clear(){
        if (cc.isValid(this.fishNode) && this.fishNode.getChildByName("SwimNode").getComponent(sp.Skeleton).skeletonData) {
            GameResManager.getInstance().setSpineDataToPool(GlobalCsvData.getInstance().getFishInfoById(this.skillFish.fishId).resId,this.fishNode.getChildByName("SwimNode").getComponent(sp.Skeleton).skeletonData)
        }
    }

    init(data:any,recovery:boolean){
        this.skillFish = data.skillFish;
        this.player = GameScene.getInstance().getPlayerByUid(data.playerId);
        let delayTime = 2;
        if(recovery){
           delayTime = this.reconnection();
        }else{
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_liehuoqilin_siwang,true);
            let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
            this.setLeaveFish(fish);
        }
        
        this.loadFireUnicorn();
        this.initSpine();

        if(delayTime < 0){
            delayTime = 0;
        }
        cc.tween(this)
            .delay(delayTime)
            .call(()=>{
                this.startAttack();
            })
            .start();
    }

    initSpine(){
        this.fireUnicorn_1.name = "fireUnicorn_1"
        this.fireUnicorn_2.name = "fireUnicorn_2"
        this.loadSpineNode(this.fireUnicorn_1,RES_PATH.FIRE_UNICORN_PILLAR);
        this.loadSpineNode(this.fireUnicorn_2,RES_PATH.FIRE_UNICORN_B_APERTURE);
    }

    reconnection():number{
        let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
        //@ts-ignore
        let attackTime = fish.node.getChildByName("SwimNode").getComponent(sp.Skeleton)._skeleton.data.animations[1].duration;
        this.setLeaveFish(fish);

        let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFish.deadTime)/1000;
        this.skillFish.curAttackNum = Math.ceil((deliver - 2)/(1 + 1.5 + attackTime)) //2离场时间 3.66动画时长
        if(this.skillFish.curAttackNum <= 0){
            this.skillFish.curAttackNum = 0;
        }
        this.direction = this.skillFish.curAttackNum % 2 == 0 ? this.direction : !this.direction;

        if(this.skillFish.curAttackNum > this.skillFish.totalAttackNum - 1){
            // console.log("重连烈火麒麟攻击结束");
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.FIRE_UNICORN,this.skillFish.id);
            this.sendDataEvent(null,[]);
        }
        // console.log("重连烈火麒麟攻击 === > " + this.skillFish.curAttackNum + "===>" + this.direction);
        return (1 + 1.5 + attackTime) - (deliver - 2)%(1 + 1.5 + attackTime)
    }

    /**烈火麒麟快速离场 */
    setLeaveFish(fish:any,recovery:boolean = false){
        fish.stopHitAmin();
        fish.node.getChildByName("SwimNode").getComponent(sp.Skeleton).setAnimation(0,"act",true);
        if(fish.node.getChildByName("ShadowNode")){
            fish.node.getChildByName("ShadowNode").getComponent(sp.Skeleton).setAnimation(0,"act",true);
        }
        this.fishNode = cc.instantiate(fish.node);
        this.fishNode.active = false;
        let angle = Math.abs(fish.node.angle);
        if(angle%180 == 0){
            if((angle/180)%2 == 0){
                this.direction = true;
            }else{
                this.direction = false;
            }
        }else{
            this.direction = angle%180 < 90;
        }

        let posX = -600;
        if(!this.direction){
            posX = 2160;
        }
        if(recovery){
            NormalFishManager.getInstance().diedFishByOrdinal(fish, this.player, false);
        }else{
            cc.tween(fish.node as cc.Node)
                .to( 2 , { x : posX } )
                .call(()=>{
                    fish.node.active = false;
                    NormalFishManager.getInstance().diedFishByOrdinal(fish, this.player, false);
                })
                .start();
        }
    }
    /**加载攻击时的麒麟 */
    loadFireUnicorn(){
        this.fishNode.removeFromParent();
        this.fishNode.angle = 0;
        this.fishNode.scaleY = 1;
        this.addChild(this.fishNode);
        this.fishNode.setPosition(0,0);
        if(!this.direction){
            this.setPosition(2160,280);
            this.angle = 0;
        }else{
            this.setPosition(-600,280);
            this.angle = 180;
        }
        this.fishNode.active = true;
        let swimNodeSpine = this.fishNode.getChildByName("SwimNode").getComponent(sp.Skeleton);
        swimNodeSpine.clearTracks();
        swimNodeSpine.timeScale = 1;
        let res = GameResManager.getInstance().getSpineDataInMap(GlobalCsvData.getInstance().getFishInfoById(this.skillFish.fishId).resId);
        swimNodeSpine.skeletonData = res;
        swimNodeSpine.setAnimation(0,"act",true);

        if(this.fishNode.getChildByName("ShadowNode")){
            let shadowSpine = this.fishNode.getChildByName("ShadowNode").getComponent(sp.Skeleton);
            shadowSpine.clearTracks();
            shadowSpine.node.active = true;
            shadowSpine.timeScale = 1;
            shadowSpine.skeletonData = res;
            shadowSpine.setAnimation(0,"act",true);
        }
    }
    /**加载攻击特效 */
    loadSpineNode(node:cc.Node,path:string){
        node.setPosition(0,0);
        node.active = false;
        this.addChild(node,-1);
        node.addComponent(sp.Skeleton);
        node.getComponent(sp.Skeleton).premultipliedAlpha = false;
        SkillFishManager.getInstance().loadSpine(node,path).then(()=>{
            
        },()=>{ 
            // console.log("烈火麒麟加载失败");
        })
    }

    startAttack(){
        this.audioId = false;
        this.skillFish.curAttackNum += 1;
        if(this.skillFish.curAttackNum > this.skillFish.totalAttackNum - 1){
            this.sendDataEvent(null,[]);
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.FIRE_UNICORN,this.skillFish.id);
            return;
        }
        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE, {playerId:this.player.getPlayId()});

        this.fishNode.active = true;
        let posX = 0;
        let endPosX = 0;

        if(!this.direction){
            this.angle = 0;
            this.scaleY = 1;
            posX = cc.view.getDesignResolutionSize().width -(cc.view.getDesignResolutionSize().width - cc.view.getVisibleSize().width)/2 - 340;
            endPosX = -500 ;
        }else{
            this.angle = 180;
            this.scaleY = -1;
            posX = (cc.view.getDesignResolutionSize().width - cc.view.getVisibleSize().width)/2 + 340;
            endPosX = 2060;
        }
        this.stopPosX = posX;
        cc.tween(this)
            // @ts-ignore
            .to(1 , { x : posX})
            .call(()=>{
                let swimNodeSpine = this.fishNode.getChildByName("SwimNode").getComponent(sp.Skeleton);
                let shadowSpine = null
                if(this.fishNode.getChildByName("ShadowNode")){
                    shadowSpine = this.fishNode.getChildByName("ShadowNode").getComponent(sp.Skeleton);
                }

                swimNodeSpine.setMix("act","attack",0.2);
                swimNodeSpine.setAnimation(0,"attack",true);
                if(shadowSpine){
                    shadowSpine.setMix("act","attack",0.2);
                    shadowSpine.setAnimation(0,"attack",true);
                }

                swimNodeSpine.setCompleteListener((trackEntry) => {
                    let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                    if(animationName == "attack"){
                        swimNodeSpine.setAnimation(0,"act",true);
                        if(shadowSpine){
                            shadowSpine.setAnimation(0,"act",true);
                        }
                        cc.tween(this)
                            // @ts-ignore
                            .to( 1.5 , { x : endPosX } )
                            .call(()=>{
                                this.direction = !this.direction;
                                this.startAttack();
                            })
                            .start();
                    }
                });

                let fireSpine_1 = this.fireUnicorn_1.getComponent(sp.Skeleton);
                let fireSpine_2 = this.fireUnicorn_2.getComponent(sp.Skeleton);
                if(fireSpine_1.findAnimation("attack")){
                    this.fireUnicorn_1.active = true;
                    fireSpine_1.setAnimation(0,"attack",false);
                    fireSpine_1.setCompleteListener(()=>{
                        this.fireUnicorn_1.active = false;
                    });
                    fireSpine_1.setEventListener(()=>{
                        this.sendDataEvent(null);
                        if(!this.audioId){
                            this.audioId = true;
                            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_liehuoqilin_huozhu,true);
                        }    
                        
                        MapManager.getInstance().node.getComponent(ShakeAction).startShake2(1);
                    });
                }
                if(fireSpine_2.findAnimation("attack")){
                    this.fireUnicorn_2.active = true;
                    fireSpine_2.setAnimation(0,"attack",false);
                    fireSpine_2.setCompleteListener(()=>{             
                        this.fireUnicorn_2.active = false;
                    });
                    fireSpine_2.setEventListener(()=>{
                        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_liehuoqilin_zadi,true);
                        MapManager.getInstance().node.getComponent(ShakeAction).startShake2(1);
                        this.sendDataEvent(3);
                    });
                }
            })
            .start();
    }

    sendDataEvent(rangeType:number,fishList?:any){
        let fishIdList = fishList;
        let playerIdL = [];
        let player = GameScene.getInstance().getPlayerByUid(this.player.getPlayId());

        if(GameData.getIsBigFight()&&!fishList){
            if(rangeType){
                playerIdL = BigFightMgr.getInstance().checkIntersection(this.player,GameDefine.HitRangeType.SCREEN,null,null);
            }else{
                let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId)
                let range = skillFishInfo.rangeParameter[0].match(/\[(\S*)\]/)[1] //[-1,300];[-1,500]2;2
                let pos = new cc.Vec3(this.stopPosX > 720 ? this.stopPosX - 790 : this.stopPosX + 490 , 720/2);
    
                let _range = range.split(",")
                let bRange:cc.Vec2[] = [];
                bRange.push(cc.v2(pos.x - Number(_range[0])/2,pos.y + Number(_range[1])/2))
                bRange.push(cc.v2(pos.x + Number(_range[0])/2,pos.y + Number(_range[1])/2))
                bRange.push(cc.v2(pos.x + Number(_range[0])/2,pos.y - Number(_range[1])/2))
                bRange.push(cc.v2(pos.x - Number(_range[0])/2,pos.y - Number(_range[1])/2))

                playerIdL = BigFightMgr.getInstance().checkIntersection(this.player,GameDefine.HitRangeType.RECT,null,bRange);
            }
        }
        
        if((player.getIsPlayerSelf() || (player.getAsRobot() && AIPlayerManager.getInstance().controlPower)) && !fishList){
            if(rangeType){
                fishIdList = SkillFishManager.getInstance().getFishByRange(null,null,rangeType);
            }else{
                let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId)
                let range = skillFishInfo.rangeParameter[0].match(/\[(\S*)\]/)[1] //[-1,300];[-1,500]2;2
                let rangeType = skillFishInfo.rangeType[0]
                let pos = new cc.Vec3(this.stopPosX > 720 ? this.stopPosX - 790 : this.stopPosX + 490 , 720/2);

                fishIdList = SkillFishManager.getInstance().getFishByRange(pos,range,rangeType);
            }
        }else{
            playerIdL = [];
        }

        let hitFishObj = {
            playerId: this.player.getPlayId(),
            attackNum: this.skillFish.curAttackNum,
            id: this.skillFish.id,
            fishId: fishIdList,
            hitPlayerId:playerIdL
        }
        // console.log("测试点 烈火麒麟 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }
}
