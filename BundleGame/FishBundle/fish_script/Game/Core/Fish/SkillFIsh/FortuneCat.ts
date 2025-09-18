import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import { MapManager } from "../../../Map/MapManager";
import ShakeAction from "../../../Map/ShakeAction";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import { CommonFish } from "../NormalFish/CommonFish";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass, property} = cc._decorator; 

@ccclass
export default class FortuneCat extends SkillFishBase {
    /**对应skillFish.regionNum */
    curAttackNum = 0;
    /**对应regionArray */
    curAttackStage = 0;
    fish:CommonFish = null;
    player:Player = null;
    regionArray:cc.Vec3[] = [];
    skillFish:IFishSkillFishInfo = null;
    nodePool:cc.NodePool = new cc.NodePool();

    scheduleCall_1:Function = null;
    scheduleCall_2:Function = null;

    tweenIndex_1:cc.Tween = null;
    tweenIndex_2:cc.Tween = null;
    
    fortuneCatAttack:cc.Node = null;
    fortuneCatAttackNum:cc.Node = null;
    fortuneCatAttackNum_1:cc.Node = null;

    init(data:any,recovery:boolean = false){
        this.setPosition(0,0);
        this.skillFish = data.skillFish;
        this.player = GameScene.getInstance().getPlayerByUid(data.playerId);;
        this.curAttackNum = 0;
        this.curAttackStage = 0;
        this.fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
        this.fish.setFishPseudoDead(true,this.skillFish.deadTime);
        if(this.fish.getSpineSwim()){
            this.fish.getSpineSwim().timeScale = 1;
        }
        if(this.fish.getSpineShadow()){
            this.fish.getSpineShadow().timeScale = 1;
        }

        let num = this.analysisData(recovery);
        if(num > 0){
            cc.director.getScheduler().enableForTarget(this);
            this.startExecute(num);
        }else{
            this.sendDataEvent();
        }
    }

