// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";





const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_profile extends BaseComponent {

    
    @property(ScrollViewCtr)
    scrollCtr:ScrollViewCtr = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        cc.game.on("1054", this.onProfileMsg, this);
        cc.game.on("1005", this.onChangeHead, this);
        this.askMsg(1054,{type:0})
        this.initUI();
    }

    onDisable(): void {
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        cc.game.off("1054", this.onProfileMsg, this);
        cc.game.off("1005", this.onChangeHead, this);
        
    }

    onProfileMsg(data){
        if(data.type == 0 || data.type == 1){
            let json = JSON.parse(data.param);
            cc.find("scale_node/frame3/editBox",this.node).getComponent(cc.EditBox).string = json.email;
            cc.find("scale_node/frame4/editBox",this.node).getComponent(cc.EditBox).string = json.wsId;
            cc.find("scale_node/frame5/editBox",this.node).getComponent(cc.EditBox).string = json.fbId;
            cc.find("scale_node/frame6/editBox",this.node).getComponent(cc.EditBox).string = json.tgId;
            
        }
    }

    onChangeHead(data){
        this.showFloatTip("Successfully modified avatar!");
        cc.game.emit("changeHeadSuc");
    }
    
    initUI(){
        let playerInfo = this.getPlayerInfo();
        this.setNodeString(cc.find("scale_node/idLayout/id",this.node),playerInfo.playerId);
        this.setNodeString(cc.find("scale_node/nameLayout/name",this.node),playerInfo.nickName);
        this.setNodeString(cc.find("scale_node/frame1/text",this.node),playerInfo.nickName);
        this.setNodeString(cc.find("scale_node/frame2/text",this.node),playerInfo.telephone);
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), cc.find("scale_node/head",this.node).getComponent(cc.Sprite));

    }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_profile",this.node);
                break;
            case "copyId":
                window["Util"].copyStr(cc.find("scale_node/idLayout/id",this.node).getComponent(cc.Label).string);                                 
                break;
            case "save":
                let email = cc.find("scale_node/frame3/editBox",this.node).getComponent(cc.EditBox).string;
                let wsId = cc.find("scale_node/frame4/editBox",this.node).getComponent(cc.EditBox).string;
                let fbId = cc.find("scale_node/frame5/editBox",this.node).getComponent(cc.EditBox).string;
                let tgId = cc.find("scale_node/frame6/editBox",this.node).getComponent(cc.EditBox).string;
                let born = "";
                var json = JSON.stringify({email:email,tgId:tgId,wsId:wsId,fbId:fbId,born:born});
                this.askMsg(1054,{
                    type:1,
                    param:json
                })

                if(this.selectHead > 0){
                    window["net_ctr"].askMsg(1005, {
                        nickName: window["gameData_ctr"].getPlayerInfo().nickName,
                        icon: this.selectHead+""
                    });
                }
                
                break;
            case "关闭规则":
                
                break;
            
            case "selectHead":
                let arr= [];
                for(let i = 1;i<= 40;i++){
                    arr.push({id:2000+i});
                }
                this.scrollCtr.dataList = arr;
                cc.find("scale_node/selectHead",this.node).active = true;

            break;
            case "shutSelectHead":
                cc.find("scale_node/selectHead",this.node).active = false;
            break;
            default:
                break;
        }
    }

    flushItem(item,data,index){
        item.opacity = 0;
        item.name = data.id+"";    
        let head = this.selectHead>0?this.selectHead:window["net_ctr"].getPlayIcon();    
        window["AssetsUtil"].setSpriteFrame("head_" + data.id, cc.find("Background",item).getComponent(cc.Sprite),()=>{
            cc.tween(item)
            .delay(0.2)
            .call(()=>{
                if(head == data.id){
                    item.getComponent(cc.Toggle).isChecked = true;
                }
            })
            .to(0.2,{opacity:255})
            .start();
            
        });
        item.on('toggle',this.onTogHead,this);        
    }

    selectHead = 0;
    onTogHead(event,evData){
        // event.isChecked = true;
        this.selectHead = event.node.name;
        cc.find("scale_node/selectHead",this.node).active = false;
        window["AssetsUtil"].setSpriteFrame("head_" + this.selectHead, cc.find("scale_node/head",this.node).getComponent(cc.Sprite));

    }
}
