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
export default class pre_acting extends BaseComponent {
    @property(cc.Integer)
    boxNum: number = 12;
    @property(cc.Label)
    label1: cc.Label = null;
    @property(cc.Label)
    label2: cc.Label = null;

    @property(cc.Node)
    boxItem: cc.Node = null;

    @property(cc.Node)
    boxPanel: cc.Node = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        // cc.game.on("finishShowIn",this.finishShowIn,this);
        cc.game.on("1040", this.onAgentDailyMsg, this); 
        window["net_ctr"].askMsg(1040, {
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
        cc.game.off("1040", this.onAgentDailyMsg, this); 
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        
    }
    // start () {

    // }

    // update (dt) {}
    receiveNum = 0;
    onAgentDailyMsg(data){
        if(data.type == 0 || data.type == 1){
            let agentReward = data.agentReward;
            let finish = agentReward.inviteFinish;
            let index = agentReward.inviteIndex;
            this.initBox(index,finish);
            this.setNodeString(cc.find("scale_node/New ScrollView/view/content/frame1/tipLayout/id",this.node),agentReward.validNum+"")
        }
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
                window["AssetsUtil"].hideUiByBundleUrl("pre_acting",this.node);
                break;
            case "copy":
                let playerId = this.getPlayerInfo("playerId");
                if(playerId){
                    let urlNode = cc.find("scale_node/New ScrollView/view/content/frame1/addresFrame/addres",this.node);
                    this.setNodeString(urlNode,"https://share.jq777.games?r="+playerId);
                    window["Util"].copyStr(urlNode.getComponent(cc.Label).string);
                }else{
                    this.showFloatTip("user info error");
                }
                

                break;
            case "copyInvitation":
                const node = cc.find("scale_node/New ScrollView/view/content/frame1/layout/selfInviteCode",this.node);
                window["Util"].copyStr(node.getComponent(cc.Label).string);

                break;
                
            case "tgShare":                
                // 分享的链接
                let shareUrl = encodeURIComponent(cc.find("scale_node/New ScrollView/view/content/frame1/addresFrame/addres",this.node).getComponent(cc.Label).string);                
                // 分享的文字
                let text = encodeURIComponent("go!go!go!");
                const telegramUrl = `https://t.me/share/url?url=${shareUrl}&text=${text}`;
                if(cc.sys.isNative){
                    cc.sys.openURL(telegramUrl);
                }else{                    
                    window.open(telegramUrl, "_blank");
                }
                break
            case "facebookShare":                
                // 分享的链接
                shareUrl = encodeURIComponent(cc.find("scale_node/New ScrollView/view/content/frame1/addresFrame/addres",this.node).getComponent(cc.Label).string); 

                const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`;                

                if(cc.sys.isNative){
                    cc.sys.openURL(fbUrl);
                }else{                    
                    window.open(fbUrl, "_blank");
                }
                break
            case "xShare":                
                // 分享的链接
                shareUrl = encodeURIComponent(cc.find("scale_node/New ScrollView/view/content/frame1/addresFrame/addres",this.node).getComponent(cc.Label).string); 
                text = encodeURIComponent("go!go!go!");

                const twitterUrl = `https://twitter.com/intent/tweet?url=${shareUrl}&text=${text}`;                

                if(cc.sys.isNative){
                    cc.sys.openURL(twitterUrl);
                }else{                    
                    window.open(twitterUrl, "_blank");
                }
                break
            case "whatsappShare":                
                // 分享的链接
                shareUrl = encodeURIComponent(cc.find("scale_node/New ScrollView/view/content/frame1/addresFrame/addres",this.node).getComponent(cc.Label).string); 
                text = encodeURIComponent("go!go!go!");

                const url = `https://api.whatsapp.com/send?text=${text}`;                

                if(cc.sys.isNative){
                    cc.sys.openURL(url);
                }else{                    
                    window.open(url, "_blank");
                }
                break
        
            default:
                break;
        }
    }

    initBox(index,finish){
        let playerId = this.getPlayerInfo("playerId");
        let urlNode = cc.find("scale_node/New ScrollView/view/content/frame1/addresFrame/addres",this.node);
        this.setNodeString(urlNode,"https://share.jq777.games?r="+playerId);
        this.setNodeString(cc.find("scale_node/New ScrollView/view/content/frame1/layout/selfInviteCode",this.node),playerId);



        window['net_ctr'].loadJson("AgentInviteConf",(json:any)=>{
            console.log("json ",json);
            cc.find("scale_node/New ScrollView/view/content/frame2/content",this.node).getComponent(cc.RichText).string = `The subordinate Total Deposits<color=#000000> ≥ ${this.getNationRateCoin(json[0].payNum)}</c>， Total Valid Bets <color=#000000>≥ ${this.getNationRateCoin(json[0].turnover)} </c>Log in App to be valid`

            for(let i = 0;i<json.length;i++){
                let info = json[i];
                let node = this.boxPanel.getChildByName("box"+i);
                let c = i%4;//0 1 2 3
                let r = Math.floor(i/4);
                if(!node){
                    node = cc.instantiate(this.boxItem);
                    this.boxPanel.addChild(node,99,"box"+i);
                    node.y = -64-r*160;
                    node.x = -275+c*183;
                    if(r%2 == 1){
                        node.x = -275+(3-c)*183;
                    }
                    if(r%2 == 0 && c%4 != 3){
                        node.getChildByName("right").active = true;
                        if(i == json.length-1){
                            node.getChildByName("right").active = false;
                        }                   
                    }else if(r%2 == 1 && c%4 != 3){
                        node.getChildByName("left").active = true;
                        if(i == json.length-1){
                            node.getChildByName("left").active = false;
                        }  
                    }else if(i!= json.length-1){
                        node.getChildByName("bottom").active = true;
                    }
                    node.active = true;
                    node.on(cc.Node.EventType.TOUCH_END,this.onBoxClick.bind(this,i),this);
                    this.setNodeString(node.getChildByName("pNum"),(info.num)+" people");
                    this.setNodeString(node.getChildByName("cNum"),this.num2Coin(info.reward));
                }

                if(index >= i){
                    node.getChildByName("bx_3").active = true;
                    node.getChildByName("bx_2").active = false;
                    node.getChildByName("bx_1").active = false;
                }else if(finish >= i){                    
                    node.getChildByName("bx_2").active = true;
                    node.getChildByName("bx_3").active = false;
                    node.getChildByName("bx_1").active = false;
                }
            }


            this.boxPanel.height = Math.ceil(json.length/4)*160;
        });
        
    }

    onBoxClick(inx,event){

    }
}
