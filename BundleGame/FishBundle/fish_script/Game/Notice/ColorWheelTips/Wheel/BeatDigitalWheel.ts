import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import AudioManager from "../../../../Manager/AudioManager";
import MathUtil from "../../../../Utils/MathUtils";
import { GameScene } from "../../../GameScene";
import GameResManager from "../../../Resource/GameResManager";
import ColorWheelManager from "../ColorWheelManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import Player from "../../../Core/Player/Player";
const {ccclass, property} = cc._decorator;

@ccclass
export default class BeatDigitalWheel extends cc.Component {

    //缩放根节点
    @property(cc.Node)
    baseNode:cc.Node = null;

    //转盘
    @property(sp.Skeleton)
    compass:sp.Skeleton = null

    //鱼
    @property(cc.Sprite)
    fishIcon:cc.Sprite = null
    
    //金币提示
    @property(cc.Label)
    money: cc.Label = null;

    //文字提示
    @property(cc.Node)
    tips: cc.Node = null;

    //文字内容提示
    @property(cc.Sprite)
    tipsImg: cc.Sprite = null;

    //特效
    @property(sp.Skeleton)
    moneyEffect:sp.Skeleton = null;

    //子弹倍数
    @property(cc.Label)
    betNum:cc.Label = null;

    private curRatioJump:number = 0 //累计已经跳过的数字
    private allRatioJump:number = 0 //总数字
    private compareRatioJump:number = 0 //比较数字
    private betChips:number = 0 //玩家炮倍
    private fishInfo:any = null //鱼配置
    private curJumpScale:number = 0//数字跳动缩放
    private curJumpDowmScale:number = 1.0//数字跳动恢复
    private curJumpDelay:number = 0.64//数字跳动恢复

    private jumpScale:number = 0.01; //每次数字变大
    private jumpDelay:number  = 0.064 //每次减少时间
    private jumpBet:number = 0.18; //每次跳动当前倍率

    private callBack:Function = null; //回调
    private fishOrdinalId:string = null;

    private jumpNum:number = 0;
    private jumpAudioId:number = null;

    private obj:any = null
    private baseNodeTween:cc.Tween = null;
    private moneyNodeTween:cc.Tween = null;
    private objTween:cc.Tween = null;

    private player:Player = null;

    onLoad() {
        this.tips.active = false
        this.money.node.active = false
        this.moneyEffect.node.active = false
    }
    
    onDestroy(){
        this.baseNodeTween?.stop();
        this.moneyNodeTween?.stop();
        this.objTween?.stop();
        this.stopJumpEffect();
    }

    unuse(){
        this.baseNodeTween?.stop();
        this.moneyNodeTween?.stop();
        this.objTween?.stop();
        this.stopJumpEffect();
        this.jumpNum = 0;
    }

    reuse(){
    }

    showRibbonInfo(bonus:any,playerId:any,fishOrdinalId:any,fishInfo:any,wheelTextPath:string,callBack:Function,multi?:number){
        if(multi == null || multi <= 0){
            this.betNum.node.parent.active = false;
        }

        this.betNum.string = multi + "";
        this.player = GameScene.getInstance().getPlayerByUid(playerId);
        if(this.player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
       
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_jiangjinyu_caipan,true);
        
        this.fishOrdinalId = fishOrdinalId
        this.jumpNum = 0;
        this.compass.node.active = true
        this.compass.setAnimation(0, "animation", true);
        this.tips.active = true
        this.tipsImg.node.active = false;
        GameResManager.getInstance().loadWheelTextRes(wheelTextPath).then((tipsImg:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                this.tipsImg.spriteFrame = tipsImg;
                this.tipsImg.node.active = true;
            }
        },()=>{
            // console.log("[BeatDigitalWheel] 彩盘文字加载失败  ====>>> " + wheelTextPath);
        });

