// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import { HallScene } from "../new_script/HallScene";

const {ccclass, property} = cc._decorator;

@ccclass
export default class homeCtr extends BaseComponent {

    @property(HallScene)
    hallTs: HallScene = null;

    // LIFE-CYCLE CALLBACKS:

    onclickBtn(event,eventData){
        switch (eventData) {
            case "VIP":
                window["AssetsUtil"].showUiByBundleUrl("prefab/pre_vip",cc.Prefab,"secondRes",(showNode)=>{

                });
                break;
            case "banner5":
            case "banner1":
                window["AssetsUtil"].showUiByBundleUrl("prefab/pre_signIn",cc.Prefab,"secondRes",(showNode)=>{

                });
                break;
            case "banner2":
                window["AssetsUtil"].showUiByBundleUrl("prefab/pre_vip",cc.Prefab,"secondRes",(showNode)=>{

                });
                break;
            case "banner3":
                this.hallTs.quickBottomSelect('acting');
                break;
            case "banner4":
                window["AssetsUtil"].showUiByBundleUrl("prefab/pre_firstDailyPay",cc.Prefab,"secondRes",(showNode)=>{

                });
                break;
        
            default:
                break;
        }
    }
}
