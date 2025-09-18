import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import { RES_PATH } from "../../../Data/GlobalDefine";
import { i18nSprite } from "../../../i18n/i18nSprite";
import AudioManager from "../../../Manager/AudioManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TaskComing extends cc.Component {

    @property(cc.Node)
    bg:cc.Node = null;
    @property(cc.Node)
    taskname:cc.Node = null;
    @property(sp.Skeleton)
    taskTip:sp.Skeleton = null;
    @property(cc.Node)
    lignt:cc.Node = null;
   
    outTime:number = 0.15;

    private bgNodeTween:cc.Tween = null;
    private tasknameNodeTween:cc.Tween = null;

    onLoad(){
        this.node.position = cc.v3(cc.view.getDesignResolutionSize().width/2,440) 
        this.taskname.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_START);
    }

    showAction(callback:Function){
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_renwu_kaishi,true);

        let spineData: any = this.taskTip.skeletonData;
        let animation = spineData._skeletonCache.animations[0]

        this.node.scale = 1
        this.node.position = cc.v3(cc.view.getDesignResolutionSize().width/2,440) 

        this.lignt.active = false
        this.bg.x = - cc.view.getDesignResolutionSize().width/2 - this.bg.width
        this.taskname.x = cc.view.getDesignResolutionSize().width/2 + this.taskname.width

        this.bgNodeTween?.stop();
        this.tasknameNodeTween?.stop();
        this.bgNodeTween = cc.tween(this.bg).to(this.outTime,{ x : 0}).start();
        this.tasknameNodeTween = cc.tween(this.taskname).to(this.outTime,{ x : 0}).call(()=>{
            this.lignt.active = true
            this.taskTip.setAnimation(0, animation.name, false);
            cc.tween(this.lignt).to(animation.duration,{ opacity : 0}).start();
        }).delay(animation.duration + 0.5).call(()=>{
            cc.tween(this.node).parallel(
                cc.tween().to( 0.3 , { scale : 0.8 }),
                cc.tween().to( 0.3 , { y : cc.view.getDesignResolutionSize().height + this.bg.height })
            ).call(()=>{
                callback && callback()  
            }).start()
        }).start();
    }
}