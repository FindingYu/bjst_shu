// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";
import TabViewCtr from "../../common/ui_extend/tabView/TabViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_login extends BaseComponent {

    logindata = null
    onEnable(): void {
        if(window["net_ctr"].new_H5){
            this.getNode("scale_node").scale = 0.6
        }
        window["net_ctr"].cheackAcountList();
        this.getCom("accout_scr", ScrollViewCtr).dataList = window["net_ctr"].getAcountList();
        var _data = window["net_ctr"].getAcount();
        
        if(_data){
            this.logindata = _data
            if(_data.type == 2){
                this.getCom("name_edit", cc.EditBox).string = _data.accout;
                this.getCom("psd_edit", cc.EditBox).string = _data.psd;
            }else{
                
            }
        }
    }

    onEditChange(str:string, event:any){
        // event.string = window["Util"].matchMailUrl(event.string);
    }
    flushItem(item:cc.Node, data:any, index:number){
        item.getChildByName("acc_lb").getComponent(cc.Label).string = data.accout;
    }
    setToType(isChecked:boolean){
        this.getCom("agree_to", cc.Toggle).isChecked = isChecked;
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "隐私条款":
                window["DD_LOG"].addWithMsg("dd_login1","打开隐私条款")
                window["AssetsUtil"].showSecondUi("pre_yszc");
            break;
            case "服务协议":
                window["DD_LOG"].addWithMsg("dd_login2","打开服务协议")
                window["AssetsUtil"].showSecondUi("pre_yhzc");
            break;
            case "注册":
                window["DD_LOG"].addWithMsg("dd_login3","点击登录页面的注册按钮")
                window["AssetsUtil"].hideSecondUi("pre_login");
                window["AssetsUtil"].showSecondUi("pre_regist");
            break;
            case "登录":
                window["DD_LOG"].addWithMsg("dd_login4","点击登录页面的登录按钮")
                let str = "Hello, world!";
                let token = this.getCom("psd_edit", cc.EditBox).string;
                
                if(this.logindata){
                    if (this.logindata.psd.includes(token)) {
                        token = this.logindata.psd
                    }
                }
                

                var _acc = this.getCom("name_edit", cc.EditBox).string;
                var _psd = token
                if(!_acc){
                    window["public_ctr"].showFloatTip("请输入账号");
                    return;
                }
                if(!_psd){
                    window["public_ctr"].showFloatTip("请输入密码");
                    return;
                }
                // if(!this.getCom("agree_to", cc.Toggle).isChecked){
                //     window["public_ctr"].showFloatTip("请同意隐私条款和用户协议");
                //     return;
                // }
                window["net_ctr"].countLogin(_acc, _psd);
            break;
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_login5","关闭登录页面")
                window["AssetsUtil"].hideSecondUi("pre_login");
            break;
            case "清除密码":
                window["DD_LOG"].addWithMsg("dd_login6","清除密码")
                this.getCom("psd_edit", cc.EditBox).string = "";
            break;
            case "找回密码":
                window["DD_LOG"].addWithMsg("dd_login7","找回密码")
                window["AssetsUtil"].showSecondUi("pre_find_psd");
            break;
            case "清除账号":
                window["DD_LOG"].addWithMsg("dd_login8","清除账号")
                var _data = this.getCom("accout_scr", ScrollViewCtr).getDataByUuid(event.target.parent.uuid);
                window["net_ctr"].deleFromAcountList(_data.accout);
                this.getCom("accout_scr", ScrollViewCtr).dataList = window["net_ctr"].getAcountList();
            break;
            case "选中账号":
                window["DD_LOG"].addWithMsg("dd_login9","选中登录账号")
                var _data = this.getCom("accout_scr", ScrollViewCtr).getDataByUuid(event.target.uuid);
                this.logindata = _data
                this.getCom("TabView", TabViewCtr).onCLickClose();
                this.getCom("name_edit", cc.EditBox).string = _data.accout;
                this.getCom("psd_edit", cc.EditBox).string = _data.psd;
            break;
            
        }
    }
}
