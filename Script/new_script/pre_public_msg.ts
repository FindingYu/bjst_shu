/**
 * 跑马灯
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_public_msg extends BaseComponent {

    onEnable(): void {
        this.schedule(this.moveMsgTimer, 0.01);
        cc.game.on("playPublicMsg", this.playMoveMsg, this); //播放一条跑马灯信息
        this.node.opacity = 0;
    }
    onDisable(): void {
        this.unschedule(this.moveMsgTimer);
        cc.game.off("playPublicMsg", this.playMoveMsg, this); 
    }
    //播放一条跑马灯信息
    playMoveMsg(msg:string){
        this.node.opacity = 255;
        this.getCom("public_msg_lb", cc.RichText).string = msg;
        this.getNode("public_msg_lb").x = 160;
    }
    moveMsgTimer(){
        this.getNode("public_msg_lb").x--;
        if((-this.getNode("public_msg_lb").x) >= (200 + this.getNode("public_msg_lb").width)){
            //播放完成
            this.getNode("public_msg_lb").x = 160;
            this.node.opacity = 0;
        }
    }
}
