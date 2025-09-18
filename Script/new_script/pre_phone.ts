

import BaseComponent from "../../common/baseComponent/BaseComponent";
import timeLabel from "../../common/ui_extend/timeLabel/timeLabel";
import HttpRequest from "../NetWork/Http/HttpRequest";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_phone extends BaseComponent {
    onLoad(): void {
    }

    onEnable(): void {
    }

    onDisable(): void {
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
            
            case "手机登录":
                var _phone = this.getCom("phone_edit", cc.EditBox).string;
                if(!_phone){
                    window["public_ctr"].showFloatTip("手机号码不能为空");
                    return;
                }
                if(_phone.length < 9){
                    window["public_ctr"].showFloatTip("请输入至少9位的手机号");
                    return;
                }
                var _phone_mm = this.getCom("psd_edit", cc.EditBox).string;
                // if(!_phone_mm){
                //     window["public_ctr"].showFloatTip("手机号码不能为空");
                //     return;
                // }

                console.log("手机号码登录:",_phone)
                _phone = "91" + _phone;
                let device = window["adjust_ctr"].getDeviceInfo()
                let agentId = window["adjust_ctr"].getbanString()
                if(agentId){
                    if(agentId.length > 20){
                        agentId = ""
                    }
                }
                window["net_ctr"].askMsg(1003, {
                    account: _phone+"",
                    type: 0,
                    loginType: 4,
                    token:_phone_mm,
                    deviceType : window["net_ctr"].getDevice(),
                    deviceId: window["net_ctr"].getDeviceId(),
                    attrUid:window["adjust_ctr"].getAdAdid(),
                    attribute:window["adjust_ctr"].getAdNetwork(),
                    // attrAdId:window["adjust_ctr"].getAdAdid1(),
                    deviceNetwork:device.network,
                    deviceVer:device.version,
                    lastVer:window["net_ctr"].version,
                    deviceDetail:device.model,
                    agentId:agentId
                });
            break;
            case "关闭":
                
                window["AssetsUtil"].hideSecondUi("pre_phone");
            break;

            case "忘记密码":
                window["AssetsUtil"].showSecondUi("pre_forgetphone");
            break;
            case "手机注册":
                window["AssetsUtil"].showSecondUi("pre_signPhone");
            break;

            
        }
    }

}
