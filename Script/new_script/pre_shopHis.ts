// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import anyListView from "../../common/ui_extend/listView/anyListView";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_shopHis extends BaseComponent {
    type:number = 1;
    onEnable(): void {
        cc.game.on("2305", this.resHis, this);
        
        // this.getCom("toggle1", cc.Toggle).isChecked = true;
    }
    onDisable(): void {
        cc.game.off("2305", this.resHis, this);
    }

    typeNameDic = {}
    onLoad(): void {
        window["net_ctr"].loadJson("ShopConf", function(json:any){
            console.log("商店配置 ", json);
            var _list = [];
            for(let i in json){
                let _msg = json[i];
                this.typeNameDic[String(_msg.type)] = _msg.typeName
            }
        }.bind(this));
    }


    // 1充值记录 2提现记录
    updateData(type:number){
        this.type = type

        window["net_ctr"].askMsg(2305, {
            type: this.type
        });

        if(type == 1){
            // this.getNode("chongbg").active = true
            this.getNode("chongtip").active = true
            // this.getNode("tibg").active = false
            this.getNode("titip").active = false
        }else{
            // this.getNode("chongbg").active = false
            this.getNode("chongtip").active = false
            // this.getNode("tibg").active = true
            this.getNode("titip").active = true
        }   
    }
    
    dataList = null
    resHis(data:any){
        this.type = data.type;
        if(data.type == 1){
            this.dataList = data.orders
            this.getCom("hisListView", anyListView).dataList = data.orders;
        }else{
            this.dataList = data.exchanges
            this.getCom("hisListView", anyListView).dataList = data.exchanges;
        }
        
    }

    getTdNameByType(type:number){
        var _msg = this.typeNameDic[String(type)]
        if(!_msg){
            _msg = ""
        }
        return _msg;
    }
    getProName(state:number){
        var _pro = ["正在处理", "成功", "审核中", "失败"][state];
        if(!_pro){
            _pro = "失败";
        }
        _pro = window["config_ctr"].getLanguageMsg(_pro);
        return _pro;
    }
    flushItem(item:cc.Node, data:any, index:number){
        item.getChildByName("indexlb").getComponent(cc.Label).string = String(index)
        if(this.type == 1){//充值
            var _time = window["Util"].getTimeBySjc(data.createTime.toNumber());
            var _td = this.getTdNameByType(data.type);
            // var _str = window["config_ctr"].getLanguageMsg("通过") + " (" + _td + ") "
            //              + window["config_ctr"].getLanguageMsg("充值") + " " + window["Util"].numToRmb(data.payNum) + " "
            //              + window["config_ctr"].getLanguageMsg("获得") + " " + window["Util"].numToRmb(data.rewardNum) + " "
            //              + window["config_ctr"].getLanguageMsg("金币")
            // item.getComponent(cc.Label).string = _time + " " + _str;

            var _curTime = new Date().getTime();
            let state_str = window["config_ctr"].getNetLanguageMsg("histip0")
            if(data.state == 1){
                state_str = window["config_ctr"].getNetLanguageMsg("histip0")
            }else{
                state_str = window["config_ctr"].getNetLanguageMsg("histip1")
            }

            item.getChildByName("lb6").getComponent(cc.Label).string = ""
            item.getChildByName("lb7").getComponent(cc.Label).string = ""
            item.getChildByName("lb8").getComponent(cc.Label).string = ""
            item.getChildByName("lb9").getComponent(cc.Label).string = ""

            item.getChildByName("lb1").getComponent(cc.Label).string = _time
            item.getChildByName("lb2").getComponent(cc.Label).string = "₹" + window["net_ctr"].getCoinStrByNum(data.payNum)
            // item.getChildByName("lb3").getComponent(cc.Label).string = _td
            item.getChildByName("lb4").getComponent(cc.Label).string =  data.transId
            item.getChildByName("lb5").getComponent(cc.Label).string = state_str

        }else{

            item.getChildByName("lb1").getComponent(cc.Label).string = ""
            item.getChildByName("lb2").getComponent(cc.Label).string = ""
            item.getChildByName("lb3").getComponent(cc.Label).string = ""
            item.getChildByName("lb4").getComponent(cc.Label).string = ""
            item.getChildByName("lb5").getComponent(cc.Label).string = ""


            var _time = window["Util"].getTimeBySjc(data.createTime.toNumber());
            var _len = data.transId.length;
            // var _pro = this.getProName(data.state);
            // var _str = window["config_ctr"].getLanguageMsg("订单号:") + data.transId.slice(_len-11, _len) + " "
            //              + window["config_ctr"].getLanguageMsg("扣除金币") + " " + window["Util"].numToRmb(data.payNum) + " "
            //              + window["config_ctr"].getLanguageMsg("提取") + " " + window["Util"].numToRmb(data.rewardNum) + "  " + _pro;
            // item.getComponent(cc.Label).string = _time + " " + _str;


            item.getChildByName("lb6").getComponent(cc.Label).string = _time
            item.getChildByName("lb7").getComponent(cc.Label).string = window["Util"].numToRmb(data.rewardNum)
            // item.getChildByName("lb8").getComponent(cc.Label).string = data.message
            item.getChildByName("lb9").getComponent(cc.Label).string = data.transId.slice(_len-11, _len)
            if(data.state == 1){
                item.getChildByName("lb8").getComponent(cc.Label).string = " Withdrawal successful"
            }else if(data.state == -1){
                item.getChildByName("lb8").getComponent(cc.Label).string = "Withdrawal failed"
            }else{
                item.getChildByName("lb8").getComponent(cc.Label).string = "Under review"
            }
        }
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_shop1","关闭充值记录")
                window["AssetsUtil"].hideSecondUi("pre_shopHis");
            break;
            case "充值记录": // 类型 1-充值 2-兑换
                window["DD_LOG"].addWithMsg("dd_shop2","打开充值记录")
                window["net_ctr"].askMsg(2305, {
                    type: 1
                });
            break;
            case "提现记录":
                window["DD_LOG"].addWithMsg("dd_shop3","打开提现记录")
                window["net_ctr"].askMsg(2305, {
                    type: 2
                });
            break;
            case "复制":
                // window["Util"].copyStr(this.getCom("id_lb", cc.Label).string);
            break
            case "查看记录":
                if(this.type == 1){
                    return
                }
                let item = event.getCurrentTarget()
                let index = item.getChildByName("indexlb").getComponent(cc.Label).string
                
                let itemData  = this.dataList[index]
                console.log("点击:",itemData)
                if (itemData.state == 1){
                    window["AssetsUtil"].showSecondUi("pre_tixian_tip",function(ite:cc.Node){
                        ite.getComponent("pre_tixian_tip").updateData(itemData)
                        ite.getComponent("pre_tixian_tip").hideTip()
                        
                    }.bind(this));
                }
                
            break;
        }
    }
}
