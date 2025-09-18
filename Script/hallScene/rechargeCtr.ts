// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html


import BaseComponent from "../../common/baseComponent/BaseComponent";
import { ACTIVITY_TYPE } from "../Config/GlobalEnum";
import customScrollList from "./customScrollList";
import passwordCommon from "./passwordCommon";

const {ccclass, property} = cc._decorator;

@ccclass
export default class rechargeCtr extends BaseComponent {

    @property(cc.Node)
    amountContainer:cc.Node = null;
    @property(cc.Node)
    channelContainer:cc.Node = null;
    @property(cc.Node)
    channelPfab = null;
    @property(cc.Node)
    amountPfb = null;
    
    @property(cc.Node)
    cardChannelPfb = null;
    @property(cc.Node)
    cardInfoPfb = null;
    
    @property(cc.Node)
    addcardChannelPfb = null;
    @property(cc.Node)
    wdCardInfoPfab = null;

    @property({type:cc.SpriteFrame})
    channelImgArr:cc.SpriteFrame[] = [];

    // LIFE-CYCLE CALLBACKS:
    onEnable(): void {        
        cc.game.on("1047", this.onRechargeMsg, this);//兑换
        cc.game.on("1022", this.onShopRes, this);//
        cc.game.on("1050", this.resOpenShop, this);//充值的下一步
        this.askMsg(1047, {
            type:0,
            value:0,
            params:""
        });

        let size = this.node.getContentSize();
        this.node.y = -this.node.parent.height*2;            
        cc.tween(this.node)
            .to(0.3,{y:-this.node.parent.height/2})
            .call(()=>{
                
            })
            .start();

    }

    onDisable(): void {
        cc.game.off("1047", this.onRechargeMsg, this);
        cc.game.off("1022", this.onShopRes, this);
        cc.game.off("1050", this.resOpenShop, this);
        cc.find("ToggleContainer/toggle1",this.node).getComponent(cc.Toggle).isChecked = true;
        this.onTopToggle(null,"Deposit");
        
    }
    isFirstPay = false;
    onShopRes(data){
        console.log("onShopRes data = ",data);
        this.payTypes = data.payTypes;
        if(data.type == 0){
            this.wayType = this.payTypes[0];

            this.initRechargeUI(()=>{
                
            })
        }
        this.isFirstPay = data.state != 1;
        if(this.firstPayArr.length > 0){
            let addNum = this.getRechargeNum();

        }else{
            const info = window['config_ctr'].getGameParamConfig('firstPayReward',(data)=>{
                this.updateDepositNum(data);
            });
            if(info){
                this.updateDepositNum(info);
            }
        }
        
    }

