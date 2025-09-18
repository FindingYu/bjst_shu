/**
 * 倒计时进度条控制脚本
 */

import BaseComponent from "../../baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class timeProgress extends BaseComponent {

    //开始倒计时
    starDownTime(time:number, maxTime:number, callFunc:Function|null = null){
        time = Math.ceil(time);
        this.node.getComponent(cc.ProgressBar).progress = time/maxTime;
        this.unscheduleAllCallbacks();
        this.schedule(function(){
            time-=0.1;
            if(time <= 0){
                time = 0;
                this.unscheduleAllCallbacks();
                // console.log("倒计时结束");
                if(callFunc){
                    callFunc();
                }
                return;
            }
            this.node.getComponent(cc.ProgressBar).progress = time/maxTime;
        }.bind(this), 0.1);
    }
    stopDownTime(){
        this.unscheduleAllCallbacks();
    }
}
