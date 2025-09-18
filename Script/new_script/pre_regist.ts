// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_regist extends BaseComponent {
    onEnable(): void {
        if(window["net_ctr"].new_H5){
            this.getNode("scale_node").scale = 0.6
        }
        this.getCom("name_edit", cc.EditBox).string = ""
        this.getCom("psd_edit", cc.EditBox).string = ""
        this.getCom("psd_edit2", cc.EditBox).string = ""
        this.iscanclick = true
    }
    onEditChange(str:string, event:any){
        event.string = window["Util"].matchNumAndStr(event.string);
    }

    iscanclick = true
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "隐私条款":
                window["DD_LOG"].addWithMsg("dd_zhuce1","注册页面隐私条款")
                window["AssetsUtil"].showSecondUi("pre_yszc");
            break;
            case "服务协议":
                window["DD_LOG"].addWithMsg("dd_zhuce2","注册页面服务协议")
                window["AssetsUtil"].showSecondUi("pre_yhzc");
            break;
            case "注册":
                if(!this.iscanclick){
                    return
                }
                
                var _acc = this.getCom("name_edit", cc.EditBox).string;
                var _psd = this.getCom("psd_edit", cc.EditBox).string;
                var _psd2 = this.getCom("psd_edit2", cc.EditBox).string;
                if(!_acc){
                    window["public_ctr"].showFloatTip("请输入账号");
                    return;
                }
                if(!_psd){
                    window["public_ctr"].showFloatTip("请输入密码!");
                    return;
                }
                if(!_psd2){
                    window["public_ctr"].showFloatTip("请再次输入密码");
                    return;
                }
                if(_acc.length < 6){
                    window["public_ctr"].showFloatTip("请输入至少6位数的账号");
                    return;
                }
                if(_psd.length < 6){
                    window["public_ctr"].showFloatTip("请输入至少6位数的密码");
                    return;
                }
                if(_psd != _psd2){
                    window["public_ctr"].showFloatTip("两次密码不一致");
                    return;
                }
                //
                
                if(!this.getCom("agree_to", cc.Toggle).isChecked){
                    window["public_ctr"].showFloatTip("请同意隐私条款和用户协议");
                    return;
                }
                window["DD_LOG"].addWithMsg("dd_zhuce3","注册页面确认注册按钮")
                this.iscanclick = false
                window["net_ctr"].askRegist(_acc, _psd);

                this.scheduleOnce(function(){
                    this.iscanclick = true
                }.bind(this),2)
            break;
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_zhuce4","关闭注册页面")
                window["AssetsUtil"].hideSecondUi("pre_regist");
            break;
            case "清除密码":
                
                this.getCom("psd_edit", cc.EditBox).string = "";
            break;
            case "再次清除密码":
                this.getCom("psd_edit2", cc.EditBox).string = "";
            break;
            case "选中账号":

            break;
        }
    }
}
