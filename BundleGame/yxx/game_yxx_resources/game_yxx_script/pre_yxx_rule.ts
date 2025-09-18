// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import yxxBaseComponent from "./yxxBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_yxx_rule extends yxxBaseComponent {

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_yxx15","关闭鱼虾蟹规则")
                window["AssetsUtil"].hideBundleUi("pre_yxx_rule");
            break;
        }
    }
}
