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
export default class pre_agentIntroduce extends BaseComponent {


    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        // cc.game.on("2208", this.onWeeklyLossMsg, this); 
        // window["net_ctr"].askMsg(2208, {
        //     type:0,
        // });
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
        // cc.game.off("2208", this.onWeeklyLossMsg, this); 
        
    }

    onWeeklyLossMsg(data){
        if(data.type == 0 || data.type == 1){
            
        }
    }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "goInstallApp":
                const appUrl = `https://jq777.online`;                
                if(cc.sys.isNative){
                    cc.sys.openURL(appUrl);
                }else{                    
                    window.open(appUrl, "_blank");
                }
            break;
            case "openWhatsApp":
                const url = `https://whatsapp.com/channel/0029VbAo9WK4CrfkT7uXdt2X`;                

                if(cc.sys.isNative){
                    cc.sys.openURL(url);
                }else{                    
                    window.open(url, "_blank");
                }
                break;
            case "openTG":
                const telegramUrl = `https://t.me/jq777game`;
                if(cc.sys.isNative){
                    cc.sys.openURL(telegramUrl);
                }else{                    
                    window.open(telegramUrl, "_blank");
                }
                break;
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_agentIntroduce",this.node);
                break;
            case "打开规则":
                cc.find("scale_node/rule",this.node).active = true;
                break;
            case "关闭规则":
                cc.find("scale_node/rule",this.node).active = false;
                break;
        
        
            default:
                break;
        }
    }

}
