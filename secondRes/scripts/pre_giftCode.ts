// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import UiActionComponent from "../../common/baseComponent/UiActionComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_giftCode extends BaseComponent {

    @property(cc.Label)
    label: cc.Label = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        cc.game.on("2205",this.onGiftCodeMsg,this);
        this.node.getComponent(UiActionComponent).showOutAc = (callback)=>{            
            cc.tween(this.node)
            .to(0.3,{x:720})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }

        this.node.getComponent(UiActionComponent).showInAc = (callback)=>{      
            this.node.x = 720;      
            cc.tween(this.node)
            .to(0.3,{x:0})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }
    }

    onDisable(): void {
        cc.game.off("2205",this.onGiftCodeMsg,this);
        
    }

    onGiftCodeMsg(data:any){
        let coin = 0
        for (let index = 0; index < data.reward.length; index++) {
            let element = data.reward[index];
            coin = coin + Number(element.num)
        }

        if(coin > 0){
            cc.game.emit("sb_addCoin",{coin:coin});
        }else{
        }
    }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_box",this.node);
                break;
            case "打开规则":
                cc.find("scale_node/rule",this.node).active = true;
                break;
            case "关闭规则":
                cc.find("scale_node/rule",this.node).active = false;
                break;
            case "Redeem":
                if(!window["gameData_ctr"].getPlayerInfo()){
                    this.showLoginRegistUI((node)=>{
                        node.getComponent("pre_loginRegist").onTopToggle(true);
                    });                   
                    return
                }
                window["DD_LOG"].addWithMsg("dd_daili16","点击提交兑换码")
                let str = this.getNode("giftCodeEditBox").getComponent(cc.EditBox).string;
                if(str.length <= 0){
                    this.showFloatTip("Please enter the correct code !");
                    return
                }
                window["net_ctr"].askMsg(2205, {
                    key:str
                });
            break;
        
            default:
                break;
        }
    }

}
