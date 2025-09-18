/**
 * 规则
 */

import miniBaseComponent from "./miniBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_mini_rule extends miniBaseComponent {

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_mini7","关闭minipoker规则")
                window["AssetsUtil"].hideBundleUi("pre_mini_rule");
            break;
        }
    }
}
