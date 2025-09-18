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
export default class pre_emailDetail extends BaseComponent {

    // @property(ScrollViewCtr)
    // scrollview:ScrollViewCtr = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        // cc.game.on("finishShowIn",this.finishShowIn,this);
        // cc.game.on("1024", this.onEmailMsg, this); 
        // window["net_ctr"].askMsg(1024, {
        //     type:0,
        // }); 
        cc.game.on('updateEmailSingle',this.updateEmailSingle,this)

        this.node.getComponent(UiActionComponent).showOutAc = (callback)=>{            
            cc.tween(this.node)
            .to(0.3,{x:this.node.width})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }

        this.node.getComponent(UiActionComponent).showInAc = (callback)=>{      
            this.node.x = this.node.width;      
            cc.tween(this.node)
            .to(0.3,{x:0})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }
    }

    onDisable(): void {
        cc.game.on('updateEmailSingle',this.updateEmailSingle,this)
        // cc.game.off("1024", this.onEmailMsg, this); 
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        
    }
    // start () {

    // }

    // update (dt) {}

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_emailDetail",this.node);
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

    
    updateEmailSingle(data){
        let date = this.formatTimestamp(Number(data.createTime));
        let reward = data.reward;
        
        this.setNodeString(cc.find("scale_node/title",this.node),data.title);
        this.setNodeString(cc.find("scale_node/date",this.node),date);
        this.setNodeString(cc.find("scale_node/text",this.node),data.text);

        // reward.forEach((info,i) => {
            
        // });
        
    }

    formatTimestamp(timestamp: number): string {
        const date = new Date(timestamp);

        const pad = (n: number) => n.toString().padStart(2, "0");

        const day = pad(date.getDate());
        const month = pad(date.getMonth() + 1); // 月份从 0 开始
        const year = date.getFullYear();

        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());

        return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
    }

}
