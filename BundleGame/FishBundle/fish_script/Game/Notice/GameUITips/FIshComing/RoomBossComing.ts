import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import AudioManager from "../../../../Manager/AudioManager";
import GameResManager from "../../../Resource/GameResManager";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import { RES_PATH } from "../../../../Data/GlobalDefine";

const {ccclass, property} = cc._decorator;

@ccclass
export default class RoomBossComing extends cc.Component {
    @property(cc.Sprite)
    fishTIp_l:cc.Sprite = null;
    @property(cc.Label)
    multiple_l:cc.Label = null;

    @property(cc.Node)
    max:cc.Node = null;
    @property(cc.Node)
    reward:cc.Node = null;
    
    init(data:any){
        this.max.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_BOOS_COMMINGTOP);
        this.reward.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_PBOOS_COMMINGBEI);

        GameResManager.getInstance().loadbossComingRes(data.fishId).then((res:cc.SpriteFrame)=>{
            if(!cc.isValid(this.node)) return;
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_daboss_laixi,true);
            this.node.active = true;
            this.fishTIp_l.spriteFrame = res;
            this.multiple_l.string = GlobalCsvData.getInstance().getFishInfoById(data.fishId).ratioMax + "";

            let anima= this.node.getComponent(cc.Animation);
            let animaState:any =  anima.playAdditive("BossComingRedAnim");
            animaState.on(cc.Animation.EventType.PLAY,this.play,this);
            animaState.on(cc.Animation.EventType.FINISHED,this.finish,this);
        },()=>{
            // console.log("boss来袭没有文字图片资源" + data.fishId);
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