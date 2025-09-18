/**
 * 聊天
 */

import lhBaseComponent from "./rocketBaseComponent";
import lhScrollViewCtr from "./rocketScrollViewCtr";
import lhtimeLabel from "./rockettimeLabel";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_game_longHu_talk extends lhBaseComponent {

    moveFlag = false;
    saveNodePos = null;
    saveClickPos = null;

    onEnable(): void {
        this.moveFlag = false;
        this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStar, this, true);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this, true);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this, true);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this, true);

        cc.game.on("flushTalkList", this.flushTalkView, this);

        window["net_ctr"].askMsg(2503, {
            type:-1,
            num:5
        });

    }
    onDisable(): void {
        this.node.off(cc.Node.EventType.TOUCH_START, this.onTouchStar, this);
        this.node.off(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.off(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.off(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);

        cc.game.off("flushTalkList", this.flushTalkView, this);
    }
    flushTalkView(talkList:any){
        this.getCom("talk_view", lhScrollViewCtr).dataList = talkList;
        this.scheduleOnce(function(){
            this.getCom("talk_view", cc.ScrollView).scrollToBottom(0.1);
        }.bind(this), 0.1);
    }
    flushTalkItem(item:cc.Node, data:any, index:number){
        item.getComponent(cc.RichText).string = "<color=#c5823b>" + data.playerIcon.name + "：</c><color=#bebebe>" + data.context + "</color>";
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideBundleUi("pre_rocket_chat");
            break;
            case "发送":
                window["net_ctr"].askMsg(2504, {
                    type:-1,
                    chatType:0,
                    context:this.getCom("talk_Edit", cc.EditBox).string,
                    playerId:0
                });
                this.getCom("talk_Edit", cc.EditBox).string = "";
                this.getCom("send_lb", lhtimeLabel).starDownTime(15, function(){
                    
                }.bind(this), 1);
                this.getCom("send_btn", cc.Button).interactable = false;
                this.scheduleOnce(function(){
                    this.getCom("send_lb", lhtimeLabel).closeDownTime();
                    this.setString("send_lb", window["config_ctr"].getLanguageMsg("发送"));
                    this.getCom("send_btn", cc.Button).interactable = true;
                }.bind(this), 15);
            break;
        }
    }


    //
    onTouchStar(touch, event) {
        var _pos = touch.getLocation();
        if(window["Util"].testPointInNode(_pos, this.getNode("move_test"))){
            //点中
            this.saveNodePos = this.getNode("pos_node").getPosition();
            this.saveClickPos = _pos
            this.moveFlag = true;
        }
        //点击事件继续传递
        touch.currentTarget._touchListener.setSwallowTouches(false);
    }
    onTouchMove(touch, event) {
        var _pos = touch.getLocation();
        if(this.moveFlag){
            var _deleX = _pos.x - this.saveClickPos.x;
            var _deleY = _pos.y - this.saveClickPos.y;
            this.getNode("pos_node").position = cc.v2(this.saveNodePos.x + _deleX, this.saveNodePos.y + _deleY);
        }
        //点击事件继续传递
        touch.currentTarget._touchListener.setSwallowTouches(false);
    }
    onTouchEnd(touch, event) {
        var _pos = touch.getLocation();
        this.moveFlag = false;
        //点击事件继续传递
        touch.currentTarget._touchListener.setSwallowTouches(false);
    }

}
