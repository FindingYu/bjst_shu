import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import AudioManager from "../../../../Manager/AudioManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameResManager from "../../../Resource/GameResManager";
import ColorWheelManager from "../ColorWheelManager";
import { GameScene } from "../../../GameScene";
import Player from "../../../Core/Player/Player";
const {ccclass, property} = cc._decorator;

@ccclass
export default class FixDigitalWheel extends cc.Component {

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

    private baseNodeTween:cc.Tween = null;
    private player:Player = null;

    init() {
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

    showRibbonInfo(bonus:any,playerId:any,fishOrdinalId:any,fishInfo:any,wheelTextPath:string,callBack:Function,isWing:boolean = false,multi?:number){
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
        
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_jiangjinyu_caipan,true);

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
            // console.log("[FixDigitalWheel] 彩盘文字加载失败  ====>>> " + wheelTextPath);
        });

        this.fishIcon.node.active = true
        this.fishIcon.node.scale = 1.0
        let killImgL = [];
        let killImg = "";
        if(!isWing){
            killImg = GlobalCsvData.getInstance().getFishInfoById(fishInfo.resId).killImg;
        }else{
            killImg = window["config_ctr"].getWingConfById(Number(wheelTextPath)).killImg;
        }
        killImgL = killImg.split("_");
        if (killImgL[1] == "caipan01") {
            this.fishIcon.node.scale = 0.73
        }
        GameResManager.getInstance().loadWheelFishNetRes(killImg).then((fishIcon:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                this.fishIcon.spriteFrame = fishIcon;
            }
        },()=>{
            // console.log("[FixDigitalWheel] 彩盘鱼图标加载失败 ====>>>" + fishConfig.killImg);
        });

        this.money.node.active = true
        this.money.string = MathUtil.digitalConversion(bonus) 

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

    /**获取玩家 */
    getPlayer(){
        return this.player
    }
}