    analysisData(recovery:boolean = false):number{
        this.regionArray = []
        if (this.skillFish.regionArray != "") {
            let regionArrays = this.skillFish.regionArray.split(";");
            for (let i = 0; i < regionArrays.length; i++) {
                let point = regionArrays[i].split(",");

                let pos = cc.v3(parseFloat(point[0]) + cc.view.getDesignResolutionSize().width/2, 
                    parseFloat(point[1]) + cc.view.getDesignResolutionSize().height/2)
                this.regionArray.push(this.convertToNodeSpaceAR(pos))
            }
        }
        if(recovery){
            let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFish.deadTime)/1000;
            let tatoltime = 0;
            let attackStage = 0;

            let num = 1;
            for (let index = 0; index < this.skillFish.regionNum.length; index++) {
                const regionNum = this.skillFish.regionNum[index];
                tatoltime += (regionNum - 1) * 0.75 + 0.75 + 1.8;
                if(tatoltime >= deliver){
                    this.curAttackNum = index;
                    this.curAttackStage =  attackStage + (tatoltime - deliver < 1.8 + 0.75 ? 1 : Math.ceil((tatoltime - deliver - (1.8 + 0.75))/0.75) + 1) - 1;
                    this.fish.node.active = true;
                    if(tatoltime - deliver < 0.75){
                        this.curAttackNum += 1;
                        this.curAttackStage += 1;
                        return num;
                    }
                    num = this.curAttackStage - attackStage + 1;
                    return num;
                }
                if(index == this.skillFish.regionNum.length - 1){//
                    this.clear(true);
                    return -1;
                }
                attackStage += regionNum;
            }
        }
       return 1;
    }
    /**每次攻击阶段调用一次 */
    startExecute(num:number){
        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE, {playerId:this.player.getPlayId()});
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_maozhua_tiaodong,true);
        this.curAttackNum += 1;
        if(this.curAttackNum > this.skillFish.regionNum.length){
            this.sendDataEvent();
            this.clear(true);
            return;
        }
        if(num == 1){
            cc.director.getScheduler().schedule(()=>{
                cc.director.getScheduler().unscheduleAllForTarget(this);
                if(this.fish.getSpineSwim()){
                    //@ts-ignore
                    this.fish.getSpineSwim().setAnimation(1,"attack",false);
                    //@ts-ignore
                    this.fish.getSpineSwim().setCompleteListener((trackEntry) => {
                        let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                        if(animationName == "attack"){
                            //@ts-ignore
                            this.fish.getSpineSwim().setAnimation(1,"act",true);
                            if(this.player?.getIsPlayerSelf()){
                                this.tweenIndex_1?.stop();
                                this.tweenIndex_1 = MapManager.getInstance().node.getComponent(ShakeAction).startShake1();
                            }
                            // console.log("招财猫攻击动画循环一次");
                        }
                    });
                }
                
                this.startExecuteAttack(num,1.8);
                this.showFortuneCatAttackNum(this.curAttackNum);
            },this,0.75)
        }else{
            //@ts-ignore
            this.fish.getSpineSwim().setAnimation(1,"act",true);
            this.startExecuteAttack(num);
        }
    }

    /**每次攻击阶段中的攻击 */
    startExecuteAttack(num:number,time:number = 0.75){
        if(num > this.skillFish.regionNum[this.curAttackNum - 1]){
            this.startExecute(1);
            return;
        }
        cc.director.getScheduler().unscheduleAllForTarget(this);
        let count = MathUtil.GetRandomNum(2,5); // /每次攻击阶段中的攻击中的单次攻击次数
        this.scheduleCall_2 = ()=>{
            this.showAttackAnima(this.regionArray[this.curAttackStage]);
            this.tweenIndex_2?.stop();
            this.tweenIndex_2 = MapManager.getInstance().node.getComponent(ShakeAction).startShake3();
            count -= 1;
            cc.director.getScheduler().unschedule(this.scheduleCall_2,this);
            cc.director.getScheduler().schedule(this.scheduleCall_1,this,0.15);//每次攻击阶段中的攻击中的单次攻击
        }
        this.scheduleCall_1 = ()=>{
            if(count <= 0){
                this.curAttackStage += 1; 
                cc.director.getScheduler().unscheduleAllForTarget(this);
                this.startExecuteAttack(++num);
            }else{
                if(this.curAttackStage >= this.regionArray.length){
                    // console.log("招财猫攻击次数大于服务器数据");
                    this.curAttackNum = this.regionArray.length;
                    this.sendDataEvent();
                    this.clear(true);
                    return;
                }
                let pos = new cc.Vec3(this.regionArray[this.curAttackStage].x + (Math.random() * 100),this.regionArray[this.curAttackStage].y + (Math.random() * 100));
                this.showAttackAnima(pos);
                count -= 1;
            }
        }
        cc.director.getScheduler().schedule(this.scheduleCall_2,this,time);
    }

    showAttackAnima(pos:cc.Vec3){
        this.loadSpine().then((catPalmNode:cc.Node)=>{
            catPalmNode.setPosition(pos);
            catPalmNode.getComponent(sp.Skeleton).setAnimation(1,"effect",false);
            catPalmNode.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                if(this.nodePool.size() > 4){
                    catPalmNode.removeFromParent();
                }else{
                    this.nodePool.put(catPalmNode);
                }
            });
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_maozhua_luodibaozha,true);
        })
        this.sendDataEvent(pos);
    }
    /**显示攻击次数 */
    showFortuneCatAttackNum(num:number){
        let anima = ()=>{
            this.fortuneCatAttackNum.scale = 6;
            this.fortuneCatAttackNum.opacity = 0;
            this.fortuneCatAttackNum_1.scale = 0;
            this.fortuneCatAttackNum_1.opacity = 0;
            cc.tween(this.fortuneCatAttackNum)
              .delay(1.8)
              .call(()=>{
                this.fortuneCatAttackNum.opacity = 255;
                this.fortuneCatAttackNum_1.opacity = 255;
              })
              .to( 0.2 , { scale : 1.5 } )
              .call(()=>{
                    cc.tween(this.fortuneCatAttackNum_1)
                        .parallel(
                            cc.tween().to( 0.2 , { scale : 6 } ),cc.tween().to( 0.2 , { opacity : 0 } )
                        )
                        .start();
              })
              .delay(0.8)
              .to( 0.1 , { opacity : 0 } )
              .start();
        }

        if(this.fortuneCatAttackNum){
            this.fortuneCatAttackNum.getComponent(cc.Label).string = "x" + num;
            this.fortuneCatAttackNum_1.getComponent(cc.Label).string = "x" + num;
            anima();
        }else{
            window["AssetsUtil"].loadBundleFont("FishBundle", RES_PATH.FONT_FORTUNECAT, function(asset: cc.Font){
                if (cc.isValid(this)) {
                    this.fortuneCatAttackNum = new cc.Node();
                    this.addChild(this.fortuneCatAttackNum);
                    this.fortuneCatAttackNum.setPosition(this.fish.node.position);
                    this.fortuneCatAttackNum.addComponent(cc.Label);

                    let label = this.fortuneCatAttackNum.getComponent(cc.Label);
                    label.lineHeight = 100;
                    label.spacingX = -20;
                    label.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
                    label.verticalAlign = cc.Label.VerticalAlign.TOP;
                    label.fontSize = 1;
                    label.font = asset;
                    this.fortuneCatAttackNum.getComponent(cc.Label).string = "x" + num;
                    this.fortuneCatAttackNum_1 = cc.instantiate(this.fortuneCatAttackNum);
                    this.addChild(this.fortuneCatAttackNum_1);
                    anima();
                }
            }.bind(this));
        }
    }
    /**显示招财猫下落动画 */
    showCatDrop(){
        if(this.fortuneCatAttack){
            this.fortuneCatAttack.getComponent(sp.Skeleton).setAnimation(1,"zhaocaomao",false);
            this.fortuneCatAttack.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                
            });
        }else{
            this.loadSpine().then((catPalmNode:cc.Node)=>{
                if(cc.isValid(this.fish.node)){
                    this.fortuneCatAttack = catPalmNode;
                    this.fortuneCatAttack.setPosition(this.fish.node.position);
                    this.fortuneCatAttack.getComponent(sp.Skeleton).setAnimation(1,"zhaocaomao",false);
                    this.fortuneCatAttack.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                        
                    });
                }
            })
        }
    }

    loadSpine():Promise<cc.Node>{
        return new Promise<cc.Node>((resolve, reject) => {
            if(this.nodePool.size() > 0){
                let catPalmNode = this.nodePool.get();
                this.addChild(catPalmNode);
                resolve(catPalmNode);
                return;
            }
            let catPalmNode = new cc.Node();
            catPalmNode.addComponent(sp.Skeleton);
            this.addChild(catPalmNode);
            catPalmNode.getComponent(sp.Skeleton).premultipliedAlpha = false;
            SkillFishManager.getInstance().loadSpine(catPalmNode,RES_PATH.FORTUNE_CAT).then(()=>{
                resolve(catPalmNode);
            },()=>{
                // console.log("招财猫动画加载失败")
                reject(null);
            })
        })
    }

    sendDataEvent(pos?:cc.Vec3){
        let fishIdList = null;
        let playerIdL = [];
        let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId)
        let range = skillFishInfo.rangeParameter[0].match(/\[(\S*)\]/)[1] //[150]
        let rangeType = skillFishInfo.rangeType[0]

        if(pos&&GameData.getIsBigFight()){
            playerIdL = BigFightMgr.getInstance().checkIntersection(this.player,GameDefine.HitRangeType.CIRCLE,pos,Number(range));
        }

        if(pos){
            if(this.player.getIsPlayerSelf() || (this.player.getAsRobot() && AIPlayerManager.getInstance().controlPower)){
                fishIdList = SkillFishManager.getInstance().getFishByRange(pos,range,rangeType,false); 
            }else{
                playerIdL = [];
            }
        }
        
        let hitFishObj = {
            playerId: this.player.getPlayId(),
            attackNum: pos ? this.curAttackNum : this.skillFish.totalAttackNum,
            id: this.skillFish.id,
            fishId: fishIdList,
            hitPlayerId:playerIdL
        }
        // console.log("测试点 招财猫 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }

    clear(clearFish:boolean = false){
        if(cc.isValid(this.fish.node)&&clearFish){
            this.fish.setFishOwner(this.player);
            this.fish.setFishIsGetByPlayer(true);
            this.fish.playDeathAnimation(cc.v2(this.fish.node.position));

            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.FORTUNE_CAT,this.skillFish.id)
            return;
        }
        cc.director.getScheduler().unscheduleAllForTarget(this);
        this.tweenIndex_1?.stop();
        this.tweenIndex_2?.stop();
        // console.log("清理招财猫")
    }
}   
