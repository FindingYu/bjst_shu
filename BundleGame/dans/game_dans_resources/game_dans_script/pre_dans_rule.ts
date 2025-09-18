// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import dansBaseComponent from "./dansBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_dans_rule extends dansBaseComponent {

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideBundleUi("pre_dans_rule");
            break;
        }
    }
}
