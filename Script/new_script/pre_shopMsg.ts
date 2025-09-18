// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";
import TabViewCtr from "../../common/ui_extend/tabView/TabViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_shopMsg extends BaseComponent {
    onDisable(): void{
        cc.game.off("1047", this.resChange, this);
    }
    onEnable(): void {
        cc.game.on("1047", this.resChange, this);
        
        var _list = [];
        window["net_ctr"].loadJson("ClientParamConf", function(json:any){
            console.log("ClientParamConf ", json);
            // for(let i in json){
            //     let _msg = json[i];
            //     switch(_msg.id){
            //         case "bank.code"://银行配置 
            //             _list = _msg.value.split(",")
            //         break;
            //     }
            // }

            if(window["net_ctr"].bankMsg){
                if(window["net_ctr"].bankMsg.name && window["net_ctr"].bankMsg.bankName && window["net_ctr"].bankMsg.cardNo){
                    this.setActive("lxkf_btn", true);
                    this.setActive("true_btn", false);
                    
                    
                    this.getCom("card_id_edit", cc.EditBox).string = window["net_ctr"].bankMsg.cardNo;
                    this.getCom("name_edit", cc.EditBox).string = window["net_ctr"].bankMsg.name;
                    this.getCom("card_holder_edit", cc.EditBox).string = window["net_ctr"].bankMsg.bankName;
                    this.getCom("email_edit", cc.EditBox).string = window["net_ctr"].bankMsg.email;
                }else{
                    this.setActive("lxkf_btn", false);
                    this.setActive("true_btn", true);
                }
            }else{
                this.setActive("lxkf_btn", false);
                this.setActive("true_btn", true);
            }
            

        }.bind(this));
        // var _list = ["Vietcombank", "EximBank", "ACB", "Techcom", "BIDV", "Vietinbank", "Sacombank",
        //                 "MBbank", "VPBANK", "Agribank", "HDbank", "MOMOPAY", "ZALOPAY", "DONGABANK",
        //                 "VIETABANK", "VIB", "GPB", "MSB", "NCB", "OCEANBANK", "PGBANK", "SCB",
        //                 "SHB", "TPBANK", "ABBANK", "SAIGONBANK", "OCB", "SEABANK", "KIENLONGBANK",
        //                 "Bac A Bank", "Indovina Bank", "Nam A Bank", "Viet Capital Bank", "LienVietPostBank",
        //                 "Vietbank", "BaoVietbank", "CB BANK", "ShinHanBank", "HSBC", "CIMBBank", "PVcomBank",
        //                 "Cake by VPBank", "PublicBank", "Woori Bank", "DBS", "VRB"];

        
        
    }

    resChange(data:any){
        if(data.type == 2){
            console.log("绑定成功隐藏按钮")
            if(data.params){
                window["net_ctr"].bankMsg = JSON.parse(data.params);
                this.setActive("lxkf_btn", true);
                this.setActive("true_btn", false);
            }
        }
    }
   
    flushBankItem(item:cc.Node, data:any, index:number){
        item.getChildByName("bank_lb").getComponent(cc.Label).string = data;
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideSecondUi("pre_shopMsg");
            break;
            case "确定":
                var name = this.getCom("name_edit", cc.EditBox).string;
                var bank = this.getCom("card_holder_edit", cc.EditBox).string;
                var bank_num = this.getCom("card_id_edit", cc.EditBox).string;
                var email = this.getCom("email_edit", cc.EditBox).string;
                if (bank.length == 0) {
                    window["public_ctr"].showFloatTip("Please enter your IFSC Code");
                    return;   
                }
                if (bank_num.length < 0) {
                    window["public_ctr"].showFloatTip("请填写正确的银行卡号");
                    return;   
                }

                if (name.length < 0) {
                    window["public_ctr"].showFloatTip("Please enter your name");
                    return;   
                }

                if (email.length < 0) {
                    window["public_ctr"].showFloatTip("Please enter your Email");
                    return;   
                }

                

                let bandata = {bankName:this.getCom("card_holder_edit", cc.EditBox).string,
                cardNo:this.getCom("card_id_edit", cc.EditBox).string,
                name:this.getCom("name_edit", cc.EditBox).string,
                email:this.getCom("email_edit", cc.EditBox).string
                }

                window["AssetsUtil"].hideSecondUi("pre_shopMsg");

                window["net_ctr"].askMsg(1047, {
                    type: 2,
                    params: JSON.stringify(bandata)
                });

                cc.game.emit("flushMsg");
            break;
            case "联系客服":
                window["AssetsUtil"].showSecondUi("pre_lxkf");
            break;
        }
    }
}
