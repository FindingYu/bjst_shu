/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_luckyWheel_tip extends BaseComponent {
    onEnable(): void {
        window["DD_LOG"].addWithMsg("dd_tishi__2","显示首充提示")
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_tipchong","关闭首充提示页面")
                window["AssetsUtil"].hideSecondUi("pre_luckyWheel_tip");
                cc.game.emit("tanchuang");
            break;
            case "打开":
                window["AssetsUtil"].hideSecondUi("pre_luckyWheel_tip");
                this.showUIByBundleUrl("prefab/pre_dailyWheel");                
            break;
            
        }
    }
}
