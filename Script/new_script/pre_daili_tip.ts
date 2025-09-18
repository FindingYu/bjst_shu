/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import { NetManager } from "../NetWork/Socket/NetManager";



const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_daili extends BaseComponent {
    onEnable(): void {
        window["DD_LOG"].addWithMsg("dd_tishi__3","显示代理提示")
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_tishi1","关闭代理提示")
                
                // if(window["net_ctr"].firstPay == 0){
                //     window["AssetsUtil"].showSecondUi("pre_firstpay_tip")
                // }
                // else{
                //     // if(window["net_ctr"].is_day_first_login == 1){
                //     //     window["AssetsUtil"].showSecondUi("pre_daypay_tip")
                //     // }
                //     cc.game.emit("tongzhimeirishouchong")

                //     // // 每日首充
                //     // window["net_ctr"].askMsg(2206, {
                //     //     type:0
                //     // });


                //     // let version = window["Util"].getLocalDate("app_version_date")
                //     // if(!version){
                //     //     window["AssetsUtil"].showSecondUi("pre_daili",function(daili:any){
                //     //         daili.getComponent("pre_daili").opengonggao()
                //     //     }.bind(this));
                //     // }else{
                //     //     if(version.version != window["net_ctr"].version){
                //     //         window["AssetsUtil"].showSecondUi("pre_daili",function(daili:any){
                //     //             daili.getComponent("pre_daili").opengonggao()
                //     //         }.bind(this));
                //     //     }
                //     // }

                //     // window["Util"].saveDate("app_version_date",{version:window["net_ctr"].version})
                    
                // }
                cc.game.emit("tanchuang")
                window["AssetsUtil"].hideSecondUi("pre_daili_tip");


            break;
            case "打开":
                // window["DD_LOG"].addWithMsg("dd_tishi2","从提示打开代理页面")
                window["AssetsUtil"].hideSecondUi("pre_daili_tip");
                // window["AssetsUtil"].showSecondUi("pre_daili",function(daili:any){
                //     daili.getComponent("pre_daili").setDailiView()
                // }.bind(this));


                window["DD_LOG"].addWithMsg("ping_opendaili","提示页面打开拼多多")
                this.showUIByBundleUrl("prefab/pre_pingDD");
            break;
        }
    }

    
}
