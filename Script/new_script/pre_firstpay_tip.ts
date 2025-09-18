/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_firstpay_tip extends BaseComponent {
    onEnable(): void {
        window["DD_LOG"].addWithMsg("dd_tishi__2","显示首充提示")
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_tipchong","关闭首充提示页面")
                window["AssetsUtil"].hideSecondUi("pre_firstpay_tip");
                cc.game.emit("tanchuang")
            break;
            case "打开":
                window["DD_LOG"].addWithMsg("dd_tipchong1","从首充提示页面打开商城")
                window["AssetsUtil"].hideSecondUi("pre_firstpay_tip");
                cc.game.emit("onBottomSelect","recharge");
                // window["AssetsUtil"].showSecondUi("pre_daili",function(daili:any){
                //     // daili.getComponent("pre_daili").openshouchong()
                // }.bind(this));
            break;
            
        }
    }
}
