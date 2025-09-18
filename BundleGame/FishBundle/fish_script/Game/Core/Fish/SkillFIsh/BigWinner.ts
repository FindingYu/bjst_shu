import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData, { EFishType } from "../../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import { i18nFont } from "../../../../i18n/i18nFont";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import AudioManager from "../../../../Manager/AudioManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo } from "../../../Define/GameInterface";
import GameResManager from "../../../Resource/GameResManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class BigWinnerFish extends cc.Component {
    isStart:boolean = false;
    player:Player = null;
    /**全部资源加载完才翻牌 */
    loadNum:number = 0;
    cardRoundArray:Array<string[]> = [] /**翻牌列表 x,y;x,y */
    skillFish:IFishSkillFishInfo = null;
    BatteryRatio:number = 0;
    audioId:number = null;

    @property(cc.Node)
    right:cc.Node = null;
    @property(cc.Node)
    start_N:cc.Node = null;
    @property(cc.Node)
    end_N:cc.Node = null;
    @property(cc.Node)
    rounds:cc.Node = null;
    @property(cc.Node)
    reward:cc.Node = null;
    /**普通鱼 */
    @property(cc.SpriteFrame)
    card_bg1:cc.SpriteFrame = null;
    /**赏金 */
    @property(cc.SpriteFrame)
    card_bg2:cc.SpriteFrame = null;
    /**功能鱼 */
    @property(cc.SpriteFrame)
    card_bg3:cc.SpriteFrame = null;
    /**Boss */
    @property(cc.SpriteFrame)
    card_bg4:cc.SpriteFrame = null;
    /**倒计时 */
    @property(cc.Node)
    time:cc.Node = null;

    @property(cc.Node)
    gameStart:cc.Node = null;
    @property(cc.Node)
    gameEnd:cc.Node = null;
    @property(cc.Node)
    wanfa:cc.Node = null;
    @property(cc.Sprite)
    icon_s:cc.Sprite = null;
    @property(cc.SpriteFrame)
    fuka_s:cc.SpriteFrame = null;

    /**待机时间 */
    private _awaitTime: number = 0;
    public get awaitTime(): number {
        return this._awaitTime;
    }
    public set awaitTime(value: number) {
        if(value < 0){
            value = 0;
            let index = MathUtil.GetRandomNum(1,6);
            this.changeCard(this.right.getChildByName("card_" + index),index);
        }
        this._awaitTime = value;
        this.time.getComponent(cc.Label).string = Math.floor(value) +"";
    }

    onLoad(){
        this.initI18n();

        if(GameData.getIsGoldRoom()){
            this.icon_s.spriteFrame = this.fuka_s;
        }
    }

    initI18n(){
        this.gameStart.getComponent(i18nSprite).setI18nPath(RES_PATH.BIGWINNER_KSYX);
        this.gameEnd.getComponent(i18nSprite).setI18nPath(RES_PATH.BIGWINNER_YXJS);
        this.wanfa.getComponent(i18nSprite).setI18nPath(RES_PATH.BIGWINNER_WFSM);

        for (let index = 1; index < 7; index++) {
            let cardItem = this.right.getChildByName("cardItem_" + index);
            cardItem.getChildByName("ratio").getComponent(i18nFont).setI18nPath(RES_PATH.FONT_VIP_NUM_42);
        }

        this.reward.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_PBNUM_40_2);
        this.rounds.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_PBNUM_40_2);
    }

    async startGame(skillFish:IFishSkillFishInfo,player:Player,recovery:boolean){
        this.skillFish = skillFish;
        this.player = player;
        this.BatteryRatio = this.player.getBetChips();
        this.cardRoundArray = [];
        if (this.skillFish.regionArray != "") {
            let regionArrays = this.skillFish.regionArray.split("|");
            for (let i = 0; i < regionArrays.length; i++) {
                this.cardRoundArray.push(regionArrays[i].split(";"));
            }
        }

        if(this.skillFish.curAttackNum == 0){
            this.skillFish.curAttackNum += 1;
        }
        if(!this.audioId){
            this.audioId = await AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_jingcaidayingjia_kaishi,true,true);
        }
        if(recovery){
            this.reconnection();
        }else{
            for (let index = 1; index < 7; index++) {
                this.initCardItem(index,index-1,()=>{
                    this.scheduleOnce(()=>{
                        let animaState:any =  this.right.getComponent(cc.Animation).playAdditive("BigWinnerAnim");
                        animaState.on(cc.Animation.EventType.FINISHED,async ()=>{
                            this.updateAwaitTime();
                            this.isStart = true;
                        });
                    },0.4);
                });
            }
        }
        
        this.rounds.getComponent(cc.Label).string = this.skillFish.curAttackNum + "";
    }
    
    reconnection(){
        this.updateAwaitTime(true);
        if(this.skillFish.curAttackNum > this.skillFish.totalAttackNum){
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.BIG_WINNER,this.skillFish.id);
            this.sendDataEvent();
            // console.log("重连竞猜大赢家 已经结束")
            return;
        }
        for (let index = 1; index < 7; index++) {
            let card = this.right.getChildByName("card_" + index);
            let cardItem = this.right.getChildByName("cardItem_" + index);
            cardItem.scaleX = 0;
            cardItem.setPosition(card.position);
            card.active = true;
        }
        for (let index = 0; index < this.skillFish.curAttackNum - 1; index++) {
            const cardInfo = this.cardRoundArray[index];
            this.reward.getComponent(cc.Label).string = Number(this.reward.getComponent(cc.Label).string) + Number(cardInfo[0].split(",")[1]) * this.BatteryRatio +""; 
        }
        this.isStart = true;
    }
    
    updateAwaitTime(recovery?:boolean){
        let awaitTime = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).awaitTime;
        if(recovery){
            let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFish.updateTime)/1000 - this.right.getComponent(cc.Animation).getAnimationState("BigWinnerAnim").duration - 0.4;
            if(this.skillFish.curAttackNum !== 0){
                awaitTime += this.right.getComponent(cc.Animation).getAnimationState("BigWinnerAnim").duration;
                this.skillFish.curAttackNum += (Math.floor(deliver/awaitTime) < 0 ? 0 : Math.floor(deliver/awaitTime)) + 1;
            }
            this.awaitTime = awaitTime - deliver%awaitTime;
        }else{
            this.awaitTime = awaitTime;
        }
        if(this.awaitTime > GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).awaitTime){
            this.awaitTime = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).awaitTime;
        }
        if(this.skillFish.curAttackNum > this.skillFish.totalAttackNum){
            this.sendDataEvent();
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.BIG_WINNER,this.skillFish.id);
            return;
        }
    }

    update(dt){
        if(this.isStart){
            this.time.active = true;
            this.awaitTime -= dt;
        }else{
            this.time.active = false;
        }
    }

    changeCard(event:any, customEventData){
        if(!this.isStart){
            return;
        }
        this.sendDataEvent();
        let target = null;
        if(event.target){
            target = event.target;
        }else{
            target = event;
        }
        this.isStart = false;
        target.active = false;
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_jingcaidayingjia_fanpai,true);
        this.right.getChildByName("cardItem_" + Number(customEventData)).active = true;
        this.right.getChildByName("cardItem_" + Number(customEventData)).getComponent(cc.Animation).playAdditive();
        this.initCardItem(Number(customEventData),0); 
        this.reward.getComponent(cc.Label).string = Number(this.reward.getComponent(cc.Label).string) + (this.BatteryRatio * Number(this.cardRoundArray[this.skillFish.curAttackNum - 1][0].split(",")[1])) + "";
        // this.showAllCardEffect(false);
        let selectEffect = this.right.getChildByName("selectEffect");
        selectEffect.setPosition(target.position);
        selectEffect.active = true;
        selectEffect.getComponent(sp.Skeleton).setAnimation(1,"animation",true);//0.46
        selectEffect.getComponent(sp.Skeleton).setCompleteListener((trackEntry)=>{
            let loopCount = Math.floor(trackEntry.trackTime / trackEntry.animationEnd);
            if(loopCount == 2){
                selectEffect.getComponent(sp.Skeleton).clearTrack(1);
                selectEffect.getComponent(sp.Skeleton).setToSetupPose();
                selectEffect.active = false;
            }
        })
        
        this.cardRoundArray[this.skillFish.curAttackNum - 1].splice(0,1);
        this.cardRoundArray[this.skillFish.curAttackNum - 1] = this.randomCard(this.cardRoundArray[this.skillFish.curAttackNum - 1]);
        this.scheduleOnce(()=>{
            let num = 0;
            for (let index = 1; index < 7; index++) {
                if(index == Number(customEventData)){
                    continue;
                }
                this.initCardItem(index,num,()=>{
                    this.showAllCard(Number(customEventData));
                });
                num++;
            }
        },0.4)
    }

    randomCard(arr:string[]){
        let cloneArr = arr.concat();
        let len = cloneArr.length;
        for (let i = 0; i < len; i++) {
            let index = Math.floor(Math.random() * cloneArr.length);
            let temp = cloneArr[index];
            cloneArr[index] = cloneArr[i];
            cloneArr[i] = temp;
        }
        return cloneArr;
    }

    initCardItem(cardIdx,dataIdx:number,call?:Function){
        let info = this.cardRoundArray[this.skillFish.curAttackNum - 1][dataIdx].split(",");
        let fishId = info[0];
        let ratio = info[1];
        let fishInfo = GlobalCsvData.getInstance().getFishInfoById(Number(fishId));
        let cardItem = this.right.getChildByName("cardItem_" + cardIdx);
        cardItem.getChildByName("fishIco").active = false;
        cardItem.getChildByName("fishName").active = false;
        cardItem.getChildByName("ratio").active = false;
        if(fishInfo){
            let killImg = fishInfo.killImg;
            let resId = fishInfo.resId;
            this.setCardBg(fishInfo.fishType,cardItem);
            GameResManager.getInstance().loadWheelFishNetRes(killImg).then((res)=>{
                if (cc.isValid(this.node)) {
                    cardItem.getChildByName("fishIco").getComponent(cc.Sprite).spriteFrame = res;
                    GameResManager.getInstance().loadWheelTextRes(resId + "").then((tipsImg:cc.SpriteFrame)=>{
                        if (cc.isValid(this.node)) {
                            cardItem.getChildByName("fishName").getComponent(cc.Sprite).spriteFrame = tipsImg;

                            cardItem.getChildByName("fishIco").active = true;
                            cardItem.getChildByName("fishName").active = true;
                            cardItem.getChildByName("ratio").active = true;

                            this.loadNum += 1;
                            if(this.loadNum == 6){
                                this.loadNum = 0;
                                call && call();
                            }
                        }
                    },()=>{
                        // console.log("竞猜大赢家 彩盘文字加载失败 ====>>>" + resId);
                    });
                    this.right.getChildByName("cardItem_" + cardIdx).getChildByName("ratio").getComponent(cc.Label).string = ratio + "";
                }
            },()=>{
                // console.log("竞猜大赢家 鱼图鉴加载失败 ===>>" + fishId);
            })
        }else{
            this.loadNum += 1;
            this.setCardBg(null,this.right.getChildByName("cardItem_" + cardIdx));
        }
        
    }

    setCardBg(fishType:number,node:cc.Node){
        let spriteFrame = this.card_bg1;
        if(!fishType){
            node.getComponent(cc.Sprite).spriteFrame = spriteFrame;
            return;
        }
        if(fishType == EFishType.COMING_FISH){
            spriteFrame = this.card_bg1;
        }else if(fishType == EFishType.REWARD_BOSS || fishType == EFishType.REWARD_FISH){
            spriteFrame = this.card_bg2;
        }else if(fishType == EFishType.SKILL_FISH){
            spriteFrame = this.card_bg3;
        }else{
            spriteFrame = this.card_bg4;
        }

        if(fishType == EFishType.SPECIAL_BOSS || fishType == EFishType.ROOM_BOSS || fishType == EFishType.SKILL_BOSS || fishType == EFishType.REWARD_BOSS ){
            node.getChildByName("fishIco").scale = 0.64;
        }else{
            node.getChildByName("fishIco").scale = 0.78;
        }
        node.getComponent(cc.Sprite).spriteFrame = spriteFrame;
    }

    // showAllCardEffect(isActive:boolean){
    //     for (let index = 1; index < 7; index++) {
    //         this.right.getChildByName("card_" + index).getChildByName("startEffect").active = isActive;
    //     }
    // }

    showAllCard(idx:number){
        for (let index = 1; index < 7; index++) {
            this.right.getChildByName("card_" + index).active = false;
        }
        
        for (let index = 1; index < 7; index++) {
            this.right.getChildByName("cardItem_" + index).active = true;
            if(index != idx){
                this.right.getChildByName("cardItem_" + index).getComponent(cc.Animation).playAdditive();
            }
        }

        this.skillFish.curAttackNum += 1;
        if(this.skillFish.curAttackNum > this.skillFish.totalAttackNum){
            this.end_N.parent.active = true;
            this.start_N.active = false;
            this.end_N.active = true;
            this.scheduleOnce(()=>{
                SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.BIG_WINNER,this.skillFish.id);
                // console.log("竞猜大赢家结束")
            },1.5)
            return;
        }

        this.scheduleOnce(()=>{
            this.next();
        },1.5)
    }

    next(){
        this.right.getChildByName("selectEffect").active = false;
        this.loadNum = 0;
        this.rounds.getComponent(cc.Label).string = this.skillFish.curAttackNum + "";
        let animaState:any =  this.right.getComponent(cc.Animation).playAdditive("BigWinnerNextAnim");
        animaState.on(cc.Animation.EventType.FINISHED,()=>{
            this.updateAwaitTime();
            this.isStart = true;
            this.start_N.active = true;
            this.end_N.active = false;
        });
    }

    sendDataEvent(){
        let hitFishObj = {
            playerId: this.player.getPlayId(),
            attackNum: this.skillFish.curAttackNum,
            id: this.skillFish.id,
            fishId: null,
            hitPlayerId:null
        }
        // console.log("测试点 sendDataEvent");
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }

    clear(){
        if(this.audioId){
            AudioManager.getInstance().stopEffect(this.audioId);
        }
    }
}