    setWithdrawPsdState = -1;
    payTypes = [];
    wdPayTypes = [];
    bindCardInfo = [];
    wdTaskState = 0;//完成任务的状态
    onRechargeMsg(data){
        console.log("onRechargeMsg data = ",data)
        this.setWithdrawPsdState = data.checkState;
        
        this.wdPayTypes = data.payTypes;
        if(data.type == 0){
            this.wdTaskState = data.state;
            this.onTopToggle(null,"Deposit")
            if(data.params){
                window["net_ctr"].bankMsg = JSON.parse(data.params);
            }
            this.bindCardInfo = data.payInfos;
            this.updateCardInfo(data.payInfos);
            if(this.bindCardInfo.length <= 0){
                cc.find("withdrawScrollView/view/withdrawtLayout/cardNoEditBoxBg/cardNo",this.node).getComponent(cc.Label).string = "Please bind your bank card";
                
            }else{
                cc.find("withdrawScrollView/view/withdrawtLayout/cardNoEditBoxBg/cardNo",this.node).getComponent(cc.Label).string = "****"+this.bindCardInfo[0].cardNo.slice(-4);
            }

        }else if(data.type == 2){
            //绑卡
            cc.find("addChannel",this.node).active = false;
           
            //更新
                window["public_ctr"].showFloatTip("银行卡绑定成功");

            this.updateCardInfo(data.payInfos);
            this.bindCardInfo = data.payInfos;
            if(this.bindCardInfo.length <= 0){
                cc.find("withdrawScrollView/view/withdrawtLayout/cardNoEditBoxBg/cardNo",this.node).getComponent(cc.Label).string = "Please bind your bank card";
                
            }else{
                cc.find("withdrawScrollView/view/withdrawtLayout/cardNoEditBoxBg/cardNo",this.node).getComponent(cc.Label).string = "****"+this.bindCardInfo[0].cardNo.slice(-4);
            }
        }else if(data.type == 3){
            // this.wdTaskState = data.state;
            this.showUIByBundleUrl("prefab/pre_wdTask",(node)=>{
                node.getComponent("pre_wdTask").updateList(data.tasks);
            })
            
        }else if(data.type == 4){
            cc.find("checkPsd",this.node).active = false;
            if(this.continueCallback) this.continueCallback();
            this.continueCallback = null;
        }else if(data.type == 5){
            cc.find("setPassword",this.node).active = false;
            if(this.continueCallback) this.continueCallback();
            this.continueCallback = null;

        }
        // if(data.type == 1){
        //     // window["public_ctr"].showFloatTip("提现成功");

        //     // let nowtime = window["Util"].getYMDTime("tixiantime")
        //     // let old = window["Util"].getLocalDate("tixiantime")
        //     // if(Number(data.rewardNum) >= 1000000){
        //     //     window["AssetsUtil"].showSecondUi("pre_tixian_tip",function(item:cc.Node){
        //     //         item.getComponent("pre_tixian_tip").updateData(data)
        //     //         item.getComponent("pre_tixian_tip").showTip()
        //     //     });
        //     // }
        //     // else{
        //     //     // window["public_ctr"].showFloatTip("提现成功");
        //     //     window["AssetsUtil"].showSecondUi("pre_tixian_tip",function(item:cc.Node){
        //     //         item.getComponent("pre_tixian_tip").updateData(data)
        //     //         item.getComponent("pre_tixian_tip").hideTip()
        //     //     });
        //     // }
            

        //     // window["Util"].saveDate("tixiantime", JSON.stringify({time:nowtime}));

        //     // this.setString("miantinum","(" + String(Number(this.coinfig[4]) - Number(data.count)) + ")")
        // }
        // else if(data.type == 2){            
        //     if(data.params){
        //         window["net_ctr"].bankMsg = JSON.parse(data.params);
        //         window["public_ctr"].showFloatTip("银行卡绑定成功");
        //         let coin = 0
        //         for (let index = 0; index < data.reward.length; index++) {
        //             let reitem = data.reward[index]
        //             coin += Number(reitem.num);
                    
        //         }

        //         console.log("绑定成功奖励：",coin)
        //         if(coin > 0){
        //             cc.game.emit("sb_addCoin",{coin:coin})
        //         }
        //     }
        // }else{
        //     if(data.params){
        //         window["net_ctr"].bankMsg = JSON.parse(data.params);
        //     }else{
        //         // this.setActive("tishi_node",true)
        //     }

        //     // this.setString("miantinum","(" + String(Number(this.coinfig[4]) - Number(data.count)) + ")")
        // }
        // cc.find("withdrawScrollView/view/withdrawtLayout/amountEditBoxBg/TEXT_LABEL",this.node).getComponent(cc.Label).string = window["Util"].numToRmb(data.goldWin.toNumber());
    
        
    }

    firstPayArr = [];
    updateDepositNum(info){
        const value = info.value;
        const arr1 = value.split(";");
        let addNum = 0;
        arr1.forEach(ele => {
            ele = ele.slice(1,-2);
            let arr2 = ele.split(",");
            this.firstPayArr.push({min:arr2[0],max:arr2[1],add:arr2[2]});
        });
        this.firstPayArr.sort((a,b)=> a.min-b.min);
        addNum = this.getRechargeNum();


    }

