/**
 * 登录场景
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
// import pre_loginRegist from "../../resources/secondRes/scripts/pre_loginRegist";
import { NetManager } from "../NetWork/Socket/NetManager";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_loginSc extends BaseComponent {

    onLoad(): void {
        // this.setActive("yzm_lb", true);
        // this.setActive("time_lb", false);
        // this.getCom("zc_btn", cc.Button).interactable = true;
        window["adjust_ctr"].getDeviceInfo()
        NetManager.getInstance().closeSocket();//
        NetManager.getInstance().closeBeat();//关闭心跳
        window["net_ctr"].setRoomId(-1);

        this.setString("versionLabel","ver: " + window["net_ctr"].version)
        if(cc.sys.os == cc.sys.OS_IOS)
        {
            this.setActive("yk_btn", false);
        }
        
        if(!this.getCom("check", cc.Toggle).isChecked){

            return;
        }
        if( window["net_ctr"].firstLogin ){
            var _data = window["net_ctr"].getAcount();
            if(_data){
                if(_data.type == 1){
                    //游客自动登录
                    // window["net_ctr"].louristLogin(_data.accout);
                }else if(_data.type == 2){
                    window["net_ctr"].countLogin(_data.accout, _data.psd);
                }else if(_data.type == 4){
                    window["net_ctr"].phoneLogin(_data.accout, _data.psd);
                }
            }
        }
        window["config_ctr"].initUpdataTimeConfig(function(){
            window["config_ctr"].initLangageRomete();
        }.bind(this));

        // this.node.active = false;
    }
    onEnable(): void {
        cc.game.on(1003+"", this.loginCallFunc, this);//登录/
        cc.game.on("1052", this.orderRespones, this);
        // this.showDownTime();
        // this.getCom("time_lb", timeLabel).closeDownTime()
        // this.setActive("yzm_lb", true);
        // this.setActive("time_lb", false);
        // this.getCom("zc_btn", cc.Button).interactable = true;
    }
    onDisable(): void {
        cc.game.off(1003+"", this.loginCallFunc, this);//登录/
        cc.game.off("1052", this.orderRespones, this);
        // this.showDownTime()
        // this.getCom("time_lb", timeLabel).closeDownTime()
        // this.setActive("yzm_lb", true);
        // this.setActive("time_lb", false);
        // this.getCom("zc_btn", cc.Button).interactable = true;
    }

    // resYzm(){
        
    // }

    // showDownTime(time:number = 0){
    //     if(!time){
    //         let _curTime = window["Util"].getCurTime();
    //         time = Math.ceil((window["Util"].getNumByKey("endYzm") - _curTime)/1000);
    //     }
    //     if(time > 0){
    //         this.setActive("yzm_lb", false);
    //         this.setActive("time_lb", true);
    //         this.getCom("zc_btn", cc.Button).interactable = true;
    //         this.getCom("time_lb", timeLabel).starDownTime(time, function(){
    //             this.setActive("yzm_lb", true);
    //             this.setActive("time_lb", false);
    //             // this.getCom("zc_btn", cc.Button).interactable = true;
    //         }.bind(this), 1);
    //     }else{
    //         this.setActive("yzm_lb", true);
    //         this.setActive("time_lb", false);
    //         // this.getCom("zc_btn", cc.Button).interactable = true;
    //     }
    // }

    loginCallFunc(data:any){
        console.log("登陆成功 ", data);
        window["net_ctr"].bankMsg = null
        window["adjust_ctr"].sendEventIOS("96ujbt");
        window["net_ctr"].saveAcount({
            type: data.loginType,
            accout: data.account,
            psd: data.token
        });

        //保存设备ID
        let device_data = {
            deviceid:data.deviceId
        }
        var devicestr = JSON.stringify(device_data);
        
        window["Util"].saveDate("deviceid_game",devicestr);

        /**处理登录 */
        window["gameData_ctr"].setPlayerInfo(data.playerInfo); //保持玩家信息
        window["gameData_ctr"].getPlayerInfo().telephone = data.telephone;
        /**登录成功发送心跳 */
        NetManager.getInstance().heartBeat();

        window["net_ctr"].agentId = data.agentId
        
        window["net_ctr"].firstLogin = false;
        // window["AssetsUtil"].showSecondUi("pre_loadRes");

        // 补单加钱上报
        for (let index = 0; index < data.orderIds.length; index++) {
            // let order = data.orderIds[index];
            // console.log("存在订单需要补",order)
            // this.addOrderRequest(order);
        }
        
        cc.director.loadScene("HallScene");
        cc.game.emit("flushCoin");

        
    }


    // 确认订单
    addOrderRequest(orderID:string){
        // let data = {
        //     orderId : orderID,
        // }
        // window["net_ctr"].askMsg(1052, data);
    }

    orderRespones(data:any){
        // var orderId = data.orderId
        // var money = data.payNum

        // if(this.isSameDay()){
        //     window["adjust_ctr"].sendEvent("4iyua1");//完成购物
        //     //上报ad充值
        //     window["adjust_ctr"].sendAdBuyEvent("o2mk96", Number(money));
        //     console.log("上报订单:",money)
        // }

        // window["adjust_ctr"].sendEvent("6skf5e");//完成购物
        // //上报ad充值
        // window["adjust_ctr"].sendAdBuyEvent("fdiy2q", Number(money));
    }

    isSameDay(){
        // 获取当前时间戳
        const currentTimeStamp: number = Math.floor(Date.now() / 1000); // 毫秒级时间戳转换为秒级时间戳
        console.log("当前时间:",currentTimeStamp)

        // 将时间戳转换为日期对象
        const currentDate: Date = new Date(currentTimeStamp * 1000); // 将秒级时间戳转换为毫秒级
        const anotherDate: Date = window["gameData_ctr"].getPlayerInfo().createTime

        // 检查两个日期是否在同一天
        const isSameDay: boolean = currentDate.getFullYear() === anotherDate.getFullYear() &&
                                currentDate.getMonth() === anotherDate.getMonth() &&
                                currentDate.getDate() === anotherDate.getDate();

        // 输出结果
        if (isSameDay) {
            console.log("两个时间戳在同一天");
            return true
        } else {
            console.log("两个时间戳不在同一天");
            return false
        }

    }


    //
    /**
     * 
     * @param loginType 1游客 2账号
     */
    askLogin(loginType:number = 1, account: string){
        window["net_ctr"].askMsg(1003, {
            account: account,
            type: 0,
            loginType: loginType,
            deviceType : window["net_ctr"].getDevice(),
        });
    }
    onClickBtn(event:cc.Event, data:string){
        
        switch(data){
            case "客服":
                window["AssetsUtil"].showSecondUi("pre_lxkf");
            break;
            case "登录":
                // window["AssetsUtil"].showSecondUi("pre_phone");
                this.showLoginRegistUI((node)=>{
                    // node.getComponent(pre_loginRegist).onTopToggle(true);
                });
                
                // window["AssetsUtil"].showSecondUi("phoneview", function(_node:cc.Node){
                //     // _node.getComponent("pre_login").setToType(this.getCom("check", cc.Toggle).isChecked);
                // }.bind(this));
                // window["AssetsUtil"].showSecondUi("pre_login", function(_node:cc.Node){
                //     _node.getComponent("pre_login").setToType(this.getCom("check", cc.Toggle).isChecked);
                // }.bind(this));
            break;
            case "注册":
                window["AssetsUtil"].showSecondUi("pre_regist");
                
            break;
            case "游客":
                if(!this.getCom("check", cc.Toggle).isChecked){
                    window["public_ctr"].showFloatTip("请同意隐私条款和用户协议");
                    return;
                }
                var _data = window["net_ctr"].getAcount();
                if(_data){
                    if(_data.type == 1){
                        //游客自动登录
                        window["net_ctr"].louristLogin(_data.accout);
                    }else{
                        window["net_ctr"].louristLogin();
                    }
                }else{
                    window["net_ctr"].louristLogin();
                }
            break;
            case "用户协议":
                window["AssetsUtil"].showSecondUi("pre_yhzc");
            break;
            case "隐私协议":
                window["AssetsUtil"].showSecondUi("pre_yszc");
                
            break;
            case "获取验证码":
                // var _phone = this.getCom("phone_edit", cc.EditBox).string;
                // if(!_phone){
                //     window["public_ctr"].showFloatTip("手机号码不能为空");
                //     return;
                // }
                // if(_phone.length < 9){
                //     window["public_ctr"].showFloatTip("请输入至少9位的手机号");
                //     return;
                // }
                // if(_phone.length > 10){
                //     window["public_ctr"].showFloatTip("请输入10位以内手机号码");
                //     return;
                // }
                
                // _phone = _phone-0;
                // console.log("获取手机验证码：",_phone)
                // let telephone = "+84" + _phone
                // //请求验证码

                // let xhr = new XMLHttpRequest();
                // xhr.onreadystatechange = () =>  {
                //     if (xhr.readyState === 4 && (xhr.status >= 200 && xhr.status < 300)) {
                //         // 请求成功
                //         if(xhr.responseText){
                //             if(Number(xhr.responseText) == 1){
                //                 console.log("验证码请求成功")
                //             }
                //             else{
                //                 console.log("验证码请求失败")
                //             }
                //         }
                //         // console.log(e)
                //         // this.resYzm();
                //         console.log("设置倒计时")
                //         //保存下获取时间
                //         let _curTime = window["Util"].getCurTime();
                //         window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
                //         this.showDownTime(60);
                //     } else {
                //         // 请求失败或者还未完成
                //         console.error('发生错误:', xhr.status, xhr);
                //         //保存下获取时间
                //         let _curTime = window["Util"].getCurTime();
                //         window["Util"].saveNumByKey("endYzm", _curTime+60*1000);
                //         this.showDownTime(60);
                //     }
                // };
                // xhr.open('GET', "https://wss.vn888.tv/usercenter/verifycode/" + telephone, true);
                // xhr.send();
            break;
            case "手机登录":
                // var _phone = this.getCom("phone_edit", cc.EditBox).string;
                // if(!_phone){
                //     window["public_ctr"].showFloatTip("手机号码不能为空");
                //     return;
                // }
                // if(_phone.length < 9){
                //     window["public_ctr"].showFloatTip("请输入至少9位的手机号");
                //     return;
                // }
                // if(_phone.length > 10){
                //     window["public_ctr"].showFloatTip("请输入10位以内手机号码");
                //     return;
                // }
                // var code_edit = this.getCom("code_edit", cc.EditBox).string;
                // if(!code_edit){
                //     window["public_ctr"].showFloatTip("请输入验证码");
                //     return;
                // }
                // console.log("手机号码登录:",_phone)
                // _phone = _phone-0;
                // let device = window["adjust_ctr"].getDeviceInfo()
                // window["net_ctr"].askMsg(1003, {
                //     account: "+84" + _phone+"",
                //     type: 0,
                //     loginType: 4,
                //     verifyCode:code_edit,
                //     deviceType : window["net_ctr"].getDevice(),
                //     deviceId: window["net_ctr"].getDeviceId(),
                //     attrUid:window["adjust_ctr"].getAdAdid(),
                //     attribute:window["adjust_ctr"].getAdNetwork(),
                //     // attrAdId:window["adjust_ctr"].getAdAdid1(),

                //     deviceNetwork:device.network,
                //     deviceVer:device.version,
                //     lastVer:window["net_ctr"].version,
                //     deviceDetail:device.model
                // });
            break;
            
        }
    }
}
