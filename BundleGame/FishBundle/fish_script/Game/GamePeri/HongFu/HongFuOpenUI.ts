import BasePopup from "../../../Base/BasePopup";
import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import AudioManager from "../../../Manager/AudioManager";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import GamePeriManager from "../GamePeriManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class HongFuOpenUI extends BasePopup {
    @property(sp.Skeleton)
    effectOpen:sp.Skeleton = null;
    @property(sp.Skeleton)
    effectShow:sp.Skeleton = null;
    @property(cc.Node)
    effectShowQ:cc.Node = null;
    @property(sp.Skeleton)
    fish:sp.Skeleton = null;

    pos:cc.Vec3 = null;

    isRun:boolean = true;

    data:any = null;

    hongFuNode:cc.Node = null;

    isClick:boolean = false;    

    init(data:any){
        this.data = data;
        this.data.isDataVoid  = false;
        this.hongFuNode = GamePeriManager.getInstance().bigPrize;
        this.pos = this.node.convertToNodeSpaceAR(this.hongFuNode.parent.convertToWorldSpaceAR(this.hongFuNode.position));
    }

    onLoad(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA,this.response,this);
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA,this);
    }

    response(eventName:string,data:any){
        if (eventName == GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA) {
            this.data.isDataVoid  = true;
        }
    }
    
    onShow(){
        this.hongFuNode.opacity = 0;
        super.onShow();
        this.effectOpen.node.active = true;
        this.effectOpen.node.setPosition(this.pos);
        this.fish.node.setPosition(this.pos);

        this.effectOpen.setAnimation(0,"animation",false);
        this.effectOpen.setCompleteListener((trackEntry) => {
            let animationName = trackEntry.animation ? trackEntry.animation.name : "";
            if(animationName == "animation"){
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hongfujujiang_chuxian,true);
                
                this.fish.node.active = true;
                cc.tween(this.fish.node)
                    .delay(0.5)
                    .parallel(
                        cc.tween().to( 1 , { position : new cc.Vec3(0,0) } ),
                        cc.tween().to( 1 , { scale : 1 } )
                    )
                    .call(()=>{
                        this.effectShow.setAnimation(0,"animation",true);
                        cc.tween(this.effectShow.node)
                            .to( 0.5 , { opacity : 255 } )
                            .call(()=>{
                                this.effectShowQ.active = true;
                                this.effectShowQ.getComponent(sp.Skeleton).setAnimation(0,"animation",true);
                            })
                            .delay(0.2)
                            .call(()=>{
                                this.isRun = false;
                            })
                            .start();
                    })
                    .start();
            }
        })
    }

    showHongFuUI(){
        if(this.isRun||this.isClick) return;
        
        this.isClick = true;

        this.hongFuNode.opacity = 255;

        PopupManager.getInstance().showHongFuUI(this.data);

        this.scheduleOnce(()=>{
            this.hide(0);
        },0.5);
    }
}