    //获取首充额外增加的数量
    getRechargeNum(){
        let str = cc.find("depositScrollView/view/depositLayout/amountEditBoxBg/amountEditBox/TEXT_LABEL",this.node).getComponent(cc.Label).string;
        let rechargeNum = str == ""?0:Number(str);
        let addNum = 0;
        for(let i = 0;i < this.firstPayArr.length-1;i++){
            if(rechargeNum >= this.firstPayArr[i].min && (rechargeNum < this.firstPayArr[i].max || this.firstPayArr[i].max == -1)){
                addNum = this.firstPayArr[i].add;
                break;
            }
        }

        return addNum;
    }

    

    ///////////////////////////////////////
    wayInfo = {};
    wayType = 0;
    customData = {};
    initRechargeUI(callback:Function|null=null){        
        //初始话分数
        window["net_ctr"].loadJson("ShopConf", (json:any)=>{
            console.log("商店配置 ", json);
            var _list = [];
            
            let wayInfo = this.getWayInfo((info)=>{
                this.updateWayInfo(info);
                if(callback) callback();
            });
            if(wayInfo){
                this.updateWayInfo(wayInfo);
                if(callback) callback();
            }

            cc.log("amountContainer == "+this.amountContainer.getComponent(cc.ToggleContainer).toggleItems.length);
            
        });
        

        window["net_ctr"].loadJson("GameParamConf", (json:any)=>{
            console.log("游戏参数表",json);
            for (let index = 0; index < json.length; index++) {
                let element = json[index];
                if(element.id == "exchangeParam"){
                    let dataArr = element.value.split(";")
                //     this.coinfig = dataArr
                    console.log("值",dataArr)
                //     this.setString("min_coin",window["net_ctr"].getCoinStrByNum(Number(dataArr[2])))
                //     this.setString("cointi_lb0",dataArr[4])
                //     this.setString("cointi_lb1",dataArr[5])
                //     this.setString("cointi_lb2",dataArr[6] + "%")
                //     this.setString("cointi_lb3",window["net_ctr"].getCoinStrByNum(Number(dataArr[3])))
                    let min = this.num2Coin(dataArr[1]);
                    let max = this.num2Coin(dataArr[2]);                    
                    cc.find("withdrawScrollView/view/withdrawtLayout/amountRichText",this.node).getComponent(cc.RichText).string = `Amount must be between <color=#ffaa09>${min}</c> and <color=#ffaa09>${max}</c>`

                    this.setNodeString(cc.find("withdrawScrollView/view/withdrawtLayout/note3",this.node),`Min: ${min}`)
                    this.setNodeString(cc.find("withdrawScrollView/view/withdrawtLayout/note4",this.node),`Max: ${max}`)
                    
                }else if(element.id == "winGoldRatio"){

                    this.setNodeString(cc.find("withdrawScrollView/view/withdrawtLayout/note2",this.node),`Withdrawal fee:${element.value}%`)
                }

                // if(element.id == "exchangeValue"){
                //     this.ticoinlist = element.value.split(";")
                // }
            }

            
        });

        let vipLevel = this.getPlayerInfo("playerIcon").vip;
        let vipInfo = this.getVipInfo((json)=>{
            this.updateTip(json,vipLevel);
        })
        if(vipInfo){
            this.updateTip(vipInfo,vipLevel);
        }
    }

    updateTip(json,level){
        let privilege = json[level]["privilege"];
        let arr = privilege.split(";");
        this.setNodeString(cc.find("withdrawScrollView/view/withdrawtLayout/note1",this.node),`Number of withdrawals per day:${this.num2Coin(arr[0])}`)

    }

    vipInfo = null;
    getVipInfo(callback){
        if(this.vipInfo) return this.vipInfo;
        window["net_ctr"].loadJson("VipConf", function(json2:any){
            this.vipinfo = json2;            
            if(callback) callback(json2);

        }.bind(this));
        return false;        
    }

