/**
 *记录
 */

import lhBaseComponent from "./lhBaseComponent";
import card_ctr from "./lhcard_ctr";

import lhdown_item1 from "./lhdown_item";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_longHu_his extends lhBaseComponent {
    @property(cc.SpriteAtlas)
    touziSpriteAtlas:cc.SpriteAtlas = null

    @property(cc.Node)
    lhdown_item:cc.Node = null

    @property(cc.Node)
    content:cc.Node = null

    onEnable(): void {
        cc.game.on(3010+"", this.resBigLittleJoinHistory, this);//大小排行榜/
        this.scheduleOnce(function(){
            
            window["net_ctr"].askMsg(3010, {
                type:2,
                param:"0"
            });
        }.bind(this),0.2)
    }
    onDisable(): void {
        cc.game.off(3010+"", this.resBigLittleJoinHistory, this);//大小排行榜
    }
    resBigLittleJoinHistory(data:any){
        if(data.type != 2){
            return;
        }
        // this.getCom("rank_scr", lhListView).dataList = data.records;
        this.content.removeAllChildren()
        for (let index = 0; index < data.records.length; index++) {
            let itemdata = data.records[index];
            this.createItem(itemdata,index)
        }
    }

    createItem(data:any, index:number){
        let item = cc.instantiate(this.lhdown_item)
        item.getComponent(lhdown_item1).flushItem(data, index)
        item.active = true
        this.content.addChild(item)
    }

    flushItem(item:cc.Node, data:any, index:number){
        // let _msg = data.result.split("_");

        var _list = data.result.split("_");
        var _list1 = _list[0].split(";");
        var _list2 = _list[1].split(";");
        var _num1 = _list1[0]-0;
        var _index1 = _list1[1];
        var _num2 = _list2[0]-0;
        var _index2 = _list2[1];
        
        this.getNode("card_node1").getComponent(card_ctr).updateCardData(_num1,_index1)
        this.getNode("card_node2").getComponent(card_ctr).updateCardData(_num2,_index2)


        item.getChildByName("id_lb").getComponent(cc.Label).string = data.period;//期数
        var _time = window["Util"].getTimeBySjc3(data.time-0);
        item.getChildByName("time_lb").getComponent(cc.Label).string = _time;//时间
        // item.getChildByName("tz_type_lb").getComponent(cc.Label).string = (data.betType == 101)?window["config_ctr"].getLanguageMsg("大"):window["config_ctr"].getLanguageMsg("小");//投注类型
        item.getChildByName("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.money);//投注金额
        // item.getChildByName("result_lb").getComponent(cc.Label).string = (_num <= 10)?window["config_ctr"].getLanguageMsg("小"):window["config_ctr"].getLanguageMsg("大");//开奖结果
        let add = ""
        if(Number(data.winMoney) > 0){
            add = "+"
        }
        item.getChildByName("get_coin_lb").getComponent(cc.Label).string = add + window["Util"].numToRmb(data.winMoney);//获得金额
        item.getChildByName("sxf_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.fee);//手续费

    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_longhu11","关闭龙虎押注记录按钮")
                window["AssetsUtil"].hideBundleUi("pre_longHu_his");
            break;
        }
    }
}
