import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import AudioManager from "../../../../Manager/AudioManager";
import GameResManager from "../../../Resource/GameResManager";
import { NormalFishManager } from "../../../Core/Fish/NormalFishManager";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import { RES_PATH } from "../../../../Data/GlobalDefine";

const {ccclass, property} = cc._decorator;
/**
 * 切场动画时播放
 */
@ccclass
export default class TransitionBossComing extends cc.Component {
    @property(cc.Sprite)
    fishTIp_l:cc.Sprite = null;
    @property(cc.Label)
    multiple_l:cc.Label = null;

    @property(cc.Node)
    max:cc.Node = null;
    @property(cc.Node)
    reward:cc.Node = null;

    init(fishId:number){
        this.node.active = false;

        this.max.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_BOOS_COMMINGTOP);
        this.reward.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_PBOOS_COMMINGBEI);
        GameResManager.getInstance().loadbossComingRes(fishId).then((res:cc.SpriteFrame)=>{
            if(!cc.isValid(this.node)) return;
            this.scheduleOnce(()=>{
                if(!cc.isValid(this.node)) return;
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_daboss_laixi,true,false,()=>{
                    NormalFishManager.getInstance().playComeEffect(fishId);
                });
                let anima= this.node.getComponent(cc.Animation);
                let animaState:any =  anima.playAdditive("BossComingWarnAnim");
                animaState.on(cc.Animation.EventType.PLAY,this.play,this);
                animaState.on(cc.Animation.EventType.FINISHED,this.finish,this);
            },1.5)
            
            this.fishTIp_l.spriteFrame = res;
            this.multiple_l.string = GlobalCsvData.getInstance().getFishInfoById(fishId).ratioMax + "";
        },()=>{
            // console.log("切场boss来袭没有文字图片资源" + fishId);
        }); 
    }

    finish(){
        if(!cc.isValid(this.node)) return;
        this.node.active = false;
    }

    play(){
        if(!cc.isValid(this.node)) return;
        this.node.active = true;
    }
}