    getWayInfo(callback){
        if(!this.wayInfo || Object.keys(this.wayInfo).length <= 0){
            window["net_ctr"].loadJson("ShopConf", (json:any)=>{
                console.log("getwayinfo json = ",json)
                for(let i in json){   
                    let info = json[i];
                    if(this.payTypes && !(this.payTypes.includes(info.type))){
                        continue;
                    }
                    if(info.state > 0){
                        if(!this.wayInfo[info.type]){
                            this.wayInfo[info.type] = [];
                        }
                        if(info.shopType == 1){
                            this.wayInfo[info.type].push(info);
                        }else if(info.shopType == 2){
                            //自定义数额
                            if(!this.customData[info.type]){
                                this.customData[info.type] = {};
                            }
                            this.customData[info.type]["data"] = info;
                        }
                    }        
                    
                }
                console.log(" getWayInfo = ",this.wayInfo," waytype \ = ",this.wayType);
                if(callback) callback(this.wayInfo[this.wayType]);
            });
            return false;
        }else{
            return this.wayInfo[this.wayType];
        }
        
    }

    withdrawCardInx = 0;
    updateCardInfo(payInfo=[]){
        cc.find("withdrawScrollView/view/withdrawtLayout/cardNoEditBoxBg/goAddCard",this.node).active = payInfo.length <= 0;
        let layout = cc.find("receivingAccountScrollView/view/layout/frame/cardInfoLayout",this.node);
        this.setNodeString(cc.find("receivingAccountScrollView/view/layout/frame/title",this.node),"Receiving account("+payInfo.length+"/10)")
        if(payInfo && payInfo.length > 0){
            layout.removeAllChildren();            
            payInfo.forEach(info => {
                let node = cc.instantiate(this.cardInfoPfb);
                layout.addChild(node);
                node.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = this.channelImgArr[this.channelType[info.bankName]-1];
                this.setNodeString(node.getChildByName("name"),info.bankName);
                this.setNodeString(node.getChildByName("id"),"****"+info.cardNo.slice(-4));
                node.active = true;
            });
        }

        layout = cc.find("withdrawScrollView/view/withdrawtLayout/cardNoEditBoxBg/bindCardLayout",this.node);
        if(payInfo && payInfo.length > 0){
            layout.removeAllChildren();            
            payInfo.forEach((info,i) => {
                let node = cc.instantiate(this.wdCardInfoPfab);
                layout.addChild(node);
                node.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = this.channelImgArr[this.channelType[info.bankName]-1];
                this.setNodeString(node.getChildByName("channel"),info.bankName+"("+"****"+info.cardNo.slice(-4)+")");
                node.active = true;
                node.on(cc.Node.EventType.TOUCH_END,this.selectCard.bind(this,i))
            });
        }
    }

    selectCard(inx){
        this.getNode("bindCardLayout").active = false;
        if(this.withdrawCardInx == inx) return;
        this.withdrawCardInx = inx;
        cc.find("withdrawScrollView/view/withdrawtLayout/cardNoEditBoxBg/cardNo",this.node).getComponent(cc.Label).string = "****"+this.bindCardInfo[this.withdrawCardInx].cardNo.slice(-4);
    }

