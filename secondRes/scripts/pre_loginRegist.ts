
import BaseComponent from "../../common/baseComponent/BaseComponent";
import UiActionComponent from "../../common/baseComponent/UiActionComponent";
import { NetManager } from "../../Script/NetWork/Socket/NetManager";
import customToggle from "../util/customToggle";



const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_loginRegist extends BaseComponent {
    onLoad(): void {
    }

    logindata = null;
    onEnable(): void {
        super.onEnable();
        cc.game.on(1003+"", this.onLoginMsg, this);
        this.onLoginTypeToggle(null,"accountLogin")
        this.node.getComponent(UiActionComponent).showOutAc = (callback)=>{            
            cc.tween(this.node)
            .to(0.3,{y:this.node.height*1.5})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }

        this.node.getComponent(UiActionComponent).showInAc = (callback)=>{      
            this.node.y = this.node.height*1.5;      
            cc.tween(this.node)
            .to(0.3,{y:this.node.height/2})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }

        //填充已有的账号密码
        var _data = window["gameData_ctr"].getAccountInfo();
        
        if(_data){
            this.logindata = _data
            if(_data.psd){
                cc.find("scale_node/bg/ToggleContainer/toggle1/checkmark/loginPanel/nameFrame/accountEditBox",this.node).getComponent(cc.EditBox).string = _data.account;
                cc.find("scale_node/bg/ToggleContainer/toggle1/checkmark/loginPanel/passwordFrame/EditBox",this.node).getComponent(cc.EditBox).string = atob(_data.psd);
            }else{
                
            }
        }
    }

    onDisable(): void {
        super.onDisable();
        cc.game.off(1003+"", this.onLoginMsg, this);
    }

    onLoginMsg(data){
        console.log("onLoginMsg data = ",data);
    }


    setToType(isChecked:boolean){
        this.getCom("agree_to", cc.Toggle).isChecked = isChecked;
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "隐私条款":
                window["AssetsUtil"].showSecondUi("pre_yszc");
            break;
            case "服务协议":
                window["AssetsUtil"].showSecondUi("pre_yhzc");
            break;
            
            case "登录":
                //scale_node/bg/ToggleContainer/toggle1/checkmark/loginPanel/ToggleContainer/toggle1
                const loginPanel = cc.find("scale_node/bg/ToggleContainer/toggle1/checkmark/loginPanel",this.node);
                let isAccountLogin = cc.find("ToggleContainer/toggle1",loginPanel).getComponent(cc.Toggle).isChecked;
                var _loginAccount = cc.find("nameFrame/accountEditBox",loginPanel).getComponent(cc.EditBox).string;
                var _phone = cc.find("nameFrame/phoneEditBox",loginPanel).getComponent(cc.EditBox).string;
                var _loginPsd = cc.find("passwordFrame/EditBox",loginPanel).getComponent(cc.EditBox).string;
                let loginType = isAccountLogin?2:4;

                if(isAccountLogin){
                    if(!_loginAccount || _loginAccount.length < 6){
                        window["public_ctr"].showFloatTip("请输入至少6位数的账号");
                        return;
                    }
                    loginType = 2;
                }else{
                    if(!_phone){
                        window["public_ctr"].showFloatTip("手机号码不能为空");
                        return;
                    }
                    if(_phone.length < 9){
                        window["public_ctr"].showFloatTip("请输入至少9位的手机号");
                        return;
                    }
                    loginType = 4;
                }
                // if(this.logindata){
                //     _loginPsd = this.logindata.psd
                // }

                console.log("手机号码登录:",_phone)
                // _phone = "91" + _phone;
                let device = window["adjust_ctr"].getDeviceInfo()
                let agentId = window["adjust_ctr"].getbanString()
                if(agentId){
                    if(agentId.length > 20){
                        agentId = ""
                    }
                }
                if (window['net_ctr'].isNetworkConnected()) { //socket连上 直接登录
                    window["net_ctr"].askMsg(1003, {
                        account:_loginAccount,
                        type: 0,
                        loginType: loginType,
                        token:_loginPsd,
                        deviceType : window["net_ctr"].getDevice(),
                        deviceId: window["net_ctr"].getDeviceId(),
                        attrUid:window["adjust_ctr"].getAdAdid(),
                        attribute:window["adjust_ctr"].getAdNetwork(),
                        // attrAdId:window["adjust_ctr"].getAdAdid1(),
                        deviceNetwork:device.network,
                        deviceVer:device.version,
                        lastVer:window["net_ctr"].version,
                        deviceDetail:device.model,
                        agentId:agentId,
                        telephone:_phone
                    });
                    window["gameData_ctr"].temppsd = _loginPsd;

                } else {
                    NetManager.getInstance().connect(window['net_ctr'].getNewOption(), () => {
                        window["net_ctr"].askMsg(1003, {
                            account:_loginAccount,
                            type: 0,
                            loginType: loginType,
                            token:_loginPsd,
                            deviceType : window["net_ctr"].getDevice(),
                            deviceId: window["net_ctr"].getDeviceId(),
                            attrUid:window["adjust_ctr"].getAdAdid(),
                            attribute:window["adjust_ctr"].getAdNetwork(),
                            // attrAdId:window["adjust_ctr"].getAdAdid1(),
                            deviceNetwork:device.network,
                            deviceVer:device.version,
                            lastVer:window["net_ctr"].version,
                            deviceDetail:device.model,
                            agentId:agentId,
                            telephone:_phone
                        });
                        window["gameData_ctr"].temppsd = _loginPsd;
                    })
                }
                        
            break;
            
            case "注册":
                const registerPanel = cc.find("scale_node/bg/ToggleContainer/toggle2/checkmark/registerPanel",this.node);
                const _acc = cc.find("nameFrame/accountEditBox",registerPanel).getComponent(cc.EditBox).string;
                const _registerphone = cc.find("phoneFrame/phoneEditBox",registerPanel).getComponent(cc.EditBox).string;
                const _psd = cc.find("passwordFrame/EditBox",registerPanel).getComponent(cc.EditBox).string;
                const _psd2 = cc.find("passwordFrame2/EditBox",registerPanel).getComponent(cc.EditBox).string;
                if(!_acc){
                    window["public_ctr"].showFloatTip("请输入账号");
                    return;
                }
                if(!_registerphone){
                    window["public_ctr"].showFloatTip("请输入手机号码");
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
                window["net_ctr"].askRegist(_acc, _psd,_registerphone);
                break;            
            case "关闭":
                
                window["AssetsUtil"].hideUiByBundleUrl("pre_loginRegister",this.node);
            break;

            case "忘记密码":
                window["AssetsUtil"].showSecondUi("pre_forgetphone");
            break;
            case "手机注册":
                window["AssetsUtil"].showSecondUi("pre_signPhone");
            break;

            
        }
    }

    onLoginTypeToggle(event,customEventData){
        if(customEventData == "accountLogin"){

        }else if(customEventData == "phoneLogin"){

        }

        cc.find("scale_node/bg/ToggleContainer/toggle1/checkmark/loginPanel/nameFrame/account",this.node).active = customEventData == "accountLogin";
        cc.find("scale_node/bg/ToggleContainer/toggle1/checkmark/loginPanel/nameFrame/accountEditBox",this.node).active = customEventData == "accountLogin";
        cc.find("scale_node/bg/ToggleContainer/toggle1/checkmark/loginPanel/nameFrame/phone",this.node).active = customEventData == "phoneLogin";
        cc.find("scale_node/bg/ToggleContainer/toggle1/checkmark/loginPanel/nameFrame/phoneEditBox",this.node).active = customEventData == "phoneLogin";

    }

    onTopToggle(isRegister){
        // cc.find("scale_node/bg/ToggleContainer/toggle1",this.node).getComponent(cc.Toggle).isChecked = !isRegister;
        // cc.find("scale_node/bg/ToggleContainer/toggle2",this.node).getComponent(cc.Toggle).isChecked = isRegister;
        cc.find("scale_node/bg/ToggleContainer/toggle"+(isRegister?"2":"1"),this.node).getComponent(cc.Toggle).isChecked = true;

    }

    passwordCheck(event){
        const tcustomToggle = event.target.getComponent(customToggle);
        tcustomToggle.isChecked = !tcustomToggle.isChecked
        let editBox:cc.EditBox = tcustomToggle.targetEditBox;
        let str = editBox.string;
        editBox.inputFlag = tcustomToggle.isChecked ? cc.EditBox.InputFlag.DEFAULT:cc.EditBox.InputFlag.PASSWORD;
        editBox.string = str;
        console.log(event);
    }

}
