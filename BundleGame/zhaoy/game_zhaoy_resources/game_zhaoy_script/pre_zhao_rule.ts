// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import zhaoBaseComponent from "./zhaoBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_zhao_rule extends zhaoBaseComponent {

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                console.log("按钮关闭")
                window["DD_LOG"].addWithMsg("dd_zhaoy15","关闭赵云规则按钮")
                window["AssetsUtil"].hideBundleUi("pre_zhao_rule");
            break;
        }
    }
}