    channelName = {5:"Easypaisa",6:"Jazzcash"}
    channelType = {Easypaisa:5,Jazzcash:6}
    updateWayInfo(wayInfo){

        wayInfo.sort((a,b)=>{
            a.order-b.order
        })
        wayInfo.forEach((info,i) => {
            let payNum = info.payNumber;
            let rewardNum = info.rewardNum;
            let addNum = rewardNum-payNum;
            let row = Math.floor(i/3);
            let col = i%3;
            let node = this.amountContainer.getChildByName("toggle"+payNum);
            if(!node){
                node = cc.instantiate(this.amountPfb);
                this.amountContainer.addChild(node,99,"toggle"+payNum);
                node.getComponent(cc.Toggle).isChecked = false;
                node.setPosition(cc.v2(10+(col)*230,-5-(row)*73))
                node.on('toggle',this.onToggle,this)
                node.attr({rewardNum:rewardNum,addNum:addNum,godId:info.id,payNumber:info.payNumber})
                // this.amountContainer.getComponent(cc.ToggleContainer).toggleItems.push(node);
            }
            node.getChildByName("amount").getComponent(cc.Label).string = this.num2Coin(payNum)+"";
            cc.find("icon/num",node).getComponent(cc.Label).string = "+"+ this.num2Coin(addNum);
            cc.find("icon",node).active = payNum != rewardNum;
            cc.find("depositScrollView/view/depositLayout/amountLayout",this.node).height = (row+1)*73+5
        });

        //更新充值渠道
        let index = 0;
        
        this.payTypes.forEach(key => {
            let node = this.channelContainer.getChildByName("toggle"+key);
            if(!node){
                let r = Math.floor(index/2);//0 1
                let c = index%2;//0 1
                index++;
                node = cc.instantiate(this.channelPfab);
                this.channelContainer.addChild(node,99,"toggle"+key);
                node.getComponent(cc.Toggle).isChecked = false;
                node.setPosition(cc.v2((c)*node.width,(r)*node.height))
                node.on('toggle',this.onChannelToggle,this)
                node.attr({channel:key});
                node.getChildByName("channelImg").getComponent(cc.Sprite).spriteFrame = this.channelImgArr[Number(key)-1];
                this.channelContainer.parent.height = (r+1)*node.height;
                this.setNodeString(cc.find("Background/lab",node),this.channelName[key]);
                this.setNodeString(cc.find("checkmark/lab",node),this.channelName[key]);
                // this.amountContainer.getComponent(cc.ToggleContainer).toggleItems.push(node);
            }
        });
    }

    onChannelToggle(event,customEventData){
        this.wayType = event.node.channel;
        this.updateWayInfo(this.wayInfo[this.wayType]);
    }

    addChannelType = 0;
    onAddChannelToggle(event,customEventData){
        this.addChannelType = event;
        
    }

    onToggle(event,customEventData){
        console.log("event");
        const payNumber = this.num2Coin(Number(event.node.payNumber));
        const rewardNum = event.node.rewardNum;
        const addNum = event.node.addNum;
        cc.find("depositScrollView/view/depositLayout/amountEditBoxBg/amountEditBox",this.node).getComponent(cc.EditBox).string = payNumber+"";
        cc.find("depositScrollView/view/depositLayout/amountEditBoxBg/amountEditBox/TEXT_LABEL",this.node).getComponent(cc.Label).string = payNumber+"";
        let rechargeAddNum = Number(this.getRechargeNum());

        cc.find("depositScrollView/view/depositLayout/depositBtn/depositNum",this.node).getComponent(cc.Label).string = this.num2Coin(Number(rewardNum)+Number(addNum)+rechargeAddNum)+"";
        this.godId = event.node.godId;
        // console.log("onToggle event = ",event,"customEventData = ",customEventData);
    }

    onTopToggle(event,customEventData){
        switch (customEventData) {
            case "Deposit":
                this.node.getChildByName("depositScrollView").active = true;
                this.node.getChildByName("withdrawScrollView").active = false;
                this.node.getChildByName("receivingAccountScrollView").active = false;
                break;
            case "Withdraw":
                this.node.getChildByName("depositScrollView").active = false;
                this.node.getChildByName("withdrawScrollView").active = true;    
                this.node.getChildByName("receivingAccountScrollView").active = false;
                if(this.setWithdrawPsdState == -1){
                    cc.find("setPassword",this.node).active = true;
                }else if(this.setWithdrawPsdState == 0){
                    //需校验
                }         
                break;
            case "receivingAccount":
                const cardLayout = cc.find("receivingAccountScrollView/view/layout/cardLayout",this.node);
                cardLayout.removeAllChildren();
                Object.keys(this.wayInfo).forEach(key => {
                    let info = this.wayInfo[key];
                    let node = cc.instantiate(this.cardChannelPfb);
                    cardLayout.addChild(node);
                    node.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = this.channelImgArr[Number(key)-1];
                    this.setNodeString(node.getChildByName("title"),info[0].typeName);
                    node.active = true;
                    node.on(cc.Node.EventType.TOUCH_END,this.onAddChannel.bind(this,key),this)
                });
                this.node.getChildByName("depositScrollView").active = false;
                this.node.getChildByName("withdrawScrollView").active = false;    
                this.node.getChildByName("receivingAccountScrollView").active = true;

                break;
            default:
                break;
        }
    }

