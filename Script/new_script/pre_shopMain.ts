// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";
import HttpRequest from "../NetWork/Http/HttpRequest";
// import pre_zzpz from "./pre_zzpz"
import pre_shopHis from "./pre_shopHis"
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_shopMain extends BaseComponent {

    jsonMsg = [];
    changeData = null;
    chooseData = null;
    onLoad(): void {
        window["net_ctr"].loadJson("ClientParamConf", function(json:any){
            console.log("ClientParamConf ", json);
            for(let i in json){
                let _msg = json[i];
                switch(_msg.id){
                    case "transfer.switch"://银行配置 
                        // if(Number(_msg.value) == 0){
                        //     this.getNode("togglerg").active = false
                        //     this.getNode("togglezz").active = false
                        // }else{
                        //     this.getNode("togglerg").active = true
                        //     this.getNode("togglezz").active = true
                        // }
                    break;
                }
            }

        }.bind(this));
        
    }

    coinfig = []
    onEnable(): void {
        window["net_ctr"].bankMsg = null
        this.setString("banknumber1", ""); 
        this.setString("bankusername1", ""); 
        this.setString("emaillb", ""); 
        this.setString("ifsccode", ""); 
        this.chooseData = null;
        // this.getCom("coin_edit", cc.EditBox).string = ""
        this.setColorForChild(null);
        cc.game.on("1047", this.resChange, this);
        cc.game.on("1050", this.resOpenShop, this);//请求支付
        cc.game.on("flushMsg", this.flushMsg, this);
        cc.game.on("hidePayView", this.hidePayView, this);
        cc.game.on("opensavebox", this.saveBox, this);

        cc.game.on("1053", this.onsendcoin, this);
        cc.game.on("1022", this.resShop, this)
        
        this.initShopConfig();
        // this.setActive("coin_edit", false);
        this.flushMsg()


        window["net_ctr"].loadJson("GameParamConf", function(json:any){
            console.log("游戏参数表",json);
            for (let index = 0; index < json.length; index++) {
                let element = json[index];
                if(element.id == "exchangeParam"){
                    let dataArr = element.value.split(";")
                    this.coinfig = dataArr
                    console.log("值",dataArr)
                    this.setString("min_coin",window["net_ctr"].getCoinStrByNum(Number(dataArr[2])))
                    this.setString("cointi_lb0",dataArr[4])
                    this.setString("cointi_lb1",dataArr[5])
                    this.setString("cointi_lb2",dataArr[6] + "%")
                    this.setString("cointi_lb3",window["net_ctr"].getCoinStrByNum(Number(dataArr[3])))
                    
                    
                }

                if(element.id == "exchangeValue"){
                    this.ticoinlist = element.value.split(";")
                }
            }

            this.updateTicoin()
        }.bind(this));
        this.setString("self_coin_lb_ti",window["net_ctr"].getCoinStrByNum(window["net_ctr"].getPlayCoin()))
        
        window["net_ctr"].askMsg(1047, {
            type:0,
            value:0,
            params:""
        });

    }

    //商城购买结果
    resShop(data:any){
       if(Number(data.type) == 1){
            // this.getNode("chongti").active = false
            // this.getNode("citi").active = false
            for (let index = 0; index < window["net_ctr"].tanArray.length; index++) {
                let element = Number(window["net_ctr"].tanArray[index]);
                if(element == 2 || element == 3){
                    window["net_ctr"].tanArray.splice(index,1)
                }
           }
       }

       
    }

    yinlist = []
    

    onDisable(): void {
        cc.game.off("1047", this.resChange, this);
        cc.game.off("1050", this.resOpenShop, this);//请求支付
        cc.game.off("flushMsg", this.flushMsg, this);
        cc.game.off("hidePayView", this.hidePayView, this);
        cc.game.off("opensavebox", this.saveBox, this);
        cc.game.off("1053", this.onsendcoin, this);
        cc.game.off("1022", this.resShop, this)
    }

    
    initShopConfig(){
        this.jsonMsg = [];
        window["net_ctr"].loadJson("ShopConf", function(json:any){
            console.log("商店配置 ", json);
            var _list = [];
            for(let i in json){
                let _msg = json[i];
                if(!window["Util"].testHaveMsg(_list, "type", _msg.type)){
                    _msg["itemType"] = "item_1";
                    _list.push(_msg);
                }
                
                if(_msg.type == 5){
                    if(!this.jsonMsg[_msg.type]){
                        this.jsonMsg[_msg.type] = [];
                    }
    
                    this.jsonMsg[_msg.type].push(_msg);
                }
                
                
            }
            window["Util"].sortObj(_list, "order");
            this.showCoinListByType(5)
        }.bind(this));
        this.chooseData = null;
        // this.getCom("coin_edit", cc.EditBox).string = ""
    }
    hidePayView(){
        this.setActive("pay_WebView", false);
    }

    openShopUrl(value:string,openurl:string)
    {
        if(window["net_ctr"].new_H5){
            cc.game.emit("openwebkf",{"url":openurl})
            this.setActive("pay_WebView", false);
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
                this.setActive("pay_WebView", true);
                this.getCom("pay_WebView", cc.WebView).url = openurl;
                
            }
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
    //刷新银行信息
    flushMsg(){
        if(!window["net_ctr"].bankMsg){
            this.setString("banknumber1", ""); 
            this.setString("bankusername1", ""); 
            this.setString("emaillb", ""); 
            this.setString("ifsccode", ""); 
            return
        }
        if(window["net_ctr"].bankMsg.name && window["net_ctr"].bankMsg.bankName && window["net_ctr"].bankMsg.cardNo){
            this.setString("banknumber1", window["config_ctr"].getLanguageMsg(window["net_ctr"].bankMsg.cardNo));
            this.setString("bankusername1", window["config_ctr"].getLanguageMsg(window["net_ctr"].bankMsg.name));
            this.setString("emaillb", window["config_ctr"].getLanguageMsg(window["net_ctr"].bankMsg.email));
            this.setString("ifsccode", window["config_ctr"].getLanguageMsg(window["net_ctr"].bankMsg.bankName));
        }else{
            this.setString("banknumber1", ""); 
            this.setString("bankusername1", ""); 
            this.setString("emaillb", ""); 
            this.setString("ifsccode", ""); 
        }
    }
    // 提现
    resChange(data:any){
        if(data.type == 1){
            // window["public_ctr"].showFloatTip("提现成功");

            let nowtime = window["Util"].getYMDTime("tixiantime")
            let old = window["Util"].getLocalDate("tixiantime")
            // if(old){
            //     if(old.time == nowtime){
            //         window["public_ctr"].showFloatTip("提现成功");
            //     }else{
                    
            //     }
            // }else{
            //     window["AssetsUtil"].showSecondUi("pre_tixian_tip");
            // }
            if(Number(data.rewardNum) >= 1000000){
                window["AssetsUtil"].showSecondUi("pre_tixian_tip",function(item:cc.Node){
                    item.getComponent("pre_tixian_tip").updateData(data)
                    item.getComponent("pre_tixian_tip").showTip()
                });
            }
            else{
                // window["public_ctr"].showFloatTip("提现成功");
                window["AssetsUtil"].showSecondUi("pre_tixian_tip",function(item:cc.Node){
                    item.getComponent("pre_tixian_tip").updateData(data)
                    item.getComponent("pre_tixian_tip").hideTip()
                });
            }
            

            window["Util"].saveDate("tixiantime", JSON.stringify({time:nowtime}));

            this.setString("miantinum","(" + String(Number(this.coinfig[4]) - Number(data.count)) + ")")
        }
        else if(data.type == 2){
            
            if(data.params){
                window["net_ctr"].bankMsg = JSON.parse(data.params);
                window["public_ctr"].showFloatTip("银行卡绑定成功");
                let coin = 0
                for (let index = 0; index < data.reward.length; index++) {
                    let reitem = data.reward[index]
                    coin += Number(reitem.num);
                    
                }

                console.log("绑定成功奖励：",coin)
                if(coin > 0){
                    cc.game.emit("sb_addCoin",{coin:coin})
                }
            }
        }else{
            if(data.params){
                window["net_ctr"].bankMsg = JSON.parse(data.params);
            }else{
                // this.setActive("tishi_node",true)
            }

            this.setString("miantinum","(" + String(Number(this.coinfig[4]) - Number(data.count)) + ")")
        }
        this.setString("get_coin_lb", window["Util"].numToRmb(data.goldWin.toNumber()));
        
        this.flushMsg()
        this.changeData = data;
    }
    showCoinListByType(type:number){
        this.getCom("coin_list", ScrollViewCtr).dataList = this.jsonMsg[type];
        this.getpayID(type)

        if(this.jsonMsg[type].length > 0){
            window["DD_LOG"].addWithMsg("dd_shoppay" + this.jsonMsg[type][0].type,"支付通道"+this.jsonMsg[type][0].typeName)
            // console.log("测试",this.jsonMsg[type][0].typeName)
        }
        
    }
    flushCoinItem(item:cc.Node, data:any, index:number){
        if(data.shopType == 1){
            var _list = data.name.split("金币");
            
            item.getChildByName("coin_lb").getComponent(cc.Label).string = "₹" + window["net_ctr"].getCoinStrByNum(Number(data.payNumber))
            item.getChildByName("coinlb2").getComponent(cc.Label).string = "₹" + window["net_ctr"].getCoinStrByNum(Number(data.rewardNum))
            
            let coinid = index + 1
            if(coinid > 6){
                coinid = 6
            }
            window["AssetsUtil"].setSpriteFrame("shopcoin" + coinid, item.getChildByName("coinicon").getComponent(cc.Sprite));
        }else{
            item.getChildByName("coin_lb").getComponent(cc.Label).string = window["config_ctr"].getLanguageMsg("自定义");
            item.active = false
        }
        
    }

    flushCoinrgItem(item:cc.Node, data:any, index:number){
        item.active = true
        
    }

    setColorForChild(selectnode:any) {
        var parent = this.getNode("coin_list")
        let coinItems = parent.getChildren().filter(child => child.name === "coin_item")
        // 遍历所有子对象
        coinItems.forEach(child => {
            
            // 查找名为 "ttt" 的子对象
            let btn = child.getChildByName("coinnum0");
            let btn1 = child.getChildByName("coinnum1");
            if (btn) {
                btn.active = true
                btn1.active = false
            }
        });

        if(selectnode){
            selectnode.getChildByName("coinnum0").active = false;
            selectnode.getChildByName("coinnum1").active = true;
        }
        
    }

    setNodeActive(name:string){
        let nodelist = ["cz_node","tx_node"]
        for (let index = 0; index < nodelist.length; index++) {
            let element = nodelist[index];
            this.setActive(element,false)
        }
        this.setActive(name,true)
    }

    saveBox(name:string){
        if(name == "save"){
            this.setNodeActive("bxx_node")
            this.getCom("bboxbtn", cc.Toggle).isChecked = true;
        }else if(name == "shop"){
            this.setNodeActive("cz_node")
            this.getCom("czselectbtn", cc.Toggle).isChecked = true;
        }else if(name == "tixian"){
            this.setNodeActive("tx_node")
            this.getCom("tzselectbtn", cc.Toggle).isChecked = true;
        }else if(name == "zhuanzhang"){
            this.setNodeActive("cz_nodezz")
            this.getCom("togglezz", cc.Toggle).isChecked = true;
        }
        
    }
    
    zhuancoin = 0
    //转账
    onsendcoin(data:any){
        if(data.type == 2){
            //查询收款人
            if(data.info.length < 1){
                window["public_ctr"].showFloatTip("Hãy nhập ID đúng");
                return
            }

            for (let index = 0; index < data.info.length; index++) {
                let element = data.info[index];
                this.setString("zznamelb",element.sendPlayer.name)
                this.zhuancoin = Number(element.goldTransfer)
                return
                
            }

        }else if(data.type == 1){
            //转账
            // if(data.record){
            //     //转账成功
            //     window["AssetsUtil"].showSecondUi("pre_zzpz",function(node:any){
            //         node.getComponent(pre_zzpz).updatedata(data)
            //     });
                
            // }else{

            // }
            
        }else{
            //查询收款人列表

        }

    }

    ticoin = 0
    ticoinlist = []
    onSelectTi(event:cc.Event, data:string)
    {
        this.ticoin = this.ticoinlist[Number(data)]
    }

    updateTicoin(){
        this.ticoin = Number(this.ticoinlist[0])
        this.getNode("ticoinBtn0").getComponent(cc.Toggle).isChecked = true
        for (let index = 0; index < this.ticoinlist.length; index++) {
            const element = this.ticoinlist[index];
            this.getNode("ticoinBtn" + index).getChildByName("selectticoinlb").getComponent(cc.Label).string = window["net_ctr"].getCoinStrByNum(Number(element)) 
        }
    }

    payID = 0
    minpay = 0
    maxpay = 0
    //获取自定义渠道ID
    getpayID(type:number){
        console.log("获取当前商品",this.jsonMsg[String(type)])
        for (let index = 0; index < this.jsonMsg[String(type)].length; index++) {
            let element = this.jsonMsg[String(type)][index];
            if(element.shopType == 2){
                this.payID = element.id
                this.minpay = Number(element.payNumber)
                this.maxpay = Number(element.maxPay)
                // this.getNode("coin_edit").getComponent(cc.EditBox).placeholder = "Nhập số tiền nạp " + window["Util"].simpleNum3(Number(element.payNumber)) + "-" + window["Util"].simpleNum3(Number(element.payMax))
                return element.id
            }
        }

        console.log("获取不到ID")
        return this.chooseData.id
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_shop4","关闭商城页面")
                this.setActive("pay_WebView", false);
                window["AssetsUtil"].hideSecondUi("pre_shopMain");
            break;
            
            case "提示确认":
                // window["DD_LOG"].addWithMsg("dd_shop6","确认商城提示")
                // this.setNodeActive("bd_node")
                // this.getCom("toggle3", cc.Toggle).isChecked = true;
            break;
            case "提示取消":
                window["DD_LOG"].addWithMsg("dd_shop7","取消商城提示")
            break;
            case "记录查询":
                window["DD_LOG"].addWithMsg("dd_shop8","打开商城充值记录")
                window["AssetsUtil"].showSecondUi("pre_shopHis",function(item:cc.Node){
                    item.getComponent(pre_shopHis).updateData(1)
                });
            break;
            case "提现记录":
                window["DD_LOG"].addWithMsg("dd_shop9","打开商城提现记录")
                window["AssetsUtil"].showSecondUi("pre_shopHis",function(item:cc.Node){
                    item.getComponent(pre_shopHis).updateData(2)
                });
            break;
            case "提现规则":
                window["DD_LOG"].addWithMsg("dd_shop10","打开商城提现规则")
                window["AssetsUtil"].showSecondUi("pre_tiguize");
            break;
            
            case "人工购买客服":
                console.log("人工购买客服跳飞机")
                
                
                let tele = this.yinlist[Number(event.target.name)]
                var _url = tele.telegram
                console.log("飞机 ", _url);
                if(cc.sys.isNative){
                    cc.sys.openURL(_url);
                }else{
                    //网页
                    window.open(_url);
                }
            break;
            case "投诉":
                console.log("投诉")
                window["AssetsUtil"].showSecondUi("pre_lxkf");
                
            break;
            case "人工转账记录":
                // window["AssetsUtil"].showSecondUi("pre_zzjilu");
            break;
            case "确认转账":
                console.log("可提现金额",this.zhuancoin)
                // 
                if(this.getCom("zhuan_id_lb", cc.EditBox).string.length < 6){
                    window["public_ctr"].showFloatTip("Hãy nhập ID đúng");
                    return
                }

                if(this.getCom("zznamelb", cc.Label).string.length < 1){
                    window["public_ctr"].showFloatTip("Háy kiểm tra tên người nhận");
                    return
                }

                if(this.getCom("zzcoinlb", cc.EditBox).string.length < 1){
                    window["public_ctr"].showFloatTip("Hãy nhập số tiền chuyển chính xác");
                    return
                }

                if(Number(this.getCom("zzcoinlb", cc.EditBox).string) > this.zhuancoin){
                    window["public_ctr"].showFloatTip("Hãy nhập số tiền chuyển chính xác");
                    return
                }

                if(window["net_ctr"].getPlayCoin() < Number(this.getCom("zzcoinlb", cc.EditBox).string)){
                    window["public_ctr"].showFloatTip("Hãy nhập số tiền chuyển chính xác");
                    return
                }

                var zhuan = {
                    type: 1,
                    params: this.getCom("zhuan_id_lb", cc.EditBox).string + "_" + this.getCom("zzcoinlb", cc.EditBox).string
                }
                window["net_ctr"].askMsg(1053, zhuan);
            break;
            case "检测昵称":
                if(this.getCom("zhuan_id_lb", cc.EditBox).string.length < 6){
                    window["public_ctr"].showFloatTip("Hãy nhập ID đúng");
                    return
                }
                var _cheackname = {
                    type: 2,
                    params: this.getCom("zhuan_id_lb", cc.EditBox).string
                }
                window["net_ctr"].askMsg(1053, _cheackname);
            break;
            
            
            case "金额":
                var _data = this.getCom("coin_list", ScrollViewCtr).getDataByUuid(event.target.uuid);
                if(_data.shopType == 2){
                    this.chooseData = _data;
                    // this.setActive("coin_edit", true);
                    return;
                }else{
                    this.chooseData = _data;
                    let StrNum = Number(this.chooseData.rewardNum) - Number(this.chooseData.payNumber)
                    if(StrNum > 0)
                    {
                        this.setString("buyaddlb", "+₹" + window["net_ctr"].getCoinStrByNum(StrNum));
                    }
                    else
                    {
                        this.setString("buyaddlb", "+₹0");
                    }
                    
                    // this.getCom("coin_edit", cc.EditBox).string = String(this.chooseData.payNumber)

                    console.log(this.chooseData)
                    this.setColorForChild(event.target)
                    return
                }
                // window["adjust_ctr"].sendEvent("jmyivd");//发起结账
                // window["AssetsUtil"].showPublicUi("pre_loadMask");
                // //请求支付
                // var _msg1 = {
                //     goodId: _data.id,
                //     type: _data.type,
                //     param: ""
                // }
                // window["net_ctr"].askMsg(1050, _msg1);
            break;
            case "确定":
                // if(!this.getNode("agreebuy").getComponent(cc.Toggle).isChecked)
                // {
                //     console.log("请勾选允许")
                //     // window["config_ctr"].getNetLanguageMsg("buycointimeout")
                //     return
                // }
                if(this.chooseData){
                    
                    // console.log("请求充值金额:",this.getCom("coin_edit", cc.EditBox).string)
                    let pay = this.chooseData.payNumber
                    
                    
                    
                    window["adjust_ctr"].sendEvent("jmyivd");//发起结账
                    window["AssetsUtil"].showPublicUi("pre_loadMask");
                    if(this.chooseData){
                        //请求支付
                        var _msg2 = {
                            goodId: this.chooseData.id,
                            param: String(this.chooseData.payNumber)
                        }
                        window["net_ctr"].askMsg(1050, _msg2);

                    }
                    window["DD_LOG"].addWithMsg("dd_shop13","确认点击商城充值按钮")
                }
                else{
                    window["config_ctr"].getNetLanguageMsg("buycointimeout")
                }
            break;
            case "充值":
                window["DD_LOG"].addWithMsg("dd_shop11","打开商城充值页面")
                this.setActive("pay_WebView", false);
                // this.setActive("cz_node", true);
                // this.setActive("tx_node", false);
                this.setNodeActive("cz_node")
                // this.getNode("czselectbtn").zIndex = 2
                // this.getNode("tzselectbtn").zIndex = 1
                // this.getNode("bboxbtn").zIndex = 0
                console.log("自动充值")
            break;
            case "转账":
                this.setActive("pay_WebView", false);
                // this.setActive("cz_node", true);
                // this.setActive("tx_node", false);
                this.setNodeActive("cz_nodezz")
                window["DD_LOG"].addWithMsg("dd_shop14","打开商城保险箱页面")
            break;
            case "人工充值":
                this.setActive("pay_WebView", false);
                // this.setActive("cz_node", true);
                // this.setActive("tx_node", false);
                this.setNodeActive("cz_node1")
                console.log("人工充值")
            break;
            case "提现":
                window["DD_LOG"].addWithMsg("dd_shop15","打开商城提现页面")
                this.setActive("pay_WebView", false);
                window["net_ctr"].askMsg(1047, {
                    type:0,
                    value:0,
                    params:""
                });
            
                // this.setActive("cz_node", false);
                // this.setActive("tx_node", true);

                // this.getNode("czselectbtn").zIndex = 0
                // this.getNode("tzselectbtn").zIndex = 1
                // this.getNode("bboxbtn").zIndex = 0

                this.setNodeActive("tx_node")

                if(!window["gameData_ctr"].getPlayerInfo().telephone){
                    window["net_ctr"].loadJson("GameParamConf", function(json2:any){
                        window["AssetsUtil"].showSecondUi("pre_bindPhone", function(node:cc.Node){
                            node.getComponent("pre_bindPhone").setJsonMsg("GameParamConf", json2);
                            node.getComponent("pre_bindPhone").initView();
                        }.bind(this));
                    }.bind(this));
                    // return;
                }
            
            break;
            case "绑定卡":
                // window["DD_LOG"].addWithMsg("dd_shop16","打开商城绑定卡页面")
                // // this.setActive("tishi_node", false);
                // this.setNodeActive("bd_node")
            break;
            case "保险箱":
                window["DD_LOG"].addWithMsg("dd_shop17","打开商城保险箱页面")
                // this.setActive("tishi_node", false);
                this.setNodeActive("bxx_node")

                // this.getNode("czselectbtn").zIndex = 0
                // this.getNode("tzselectbtn").zIndex = 0
                // this.getNode("bboxbtn").zIndex = 1
            break;
            case "查看信息":
                window["DD_LOG"].addWithMsg("dd_shop18","打开商城银行信息页面")
                window["AssetsUtil"].showSecondUi("pre_shopMsg");
            break;
            case "确定提现":
                if(!window["gameData_ctr"].getPlayerInfo().telephone){
                    window["net_ctr"].loadJson("GameParamConf", function(json2:any){
                        window["AssetsUtil"].showSecondUi("pre_bindPhone", function(node:cc.Node){
                            node.getComponent("pre_bindPhone").setJsonMsg("GameParamConf", json2);
                            node.getComponent("pre_bindPhone").initView();
                        }.bind(this));
                    }.bind(this));
                    return;
                }

                window["DD_LOG"].addWithMsg("dd_shop19","商城确认提现按钮")
                // let ticoin = Number(this.getCom("get_coin_edit", cc.EditBox).string - 0)
                let ticoin = this.ticoin
                if(window["net_ctr"].bankMsg)
                {
                    if(window["net_ctr"].bankMsg.name && window["net_ctr"].bankMsg.bankName && window["net_ctr"].bankMsg.cardNo){
                        window["adjust_ctr"].sendEvent("607khb");//提现
                        window["net_ctr"].askMsg(1047, {
                            type: 1,
                            value: Math.floor(ticoin),
                            params: JSON.stringify(window["net_ctr"].bankMsg)
                        });
                    }else{
                        window["AssetsUtil"].showSecondUi("pre_shopMsg");
                    }
                }
                else
                {
                    window["AssetsUtil"].showSecondUi("pre_shopMsg");
                }
                
            break;
            case "编辑信息":
                window["AssetsUtil"].showSecondUi("pre_shopMsg");
            break;
            
        }
    }
}
