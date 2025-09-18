import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import ColorWheelManager from "../../../Notice/ColorWheelTips/ColorWheelManager";
import { BatteryInfoManager } from "../../Battery/BatteryInfoManager";
import { BatteryManager } from "../../Battery/BatteryManager";
import Player from "../../Player/Player";
import { CommonFish } from "../NormalFish/CommonFish";
import GodOfWealth from "../NormalFish/FishComponent/GodOfWealth";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass} = cc._decorator;

@ccclass
export default class GodWealth extends SkillFishBase {
    player:Player = null;

    skillFish:IFishSkillFishInfo = null;

    fish:cc.Node = null;

    private objTween:cc.Tween = null;

    private goldEffect:cc.Node = new cc.Node;
    private lightEffect:cc.Node = new cc.Node;

    private delayTime:number = 0;

    private times:number = 0;

    private curRatioJump:number = 0;

    private recovery:boolean = false;

    private audioTDId:number = -1;
    private audioXHId:number = -1;
    
    async init(data:any,recovery:boolean){
        this.recovery = recovery;
        this.skillFish = data.skillFish;
        this.player = GameScene.getInstance().getPlayerByUid(data.playerId);

        this.audioXHId = await AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_cs_xunhuan,true,true);

        if(recovery){
            this.reconnection();
            this.showAnima();
        }else{
            this.moveAnima();
        }        
        this.addChild(this.goldEffect);
        this.addChild(this.lightEffect,0);
        this.goldEffect.addComponent(sp.Skeleton);
        this.goldEffect.getComponent(sp.Skeleton).premultipliedAlpha = false;
        this.lightEffect.addComponent(sp.Skeleton);
        this.lightEffect.getComponent(sp.Skeleton).premultipliedAlpha = false;
        this.goldEffect.setPosition(780,380);
        this.lightEffect.setPosition(780,320);
        this.lightEffect.active = false;