    chooseData = 0;
    onClickBtn(event,customEventData){
        switch (customEventData) {
            case "return":
                cc.tween(this.node)
                .to(0.3,{y:-(this.node.height*2)})
                .call(()=>{
                    this.node.active = false;
                })
                .start();
                break;
            case "recharge":
                let rechargeStr = cc.find("depositScrollView/view/depositLayout/amountEditBoxBg/amountEditBox",this.node).getComponent(cc.EditBox).string;
                let phoneStr = cc.find("depositScrollView/view/depositLayout/phoneEditBoxBg/amountEditBox",this.node).getComponent(cc.EditBox).string;
                if(phoneStr == ""){
                    this.showFloatTip("请输入手机号码");
                    return;
                }
                if(phoneStr.length < 9){
                    this.showFloatTip("请输入至少9位的手机号");
                    return;
                }

                if(rechargeStr == ""){
                    this.showFloatTip("请选择充值额度");
                    return;
                }

                let data = this.customData[this.wayType]["data"]; 
                if(data){
                    
                    // console.log("请求充值金额:",this.getCom("coin_edit", cc.EditBox).string);
                    window["adjust_ctr"].sendEvent("jmyivd");//发起结账
                    window["AssetsUtil"].showPublicUi("pre_loadMask");
                    
                    //请求支付
                    var _msg2 = {
                        goodId: window['net_ctr']["WEB_SOCKET_CONFIG"]["platform"] == "prod"?(this.godId==0 ?data.id:this.godId):0,
                        param: Number(rechargeStr).toFixed(0)
                    }
                    window["net_ctr"].askMsg(1050, _msg2);
                    console.log("recharge _msg2= ",_msg2);
                }
                else{
                    window["config_ctr"].getNetLanguageMsg("buycointimeout")
                }
                break;
            case "checkPassword":
                let editBox1 = cc.find("setPassword/passwordFrame/EditBox",this.node).getComponent(cc.EditBox);
                let editBox2 = cc.find("setPassword/confirmPasswordFrame/EditBox",this.node).getComponent(cc.EditBox);
                if(editBox1.string.length < 6 || editBox2.string.length < 6){
                    window["public_ctr"].showFloatTip("请输入至少6位数的密码");
                    return;
                }

                if(editBox2.string != editBox1.string){
                    window["public_ctr"].showFloatTip("两次密码不一致");
                    return;
                }

                this.askMsg(1047, {
                    type:5,
                    password:editBox2.string
                });
            break
            case "关闭设置密码":
                cc.find("setPassword",this.node).active = false;
            break
            case "关闭验证密码":
                cc.find("checkPsd",this.node).active = false;
            break
            case "关闭添加渠道":
                cc.find("addChannel",this.node).active = false;

            break;
            case "goCustom":
                this.showUIByBundleUrl("prefab/pre_customer")
                this.node.active = false;
            break
            case "打开添加渠道":
                cc.find("addChannel",this.node).active = true;
            break
            case "绑定的卡":
                this.showBindBankCard(event);
            break
            case "addChannel":
                let name = cc.find("addChannel/nameEditBoxBg/nameEditBox",this.node).getComponent(cc.EditBox).string;
                let card = cc.find("addChannel/idEditBoxBg/idEditBox",this.node).getComponent(cc.EditBox).string;
                let id = cc.find("addChannel/idNumberEditBoxBg/idNumberEditBox",this.node).getComponent(cc.EditBox).string;
                if(name == ""){

                    return;
                }
                if(card == ""){
                    
                    return;
                }
                if(id.length < 13){
                    
                    return;
                }
                if(!card.startsWith("03")){
                    
                    return;
                }
                const json = JSON.stringify({name:name,cardNo:card,email:id,bankName:this.wayInfo[this.addChannelType+""][0].typeName});
                this.askMsg(1047, {
                        type:2,
                        params:json
                    });
            break;
            case "验证密码":
                const psdCommon = cc.find("checkPsd/psdFrame/passwordCommon",this.node);
                let psd = psdCommon.getComponent(passwordCommon).getPsd();
                if(psd != "" && psd.length == 6){
                    this.askMsg(1047, {
                        type:4,
                        password:psd
                    });
                }else{
                    window["public_ctr"].showFloatTip("请输入至少6位数的密码");
                }

                
            break;
            case "goAddCard":
                this.switchToType("receivingAccount");
            break
            case "withdraw":
                let amount = this.getNode("wd_amountEditBox").getComponent(cc.EditBox).string;
                let pwd = cc.find("withdrawScrollView/view/withdrawtLayout/psdFrame/passwordFrame/commonEditBox",this.node).getComponent(cc.EditBox).string;
                if(amount == ""){
                    this.showFloatTip("Please enter the amount");
                    return;
                }
                if(pwd.length <6){
                    this.showFloatTip("Please enter a 6-digit password");
                    return;
                }
                if(this.bindCardInfo.length <= 0){
                    this.showFloatTip("Please bind the card");
                    return;
                }
                let info = this.bindCardInfo[this.withdrawCardInx];
                const params = JSON.stringify({name:info.name,cardNo:info.cardNo,email:info.email,bankName:info.bankName});
                let value = this.coin2Num(amount);
                if(this.wdTaskState == 0){
                    this.askMsg(1047, {
                        type:3,
                        params:"-1_0",
                    });
                }else{
                    this.askMsg(1047, {
                        type:1,
                        params:params,
                        value:value,
                        password:pwd
                    });
                }
                
            break;
            default:
                break;
        }
    }

