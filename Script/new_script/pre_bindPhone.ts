/**
 * 绑定手机
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import timeLabel from "../../common/ui_extend/timeLabel/timeLabel";
import { ProtoId } from "../Config/ProtoMsgType";
import HttpRequest from "../NetWork/Http/HttpRequest";
import { NetManager } from "../NetWork/Socket/NetManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_bindPhone extends BaseComponent {
    jsonMsg = {};
    onEnable(): void {
        cc.game.on("1901", this.resYzm, this);//验证码
        cc.game.on("userbingdingphone", this.userbingdingphone, this);//验证码
        
        this.showDownTime();
        this.getCom("phone_edit", cc.EditBox).string = ""
        this.getCom("code_edit", cc.EditBox).string = ""

        // this.getNode("telenode").active = true
        this.getNode("phonenode").active = true
        this.getNode("telenode1").active = false

        // if(window["net_ctr"].new_H5){
        //     this.getNode("telenode").active = false
        //     this.getNode("phonenode").active = true
        // }

        this.setString("tip1",window["config_ctr"].getNetLanguageMsg("bindtelemtip1"))
    }
    onDisable(): void {
        cc.game.off("1901", this.resYzm, this);//验证码
        cc.game.off("userbingdingphone", this.userbingdingphone, this);//验证码
    }

    userbingdingphone(){
        window["AssetsUtil"].hideSecondUi("pre_bindPhone");
    }

    resYzm(data:any){
        if(data.telephone){
            console.log("获取成功");
            //保存下获取时间
            let _curTime = window["Util"].getCurTime();
            window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
            this.showDownTime(60);
        }else{
            console.log("获取失败");
        }
    }
    setJsonMsg(jsonName:string, data:any){
        console.log("jsonName ", jsonName);
        this.jsonMsg[jsonName] = data;
    }
    //签到额外奖励配置
    getRewardConfig(){
        // 
        var _config = this.jsonMsg["GameParamConf"][7];
        if(typeof(_config.value) == 'string'){
            _config.value = _config.value.replace("[","");
            _config.value = _config.value.replace("]","");
            _config.value = _config.value.split(",");
        }
        return _config.value[1];
    }
    onStarEdit(){
        this.setString("code_tip_lb", "");
    }
    onEndEdit(){
        this.setString("code_tip_lb", window["config_ctr"].getLanguageMsg("请输入验证码"));
    }
    initView(): void {
        // this.setString("coin_lb", this.getRewardConfig());
    }
    showDownTime(time:number = 0){
        if(!time){
            let _curTime = window["Util"].getCurTime();
            time = Math.ceil((window["Util"].getNumByKey("endYzm") - _curTime)/1000);
        }
        if(time > 0){
            this.setActive("yzm_lb", false);
            this.setActive("time_lb", true);
            this.getCom("zc_btn", cc.Button).interactable = false;
            this.getCom("time_lb", timeLabel).starDownTime(time, function(){
                this.setActive("yzm_lb", true);
                this.setActive("time_lb", false);
                this.getCom("zc_btn", cc.Button).interactable = true;
            }.bind(this), 1);
        }else{
            this.setActive("yzm_lb", true);
            this.setActive("time_lb", false);
            this.getCom("zc_btn", cc.Button).interactable = true;
        }
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "马上绑定":
                window["DD_LOG"].add("dd_bank7")
                // window["http_ctr"].showFloatTip("功能未开放");
                var _phone = this.getCom("phone_edit", cc.EditBox).string;
                var _code = this.getCom("code_edit", cc.EditBox).string;
                var psd = this.getCom("psd_edit", cc.EditBox).string;
                if(!_code){
                    window["public_ctr"].showFloatTip("验证码不能为空");
                    return;
                }
                if(!_phone){
                    window["public_ctr"].showFloatTip("手机号码不能为空");
                    return;
                }
                if(!psd){
                    window["public_ctr"].showFloatTip("Please enter your password");
                    return;
                }
                // if(_phone.length < 9){
                //     window["public_ctr"].showFloatTip("请输入至少9位的手机号");
                //     return;
                // }
                // if(_phone.length > 10){
                //     window["public_ctr"].showFloatTip("请输入至少9位的手机号");
                //     return;
                // }
                _phone = _phone-0;
                var _data = {
                    account: "91" + _phone,
                    loginType: 4,// 绑定方式 2-微信 4-手机
                    verifyCode: _code,
                    password:psd
                }
                window["net_ctr"].askMsg(ProtoId.USER_BINDACCOUNT, _data);
                window["AssetsUtil"].hideSecondUi("pre_bindPhone");
            break;
            case "关闭":
                window["DD_LOG"].add("dd_bank6")
                window["AssetsUtil"].hideSecondUi("pre_bindPhone");
            break;
            case "选择飞机绑定":
                this.getNode("telenode").active = false
                this.getNode("telenode1").active = true
                this.getNode("phonenode").active = false
            break;
            
            case "绑定飞机按钮":
                var psd1 = this.getCom("psd_edit_tele", cc.EditBox).string;
                if(!psd1){
                    window["public_ctr"].showFloatTip("Please enter your password");
                    return;
                }
                window["net_ctr"].loadJson("ClientParamConf", function(json:any){
                    console.log("ClientParamConf ", json);
                    for(let i in json){
                        let _msg = json[i];
                        switch(_msg.id){
                            case "feedback.telegramotp"://飞机账号
                                let _url1 = _msg.value + "?start=" + window["net_ctr"].getPlayId() + "__" + psd1
                                console.log("FB ", _url1);
                                if(cc.sys.isNative){
                                    cc.sys.openURL(_url1);
                                }else{
                                    //网页
                                    window.open(_url1);
                                }
                            break;
                        }
                    }
                }.bind(this));
            break;
            case "打开手机绑定":
                this.getNode("telenode").active = false
                this.getNode("phonenode").active = true
            break;
            case "获取验证码":
                window["DD_LOG"].add("dd_bank5")
                var _phone = this.getCom("phone_edit", cc.EditBox).string;
                if(!_phone){
                    window["public_ctr"].showFloatTip("手机号码不能为空");
                    return;
                }
                if(_phone.length < 9){
                    window["public_ctr"].showFloatTip("请输入至少9位的手机号");
                    return;
                }
                if(_phone.length > 10){
                    window["public_ctr"].showFloatTip("请输入10位以内手机号码");
                    return;
                }
                _phone = _phone-0;
                //请求验证码
                var _msg = {
                    telephone: "91" + _phone+""
                }
                window["net_ctr"].askMsg(1901, _msg);
            break;
        }
    }
}