        this.fishIcon.node.active = true
        this.fishIcon.node.scale = 1.0
        let fishConfig = GlobalCsvData.getInstance().getFishInfoById(fishInfo.resId);
        let killImg = fishConfig.killImg.split("_")
        if (killImg[1] == "caipan01") {
            this.fishIcon.node.scale = 0.73
        }
        GameResManager.getInstance().loadWheelFishNetRes(fishConfig.killImg).then((fishIcon:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                this.fishIcon.spriteFrame = fishIcon;
            }
        },()=>{
            // console.log("[BeatDigitalWheel] 彩盘鱼图标加载失败 ====>>>" + fishConfig.killImg);
        });

        this.money.node.active = true
        this.fishInfo = fishInfo
        this.callBack = callBack
        this.betChips = this.player.getBetChips()

        this.allRatioJump = Number(bonus) 
        this.curRatioJump = 0
        this.curJumpScale = 1.5  //数字起始缩放大小
        this.curJumpDowmScale = 1.0
        this.curJumpDelay = 0.48

        this.compareRatioJump = Math.max(this.fishInfo.ratioJump,this.allRatioJump/this.betChips*0.2) //比较基础倍率

        let leftBonus = this.allRatioJump - this.curRatioJump
        if (leftBonus <= this.compareRatioJump*this.betChips) {
            this.showMoneyEffect()
            this.money.string = MathUtil.digitalConversion(leftBonus) 
            this.baseNode.scale = 0.0
            this.baseNodeTween?.stop()
            this.baseNodeTween = cc.tween(this.baseNode).to(0.192, { scale:this.curJumpScale})
                .to(0.16, { scale: 1.0 })
                .to(0.16, { scale: 1.2 })
                .to(0.16, { scale: 1.0 })
                .delay(3.0)
                .call(()=>{
                    this.playEffect(100);
                    EventDispatcher.notify(GAME_MSG_TYPE.EVENT_WHEEL_JUMP,{ordinalId:this.fishOrdinalId.substring(0,this.fishOrdinalId.indexOf("W")),isLast:true});
                })
                .to(0.192, { scale: this.curJumpScale }).to(0.128, { scale: 0 }).call(()=>{
                    ColorWheelManager.getInstance().retrieveWheel(this.fishOrdinalId)
                    if (this.callBack) {
                        this.callBack()
                    }
                }).start();
        }else{
            this.showMoneyEffect()
            this.baseNode.scale = 0.0
            this.baseNodeTween?.stop()
            this.baseNodeTween = cc.tween(this.baseNode).to(0.192, { scale:this.curJumpScale})
                .to(0.16, { scale: 1.0 })
                .to(0.16, { scale: 1.2 })
                .to(0.16, { scale: 1.0 })
                .call(()=>{
                    this.playJumpEffect();
                })
                .delay(2.0)
                .start();
            
            this.jumpShowRibbonTween(2.672,this.fishInfo.ratioJump*this.betChips,this.curRatioJump)
        }
    }

    reduceShowRibbon(){
        let leftBonus = this.allRatioJump - this.curRatioJump
        if(leftBonus <= 0){
            this.stopJumpEffect();
            this.baseNodeTween?.stop()
            this.jumpMoneyNode(()=>{
                this.baseNodeTween = cc.tween(this.baseNode).delay(3.0)
                .call(()=>{
                    this.playEffect(100);
                })
                .to(0.192, { scale: this.curJumpScale }).to(0.128, { scale: 0 }).call(()=>{
                    ColorWheelManager.getInstance().retrieveWheel(this.fishOrdinalId)
                    if (this.callBack) {
                        this.callBack()
                    }
                }).start(); 
            },true)
        }else{
            this.showMoneyEffect()
             if (leftBonus <= this.compareRatioJump*this.betChips) {
                this.jumpMoneyNode(()=>{
                    this.jumpShowRibbonTween(0.64,this.allRatioJump,this.curRatioJump);
                },false)
            }else{
                this.jumpMoneyNode(()=>{
                    this.jumpShowRibbonTween(0.64,this.curRatioJump + Math.floor(this.allRatioJump/this.betChips*this.jumpBet)*this.betChips,this.curRatioJump);
                },false)
            }
        }
    }

    jumpMoneyNode(callBack:Function,isLast:boolean){
        this.moneyNodeTween?.stop();
        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_WHEEL_JUMP,{ordinalId:this.fishOrdinalId.substring(0,this.fishOrdinalId.indexOf("W")),isLast:isLast});
        this.moneyNodeTween =  cc.tween(this.money.node).to(0.032, { scale:this.curJumpScale}).call(()=>{
            this.playEffect(++this.jumpNum);
        }).to(this.curJumpDelay, { scale: this.curJumpDowmScale }).delay(this.curJumpDelay).call(()=>{
            callBack && callBack()
        }).start();
    }

    jumpShowRibbonTween(jumpTime: number, TojumpPoint:number, startPoint:number){
        this.obj = {a:startPoint}
        this.objTween?.stop()
        this.objTween =  cc.tween(this.obj)
            .to(jumpTime, { a: TojumpPoint} ,{progress : (start, end, current, t) => {
                    if (cc.isValid(this.node)) {
                        let val =  Number.parseInt((start + (end - start) * t))
                        this.money.string = MathUtil.digitalConversion(val) 
                        if (t >= 1) {
                            this.curRatioJump = TojumpPoint
                            this.curJumpScale = this.curJumpScale + this.jumpScale
                            this.curJumpDowmScale = this.curJumpDowmScale + this.jumpScale
                            this.curJumpDelay = Math.max(this.curJumpDelay - this.jumpDelay*this.jumpNum,0.32) 
                            this.reduceShowRibbon()
                        }
                    }
                }})
        .start()
    }

    showMoneyEffect(){
        let moneyEffect = cc.instantiate(this.moneyEffect.node);
        moneyEffect.active = true
        this.node.addChild(moneyEffect);
        let spAnim = moneyEffect.getComponent(sp.Skeleton);
        spAnim.premultipliedAlpha = false;

        // @ts-ignore
        let animations = spAnim.attachUtil._skeleton.data.animations
        spAnim.setAnimation(0, animations[0].name, false);
        spAnim.setCompleteListener((trackEntry:any) => {
            spAnim.node.destroy()
        });
    }

    playEffect(jumpNum:number){
        this.jumpNum = jumpNum
        if(this.jumpNum > 5 && this.jumpNum != 100){
            this.jumpNum = 5
        }
        switch (this.jumpNum) {
            case 1:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_bossyu_plateadd1,true);
                break;
            case 2:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_bossyu_plateadd2,true);
                break;
            case 3:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_bossyu_plateadd3,true);
                break;
            case 4:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_bossyu_plateadd4,true);
                break;
            case 5:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_bossyu_plateadd5,true);
                break;
            case 100:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_bossyu_plateadd_end,true);
                break;
            default:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_bossyu_plateadd5,true);
                break;
        }
    }

    async playJumpEffect(isLoop:boolean = true){
        if(this.jumpAudioId){
            AudioManager.getInstance().stopEffect(this.jumpAudioId);
        }
        this.jumpAudioId = await AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_bossyu_plateadd,true,isLoop);
    }

    stopJumpEffect(){
        if(this.jumpAudioId){
            AudioManager.getInstance().stopEffect(this.jumpAudioId);
        }
    }

    /**获取玩家 */
    getPlayer(){
        return this.player
    }
}
