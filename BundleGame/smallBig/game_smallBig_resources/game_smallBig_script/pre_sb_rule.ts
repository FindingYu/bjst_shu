/**
 * 规则
 */

import gameBaseComponent from "./gameBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_sb_rule extends gameBaseComponent {

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_smallbig17","关闭大小规则")
                window["AssetsUtil"].hideBundleUi("pre_sb_rule");
            break;
        }
    }
}
