/**
 * 跑马灯
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class public_msg_ctr extends BaseComponent {
    playFlag:boolean = false;
    msgList = [];
    onEnable(): void {
        this.getNode("public_msg_lb").opacity = 0;
        cc.game.on("1009", this.resPublicMsg, this);
        cc.game.on("hidePublicMsg", this.hidePublicMsg, this);
        // this.schedule(this.moveMsgTimer, 0.01);
    }
    onDisable(): void {
        cc.game.off("1009", this.resPublicMsg, this);
        cc.game.off("hidePublicMsg", this.hidePublicMsg, this);
        // this.unschedule(this.moveMsgTimer);
    }
    //播放跑马灯
    resPublicMsg(data:any){
        if(!window["gameData_ctr"].getPlayerInfo()){
            return
        }
        // console.log("跑马灯 ", data);
        var _id = data.id;
        var _str = window["config_ctr"].getLanguageRometeMsg("marquee.announcement_txt." + _id);
        for(let i in data.langParams){
            let _msg = data.langParams[i];
            switch(_msg.type){
                case 0:
                    _str = _str.replace("%s", _msg.value);
                break;
                case 1:
                    _str = _str.replace("%s", window["config_ctr"].getLanguageRometeMsg(_msg.value));
                break;
                case 2:
                    _msg.value = _msg.value.split(",")[1];
                    _msg.value = _msg.value.split("]")[0];
                    _str = _str.replace("%s", _msg.value);
                break;
                case 3:
                    _str = _str.replace("%s", window["Util"].numToRmb(_msg.value - 0));
                break;
            }
        }
        if(data.time){
            this.scheduleOnce(function(){
                this.msgList.push(_str);
                this.tryToPlayMoveMsg();
            }.bind(this), 1);
        }else{
            this.msgList.push(_str);
            this.tryToPlayMoveMsg();
        }
    }
    hidePublicMsg(){
        this.getNode("public_msg_lb").opacity = 0;
    }
    //尝试播放一条跑马灯信息
    tryToPlayMoveMsg(){
        if(this.playFlag){
            return;
        }
        if(this.msgList.length){
            var _msg = this.msgList.shift()
            this.node.opacity = 255;
            this.playMoveMsg(_msg);
            
        }else{
            this.getNode("public_msg_lb").opacity = 0;
        }
       
    }
    //播放一条跑马灯信息
    playMoveMsg(msg:string){
        this.playFlag = true;
        const msgLb = this.getNode("public_msg_lb");
        msgLb.getComponent( cc.RichText).string = msg;
        this.getNode("public_msg_lb").x = 160;
        let speed = 80;
        let distance = (this.getNode("public_msg_lb").width+340);
        msgLb.opacity = 255;
        cc.tween(msgLb)
        .by(distance/speed,{x:-distance})
        .call(()=>{
            this.getNode("public_msg_lb").x = 160;
        })
        .start();
        // cc.game.emit("playPublicMsg", msg);


    }
    moveMsgTimer(){
        // this.getNode("public_msg_lb").x--;
        // if((-this.getNode("public_msg_lb").x) >= (200 + this.getNode("public_msg_lb").width)){
        //     //播放完成
        //     this.getNode("public_msg_lb").x = 160;
        //     this.playFlag = false;
        //     this.tryToPlayMoveMsg();
        // }
    }
}
