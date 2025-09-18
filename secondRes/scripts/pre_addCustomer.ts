// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";





const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_addCustomer extends BaseComponent {

    @property(cc.Label)
    label: cc.Label = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        
    }

    onDisable(): void {
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        
    }
    // start () {

    // }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_addCustomer",this.node);
                break;
            case "tgClick":
                window.open("https://t.me/jq777game");
                
                break;
            case "打开规则":
                cc.find("scale_node/rule",this.node).active = true;
                break;
            case "关闭规则":
                cc.find("scale_node/rule",this.node).active = false;
                break;
        
        
            default:
                break;
        }
    }
}
