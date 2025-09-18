/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
// import pre_loginRegist from "../../resources/secondRes/scripts/pre_loginRegist";
import { NetManager } from "../NetWork/Socket/NetManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_daypay_tip extends BaseComponent {
    onEnable(): void {
        window["DD_LOG"].addWithMsg("dd_tishi__1","显示每日首充提示")
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_tishi3","关闭每日首充页面提示")
                window["AssetsUtil"].hideSecondUi("pre_daypay_tip");

                cc.game.emit("tanchuang")
            break;
            case "打开":
                window["DD_LOG"].addWithMsg("dd_tishi4","从提示打开每日首充")
                window["AssetsUtil"].hideSecondUi("pre_daypay_tip");
                window["AssetsUtil"].showSecondUi("pre_daili",function(daili:any){
                    // daili.getComponent("pre_daili").openDayPay()
                }.bind(this));
            break;
            case "商城":
                window["DD_LOG"].addWithMsg("dd_tishi5","从提示打开商城")
                window["AssetsUtil"].hideSecondUi("pre_daypay_tip");
                window["net_ctr"].loadJson("GameParamConf", function(json2:any){
                    window["AssetsUtil"].showSecondUi("pre_bindPhone", function(node:cc.Node){
                        node.getComponent("pre_bindPhone").setJsonMsg("GameParamConf", json2);
                        node.getComponent("pre_bindPhone").initView();
                    }.bind(this));
                }.bind(this));
            break;
            case "退出登录":
                NetManager.getInstance().closeSocket();//
                NetManager.getInstance().closeBeat();//关闭心跳

                window["net_ctr"].isBackLogin = true
                window["gameData_ctr"].setPlayerInfo(null)
                // cc.director.loadScene("HallScene");
                cc.game.emit("onchangeAccount")
                window["AssetsUtil"].hideSecondUi("pre_daypay_tip");
                // window["AssetsUtil"].showSecondUi("pre_phone");
                // this.showLoginRegistUI((node)=>{
                //     node.getComponent(pre_loginRegist).onTopToggle(true);
                // });

            break;
            
            
        }
    }
}
