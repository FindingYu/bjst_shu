/**
 * 倒计时文本控制脚本
 */

import BaseComponent from "../../baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class timeLabel extends BaseComponent {

    //开始倒计时
    starDownTime(time:number, callFunc:Function|null = null, type:number = 0){
        time = Math.ceil(time);
        if(time > 60*60){
            type = 0;
        }
        switch(type){
            case 0:
                // 00 : 00 : 00
                var _timeStr = window["Util"].conversionTimeHMS(time);
                this.node.getComponent(cc.Label).string = _timeStr;
                this.unscheduleAllCallbacks();
                this.schedule(function(){
                    time--;
                    if(time <= 0){
                        time = 0;
                        this.unscheduleAllCallbacks();
                        // console.log("倒计时结束");
                        if(callFunc){
                            callFunc();
                        }
                        this.node.getComponent(cc.Label).string = "00:00";
                        return;
                    }
                    var _timeStr = window["Util"].conversionTimeHMS(time);
                    this.node.getComponent(cc.Label).string = _timeStr;
                }.bind(this), 1)
            break;
            case 1:
                // 纯数字倒计时
                this.node.getComponent(cc.Label).string = time+"";
                this.unscheduleAllCallbacks();
                this.schedule(function(){
                    time--;
                    if(time <= 0){
                        time = 0;
                        this.node.getComponent(cc.Label).string = "";
                        this.unscheduleAllCallbacks();
                        // console.log("倒计时结束");
                        if(callFunc){
                            callFunc();
                        }
                        this.node.getComponent(cc.Label).string = "0";
                        return;
                    }
                    this.node.getComponent(cc.Label).string = time+"";
                }.bind(this), 1)
            break;
            case 2:
                // 00 : 00
                var _timeStr = window["Util"].conversionTimeHMS2(time);
                this.node.getComponent(cc.Label).string = _timeStr;
                this.unscheduleAllCallbacks();
                this.schedule(function(){
                    time--;
                    if(time <= 0){
                        time = 0;
                        this.unscheduleAllCallbacks();
                        // console.log("倒计时结束");
                        if(callFunc){
                            callFunc();
                        }
                        this.node.getComponent(cc.Label).string = "00:00";
                        return;
                    }
                    var _timeStr = window["Util"].conversionTimeHMS2(time);
                    this.node.getComponent(cc.Label).string = _timeStr;
                }.bind(this), 1)
            break;
        }
    }
    //关闭倒计时
    closeDownTime(){
        this.unscheduleAllCallbacks();
    }

}