    isShowBindCard = false;
    showBindBankCard(event){
        this.isShowBindCard = !this.isShowBindCard;
        cc.find("bindCardLayout",event.target).active = this.isShowBindCard;
    }

    quickEnter(type){
        this.node.active = true;
        this.askMsg(1022, {
            type:0
        });
        this.switchToType(type);
        
    }

    switchToType(type){
        this.onTopToggle(null,type);
        if(type == "Withdraw"){
            cc.find("ToggleContainer/toggle2",this.node).getComponent(cc.Toggle).isChecked = true;

        }
        else if(type == "receivingAccount"){
            cc.find("ToggleContainer/toggle3",this.node).getComponent(cc.Toggle).isChecked = true;
        }
        else{
            cc.find("ToggleContainer/toggle1",this.node).getComponent(cc.Toggle).isChecked = true;
        }
    }

    resOpenShop(response:any){
        console.log("获取成功 ", response);
        if(response.result){
            var _json = JSON.parse(response.result);
            if(_json.data.url){
                
                window["net_ctr"].loadJson("ClientParamConf", function(json:any){
                    console.log("ClientParamConf ", json);
                    for(let i in json){
                        let _msg = json[i];
                        switch(_msg.id){
                            case "rechange.url"://银行配置 
                                console.log("开关打印:")
                                console.log(_msg.value)
                                this.openShopUrl(_msg.value,_json.data.url)
                            break;
                        }
                    }
        
                }.bind(this));

                
            }
        }else{
            window["public_ctr"].showTipWin(window["config_ctr"].getNetLanguageMsg("getpayfalse"));
            
        }
        window["AssetsUtil"].hidePublicUi("pre_loadMask");
    }