        SkillFishManager.getInstance().loadSpine(this.goldEffect,RES_PATH.UI_DLD_JINBI);
        SkillFishManager.getInstance().loadSpine(this.lightEffect,RES_PATH.EFFECT_CS_BG);
    }

    reconnection(){
        //@ts-ignore
        let animaTime = 1.16;
        let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFish.deadTime)/1000;
        let moveTime = 0.8 + animaTime;
        this.times = Math.ceil((deliver - moveTime)/2.4);
        this.delayTime = 2.4 - (deliver - moveTime)%2.4
        if(deliver - moveTime <= 0){
            this.times = 0;
            this.delayTime = Math.abs(deliver - moveTime);

            for (let index = 0; index < this.skillFish.regionNum.length; index++) {
                let batteryPosId = GameScene.getInstance().getPlayerByUid(this.skillFish.regionNum[index]).getBatteryPosId();
                BatteryInfoManager.getInstance().updateCoinAnima(batteryPosId,-Number.parseInt((Number(this.skillFish.totalGold)/this.skillFish.regionNum.length)+ ""));
            }
        }else{
            let betChips = this.player.getBetChips();
            let allRatioJump = Number(this.skillFish.totalGold);
            let fishInfo = GlobalCsvData.getInstance().getFishInfoById(this.skillFish.fishId);
            let compareRatioJump = Math.max(fishInfo.ratioJump,allRatioJump/betChips*0.2) //比较基础倍率
            this.curRatioJump = 0;
            let leftBonus = allRatioJump - this.curRatioJump
            let jumpBet:number = 0.1; //每次跳动当前倍率
            if (leftBonus <= compareRatioJump*betChips) {
                this.curRatioJump = allRatioJump;
            }else{
                for (let index = 0; index < this.times; index++) {
                    if(index == 0){
                        this.curRatioJump = fishInfo.ratioJump*betChips;
                    }else{
                        let leftBonus = allRatioJump - this.curRatioJump;
                        if(leftBonus <= 0){
                            break;
                        }else{
                            if (leftBonus <= compareRatioJump*betChips) {
                                this.curRatioJump = allRatioJump;
                            }else{
                                this.curRatioJump = this.curRatioJump + allRatioJump/betChips*jumpBet*betChips;
                            }
                        }
                    }
                }
            }
            if(this.curRatioJump == allRatioJump){
                this.sendDataEvent();
            }else{
                for (let index = 0; index < this.skillFish.regionNum.length; index++) {
                    let batteryPosId = GameScene.getInstance().getPlayerByUid(this.skillFish.regionNum[index]).getBatteryPosId();
                    BatteryInfoManager.getInstance().updateCoinAnima(batteryPosId,-Number.parseInt((Number(this.skillFish.totalGold)/this.skillFish.regionNum.length) + ""));
                }
            }
        }
    }

    moveAnima(){
        let fish:CommonFish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
        NormalFishManager.getInstance().playFishBombAni(fish);
        fish.getSpineSwim().timeScale = 1;
        cc.tween(fish.node)
            .delay(1.16)
            .to( 0.8 , { position : cc.v3(780,320) } )
            .call(()=>{
                this.showAnima();
            })
            .start();
    }

    showAnima(){
        let fish:CommonFish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
        fish.getSpineSwim().timeScale = 1;
        if(!fish){
            for (let index = 0; index < this.skillFish.regionNum.length; index++) {
                let batteryPosId = GameScene.getInstance().getPlayerByUid(this.skillFish.regionNum[index]).getBatteryPosId();
                BatteryInfoManager.getInstance().updateCoinAnima(batteryPosId,Number.parseInt((Number(this.skillFish.totalGold)/this.skillFish.regionNum.length) + ""));
            }
            this.sendDataEvent();
            return;
        }
        this.fish = cc.instantiate(fish.node);
        this.addChild(this.fish);
        this.fish.setPosition(780,320);
        this.fish.active = true;
        fish.notifyFishDeadEvent();
        if(!this.recovery){
            let spineSwinN = this.fish.getChildByName("SwimNode");
            let node = new cc.Node();
            spineSwinN.parent.addChild(node,-1);
            node.setAnchorPoint(0.5,0);
            node.setPosition(spineSwinN.x,-136);
            spineSwinN.removeFromParent();
            node.addChild(spineSwinN);
            spineSwinN.setPosition(0,136);
            node.scale = 0;

            spineSwinN.removeFromParent();
            node.parent.addChild(spineSwinN,-1);
            spineSwinN.setPosition(0,0);
            node.destroy();
            this.showGoldJump();
        }else{
            let spineSwinN = this.fish.getChildByName("SwimNode");
            this.fish.getChildByName("ShadowNode").active = false;
            spineSwinN.getComponent(sp.Skeleton).setAnimation(0,"act",true);
            let godOfWealth = this.fish.getChildByName("GodOfWealth").getComponent(GodOfWealth);
            godOfWealth.updateSkillUI();
            godOfWealth.setGold(MathUtil.digitalConversion(this.curRatioJump));

            cc.tween(this.fish)
                .delay(this.delayTime)
                .call(()=>{
                    this.showGoldJump();
                })
                .start();
        }
    }

    showGoldJump(){
        let godOfWealth = this.fish.getChildByName("GodOfWealth").getComponent(GodOfWealth);
        godOfWealth.updateSkillUI();
        godOfWealth.setGold(MathUtil.digitalConversion(this.curRatioJump));

        let betChips = this.player.getBetChips();
        let allRatioJump = Number(this.skillFish.totalGold);
        let fishInfo = GlobalCsvData.getInstance().getFishInfoById(this.skillFish.fishId);
        let compareRatioJump = Math.max(fishInfo.ratioJump,allRatioJump/betChips*0.2) //比较基础倍率
        let leftBonus = allRatioJump - this.curRatioJump
        let jumpBet:number = 0.1; //每次跳动当前倍率
        let curJumpScaleX:number = godOfWealth.node.scaleX;
        let curJumpScaleY:number = godOfWealth.node.scaleY;
        let jumpScaleX = 0.8;
        let jumpScaleY = 0.8;
        if(curJumpScaleX < 0){
            jumpScaleX = -jumpScaleX;
        }
        if(curJumpScaleY < 0){
            jumpScaleY = -jumpScaleY;
        }
        let jump = async (jumpTime: number, TojumpPoint:number, startPoint:number)=>{
            let obj = {a:startPoint}
            this.objTween?.stop()
            let spineSwinN = this.fish.getChildByName("SwimNode");
            spineSwinN.getComponent(sp.Skeleton).setAnimation(0,"attack",false);
            spineSwinN.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                if(animationName == "attack"){
                    spineSwinN.getComponent(sp.Skeleton).setAnimation(0,"act",true);
                }else if(animationName == "dead"){
                    this.jumpEnd();
                }
            })

            this.lightEffect.active = true;
            cc.tween(this)
                .delay(0.66)
                .call(()=>{
                    this.lightEffect.getComponent(sp.Skeleton).setAnimation(0,"anima1",false);
                })
                .start();

            if(this.audioTDId){
                AudioManager.getInstance().stopEffect(this.audioTDId);
            }
            this.audioTDId = await AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_cs_tiaodong,true,true);

            this.objTween =  cc.tween(obj)
                .to(jumpTime, { a: TojumpPoint} ,{progress : (start, end, current, t) => {
                        if (cc.isValid(this)) {
                            let val =  Number.parseInt((start + (end - start) * t))
                            godOfWealth.setGold(MathUtil.digitalConversion(val));
                            if (t >= 1) {
                                let goldEffect = cc.instantiate(this.goldEffect);
                                this.addChild(goldEffect);
                                goldEffect.getComponent(sp.Skeleton).setAnimation(0,"animation",false);
                                goldEffect.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                                    let _animationName = trackEntry.animation ? trackEntry.animation.name : "";
                                    if(_animationName == "animation"){
                                        goldEffect.removeFromParent();
                                    }
                                })

                                if(this.audioTDId){
                                    AudioManager.getInstance().stopEffect(this.audioTDId);
                                }

                                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_cs_fangda,true);
                                cc.tween(godOfWealth.node)
                                    .parallel(
                                        cc.tween().to( 0.1 , { scaleX : curJumpScaleX + jumpScaleX } ),
                                        cc.tween().to( 0.1 , { scaleY : curJumpScaleY + jumpScaleY } )
                                    )
                                    .parallel(
                                        cc.tween().to( 0.6 , { scaleX : curJumpScaleX } ),
                                        cc.tween().to( 0.6 , { scaleY : curJumpScaleY } )
                                    )
                                    .delay(0.4)
                                    .call(()=>{
                                        if(TojumpPoint == allRatioJump){
                                            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_cs_jieshu,true);

                                            spineSwinN.getComponent(sp.Skeleton).setAnimation(0,"dead",false);
                                            this.lightEffect.setSiblingIndex(100);
                                            this.lightEffect.getComponent(sp.Skeleton).setAnimation(0,"anima2",false);
                                        }
                                    })
                                    .delay(0.4)
                                    .call(()=>{
                                        this.curRatioJump = TojumpPoint;
                                        let leftBonus = allRatioJump - this.curRatioJump;
                                        if(leftBonus <= 0){
                                            
                                        }else{
                                            if (leftBonus <= compareRatioJump*betChips) {
                                                jump(0.9,allRatioJump,this.curRatioJump);
                                            }else{
                                                jump(0.9,this.curRatioJump + allRatioJump/betChips*jumpBet*betChips,this.curRatioJump)
                                            }
                                        }
                                    })
                                    .start();
                                
                            }
                        }
                    }})
            .start()
        }

        if (leftBonus <= compareRatioJump*betChips) {
            godOfWealth.setGold(MathUtil.digitalConversion(allRatioJump));
            this.jumpEnd();
        }else{
            if(!this.recovery || (this.recovery && this.times == 0)){
                jump(0.9,fishInfo.ratioJump*betChips,this.curRatioJump)
            }else{
                if(leftBonus <= 0){
                    this.sendDataEvent();            
                }else{
                    if (leftBonus <= compareRatioJump*betChips) {
                        jump(0.9,allRatioJump,this.curRatioJump);
                    }else{
                        jump(0.9,this.curRatioJump + allRatioJump/betChips*jumpBet*betChips,this.curRatioJump)
                    }
                }
            }
        }
    }

    jumpEnd(){
        let posL:{pos:cc.Vec3,node:cc.Node,posId:number}[] = [];
        for (let index = 0; index < this.skillFish.regionNum.length; index++) {
            let godOfWealthN = cc.instantiate(this.fish.getChildByName("GodOfWealth"));
            godOfWealthN.getComponent(GodOfWealth).setGold(MathUtil.digitalConversion(Number.parseInt((Number(this.skillFish.totalGold)/this.skillFish.regionNum.length)+"")),false);
            this.fish.addChild(godOfWealthN);
            let player = GameScene.getInstance().getPlayerByUid(Number(this.skillFish.regionNum[index]));
            if(!player) continue;
            let batteryPos = BatteryManager.getInstance().node.convertToWorldSpaceAR(BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()]);
            posL.push({pos:this.fish.convertToNodeSpaceAR(cc.v3(batteryPos.x,(batteryPos.y + (player.getBatteryPosId() > 1 ? - 200 : 200)))),node:godOfWealthN,posId:player.getBatteryPosId()});
        }
        this.fish.getChildByName("GodOfWealth").active = false;
        let send = false;
        posL.forEach(element => {
            cc.tween(element.node)
                .parallel(
                    cc.tween().to( 1 , { position : cc.v3(element.pos) } ),
                    cc.tween().to( 1 , { scaleX : (element.node.scaleX < 0 ? -0.5 : 0.5) } ),
                    cc.tween().to( 1 , { scaleY : (element.node.scaleY < 0 ? -0.5 : 0.5) } )
                )
                .delay(0.3)
                .parallel(
                    cc.tween().to( 0.2 , { scaleX : (element.node.scaleX < 0 ? -0.8 : 0.8) } ),
                    cc.tween().to( 0.2 , { scaleY : (element.node.scaleY < 0 ? -0.8 : 0.8) } )
                )
                .parallel(
                    cc.tween().to( 0.1 , { scaleX : 0 } ),
                    cc.tween().to( 0.1 , { scaleY : 0 } )
                )
                .call(()=>{
                    if(!send){
                        this.showRibbonAndCoin();
                        send = true;
                        this.sendDataEvent();
                    }
                })
                .start();
        });
    }

    sendDataEvent(){
        let hitFishObj = {
            playerId: this.player.getPlayId(),
            attackNum: 1,
            id: this.skillFish.id,
            fishId: [],
            hitPlayerId:null
        }
        // console.log("测试点 转盘 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
        SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.GOD_OF_WEALTH,this.skillFish.id);
    }

    /**
     *展示转盘 更新总金币
     */
    showRibbonAndCoin(){
        for (let index = 0; index < this.skillFish.regionNum.length; index++) {
            let goldNum = Number.parseInt((Number(this.skillFish.totalGold)/this.skillFish.regionNum.length) + "");
            let playerId = this.skillFish.regionNum[index];
            let batteryPosId = GameScene.getInstance().getPlayerByUid(playerId).getBatteryPosId();
            ColorWheelManager.getInstance().addWheelData(goldNum,playerId,this.skillFish.fishId,this.skillFish.id,null,()=>{
                BatteryInfoManager.getInstance().updateCoinAnima(batteryPosId,goldNum);
            },this.skillFish.betNum) 
        } 
    }

    clear(){
        if(this.audioXHId){
            AudioManager.getInstance().stopEffect(this.audioXHId);
        }
        if(this.audioTDId){
            AudioManager.getInstance().stopEffect(this.audioTDId);
        }
    }
}
