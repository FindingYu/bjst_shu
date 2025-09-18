/**
 * 联系客服
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_lxkf extends BaseComponent {

    zaixian = ""
    telegram = ""
    telegramgroup = ""
    fbstr = ""
    onEnable(): void {
        window["net_ctr"].loadJson("ClientParamConf", function(json:any){
            console.log("ClientParamConf ", json);
            for(let i in json){
                let _msg = json[i];
                switch(_msg.id){
                    case "feedback.fb":
                        this.fbstr = _msg.value
                    break;
                    case "feedback.telegram"://飞机账号
                        this.telegram = _msg.value
                        // this.setString("Telegram_lb", _msg.value);
                    break;
                    case "feedback.telegramgroup"://飞机群
                        this.telegramgroup = _msg.value
                        // this.setString("Telegram_qun", _msg.value);
                    break;
                    case "feedback.email"://邮箱
                        // this.setString("email_lb", _msg.value);
                    break;
                    case "feedback.customer"://客服
                        // this.setString("kf_lb", _msg.value);
                    break;
                    case "feedback.customer"://客服
                        // this.setString("kf_lb", _msg.value);
                    break;
                    case "feedback.kefu"://在线客服
                        this.zaixian = _msg.value
                    break;
                }
            }
        }.bind(this));
    }

    selecttype = 0
    selectNum = 0
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "复制":
                window["DD_LOG"].addWithMsg("dd_kefu1","点击客服复制按钮")
                window["Util"].copyStr(this.getCom("email_lb", cc.Label).string);
                window["public_ctr"].showFloatTip("复制成功");
            break;
            
            case "FB":
                window["DD_LOG"].addWithMsg("dd_kefu3","点击客服FB按钮")
                var _url1 = this.fbstr
                console.log("FB ", _url1);
                if(cc.sys.isNative){
                    cc.sys.openURL(_url1);
                }else{
                    //网页
                    window.open(_url1);
                }
            break;
            case "kefuweb":
                window["DD_LOG"].addWithMsg("dd_kefu00","在线客服")
                
                var _url1 = this.zaixian + "/index/index/home?visiter_id=" + "&visiter_name=&avatar=&business_id=1&groupid=0&special=1";
                if(window["gameData_ctr"].getPlayerInfo()){
                    _url1 = this.zaixian + "/index/index/home?visiter_id=" + String(window["gameData_ctr"].getPlayerInfo().showId) + "&visiter_name=" + String(window["gameData_ctr"].getPlayerInfo().showId) + "_" + window["gameData_ctr"].getPlayerInfo().nickName + "&avatar=&business_id=1&groupid=0&special=1";
                }
                console.log("在线客服 ", _url1);

                if(window["net_ctr"].new_H5){
                    cc.game.emit("openwebkf",{"url":_url1})
                    window["AssetsUtil"].hideSecondUi("pre_lxkf");
                    return
                }
                if(cc.sys.isNative){
                    cc.sys.openURL(_url1);
                }else{
                    //网页
                    window.open(_url1);
                }
            break;
            
            case "飞机":
                window["DD_LOG"].addWithMsg("dd_kefu4","点击客服飞机按钮")
                var _url3 = this.telegramgroup
                console.log("飞机 ", _url3);
                
                if(cc.sys.isNative){
                    cc.sys.openURL(_url3);
                }else{
                    //网页
                    window.open(_url3);
                }
            break;
            case "飞机群":
                window["DD_LOG"].addWithMsg("dd_kefu5","点击客服飞机群按钮")
                var _url = this.telegram;
                console.log("飞机群 ", _url);
                if(cc.sys.isNative){
                    cc.sys.openURL(_url);
                }else{
                    //网页
                    window.open(_url);
                }
            break;

            case "提现":
                this.getNode("btnnode").active = false
                this.getNode("tittle").active = false
                this.getNode("rechargenode").active = true
                this.getNode("tipnode").active = true
                this.selecttype = 1
            break;
            case "提现帮助":
                this.getNode("btnnode").active = false
                this.getNode("tittle").active = false
                this.getNode("withdrawnode").active = true
                this.getNode("tipnode2").active = true
                this.selecttype = 2
            break;
            case "联系":
                this.getNode("btnnode").active = false
                this.getNode("tittle").active = false
                this.getNode("serveronLine").active = true
                this.selecttype = 4
            break;
            case "代理":
                this.getNode("btnnode").active = false
                this.getNode("tittle").active = false
                this.getNode("invitenode").active = true
                this.getNode("tipnode3").active = true
                this.selecttype = 3
            break;
            case "打开代理":
                window["AssetsUtil"].showSecondUi("pre_dailiShare");
            break;
            case "取消":
                if(this.selecttype == 0)
                {
                    window["DD_LOG"].addWithMsg("dd_kefu2","关闭客服页面")
                    window["AssetsUtil"].hideSecondUi("pre_lxkf");
                }
                else if(this.selecttype == 1)
                {
                    if(this.selectNum == 1)
                    {
                        this.selectNum = 0
                        this.getNode("tipnode").active = true
                        this.getNode("1xiangxi_1").active = false
                        this.getNode("1xiangxi_2").active = false
                    }else
                    {
                        this.getNode("btnnode").active = true
                        this.getNode("tittle").active = true
                        this.getNode("rechargenode").active = false
                        this.getNode("tipnode").active = false
                        this.selecttype = 0
                    }
                }
                else if(this.selecttype == 2)
                {
                    if(this.selectNum == 1)
                    {
                        this.selectNum = 0
                        this.getNode("tipnode2").active = true
                        this.getNode("2xiangxi_1").active = false
                        this.getNode("2xiangxi_2").active = false
                        this.getNode("2xiangxi_3").active = false
                        this.getNode("2xiangxi_4").active = false
                    }else
                    {
                        this.getNode("btnnode").active = true
                        this.getNode("tittle").active = true
                        this.getNode("withdrawnode").active = false
                        this.getNode("tipnode2").active = false
                        this.selecttype = 0
                    }
                }
                else if(this.selecttype == 3)
                {
                    if(this.selectNum == 1)
                    {
                        this.selectNum = 0
                        this.getNode("tipnode3").active = true
                        this.getNode("3xiangxi_1").active = false
                    }else
                    {
                        this.getNode("btnnode").active = true
                        this.getNode("tittle").active = true
                        this.getNode("invitenode").active = false
                        this.getNode("tipnode3").active = false
                        this.selecttype = 0
                    }
                }
                else if(this.selecttype == 4)
                {
                    this.getNode("btnnode").active = true
                    this.getNode("tittle").active = true
                    this.getNode("serveronLine").active = false
                    this.selecttype = 0
                }
                
                break;
            case "1_tishi1":
                this.getNode("tipnode").active = false
                this.getNode("1xiangxi_1").active = true
                this.selectNum = 1
            break;

            case "1_tishi2":
                this.getNode("tipnode").active = false
                this.getNode("1xiangxi_2").active = true
                this.selectNum = 1
            break;
            case "2_tishi1":
                this.getNode("tipnode2").active = false
                this.getNode("2xiangxi_1").active = true
                this.selectNum = 1
            break;
            case "2_tishi2":
                this.getNode("tipnode2").active = false
                this.getNode("2xiangxi_2").active = true
                this.selectNum = 1
            break;
            case "2_tishi3":
                this.getNode("tipnode2").active = false
                this.getNode("2xiangxi_3").active = true
                this.selectNum = 1
            break;
            case "2_tishi4":
                this.getNode("tipnode2").active = false
                this.getNode("2xiangxi_4").active = true
                this.selectNum = 1
            break;
            case "3_tishi1":
                this.getNode("tipnode3").active = false
                this.getNode("3xiangxi_1").active = true
                this.selectNum = 1
            break;
        }
    }
}
