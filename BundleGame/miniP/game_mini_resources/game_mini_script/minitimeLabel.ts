// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import miniBaseComponent from "./miniBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class minitimeLabel extends miniBaseComponent {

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
                        this.node.getComponent(cc.Label).string = "0";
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
                        this.node.getComponent(cc.Label).string = "0";
                        this.unscheduleAllCallbacks();
                        // console.log("倒计时结束");
                        if(callFunc){
                            callFunc();
                        }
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
