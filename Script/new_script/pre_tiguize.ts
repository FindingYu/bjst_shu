/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import { NetManager } from "../NetWork/Socket/NetManager";



const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_tiguize extends BaseComponent {
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_daili_tip");
                window["AssetsUtil"].hideSecondUi("pre_tiguize");
                
                
            break;
            
        }
    }
}
