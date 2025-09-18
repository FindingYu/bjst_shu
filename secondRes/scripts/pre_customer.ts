// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import UiActionComponent from "../../common/baseComponent/UiActionComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_customer extends BaseComponent {

    @property(ScrollViewCtr)
    scrollView: ScrollViewCtr = null;

    supportUrl = "";
    telegramgroup = "";
    telegram = "";
    emailUrl = ""
    wsUrl = "";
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
                        this.emailUrl = _msg.value;
                        // this.setString("email_lb", _msg.value);
                    break;
                    case "feedback.customer"://客服
                        // this.setString("kf_lb", _msg.value);
                    break;
                    case "feedback.whatsapp"://客服
                        this.wsUrl = _msg.value;
                    break;
                    case "feedback.kefu"://在线客服
                        this.supportUrl = _msg.value+""
                    break;
                }
            }
        }.bind(this));
    }

    click1 = false;
    click2 = false;
    click3 = false;
    onClickBtn(event,eventData){
        switch (eventData) {
            case "关闭":
                window["AssetsUtil"].hideUiByBundleUrl("pre_customer",this.node)
                break;
            case "support":
                var _url1 = this.supportUrl + "/index/index/home?visiter_id=" + "&visiter_name=&avatar=&business_id=1&groupid=0&special=1";
                    if(window["gameData_ctr"].getPlayerInfo()){
                        _url1 = this.supportUrl + "/index/index/home?visiter_id=" + String(window["gameData_ctr"].getPlayerInfo().showId) + "&visiter_name=" + String(window["gameData_ctr"].getPlayerInfo().showId) + "_" + window["gameData_ctr"].getPlayerInfo().nickName + "&avatar=&business_id=1&groupid=0&special=1";
                    }
                if(window["net_ctr"].new_H5){
                    // cc.game.emit("openwebkf",{"url":_url1});
                    
                    window.open(_url1);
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
            case "btn1":
                this.click1 = !this.click1;
                for(let i = 1;i<= 5;i++){
                    cc.find("scale_node/ScrollView/view/content/panel3/tip1"+i,this.node).active = this.click1;
                }
                break;
            case "btn2":
                this.click2 = !this.click2;
                for(let i = 1;i<= 1;i++){
                    cc.find("scale_node/ScrollView/view/content/panel3/tip2"+i,this.node).active = this.click2;
                }
                break;
            case "btn3":
                this.click3 = !this.click3;
                for(let i = 1;i<= 1;i++){
                    cc.find("scale_node/ScrollView/view/content/panel3/tip3"+i,this.node).active = this.click3;
                }
                break;

            case "tgOfficial":
                if(window["net_ctr"].new_H5){
                    window.open(this.telegram);
                    return
                }
                if(cc.sys.isNative){
                    cc.sys.openURL(this.telegram);
                }else{
                    //网页
                    window.open(this.telegram);
                }
            break;

            case "tgGroup":
                if(window["net_ctr"].new_H5){
                    window.open(this.telegramgroup);
                    return
                }
                if(cc.sys.isNative){
                    cc.sys.openURL(this.telegramgroup);
                }else{
                    //网页
                    window.open(this.telegramgroup);
                }
            break;
            case "wsService":
                if(window["net_ctr"].new_H5){
                    window.open(this.wsUrl);
                    return
                }
                if(cc.sys.isNative){
                    cc.sys.openURL(this.wsUrl);
                }else{
                    //网页
                    window.open(this.wsUrl);
                }
            break;
            case "copyEmail":
                window["Util"].copyStr(this.emailUrl);                
            break;
            case "tip11":
            case "tip12":
            case "tip13":
            case "tip14":
            case "tip15":
            case "tip21":
            case "tip31":
                let inx = eventData.slice(-2);
                this.showTipByindex(inx)
            break;
            case "关闭提示":
                let node = cc.find("scale_node/tipBlackMask",this.node);
                cc.tween(node)
                .to(0.5,{opacity:0})
                .call(()=>{
                    node.active = false;
                })
                .start();
            break;
            default:
                break;
        }
    }

    titleArr = {
        11:"1.Recharge successful but money not credited?",
        12:"2.How is Performance calculated?",
        13:"3.Where can I check my Performance level and Comamission?",
        14:"4.Where can I share the referral code?",
        15:"5.How to become an agent?",
        21:"1. How to withdraw cash?",
        31:"1. What is the requirement to reload and cash out?",
    }
    tipArr = {
        11:`1.Check Transaction Records:Log into your account and check the transaction records to confirm if the recharge transaction shows as successful.
2.Wait For Processing Time:Sometimes, transactions may take some time to process. Please wait at least 15 minutes before checking your account balance again.
3.Contact Customer Service:If the money have not been credited after waiting ,cintact customer service and provide the transaction details (such as transaction ID, time, amount) and proof of transaction, such as SMS notifications, email confirmations, or bank statement screenshots, to expedite the resolution.
The customer service team will provide you with further assistance.`,
        12:`Performance refers to the player's valid bets in the game. For example, if you've referred 1 player and they have 1000 valid bets, that means they've contributed 1000 Performance to you.`,
        13:`Go to 'Referral' and click on 'Performance' to check your Performance level. You may also click on 'My Commission' to check your collectable commissions and settlement history.`,
        14:`Click on 'Referral' in the lobby to enter the referral page. Your exclusive QR Code and referral link can be found at the bottom. Save the image and share it.`,
        15:`Scan the QR code or open the referral link in a browser. Download the game and register, then use your exclusive QR code or referral link to invite others.`,
        21:`You may withdraw cash by clicking 'Cashout' and input the correct bank card information.`,
        31:`After you've reloaded, you would need to generate valid bets in the games. Then, the cashout transaction can only be completed after the review for that order is passed.`,
    }
    showTipByindex(inx){
        let title = cc.find("scale_node/tipBlackMask/layout/title",this.node);
        let tip = cc.find("scale_node/tipBlackMask/layout/tip",this.node);
        this.setNodeString(title,this.titleArr[inx]);
        this.setNodeString(tip,this.tipArr[inx]);
        let node = cc.find("scale_node/tipBlackMask",this.node);
        node.opacity = 0;
        node.active = true;
        cc.tween(node)
        .to(0.5,{opacity:255})
        .start();
    }

    onToggle(event,evData){

    }

    
}
