/**
 * 重置密码
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import timeLabel from "../../common/ui_extend/timeLabel/timeLabel";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_find_psd extends BaseComponent {

    request_url = ""
    selectType = 0  //0飞机  1手机
    onEnable(): void {
        // cc.game.on(1900+"", this.resEditPassword, this);//
        cc.game.on("1901", this.resYzm, this);//验证码
        this.showDownTime();

        this.getCom("account_edit", cc.EditBox).string = ""
        this.getCom("phone_edit", cc.EditBox).string = ""
        this.getCom("code_edit", cc.EditBox).string = ""
        
        this.request_url = "http://" + window["net_ctr"].WEB_SOCKET_CONFIG.host + ":" + window["net_ctr"].WEB_SOCKET_CONFIG.port
        this.getNode("tips").getComponent(cc.RichText).string = ""

        this.getNode("telnode").active = false
        this.getNode("phonenode").active = true
        // this.selectType = 0
    }
    onDisable(): void {
        // cc.game.off(1900+"", this.resEditPassword, this);//
        cc.game.off("1901", this.resYzm, this);//验证码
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

    resYzm(data:any){
        if(data.telephone){
            console.log("获取成功");
            //保存下获取时间
            // let _curTime = window["Util"].getCurTime();
            // window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
            this.showDownTime(60);
        }else{
            console.log("获取失败");
        }
    }

    showDownTime(time:number = 0){
        if(!time){
            let _curTime = window["Util"].getCurTime();
            time = Math.ceil((window["Util"].getNumByKey("endYzm") - _curTime)/1000);
        }
        if(time > 0){
            this.setActive("yanzhen", false);
            this.setActive("time_lb", true);
            this.getCom("time_lb", timeLabel).starDownTime(time, function(){
                this.setActive("yanzhen", true);
                this.setActive("time_lb", false);
            }.bind(this), 1);
        }else{
            this.setActive("yanzhen", true);
            this.setActive("time_lb", false);
        }
    }


    resEditPassword(data:any){
        if(data.data){
            let result = JSON.parse(data.data)
            this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>Your password is</c><color=#f1f814>" + result.password + "</color><color=#F23E3E>Remember it!</color>"
        }else{
            window["public_ctr"].showFloatTip("This account hasn't bound to a phone number yet. Please contact customer service for support!")
            // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>This account hasn't bound to a phone number yet. Please contact customer service for support!</c>"
        }
    }

    // onClickLook(event:any, data:string){
    //     if(event.node.getComponent(cc.Toggle).isChecked){
    //         //暗文
    //         event.node.parent.getComponent(cc.EditBox).inputFlag = cc.EditBox.InputFlag.PASSWORD;
    //     }else{
    //         //明文
    //         event.node.parent.getComponent(cc.EditBox).inputFlag = cc.EditBox.InputFlag.SENSITIVE;
    //     }
    // }




    sendHttpPostRequest1(url: string, data: any, callback: (response: any) => void) {
        let xhr = new XMLHttpRequest();
        xhr.open("GET", url, true);``
        xhr.setRequestHeader("Content-Type", "application/json;charset=UTF-8");

        xhr.onreadystatechange = () => {
            if (xhr.readyState === 4 && xhr.status === 200) {
                try {
                    let response = JSON.parse(xhr.responseText);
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


    // 发送 HTTP GET 请求
    sendHttpGetRequest(telephone:string) {
        let xhr = new XMLHttpRequest();
        let url = this.request_url + "/usercenter/verifycode/" + telephone
        xhr.open("GET", url, true);

        xhr.onreadystatechange = () => {
            if (xhr.readyState === 4) {
                if (xhr.status === 200) {
                    try {
                        console.log("发送验证码成功")
                    } catch (e) {
                        console.error("Error parsing response at line 158:", e);
                    }
                    console.log("设置倒计时")
                    //保存下获取时间
                    let _curTime = window["Util"].getCurTime();
                    window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
                    this.showDownTime(60);
                } else {
                    console.error("HTTP GET request failed at line 158:", xhr.status, xhr.statusText);
                    //保存下获取时间
                    let _curTime = window["Util"].getCurTime();
                    window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
                    this.showDownTime(60);
                }
            }
        };

        try {
            xhr.send();
        } catch (e) {
            console.error("Error sending request at line 158:", e);
        }
    }

    


    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_psd1","关闭找回密码页面")
                window["AssetsUtil"].hideSecondUi("pre_find_psd");
            break;
            case "确定":
                var account_edit = this.getCom("account_edit", cc.EditBox).string;
                var phone_edit = this.getCom("phone_edit", cc.EditBox).string;
                var code_edit = this.getCom("code_edit", cc.EditBox).string;
                if(!account_edit){
                    window["public_ctr"].showFloatTip("Please enter the account you registered!");
                    return;
                }
                if(!phone_edit){
                    window["public_ctr"].showFloatTip("Enter the phone number bound to your account");
                    return;
                }
                if(!code_edit){
                    window["public_ctr"].showFloatTip("Enter the verification code");
                    return;
                }
                
                // window["socket_ctr"].askChangePsd(_psd, _psd2);
                // window["net_ctr"].askMsg(1900, {
                    // account: account_edit,
                    // telephone: phone_edit,
                    // verifyCode:code_edit
                // });
                phone_edit = phone_edit-0
                let data = {
                    type:0,
                    account: account_edit,
                    telephone: "91" + phone_edit,
                    verifyCode:code_edit
                };
                window["DD_LOG"].addWithMsg("dd_psd3","确认找回密码按钮")
                this.sendHttpPostRequest(this.request_url + "/usercenter/game/findPassword", data, (response) => {
                    console.log("Response from server:", response);

                    if(Number(response.result) == 100033){
                        console.log("手机号未绑定账号")
                        window["public_ctr"].showFloatTip("This account hasn't bound to a phone number yet. Please contact customer service for support!")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>This account hasn't bound to a phone number yet. Please contact customer service for support!</c>"
                    }
                    else if(Number(response.result) == 101021){
                        console.log("账号不存在")
                        window["public_ctr"].showFloatTip("Account entered doesn’t exist. Double check and contact service if forgot.")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>Account entered doesn’t exist. Double check and contact service if forgot.</c>"
                    }
                    else if(Number(response.result) == 101020){
                        console.log("手机号和账号不匹配")
                        window["public_ctr"].showFloatTip("You entered an incorrect phone number. Please check it carefully and enter a correct and bound phone number! ")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>You entered an incorrect phone number. Please check it carefully and enter a correct and bound phone number! </c>"
                    }
                    else if(Number(response.result) == 100035){
                        console.log("请求验证码少于1分钟")
                        window["public_ctr"].showFloatTip("Time to receive your verification code is less than 1 minute. Please wait and try again later")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>Time to receive your verification code is less than 1 minute. Please wait and try again later</c>"
                    }
                    else if(Number(response.result) == 101002){
                        console.log("验证码输入错误")
                        window["public_ctr"].showFloatTip("You entered an incorrect verification code. Please try again")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>You entered an incorrect verification code. Please try again</c>"
                    }
                    else if(Number(response.result) == 1){
                        //保存下获取时间
                        this.resEditPassword(response)
                    }


                    
                });

            break;
            case "发送验证码":
                // window["DD_LOG"].addWithMsg("dd_psd2","找回密码页面发送验证码按钮")
                // var phone_edit = this.getCom("phone_edit", cc.EditBox).string;
                // if(phone_edit.length > 0){
                //     phone_edit = phone_edit-0;
                //     console.log("获取手机验证码：",phone_edit)
                //     let telephone = "+84" + phone_edit
                //     //请求验证码
                //     this.sendHttpGetRequest(telephone)
                // }else{
                //     window["public_ctr"].showFloatTip("Hãy nhập OTP");
                // }


                var account_edit = this.getCom("account_edit", cc.EditBox).string;
                var phone_edit = this.getCom("phone_edit", cc.EditBox).string;
                if(!account_edit){
                    // window["http_ctr"].showFloatTip("请输入旧的密码");
                    window["public_ctr"].showFloatTip("Please enter the account you registered!");
                    return;
                }
                if(!phone_edit){
                    // window["http_ctr"].showFloatTip("请输入新的密码");
                    window["public_ctr"].showFloatTip("Enter the phone number bound to your account");
                    return;
                }
                
                phone_edit = phone_edit-0
                let data1 = {
                    type:1,
                    account: account_edit,
                    telephone: "91" + phone_edit,
                    verifyCode:code_edit
                };
                window["DD_LOG"].addWithMsg("dd_psd2","找回密码页面发送验证码按钮")
                this.sendHttpPostRequest(this.request_url + "/usercenter/game/findPassword", data1, (response) => {
                    // console.log("Response from server:", response);
                    // this.resEditPassword(response)
                    console.log("设置倒计时")
                    if(Number(response.result) == 100033){
                        console.log("手机号未绑定账号")
                        window["public_ctr"].showFloatTip("This account hasn't bound to a phone number yet. Please contact customer service for support!")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>This account hasn't bound to a phone number yet. Please contact customer service for support!</c>"
                    }
                    else if(Number(response.result) == 101021){
                        console.log("账号不存在")
                        window["public_ctr"].showFloatTip("Account entered doesn’t exist. Double check and contact service if forgot.")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>Account entered doesn’t exist. Double check and contact service if forgot."
                    }
                    else if(Number(response.result) == 101020){
                        console.log("手机号和账号不匹配")
                        window["public_ctr"].showFloatTip("You entered an incorrect phone number. Please check it carefully and enter a correct and bound phone number! ")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>You entered an incorrect phone number. Please check it carefully and enter a correct and bound phone number! </c>"
                    }
                    else if(Number(response.result) == 100035){
                        console.log("请求验证码少于1分钟")
                        //保存下获取时间
                        let _curTime = window["Util"].getCurTime();
                        window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
                        this.showDownTime(60);
                        window["public_ctr"].showFloatTip("Time to receive your verification code is less than 1 minute. Please wait and try again later")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>Time to receive your verification code is less than 1 minute. Please wait and try again later</c>"
                    }
                    else if(Number(response.result) == 101002){
                        console.log("验证码输入错误")
                        window["public_ctr"].showFloatTip("You entered an incorrect verification code. Please try again")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>You entered an incorrect verification code. Please try again</c>"
                    }
                    else if(Number(response.result) == 1){
                        //保存下获取时间
                        let _curTime = window["Util"].getCurTime();
                        window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
                        this.showDownTime(60);
                    }
                    
                });
                
            break;

            case "确定飞机":
                var account_edit1 = this.getCom("account_edit1", cc.EditBox).string;
                var code_edit1 = this.getCom("code_edit1", cc.EditBox).string;
                if(!account_edit1){
                    window["public_ctr"].showFloatTip("Please enter the account you registered!");
                    return;
                }
                if(!code_edit1){
                    window["public_ctr"].showFloatTip("Please enter your verification code");
                    return;
                }
                
                // window["socket_ctr"].askChangePsd(_psd, _psd2);
                // window["net_ctr"].askMsg(1900, {
                    // account: account_edit,
                    // telephone: phone_edit,
                    // verifyCode:code_edit
                // });
                let teldata = {
                    type:0,
                    account: account_edit1,
                    verifyCode:code_edit1
                };
                window["DD_LOG"].addWithMsg("dd_psd3","确认找回密码按钮")
                this.sendHttpPostRequest(this.request_url + "/usercenter/game/findPassword", teldata, (response) => {
                    console.log("Response from server:", response);

                    if(Number(response.result) == 100033){
                        console.log("手机号未绑定账号")
                        window["public_ctr"].showFloatTip("This account hasn't bound to a phone number yet. Please contact customer service for support!")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>This account hasn't bound to a phone number yet. Please contact customer service for support!</c>"
                    }
                    else if(Number(response.result) == 101021){
                        console.log("账号不存在")
                        window["public_ctr"].showFloatTip("Account entered doesn’t exist. Double check and contact service if forgot.")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>Account entered doesn’t exist. Double check and contact service if forgot."
                    }
                    else if(Number(response.result) == 101020){
                        console.log("手机号和账号不匹配")
                        window["public_ctr"].showFloatTip("You entered an incorrect phone number. Please check it carefully and enter a correct and bound phone number!")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>You entered an incorrect phone number. Please check it carefully and enter a correct and bound phone number!</c>"
                    }
                    else if(Number(response.result) == 100035){
                        console.log("请求验证码少于1分钟")
                        window["public_ctr"].showFloatTip("Time to receive your verification code is less than 1 minute. Please wait and try again later")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>Time to receive your verification code is less than 1 minute. Please wait and try again later</c>"
                    }
                    else if(Number(response.result) == 101002){
                        console.log("验证码输入错误")
                        window["public_ctr"].showFloatTip("You entered an incorrect verification code. Please try again")
                        // this.getNode("tips").getComponent(cc.RichText).string = "<color=#F23E3E>You entered an incorrect verification code. Please try again</c>"
                    }
                    else if(Number(response.result) == 1){
                        //保存下获取时间
                        this.resEditPassword(response)
                    }


                    
                });

            break;
            case "显示飞机":
                this.getNode("telnode").active = true
                this.getNode("phonenode").active = false
            break;
            case "显示手机":
                this.getNode("telnode").active = false
                this.getNode("phonenode").active = true
            break;
            case "飞机验证":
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


                            break;
                        }
                    }
                }.bind(this));
            break;
        }
    }
}