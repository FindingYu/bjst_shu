// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import UiActionComponent from "../../common/baseComponent/UiActionComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_customer extends BaseComponent {

    @property(ScrollViewCtr)
    scrollView: ScrollViewCtr = null;

    onEnable(): void {       
    }


    onClickBtn(event,eventData){
        switch (eventData) {
            case "关闭":
                window["AssetsUtil"].hideUiByBundleUrl("pre_customer",this.node)
                break;
            case "显示告示":
                cc.find("scale_node/tipBlackMask",this.node).active = true;
                break;
            case "隐藏告示":
                break;
        
            default:
                break;
        }
    }

    onToggle(event,evData){

    }

    
}
