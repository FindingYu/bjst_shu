/**
 * 
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_yhzc extends BaseComponent {


    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideSecondUi("pre_yhzc");
            break;
        }
    }
}
