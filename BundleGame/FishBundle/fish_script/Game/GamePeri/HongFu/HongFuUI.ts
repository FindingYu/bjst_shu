import BasePopup from "../../../Base/BasePopup";
import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import AudioManager from "../../../Manager/AudioManager";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import MathUtil from "../../../Utils/MathUtils";
import { BatteryInfoManager } from "../../Core/Battery/BatteryInfoManager";
import GameDefine from "../../Define/GameDefine";
import { IRewardInfo } from "../../Define/GameInterface";
import { GameScene } from "../../GameScene";
import ColorWheelManager from "../../Notice/ColorWheelTips/ColorWheelManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class HongFuUI extends BasePopup {
    @property(cc.Node)
    middle:cc.Node = null;

    @property(cc.Label)
    hongFuJu:cc.Label = null;
    @property(cc.Label)
    hongFuDa:cc.Label = null;
    @property(cc.Label)
    hongFuZhong:cc.Label = null;
    @property(cc.Label)
    hongFuXiao:cc.Label = null;
    @property(cc.Node)
    hfjj_lion_sN:cc.Node = null;

    @property(cc.SpriteFrame)
    hfjj_lion_s:cc.SpriteFrame[] = [];
    @property(cc.SpriteFrame)
    hfjj_lion_bg:cc.SpriteFrame[] = [];
    @property(sp.SkeletonData)
    selectEffect:sp.SkeletonData[] = [];

    @property(sp.Skeleton)
    fishEffect:sp.Skeleton = null

    @property(cc.Widget)
    leftzs:cc.Widget = null;
    @property(cc.Widget)
    rightzs:cc.Widget = null;
    @property(cc.Node)
    toptitle:cc.Node = null;

    pool:number = 0;
    /** 奖励类型 1-小奖 2-中 3-大 4-巨 */
    rewardType:number = 2;
    /** 当前奖池 */
    curPool:number = 2;
    /** 奖品 */
    reward:IRewardInfo = null;

    luckData:number[] = [];

    isStart:boolean = false;

    isOver:boolean = false;

    hfjj_GoldL:Map<number,cc.Node[]> = new Map<number,cc.Node[]>();
    hfjj_lionL:Map<number,cc.Node[]> = new Map<number,cc.Node[]>();

    animaNum:number = 0;

    audioId:number = null;

    /**数据是否无效*/
    isDataVoid:boolean = false;

    init(data){
        this.rewardType = data.data.rewardType;
        this.curPool = data.data.curPool;
        this.reward = data.data.reward[0];
        this.isDataVoid = data.isDataVoid;

        this.initLuckData();

        for (let index = 1; index <= 4; index++) {
            this.hfjj_lionL.set(index,[]);
        }
        for (let index = 1; index <= 4; index++) {
            this.hfjj_GoldL.set(index,[]);
        }

        this.toptitle.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_HONGFUTITLE)
    }
    
    async onShow(){
        super.onShow();
        AudioManager.getInstance().pauseMusic();
        
        this.audioId = await AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hongfujujiang_music,true,true);

        this.main.width = this.node.width;
        this.leftzs.updateAlignment();
        this.rightzs.updateAlignment();

        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hongfujujiang_faqianbi,true);

        let anima = this.middle.getComponent(cc.Animation);
        let animationState:any = anima.playAdditive();
        animationState.on(cc.Animation.EventType.FINISHED,()=>{

            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hongfujujiang_qianbiwancheng,true);

            this.isStart = true;

            this.middle.children.forEach(childNode => {
                childNode.getChildByName("effect").active = true;
                childNode.getChildByName("effect").getComponent(sp.Skeleton).setAnimation(0,"start",false);
            });
        },this);

        this.fishEffect.setAnimation(0,"animation",false);
    }

    onLoad(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA,this.response,this);

        this.requestData();
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA,this);

        if(this.audioId){
            AudioManager.getInstance().stopEffect(this.audioId);
        }

        AudioManager.getInstance().resumeMusic();
    }

    requestData(){

    }

    /**抽奖 */// 类型 1-抽奖 2-上报
    requestC2SGreatDraw(){

    }

    LuckRecivedMsg(cmd: number, data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }
    }

    response(eventName:string,data:any){
        if (eventName == GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA) {
            this.isDataVoid = true;
        }
    }

    initUI(){
        if(this.rewardType == 1){
            this.pool = this.reward.num/(GlobalCsvData.getInstance().getGreatAwardConfById(window["net_ctr"].getRoomType()).jackpotProp[0]/100);
        }else if(this.rewardType == 2){
            this.pool = this.reward.num/(GlobalCsvData.getInstance().getGreatAwardConfById(window["net_ctr"].getRoomType()).jackpotProp[1]/100);
        }else if(this.rewardType == 3){
            this.pool = this.reward.num/(GlobalCsvData.getInstance().getGreatAwardConfById(window["net_ctr"].getRoomType()).jackpotProp[2]/100);
        }else if(this.rewardType == 4){
            this.pool = this.reward.num/(GlobalCsvData.getInstance().getGreatAwardConfById(window["net_ctr"].getRoomType()).jackpotProp[3]/100);
        }  

        this.hongFuJu.string = MathUtil.digitalConversion(Number.parseInt((this.pool * GlobalCsvData.getInstance().getGreatAwardConfById(window["net_ctr"].getRoomType()).jackpotProp[3]/100) + ""));
        this.hongFuDa.string = MathUtil.digitalConversion(Number.parseInt((this.pool * GlobalCsvData.getInstance().getGreatAwardConfById(window["net_ctr"].getRoomType()).jackpotProp[2]/100) + ""));
        this.hongFuZhong.string = MathUtil.digitalConversion(Number.parseInt((this.pool * GlobalCsvData.getInstance().getGreatAwardConfById(window["net_ctr"].getRoomType()).jackpotProp[1]/100) + ""));
        this.hongFuXiao.string = MathUtil.digitalConversion(Number.parseInt((this.pool * GlobalCsvData.getInstance().getGreatAwardConfById(window["net_ctr"].getRoomType()).jackpotProp[0]/100) + ""));
    }

    initLuckData(){
        this.luckData = [this.rewardType,this.rewardType];
        let num = MathUtil.GetRandomNum(1,6);

        let randomData = [];
        for (let index = 1; index <= 4; index++) {
            if(index == this.rewardType) continue;

            randomData.push(index,index);
        }

        for (let index = 0; index < num; index++) {
            let typeIdx = MathUtil.GetRandomNum(0,randomData.length-1);
            this.luckData.push(randomData[typeIdx]);
            randomData.splice(typeIdx,1);
        }
    }

    onClick(event:cc.Event,coustomEventData){
        let targetNode:cc.Node = event.target;
        if(this.isOver||this.rewardType == 0||!this.isStart||targetNode.name == "used") return;

        targetNode.name = "used";

        let targetType = 1;
        if(this.luckData.length <= 0){
            targetType = this.rewardType;
            this.isOver = true;
        }else{
            let idx = MathUtil.GetRandomNum(0,this.luckData.length-1);
            targetType = this.luckData[idx];
            this.luckData.splice(idx,1);
        }

        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hongfujujiang_dianji,true);

        let anima = targetNode.getComponent(cc.Animation);
        let animationState:any = anima.playAdditive();
        animationState.on(cc.Animation.EventType.FINISHED,()=>{
            let node = cc.instantiate(this.hfjj_lion_sN);
            node.active = true;
            node.scale = 0;
            this.middle.addChild(node);
            this.hfjj_GoldL.get(targetType).push(targetNode);
            this.hfjj_lionL.get(targetType).push(node);
            node.setPosition(targetNode.position);
            node.getComponent(cc.Sprite).spriteFrame = this.hfjj_lion_bg[targetType - 1];
            node.getChildByName("hfjj_lion_sN").getComponent(cc.Sprite).spriteFrame = this.hfjj_lion_s[targetType - 1];

            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hongfujujiang_shanyao,true);
            
            let anima = node.getComponent(cc.Animation);
            let animationState:any = anima.playAdditive();
            animationState.on(cc.Animation.EventType.FINISHED,()=>{
                
            },this);

            this.scheduleOnce(()=>{
                if(cc.isValid(this.node)){
                    if(this.hfjj_lionL.get(targetType).length == 2){
                        let lionHead = this.main.getChildByName("zs").getChildByName("hfjj_lion_l0" + targetType);
                        let startPosX = 807;
                        let endPosX = 597;
                        if(lionHead.position.x < 0){
                            startPosX = -807;
                            endPosX = -597;
                        }
                        cc.tween(lionHead)
                            .to(0.3 , { x : endPosX })
                            .call(()=>{
                                let eyeAnima = (eyeNode:cc.Node)=>{
                                    let num = 0;
                                    let scheduleIdx = ()=>{
                                        num++;
                                        if(num > 4 ){
                                            this.unschedule(scheduleIdx);
                                            return;
                                        }
                                        eyeNode.active = !eyeNode.active;
                                    }
                                    this.schedule(scheduleIdx,0.1)
                                }
                                eyeAnima(lionHead.getChildByName("eye1"));
                                eyeAnima(lionHead.getChildByName("eye2"));
                            })
                            .delay(2)
                            .to(0.3 , { x : startPosX })
                            .start();
                    }else if(this.hfjj_lionL.get(targetType).length == 3){
                        let showAim = (isFrist:boolean = false)=>{
                            this.animaNum ++;
                            if(this.animaNum == 3){//播两次
                                this.requestC2SGreatDraw();
                                return;
                            }

                            if(this.animaNum > 2){
                                return;
                            }

                            this.hfjj_lionL.get(targetType).forEach((node,idx) => {
                                let effect:cc.Node = null;
                                if(isFrist){
                                    effect = this.hfjj_GoldL.get(targetType)[idx].getChildByName("effect");
                                }else{
                                    effect = node.getChildByName("effect");
                                }
                                
                                effect.removeFromParent();
                                node.addChild(effect);
                                effect.setPosition(0,0);
                                
                                if(!(isFrist && this.hfjj_GoldL.get(targetType)[idx] == targetNode)){
                                    effect.active = true;
                                    effect.getComponent(sp.Skeleton).setAnimation(0,"loop",false);
                                }else{
                                    effect.active = false
                                }
    
                                effect.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                                    let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                                    if(animationName == "loop"){
                                        showAim();
                                    }
                                })
                            });
                        }
                        showAim(true);
                    }
                    
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hongfujujiang_shanyao,true);

                    let effect = node.getChildByName("selectEffect").getComponent(sp.Skeleton);
                    effect.skeletonData = this.selectEffect[targetType - 1]
                    effect.setAnimation(0,"animation",false);
                }
            },0.1);
        },this);
    }

    close(){
        let reward = this.reward;
        let rewardType = this.rewardType;
        this.hide().then(()=>{
            let player = GameScene.getInstance().getPlayerSelf();
            ColorWheelManager.getInstance().showWheel(Number(reward.num),player.getPlayId(),GameDefine.FISHID.TREASURE_BOWL,99999999,"wenzi_hfjj0"+rewardType);
            if(!this.isDataVoid){
                BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(reward.num));
            }
        })
    }
}
