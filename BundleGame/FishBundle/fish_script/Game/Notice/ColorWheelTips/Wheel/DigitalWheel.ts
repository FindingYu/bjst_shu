import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import AudioManager from "../../../../Manager/AudioManager";
import MathUtil from "../../../../Utils/MathUtils";
import Player from "../../../Core/Player/Player";
import { GameScene } from "../../../GameScene";
import GameResManager from "../../../Resource/GameResManager";
import ColorWheelManager from "../ColorWheelManager";
const {ccclass, property} = cc._decorator;

@ccclass
export default class DigitalWheel extends cc.Component {

    //缩放根节点
    @property(cc.Node)
    baseNode:cc.Node = null;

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

    private baseNodeTween:cc.Tween = null;
    private player:Player = null;

    onLoad() {
        this.tips.active = false
        this.money.node.active = false
    }

    onDestroy(){
        this.baseNodeTween?.stop()
    }

    unuse(){
        this.baseNodeTween?.stop()
    }

    reuse(){
    }

    showRibbonInfo(bonus:any,playerId:any,fishOrdinalId:any,fishInfo:any,wheelTextPath:string,callBack:Function,multi?:number){
        if(multi == null || multi <= 0){
            this.betNum.node.parent.active = false;
        }
        this.betNum.string = multi + "";
        this.moneyEffect.setAnimation(0,"lizi1",false);

        this.player = GameScene.getInstance().getPlayerByUid(playerId);
        if(this.player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zhongxingyu_caipan,true);
        
        this.tips.active = true
        this.money.node.active = true
        this.money.string = MathUtil.digitalConversion(bonus) 
        this.tipsImg.node.active = false;
        if (wheelTextPath == "jipo") {
            GameResManager.getInstance().loadWheelTextRes("jipo").then((tipsImg:cc.SpriteFrame)=>{
                if (cc.isValid(this.node)) {
                    this.tipsImg.spriteFrame = tipsImg;
                    this.tipsImg.node.active = true;
                }
            },()=>{
                // console.log("[DigitalWheel] 彩盘文字加载失败 ====>>> jipo");
            });
        }else{
            let resId = MathUtil.GetRandomNum(1,5)
            GameResManager.getInstance().loadWheelTextRes(MathUtil.GetRandomNum(1,5) + "").then((tipsImg:cc.SpriteFrame)=>{
                if (cc.isValid(this.node)) {
                    this.tipsImg.spriteFrame = tipsImg;
                    this.tipsImg.node.active = true;
                }
            },()=>{
                // console.log("[DigitalWheel] 彩盘文字加载失败  ====>>> " + resId);
            });
        }

        this.baseNode.scale = 0.0
        this.baseNodeTween?.stop()
        this.baseNodeTween = cc.tween(this.baseNode).to(0.192, { scale:1.7}).
            to(0.128, { scale: 1.0 }).to(0.128, { scale: 1.3 }).to(0.128, { scale: 1.0 })
            .delay(0.768).to(0.32, { scale: 1.5 }).to(0.128, { scale: 0 }).call(()=>{
                ColorWheelManager.getInstance().retrieveWheel(fishOrdinalId)
                if (callBack) {
                    callBack()
                }
            }).start();
    }

    /**核弹彩盘 */
    showNukeRibbonInfo(bonus:any,playerId:any,ordinalId:any,nukeType:any,callBack:Function){
        this.moneyEffect.setAnimation(0,"lizi1",false);
        
        this.player = GameScene.getInstance().getPlayerByUid(playerId);

        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zhongxingyu_caipan,true);
        this.tips.active = true
        this.money.node.active = true
        this.money.string = MathUtil.digitalConversion(bonus) 
        
        GameResManager.getInstance().loadWheelTextRes(nukeType).then((tipsImg:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                this.tipsImg.spriteFrame = tipsImg;
            }
        },()=>{
            // console.log("[DigitalWheel] 彩盘文字加载失败  ====>>> " + nukeType);
        });

        this.baseNode.scale = 0.0
        this.baseNodeTween?.stop()
        this.baseNodeTween = cc.tween(this.baseNode).to(0.192, { scale:1.7}).
            to(0.128, { scale: 1.0 }).to(0.128, { scale: 1.3 }).to(0.128, { scale: 1.0 })
            .delay(0.768).to(0.32, { scale: 1.5 }).to(0.128, { scale: 0 }).call(()=>{
                ColorWheelManager.getInstance().retrieveWheel(ordinalId)
                if (callBack) {
                    callBack()
                }
            }).start();
    }

    /**获取玩家 */
    getPlayer(){
        return this.player
    }
}