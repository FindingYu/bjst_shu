/**
 * 
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import { NetManager } from "../NetWork/Socket/NetManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_emailMsg extends BaseComponent {

    emailData = null;
    onEnable(): void {
        cc.game.on("1024", this.resEmail, this);
    }
    onDisable(): void {
        cc.game.off("1024", this.resEmail, this);
    }
    
    //是否可领取
    allowGetReward(){
        if(this.emailData.reward.length){
            if(this.emailData.state==2){
                //已领取
                return false;
            }else{
                return true;
            }
        }else{
            return false;
        }
    }
    getCoinNum():number{
        var _num = 0;
        for(let i in this.emailData.reward){
            let _msg = this.emailData.reward[i];
            if(_msg.id == 200001){
                _num += _msg.num.toNumber();
            }
        }
        return _num
    }
    initView(data:any){
        this.emailData = data;
         this.setString("title_lb", data.title);

        
        
        var _time = window["Util"].getTimeBySjc(data.createTime.toNumber());
        
        if(this.allowGetReward()){
            this.setActive("coin_img", true);
            this.setString("coin_lb", window["Util"].numToRmb(this.getCoinNum()) + "");
        }else{
            this.setActive("coin_img", false);
        }
        if(data.emailId){
            console.log("消息提醒查询")
            console.log(data)
            let paramJson = JSON.parse(data.params);
            console.log("paramJson ", paramJson);
            this.setString("title_lb", window["config_ctr"].getLanguageRometeMsg("email.title." + data.emailId));
            this.setString("send_msg_lb", window["config_ctr"].getLanguageRometeMsg("email.from_name." + data.emailId) + "  " + _time);
            var _str = window["config_ctr"].getLanguageRometeMsg("email.text." + data.emailId);
            if(paramJson.text){
                for(let i in paramJson.text){
                    let _msg = paramJson.text[i];
                    for(let j in _msg){
                        let _value = _msg[j];
                        if(Number(_value) == 0){//0
                            _str = _str.replace("%s", j);
                        }else{
                            _str = _str.replace("%s", window["config_ctr"].getLanguageRometeMsg(j));
                        }
                    }
                }
            }
            console.log("_str ", _str);
            this.getCom("msg_lb", cc.RichText).string = _str;
        }else{
            var name = window["config_ctr"].getLanguageMsg("系统")
            console.log("收件人打印")
            console.log(name)
            this.setString("send_msg_lb", name + "  " + _time);
            this.getCom("msg_lb", cc.RichText).string = "<color=#CBDCFF>" + data.text + "</color>";
        }
    }
    askEmail(type:number){
        let data = {
            type : type, // 类型 0-获取数据 1-读邮件 2-领取奖励 3-删除邮件
            emailId : [this.emailData.id]
        }
        window["net_ctr"].askMsg(1024, data);
    }
    resEmail(data:any){
        if(data.type >= 2){
            if(data.type == 2){
                if(this.getCom("dele_to", cc.Toggle).isChecked){
                    //删除邮件
                    this.askEmail(3);
                }else{
                    this.askEmail(0);
                }
            }
            window["AssetsUtil"].hideSecondUi("pre_emailMsg");
        }
        
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "确定":
                if(this.getCom("dele_to", cc.Toggle).isChecked){
                    //领取并删除
                    if(this.allowGetReward()){
                        window["DD_LOG"].addWithMsg("dd_email9","领取邮件奖励")
                        //领取奖励
                        this.askEmail(2);
                    }else{
                        //删除邮件
                        this.askEmail(3);
                    }
                }else{
                    //只领取
                    if(this.allowGetReward()){
                        window["DD_LOG"].addWithMsg("dd_email10","领取邮件奖励")
                        //领取奖励
                        this.askEmail(2);
                    }else{
                        window["AssetsUtil"].hideSecondUi("pre_emailMsg");
                    }
                }
            break;
        }
    }
}
