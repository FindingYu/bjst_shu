// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import lhBaseComponent from "./rocket2BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class rocket2Rule extends lhBaseComponent {

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_rocket11","关闭火箭2规则")
                window["AssetsUtil"].hideBundleUi("rocket2Rule");
            break;
        }
    }


}
