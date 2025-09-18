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
export default class pre_pingDD extends BaseComponent {

    @property(cc.Label)
    label: cc.Label = null;
    shareurl = "";
    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        cc.game.on("2209", this.onPingMsg, this);
        // cc.game.on("finishShowIn",this.finishShowIn,this);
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

        
        window["net_ctr"].askMsg(2209, {
            type:0,
        });
        window["net_ctr"].askMsg(1040, {
            type:0,
        });

        window["net_ctr"].loadJson("ClientParamConf", function(json:any){
            console.log("ClientParamConf", json);
            for(let i in json){
                let _msg = json[i];
                switch(_msg.id){
                    case "share.url"://飞机账号
                        this.shareurl = _msg.value + "?r=" + String(window["net_ctr"].getPlayShowId())
                        console.log("分享地址:",this.shareurl)

                        let qrNode = new cc.Node();
                        qrNode.setContentSize(cc.size(210,210))
                        this.getNode("shareView").addChild(qrNode)
                        qrNode.x = 0    
                        qrNode.y = 0

                        qrNode.addComponent(cc.Graphics);
                        let qrcode = qrNode.addComponent("TTQRcode");
                        setTimeout(function () {
                            qrcode.string = this.shareurl
                        }.bind(this) , 0);
                        // this.addClickListener(qrNode)
                    break;
                    case "logo.address"://官网
                        this.setString("wangzhi",_msg.value)
                    break;
                }
            }
        }.bind(this))
    }

    onDisable(): void {
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        cc.game.off("2209", this.onPingMsg, this);
        this.lastId = 0;
        if(this.typeIndex < 13){
            cc.find("scale_node/ping_"+this.typeIndex,this.node).active = false;
        }else{
            cc.find("scale_node/ping_12",this.node).active = false;
        }
        
    }

    msgdata = null;
    typeIndex = 0;
    onPingMsg(data:any){
        // this.getNode("lqshowview").active = false
        console.log("onPingMsg data = ",data);
        this.msgdata = data
        if(data.type == 0 || data.type == 1){
            let inviteInfo = this.msgdata.invite;
            let total = inviteInfo.totalMoney;
            let cur = inviteInfo.curMoney;
            let confData = inviteInfo.confData;//这个数据服务没有任何联系,由客户端自取
            let drawNum = inviteInfo.drawNum;

            //获取数据
            if(data.paramApp){
                this.typeIndex = Number(data.paramApp)
            }else{
                this.typeIndex = 1;
            }

            if(this.msgdata.paramComm == "1"){
                console.log("已完成所有免费任务1");
                this.typeIndex = 14;
            }else{
                
            }

            if(this.typeIndex == 13 &&this.msgdata.invite.drawNum <= 0){
                this.typeIndex = 14;
            }

            // this.showPage()
            if(this.typeIndex == 4){
                this.setNodeString(cc.find("scale_node/ping_4/actionNode/New Label/total1",this.node),this.getNationRateCoin(total,2)+"");
                this.setNodeString(cc.find("scale_node/ping_4/actionNode/New Label copy/total2",this.node),this.getNationRateCoin(total,2)+"");
                
                window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), cc.find("scale_node/ping_4/actionNode/head",this.node).getComponent(cc.Sprite));
            }else if(this.typeIndex == 5){
                               
                this.setNodeString(cc.find("scale_node/ping_5/bg/New Label/tip1",this.node),this.getNationRateCoin(confData[0],2)+"");
                this.setNodeString(cc.find("scale_node/ping_5/bg/New Label copy/total",this.node),this.getNationRateCoin(total,2)+"");
            }else if(this.typeIndex == 6){
                const d = new Date();
                    const formatted = d.toLocaleDateString("en-GB");
                let num = this.getNationRateCoin(confData[0],2);
                this.setNodeString(cc.find("scale_node/ping_6/bg/tip1",this.node),num+" PKR");
                this.setNodeString(cc.find("scale_node/ping_6/bg/tip1/tip2",this.node),"Only "+(confData[0]/100)+" PKR to a full withdrawal");
                this.setNodeString(cc.find("scale_node/ping_6/bg/tip3",this.node),"+"+num);
                this.setNodeString(cc.find("scale_node/ping_6/bg/tip4",this.node),formatted);
            }else if(this.typeIndex == 7){
                window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), cc.find("scale_node/ping_7/actionNode/head",this.node).getComponent(cc.Sprite));
            }else if(this.typeIndex == 8){                               
                this.setNodeString(cc.find("scale_node/ping_8/bg/New Label/tip1",this.node),this.getNationRateCoin(confData[1],2)+"");
                this.setNodeString(cc.find("scale_node/ping_8/bg/New Label copy/tip2",this.node),this.getNationRateCoin(total,2)+"");
            }else if(this.typeIndex == 9){                               
                this.setNodeString(cc.find("scale_node/ping_9/bg/Account",this.node),"Account of Id:"+this.getPlayerInfo("playerId"));
                this.setNodeString(cc.find("scale_node/ping_9/bg/New Label/tip1",this.node),this.getNationRateCoin(Number(confData[0])+Number(confData[1]),2)+"");
                this.setNodeString(cc.find("scale_node/ping_9/bg/New Label copy/tip2",this.node),this.getNationRateCoin(total,2)+"");
            }else if(this.typeIndex == 11){                               
                this.setNodeString(cc.find("scale_node/ping_11/bg/tip1",this.node),this.getNationRateCoin(Number(confData[2]),2)+"");
            }else{
                cc.find("scale_node/ping_12/bg/drawNumTip",this.node).getComponent(cc.Label).string = drawNum+" draws remaining";
                cc.find("scale_node/ping_12/bg/amount",this.node).getComponent(cc.Label).string = this.num2Coin(cur)+" PKR";
                cc.find("scale_node/ping_12/bg/amount2",this.node).getComponent(cc.Label).string = this.num2Coin(total-cur)+" PKR";
                cc.find("scale_node/ping_12/bg/cur",this.node).getComponent(cc.Label).string = this.num2Coin(cur)+" PKR";
                cc.find("scale_node/ping_12/bg/tip2",this.node).getComponent(cc.Label).string = this.num2Coin(total-cur)+" PKR";
                cc.find("scale_node/ping_12/161/totalNum",this.node).getComponent(cc.Label).string = this.num2Coin(cur)+" PKR";
                cc.find("scale_node/ping_12/161/totalNum",this.node).getComponent(cc.Label).string = this.num2Coin(total)+" PKR";
                
            }
            
            this.continumPing();
            
        }

        if(data.type == 2){
            // this.rotateWheelToZero(this.getNode("zhuanpan"))
            this.rotateWheelToZero(cc.find("scale_node/ping_12/bg/124/127",this.node));
        }

        // if(data.type == 0 || data.type == 1){
        //     this.updateCoin()
        // }

        // console.log("状态：",this.msgdata.invite.state)
        if(data.type == 0){
            // if(this.msgdata.invite.state == 1){
            //     this.getNode("pannode").active = false
            //     this.getNode("lingbtn").active = true
            // }else{
            //     this.getNode("pannode").active = true
            //     this.getNode("lingbtn").active = false
            // }

            // this.getNode("pmdnode").getComponent(pre_pmd).onPingMsg(data)
        }

        //领取奖励
        if(data.type == 3){
            // let coin = 0
            // // 领取奖励
            // for (let index = 0; index < data.reward.length; index++) {
            //     let element = data.reward[index];
            //     coin += Number(element.num)
            // }

            // if(coin > 0){
            //     cc.game.emit("sb_addCoin",{coin:coin})
            // }

            // if(this.msgdata.invite){
            //     window["AssetsUtil"].hideSecondUi("pre_ping");
            // }
            
        }
        
        // if(this.msgdata.invite){
        //     // 3
        //     this.setString("coinnumlb0",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
        //     this.setString("coinnumlb1",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
        //     // 4
        //     this.setString("coinnumlb2",window["Util"].numToRmb(Number(this.msgdata.invite.confData[0])))
        //     this.setString("coinnumlb3",window["Util"].numToRmb(Number(this.msgdata.invite.confData[0])) + " INR")
        //     this.setString("coinnumlb4",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
        //     // 5
        //     let en = Number(this.msgdata.invite.totalMoney) - Number(this.msgdata.invite.confData[0])
        //     this.setString("coinnumlb5",window["Util"].numToRmb(Number(this.msgdata.invite.confData[0])) + " INR")
        //     this.setString("coinnumlb6","Only " + window["Util"].numToRmb(Number(en)) + " INR to a full withdrawal")
        //     this.setString("coinnumlb7","+" + window["Util"].numToRmb(Number(this.msgdata.invite.confData[0])))
        //     // 7
        //     this.setString("coinnumlb8",window["Util"].numToRmb(Number(this.msgdata.invite.confData[1])))
        //     this.setString("coinnumlb9",window["Util"].numToRmb(Number(this.msgdata.invite.confData[1])) + " INR")
        //     this.setString("coinnumlb10",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
        //     // 8
        //     let nowcoin = Number(this.msgdata.invite.confData[0]) + Number(this.msgdata.invite.confData[1])
        //     this.setString("coinnumlb11",window["Util"].numToRmb(Number(nowcoin)) + " INR")
        //     this.setString("coinnumlbDD",window["Util"].numToRmb(Number(nowcoin)))
        //     // 9
        //     let en2 = this.msgdata.invite.totalMoney - nowcoin
        //     this.setString("coinnumlb13",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
        //     this.setString("coinnumlb12",window["Util"].numToRmb(Number(en2)))
        //     // 10
        //     this.setString("coinnumlb14",window["Util"].numToRmb(Number(this.msgdata.invite.confData[2])))
        //     this.setString("coinnumlb15",window["Util"].numToRmb(Number(this.msgdata.invite.confData[2])) + " INR")
        // }
            
    
        }

    // start () {

    // }

    // update (dt) {}

    finishShowIn(nodeUUID){
        // this.node.x = 720;
        // cc.tween(this.node)
        // .to(0.3,{x:0})
        // .start();
    }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "freedraw":
                this.rotateWheelToZero(cc.find("scale_node/panBg/pan",this.node))
                break;
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_pingDD",this.node);
                cc.game.emit("tanchuang")
                break;
            case "打开规则":
                cc.find("scale_node/rule",this.node).active = true;
                break;
            case "关闭规则":
                cc.find("scale_node/rule",this.node).active = false;
                break;
            
            case "continue":
                let pingNode = cc.find("scale_node/ping_12",this.node);
                let curNode = cc.find("scale_node/ping_"+this.typeIndex,this.node);
                if(this.typeIndex < 12){
                    let scale = curNode.scale;
                    cc.tween(curNode)
                    .to(0.5,{scale:0})
                    .call(()=>{
                        curNode.active = false;
                        curNode.scale = scale;
                    })
                    .start();
                }
                this.typeIndex++;
                if(this.typeIndex < 13){
                    window["net_ctr"].askMsg(2209, {
                        type:1,
                        paramApp:String(this.typeIndex)
                    });
                }else{
                    
                    
                    if(this.typeIndex == 13){
                        this.setClickMask(false);
                        this.continumPing();
                        window["net_ctr"].askMsg(2209, {
                            type:1,
                            paramApp:String(this.typeIndex)
                        });
                    }else if(this.typeIndex == 14){
                        this.setClickMask(false);
                        this.continumPing();
                    }else if(this.typeIndex == 15){
                        let congratsNode = cc.find("151",pingNode);
                        cc.tween(congratsNode)
                        .to(0.5,{scaleX:0})
                        .call(()=>{
                            this.setClickMask(false);
                            window["net_ctr"].askMsg(2209, {
                                type:1,
                                paramApp:String(this.typeIndex)
                            });
                        })
                        .start();
                        
                        // this.continumPing();
                    }  else if(this.typeIndex == 18){
                        // this.setClickMask(false);
                        // this.continumPing();
                        let congratsNode = cc.find("taskSelect",pingNode);
                        cc.tween(congratsNode)
                        .to(0.5,{scaleX:0})
                        .call(()=>{
                            this.setClickMask(false);
                            window["net_ctr"].askMsg(2209, {
                                type:1,
                                paramApp:String(this.typeIndex)
                            });
                        })
                        .start();
                    }                      
                }
                break;
                
            case "otherContinue":
                //非全局点击
                this.typeIndex++;
                pingNode = cc.find("scale_node/ping_12",this.node)
                if(this.typeIndex == 16){
                    // this.setClickMask(false);
                    // this.continumPing();
                    let congratsNode = cc.find("161",pingNode);
                        cc.tween(congratsNode)
                        .to(0.5,{scaleX:0})
                        .call(()=>{
                            this.setClickMask(false);
                            window["net_ctr"].askMsg(2209, {
                                type:1,
                                paramApp:String(this.typeIndex)
                            });
                        })
                        .start();
                }else if(this.typeIndex == 17){
                    // this.setClickMask(false);
                    // this.continumPing();
                    let congratsNode = cc.find("181",pingNode);
                    cc.tween(congratsNode)
                    .to(0.5,{scaleX:0})
                    .call(()=>{
                        this.setClickMask(false);
                        window["net_ctr"].askMsg(2209, {
                            type:1,
                            paramApp:String(this.typeIndex)
                        });
                    })
                    .start();
                }
                
                break;
            case "playRotation":
                window["net_ctr"].askMsg(2209, {
                    type:2,
                });
                
                break;
                
            case "redpagClocse":
                const redpag = cc.find("scale_node/ping_12/redPag",this.node);
                const redpagBg = cc.find("bg",redpag);
                cc.tween(redpagBg)
                .to(0.5,{scaleX:0})
                .call(()=>{
                    redpag.active = false;
                })
                .start()

                window["net_ctr"].askMsg(2209, {
                    type:0,
                });
                break
            case "openTask1":
                cc.find("scale_node/ping_12/taskSelect/task2/openBtn",this.node).getComponent(cc.Button).interactable = false;
                let task1 = cc.find("scale_node/ping_12/taskSelect/task1",this.node);
                cc.find("openBtn",task1).getComponent(cc.Button).interactable = false;
                cc.tween(task1)
                .to(0.3,{scaleX:0})
                .call(()=>{
                    cc.find("openBtn",task1).active = false;
                    cc.find("unOpen",task1).active = false;
                    cc.find("inviteTask",task1).active = true;
                    this.setClickMask(true);
                })
                .to(0.5,{scaleX:1})
                .start();
                
                break

            case "openTask2":
                cc.find("scale_node/ping_12/taskSelect/task1/openBtn",this.node).getComponent(cc.Button).interactable = false;
                let task2 = cc.find("scale_node/ping_12/taskSelect/task2",this.node);
                cc.find("openBtn",task2).getComponent(cc.Button).interactable = false;
                cc.tween(task2)
                .to(0.3,{scaleX:0})
                .call(()=>{
                    cc.find("openBtn",task2).active = false;
                    cc.find("unOpen",task2).active = false;
                    cc.find("inviteTask",task2).active = true;
                    this.setClickMask(true);
                })
                .to(0.5,{scaleX:1})
                .start();
                break;
            case "copyLink":
                window["Util"].copyStr(this.shareurl);
                break
            case "openQcode":
                let openNode = cc.find("scale_node/ping_12/invite/img61/211",this.node);
                openNode.scaleX = 0;
                openNode.active = true;
                cc.tween(openNode)
                .to(0.5,{scaleX:1})
                .start();
                break;
            case "shutQcode":
                openNode = cc.find("scale_node/ping_12/invite/img61/211",this.node);
                cc.tween(openNode)
                .to(0.5,{scaleX:0})
                .start();
                break;
            case "openTip":
                let openTip = cc.find("scale_node/ping_12/invite/img61/tip",this.node);
                openTip.scaleX = 0;
                openTip.active = true;
                cc.tween(openTip)
                .to(0.5,{scaleX:1})
                .start();
                break;
            case "shutTip":
                openTip = cc.find("scale_node/ping_12/invite/img61/tip",this.node);
                cc.tween(openTip)
                .to(0.5,{scaleX:0})
                .start();
                break;
                break;
            default:
                break;
        }
    }

    allTask = [{id:1},{id:2},{id:3},{id:4},{id:5},{id:6},{id:7},{id:8},{id:9},{id:10},{id:11},{id:12},{id:13}];
    lastId = 0;
    continumPing(){
        // if(this.allTask.length > 0){
        //     let info = this.allTask.shift();
            let pingNode = null;
            let index = this.typeIndex;
            if(this.typeIndex <= 12){
                pingNode = cc.find("scale_node/ping_"+index,this.node);
                if(this.typeIndex == 4 || this.typeIndex == 8 || this.typeIndex == 10){
                    pingNode.scaleX = 0;
                }else{
                    pingNode.scale = 0;
                }
                
                pingNode.active = true;
                if(this.typeIndex == 4 || this.typeIndex == 8 || this.typeIndex == 10){
                    cc.tween(pingNode)
                    .to(0.5,{scaleX:1})
                    .start();
                }else{
                    cc.tween(pingNode)
                    .to(0.5,{scale:1})
                    .start();
                }
                
                
                // if(this.lastId > 0){
                //     let lastPingNode = cc.find("scale_node/ping_"+this.lastId,this.node);
                //     lastPingNode.active = false;
                // }
                this.clearAllAction();
                this.lastId = this.typeIndex;
            }
            // let index = this.typeIndex+1;
            let drawNum = this.msgdata.invite.drawNum;
            let totalMoney = this.msgdata.invite.totalMoney;
            let curMoney = this.msgdata.invite.curMoney;
            switch (index) {
                case 1:
                    this.playScaleAction(cc.find("actionNode",pingNode),0.7);
                    break;
                case 2:
                    this.playScaleAction(cc.find("actionNode",pingNode),0.5);
                    break;
                case 3:
                    this.playScaleAction(cc.find("actionNode",pingNode),0.8);
                    break;
                case 4:
                    this.playScaleAction(cc.find("actionNode",pingNode),0.8);
                    break;
                case 5:
                    this.playScaleAction(cc.find("actionNode",pingNode),0.8);
                    break;
                case 6:
                    // this.playScaleAction(cc.find("actionNode",pingNode),0.8);
                    break;
                case 7:
                    this.playScaleAction(cc.find("actionNode",pingNode),0.8);
                    break;
                case 8:
                    this.playScaleAction(cc.find("actionNode",pingNode),0.8);
                    break;
                case 9:
                    this.playScaleAction(cc.find("actionNode",pingNode),0.8);
                    break;
                case 10:
                    // this.playScaleAction(cc.find("actionNode",pingNode),0.8);
                    break;
                case 11:
                    this.playScaleAction(cc.find("actionNode",pingNode),0.8);
                    break;
                case 12:
                    this.playScaleAction(cc.find("actionNode",pingNode),0.8);
                    cc.find("scale_node/ping_12/bg/drawNumTip",this.node).getComponent(cc.Label).string = drawNum+" draws remaining";
                    cc.find("scale_node/ping_12/bg/amount",this.node).getComponent(cc.Label).string = this.num2Coin(curMoney)+" PKR";
                    cc.find("scale_node/ping_12/bg/amount2",this.node).getComponent(cc.Label).string = this.num2Coin(totalMoney-curMoney)+" PKR";
                    cc.find("bg/img122",pingNode).active = true;
                    cc.find("actionNode",pingNode).active = true;
                    break;
                case 13:
                    pingNode = cc.find("scale_node/ping_12",this.node);
                    pingNode.active = true;
                    cc.find("scale_node/ping_12/bg/drawNumTip",this.node).getComponent(cc.Label).string = drawNum+" draws remaining";
                    cc.find("scale_node/ping_12/bg/amount",this.node).getComponent(cc.Label).string = this.num2Coin(curMoney)+" PKR";
                    cc.find("scale_node/ping_12/bg/amount2",this.node).getComponent(cc.Label).string = this.num2Coin(totalMoney-curMoney)+" PKR";
                    cc.find("actionNode",pingNode).active = false;
                    cc.find("bg/img122",pingNode).active = false;
                    // this.setClickMask(true);
                    break;
                case 14:
                    pingNode = cc.find("scale_node/ping_12",this.node);
                    pingNode.active = true;
                    cc.find("actionNode",pingNode).active = false;                    
                
                    cc.find("scale_node/ping_12/bg/drawNumTip",this.node).getComponent(cc.Label).string = this.msgdata.invite.drawNum+" draws remaining";
                    cc.find("scale_node/ping_12/bg/amount",this.node).getComponent(cc.Label).string = this.num2Coin(this.msgdata.invite.curMoney)+" PKR";
                    cc.find("scale_node/ping_12/bg/amount2",this.node).getComponent(cc.Label).string = this.num2Coin(this.msgdata.invite.totalMoney-this.msgdata.invite.curMoney)+" PKR";
                    // cc.find("scale_node/ping_12/bg/num",this.node).getComponent(cc.Label).string = this.num2Coin(this.msgdata.invite.totalMoney-this.msgdata.invite.curMoney)+" PKR";

                    let congratsNode = cc.find("151",pingNode);
                    congratsNode.scaleX = 0;
                    congratsNode.active = true;

                    cc.tween(congratsNode)
                    .to(0.5,{scaleX:0.7})
                    .call(()=>{
                        this.setClickMask(true);
                    })
                    .start();

                    break;
                case 15:
                    pingNode = cc.find("scale_node/ping_12",this.node);
                    pingNode.active = true;
                    cc.find("actionNode",pingNode).active = false;    
                    const d = new Date();
                    const formatted = d.toLocaleDateString("en-GB");
                    
                    this.setNodeString(cc.find("scale_node/ping_12/161/totalNum",this.node),this.num2Coin(this.msgdata.invite.totalMoney)+" PKR")
                    this.setNodeString(cc.find("scale_node/ping_12/161/account",this.node),"ID"+window["gameData_ctr"].getPlayerInfo().playerId)
                    this.setNodeString(cc.find("scale_node/ping_12/161/date",this.node),formatted)
                
                    cc.find("scale_node/ping_12/bg/drawNumTip",this.node).getComponent(cc.Label).string = this.msgdata.invite.drawNum+" draws remaining";
                    cc.find("scale_node/ping_12/bg/amount",this.node).getComponent(cc.Label).string = this.num2Coin(this.msgdata.invite.curMoney)+" PKR";
                    cc.find("scale_node/ping_12/bg/amount2",this.node).getComponent(cc.Label).string = this.num2Coin(this.msgdata.invite.totalMoney-this.msgdata.invite.curMoney)+" PKR";
                    // cc.find("scale_node/ping_12/bg/num",this.node).getComponent(cc.Label).string = this.num2Coin(this.msgdata.invite.totalMoney-this.msgdata.invite.curMoney)+" PKR";

                    congratsNode = cc.find("161",pingNode);
                    congratsNode.scaleX = 0;
                    congratsNode.active = true;

                    cc.tween(congratsNode)
                    .to(0.5,{scaleX:1})
                    .call(()=>{
                        this.setClickMask(false);
                    })
                    .start();

                    break;
                case 16:
                    // congratsNode = cc.find("161",pingNode);
                    // cc.tween(congratsNode)
                    // .to(0.5,{scaleX:0})
                    // .call(()=>{

                    // })
                    // .start();

                    pingNode = cc.find("scale_node/ping_12",this.node);
                    // pingNode.active = true;
                    // cc.find("actionNode",pingNode).active = false;                    
                
                    // cc.find("scale_node/ping_12/bg/drawNumTip",this.node).getComponent(cc.Label).string = this.msgdata.invite.drawNum+" draws remaining";
                    // cc.find("scale_node/ping_12/bg/amount",this.node).getComponent(cc.Label).string = this.num2Coin(this.msgdata.invite.curMoney)+" PKR";
                    // cc.find("scale_node/ping_12/bg/amount2",this.node).getComponent(cc.Label).string = this.num2Coin(this.msgdata.invite.totalMoney-this.msgdata.invite.curMoney)+" PKR";
                    // cc.find("scale_node/ping_12/bg/num",this.node).getComponent(cc.Label).string = this.num2Coin(this.msgdata.invite.totalMoney-this.msgdata.invite.curMoney)+" PKR";

                    congratsNode = cc.find("181",pingNode);
                    congratsNode.scaleX = 0;
                    congratsNode.active = true;

                    cc.tween(congratsNode)
                    .to(0.5,{scaleX:1})
                    .start();

                    break;
                case 17:
                    pingNode = cc.find("scale_node/ping_12",this.node);
                    this.setClickMask(false);
                    congratsNode = cc.find("taskSelect",pingNode);
                    congratsNode.scaleX = 0;
                    congratsNode.active = true;

                    cc.tween(congratsNode)
                    .to(0.5,{scaleX:1})
                    .start();
                    break;
                case 18:                    
                    let total = this.num2Coin(this.msgdata.invite.totalMoney);
                    let dif = this.num2Coin(this.msgdata.invite.totalMoney-this.msgdata.invite.curMoney);
                    this.setNodeString(cc.find("scale_node/ping_12/invite/img61/tip1",this.node),`You are about to withdraw${total}`);
                    this.setNodeString(cc.find("scale_node/ping_12/invite/img61/tip2",this.node),`only ${dif} PKR to go`);
                    this.setClickMask(false);
                    pingNode = cc.find("scale_node/ping_12",this.node);
                    pingNode.active = true;
                    
                    
                    congratsNode = cc.find("invite/img61",pingNode);
                    congratsNode.scaleX = 0;
                    congratsNode.active = true;

                    cc.find("invite",pingNode).active = true;

                    cc.tween(congratsNode)
                    .to(0.5,{scaleX:1})
                    .start();
                    break;
                default:
                    break;
            }

        // }else{
        //     //task结束
        // }
    }

    //转盘旋转
    rotateWheelToZero(targetNode: cc.Node) {
        if (!targetNode || !targetNode.active) {
            console.error("目标节点不存在或未激活！");
            return;
        }
        // this.getNode("zbtn").getComponent(cc.Button).interactable = false

        cc.tween(targetNode).stop();
        targetNode.angle = 0
        // 设定初始旋转速度和减速时间
        const totalRotationTime = 3; // 总旋转时间（秒）
        const slowDownTime = 1.5;    // 减速的时间（秒）
    
        // 计算旋转的目标角度和圈数
        let totalRotations = 360*3; // 设置为两圈的旋转（你可以根据需要调整）
        let targetAngle = 0;      // 最终停留的角度
        if(this.msgdata.reward.length > 0){
            if(this.msgdata.reward[0].num > 0){
                targetAngle = 0;
            }
            else{
                targetAngle = 22.5;
            }
            
        }

        //设置中奖角度
        totalRotations += targetAngle;

        //
        let curAngle = targetNode.angle%360;
        let difAngle = curAngle == 0?0:360+curAngle;

        
        // 使用 cc.tween 进行动画控制
        cc.tween(targetNode) // 确保目标节点设置在最前面
            .to(totalRotationTime, { angle: -totalRotations+difAngle }, { easing: 'quartOut' }) // 旋转两圈，并逐渐减速
            .call(() => {
                console.log("转盘结束")
                // this.getNode("zbtn").getComponent(cc.Button).interactable = true
                this.showRedPag();

            })
            .start();
    }

    showRedPag(){
        const redPag = cc.find("scale_node/ping_12/redPag",this.node);
        redPag.active = true;

        if(this.msgdata.reward.length > 0){
            if(this.msgdata.reward[0].num > 0){
                this.setNodeString(cc.find("bg/num",redPag),this.num2Coin(Number(this.msgdata.reward[0].num)) + " PKR");
            }
            else{
                this.setNodeString(cc.find("bg/num",redPag),"0 PKR");
            }
            
        }
        else{
            this.setNodeString(cc.find("bg/num",redPag),"0 PKR");
        }
    }

    actionArr = [];
    playScaleAction(node,tarScale){
        let oriScale = node.scale;
        let actScale = cc.tween()
        .to(0.5,{scale:0.9})
        .to(0.5,{scale:1})

        let act = cc.tween(node)
        .repeatForever(actScale)
        .start();

        this.actionArr.push(act);

    }

    clearAllAction(){
        this.actionArr.forEach(act=>{
            act.stop();
        })
        this.actionArr = [];
    }

    setClickMask(isClick){
        cc.find("mask/BG",this.node).getComponent(cc.Button).enabled = isClick
    }
}