    openShopUrl(value:string,openurl:string)
    {
        if(window["net_ctr"].new_H5){
            // cc.game.emit("openwebkf",{"url":openurl})
            // this.setActive("pay_WebView", false);
            window.open(openurl);
            window["AssetsUtil"].hideSecondUi("pre_shopMain");
            return
        }
        console.log("充值链接跳转方式")
        console.log(value)
        if(value == "0"){
            this.setActive("pay_WebView", true);
            this.getCom("pay_WebView", cc.WebView).url = openurl;
        }
        else{
            if(cc.sys.isNative){
                cc.sys.openURL(openurl);
            }else{
                //网页
                // this.setActive("pay_WebView", true);
                // this.getCom("pay_WebView", cc.WebView).url = openurl;
                window.open(openurl);
            }
        }
        
        
    }

    godId = 0;
    depositNumChange(event){
        console.log("event = ",event);
        let rewardNum = event == ""?0:Number(event);
        if(event == "") {

        }
        let rechargeAddNum = Number(this.getRechargeNum());
        // let rewardNum = cc.find("depositScrollView/view/depositLayout/amountEditBoxBg/amountEditBox",this.node).getComponent(cc.EditBox).string;
        let addNum = 0;
        let rewardInfo = this.wayInfo[this.wayType];
        this.godId = 0;
        if(rewardInfo && rewardInfo.length > 0){
            rewardInfo.forEach(info => {
                if(info.rewardNum == rewardNum){
                    addNum = info.rewardNum-info.payNumber;
                    this.godId = info.id;
                }
            });
        }

        cc.find("depositScrollView/view/depositLayout/depositBtn/depositNum",this.node).getComponent(cc.Label).string = (rewardNum+addNum+rechargeAddNum)+"";
    }

    onPsdChange(event){
        console.log("event",event);
        let psdFrame = cc.find("withdrawScrollView/view/withdrawtLayout/psdFrame/passwordFrame",this.node);
        for(let i = 0;i< 6;i++){
            if(event[i]){
                psdFrame.getChildByName("EditBox"+(i+1)).getComponent(cc.EditBox).string = event[i];
            }else{
                psdFrame.getChildByName("EditBox"+(i+1)).getComponent(cc.EditBox).string = "";
            }
        }
    }

    addChannel = 0;
    continueCallback = null;
    onAddChannel(evedata,event){
        this.addChannel = Number(evedata);
        this.addChannelType = Number(evedata);
        this.continueCallback = ()=>{
            this.showAddChannelCard();
        }
        if(this.setWithdrawPsdState == 0){
            cc.find("checkPsd",this.node).active = true;
        }else if(this.setWithdrawPsdState == 1){
            this.showAddChannelCard();
        }
        else{
            cc.find("setPassword",this.node).active = true;
        }
    }

    //显示并初始化添加卡界面
    showAddChannelCard(){
        cc.find("addChannel",this.node).active = true;
        let index = 0;
        let constainer = cc.find("addChannel/paymentType/New ToggleContainer",this.node);
        constainer.removeAllChildren();
        Object.keys(this.wayInfo).forEach(key => {
            let info = this.wayInfo[key];
            let node = constainer.getChildByName("toggle"+key);
            if(!node){
                let r = Math.floor(index/2);//0 1
                let c = index%2;//0 1
                index++;
                node = cc.instantiate(this.addcardChannelPfb);
                constainer.addChild(node,99,"toggle"+key);
                node.y = 0;
                node.getComponent(cc.Toggle).isChecked = false;
                // node.setPosition(cc.v2((c)*node.width,(r)*node.height))
                node.on('toggle',this.onAddChannelToggle.bind(this,key),this)
                // node.attr({channel:key});
                node.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = this.channelImgArr[Number(key)-1];
                // constainer.parent.height = (r+1)*node.height;
                this.setNodeString(cc.find("Background/lab",node),info[0].typeName);
                this.setNodeString(cc.find("checkmark/lab",node),info[0].typeName);
                node.active = true;
                if(key == this.addChannelType+""){
                    node.getComponent(cc.Toggle).isChecked = true;
                }
            }
        });
    }
    


}
