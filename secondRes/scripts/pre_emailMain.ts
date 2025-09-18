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

    @property(ScrollViewCtr)
    scrollview:ScrollViewCtr = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        // cc.game.on("finishShowIn",this.finishShowIn,this);
        cc.game.on("1024", this.onEmailMsg, this); 
        window["net_ctr"].askMsg(1024, {
            type:0,
        }); 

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
        cc.game.off("1024", this.onEmailMsg, this); 
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        this.allEmail = null;
    }
    // start () {

    // }

    // update (dt) {}
    receiveNum = 0;
    allEmail = null;
    onEmailMsg(data){
        let msg = data.email;
        if(!msg) return;
        if(data.type == 0 || data.type == 1){
            // this.scrollview.removeAllChildren();
            if(msg.length > 0){                
                this.scrollview.dataList = msg;    
                this.allEmail = msg;            
            }else{

            }
            cc.find("scale_node/delAll",this.node).active = msg.length > 0;
            cc.find("scale_node/receiveAll",this.node).active = msg.length > 0;
            cc.find("scale_node/noData",this.node).active = msg.length == 0;
        }else if(data.type == 2){
            if(this.readyDelEmail && this.readyDelEmail.length > 0){
                let emailId = msg[0]["id"];
                let index = this.readyDelEmail.indexOf(emailId);
                if(index != -1){
                    this.deleteEmail(msg)
                    this.readyDelEmail.splice(index,1);
                }else{
                    // window["net_ctr"].askMsg(1024, {
                    //     type:0,
                    // }); 
                }
            }
        }else if(data.type == 3){
            window["net_ctr"].askMsg(1024, {
                type:0,
            }); 
        }
    }

    flushItem(item:cc.Node, data:any, index:number){
        let date = this.formatTimestamp(Number(data.createTime));
        let state = data.state;
        let reward = data.reward;
        // let node = this.scrollview.getChildByName("item"+i);
        // if(!node){
        //     node = cc.instantiate(this.item);
        //     this.scrollview.addChild(node);
        //     node.active = true;
        //     node.attr({data:info});
            cc.find("icon/red",item).active = data.state == 0
            this.setNodeString(item.getChildByName("title"),data.title);
            this.setNodeString(item.getChildByName("date"),date);
            this.setNodeString(item.getChildByName("text"),data.text);
            item.getChildByName("receive").active = (reward && reward.length > 0);
            item.getChildByName("receive").getComponent(cc.Button).interactable = (state != 2)
            item.getChildByName("receive").on(cc.Node.EventType.TOUCH_END,this.onReceive.bind(this,data.id))
            item.active = true;
        // }
    }

    onReceive(id){
        window["net_ctr"].askMsg(1024, {
            type:2,
            emailId:id
        }); 
    }

    receiveAllEmail(){
        if(this.allEmail && this.allEmail.length > 0){
            this.allEmail.forEach(info => {
                this.onReceive(info.id);
            });
        }
    }

    readyDelEmail = [];
    deleteAllEmail(){
        if(this.allEmail && this.allEmail.length > 0){
            this.allEmail.forEach(info => {
                this.deleteEmail(info);
            });
        }
    }

    deleteEmail(info){
        if(info.reward && info.reward.length > 0 && info.state != 2){
            this.readyDelEmail.push(info.id);
            this.onReceive(info.id);
        }else{
            window["net_ctr"].askMsg(1024, {
                type:3,
                emailId:info.id
            }); 
        }
        
    }

    onEmailClick(data){
        // this.showUIByBundleUrl("prefab/pre_emailDetail",(node)=>{
        //     // let date = this.formatTimestamp(Number(data.createTime));
        //     // let reward = data.reward;
            
        //     // this.setNodeString(cc.find("scale_node/title",node),data.title);
        //     // this.setNodeString(cc.find("scale_node/date",node),date);
        //     // this.setNodeString(cc.find("scale_node/text",node),data.text);
        //     cc.game.emit('updateEmailSingle',data)
        // });

    }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "receive":
                window["net_ctr"].askMsg(1040, {
                    type:1,
                    param:this.receiveNum+""
                }); 
                break;
            case "关闭":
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

    // formatTimestamp(timestamp: number): string {
    //     const date = new Date(timestamp);

    //     const pad = (n: number) => n.toString().padStart(2, "0");

    //     const day = pad(date.getDate());
    //     const month = pad(date.getMonth() + 1); // 月份从 0 开始
    //     const year = date.getFullYear();

    //     const hours = pad(date.getHours());
    //     const minutes = pad(date.getMinutes());
    //     const seconds = pad(date.getSeconds());

    //     return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
    // }

}
