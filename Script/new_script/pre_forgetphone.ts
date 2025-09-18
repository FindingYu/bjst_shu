

import BaseComponent from "../../common/baseComponent/BaseComponent";
import timeLabel from "../../common/ui_extend/timeLabel/timeLabel";
import HttpRequest from "../NetWork/Http/HttpRequest";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_forgetphone extends BaseComponent {
    @property(cc.Label)
    yzm_lb: cc.Label = null;

    @property(cc.Label)
    timelb: cc.Label = null;

    @property(cc.Button)
    zc_btn1: cc.Button = null;

    onLoad(): void {
        this.yzm_lb.node.active = true;
        this.timelb.node.active = false;
        this.zc_btn1.interactable = true;
    }

    selectType = 0
    request_url = ""
    onEnable(): void {
        this.showDownTime();
        if(this.timelb){
            this.timelb.getComponent(timeLabel).closeDownTime()
        }else{
            console.log("获取不到控件11111111")
        }

        this.selectType = 0
        this.getNode("toggle1").getComponent(cc.Toggle).isChecked = true
        
        this.yzm_lb.node.active = true;
        this.timelb.node.active = false;
        this.zc_btn1.interactable = true;

        console.log("sdasddasdad",window["net_ctr"].alloption)

        this.request_url = "http://" + window["net_ctr"].WEB_SOCKET_CONFIG.host + ":" + window["net_ctr"].WEB_SOCKET_CONFIG.port
        if(window["net_ctr"].WEB_SOCKET_CONFIG.platform == "prod")
        {
            this.request_url = "https://" + window["net_ctr"].WEB_SOCKET_CONFIG.host + ":" + window["net_ctr"].WEB_SOCKET_CONFIG.port
        }
        
    }

    onDisable(): void {
        this.showDownTime();
        if(this.timelb){
            this.timelb.getComponent(timeLabel).closeDownTime()
        }else{
            console.log("获取不到控件1111111222")
        }
        this.yzm_lb.node.active = true;
        this.timelb.node.active = false;
        this.zc_btn1.interactable = true;
    }

    showDownTime(time:number = 0){
        if(!time){
            let _curTime = window["Util"].getCurTime();
            time = Math.ceil((window["Util"].getNumByKey("endYzm") - _curTime)/1000);
        }
        if(time > 0){
            this.yzm_lb.node.active = false;
            this.timelb.node.active = true;
            this.zc_btn1.interactable = false;
            this.timelb.getComponent(timeLabel).starDownTime(time, function(){
                this.yzm_lb.node.active = true;
                this.timelb.node.active = false;
                this.zc_btn1.interactable = false;
            }.bind(this), 1);
        }else{
            this.yzm_lb.node.active = true;
            this.timelb.node.active = false;
            this.zc_btn1.interactable = true;
        }
    }

    sendHttpPostRequest(url: string, data: any, callback: (response: any) => void) {
        let xhr = new XMLHttpRequest();
        xhr.open("POST", url, true);
        xhr.setRequestHeader("Content-Type", "application/json;charset=UTF-8");
        console.log("请求:",data)
        xhr.onreadystatechange = () => {
            if (xhr.readyState === 4 && xhr.status === 200) {
                try {
                    let response = JSON.parse(xhr.responseText);
                    console.log("返回:",response)
                    callback(response);
                } catch (e) {
                    console.error("Error parsing response", e);
                }
            } else if (xhr.readyState === 4) {
                console.error("HTTP POST request failed", xhr.status, xhr.statusText);
            }
        };

        try {
            let jsonData = JSON.stringify(data);
            xhr.send(jsonData);
        } catch (e) {
            console.error("Error sending request", e);
        }
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "获取验证码":
                var _phone = this.getCom("phone_edit", cc.EditBox).string;
                if(!_phone){
                    window["public_ctr"].showFloatTip("手机号码不能为空");
                    return;
                }
                if(_phone.length < 9){
                    window["public_ctr"].showFloatTip("请输入至少9位的手机号");
                    return;
                }
                
                _phone = _phone-0;
                console.log("获取手机验证码：",_phone)
                let telephone = "91" + _phone
                if(this.selectType == 1)
                {
                    window["net_ctr"].loadJson("ClientParamConf", function(json:any){
                        console.log("ClientParamConf ", json);
                        for(let i in json){
                            let _msg = json[i];
                            switch(_msg.id){
                                case "feedback.telegramotp"://飞机账号
                                    let _url1 = _msg.value + "?start="
                                    console.log("FB ", _url1);
                                    if(cc.sys.isNative){
                                        cc.sys.openURL(_url1);
                                    }else{
                                        //网页
                                        window.open(_url1);
                                    }

                                    //保存下获取时间
                                    let _curTime = window["Util"].getCurTime();
                                    window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
                                    this.showDownTime(60);
    
    
                                break;
                            }
                        }

                        return
                    }.bind(this));
                }
                //请求验证码

                let xhr = new XMLHttpRequest();
                xhr.onreadystatechange = () =>  {
                    if (xhr.readyState === 4 && (xhr.status >= 200 && xhr.status < 300)) {
                        // 请求成功
                        if(xhr.responseText){
                            if(Number(xhr.responseText) == 1){
                                console.log("验证码请求成功")
                            }
                            else{
                                console.log("验证码请求失败")
                            }
                        }
                        // console.log(e)
                        // this.resYzm();
                        console.log("设置倒计时")
                        //保存下获取时间
                        let _curTime = window["Util"].getCurTime();
                        window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
                        this.showDownTime(60);
                    } else {
                        // 请求失败或者还未完成
                        console.error('发生错误:', xhr.status, xhr);
                        //保存下获取时间
                        let _curTime = window["Util"].getCurTime();
                        window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
                        this.showDownTime(60);
                    }
                };
                xhr.open('GET', this.request_url + "/usercenter/verifycode/" + telephone, true);
                xhr.send();

                
            break;
            case "确认修改密码":
                var _phone = this.getCom("phone_edit", cc.EditBox).string;
                if(!_phone){
                    window["public_ctr"].showFloatTip("手机号码不能为空");
                    return;
                }
                if(_phone.length < 9){
                    window["public_ctr"].showFloatTip("请输入至少9位的手机号");
                    return;
                }
                var code_edit = this.getCom("code_edit", cc.EditBox).string;
                if(!code_edit){
                    window["public_ctr"].showFloatTip("请输入验证码");
                    return;
                }
                var psd_edit = this.getCom("psd_edit", cc.EditBox).string;
                if(!psd_edit){
                    window["public_ctr"].showFloatTip("Please enter your new login password");
                    return;
                }
                console.log("手机号码登录:",_phone)
                _phone = _phone;
                let device = window["adjust_ctr"].getDeviceInfo()
                let agentId = window["adjust_ctr"].getbanString()
                if(agentId){
                    if(agentId.length > 20){
                        agentId = ""
                    }
                }

                let data1 = {
                    type:0,
                    newPassword: psd_edit,
                    telephone: "91" + _phone,
                    verifyCode:code_edit
                };
                this.sendHttpPostRequest(this.request_url + "/usercenter/game/findPassword", data1, (response) => {
                    console.log("Response from server:", response);
                    if(Number(response.result) == 1){
                        window["public_ctr"].showTipWin("Congrats! Password modified! Go log in!", function(){
                            window["AssetsUtil"].hideSecondUi("pre_forgetphone");
                        }.bind(this), null, 1,true);
                    }


                    
                });

            break;
            case "关闭":
                
                window["AssetsUtil"].hideSecondUi("pre_forgetphone");
            break;
            case "手机验证":
                this.selectType = 0
            break;
            case "飞机验证":
                this.selectType = 1
            break;

            
        }
    }

}
