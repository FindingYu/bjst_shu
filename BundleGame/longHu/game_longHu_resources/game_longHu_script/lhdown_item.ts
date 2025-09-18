// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import lhBaseComponent from "./lhBaseComponent";
import card_ctr from "./lhcard_ctr";
const {ccclass, property} = cc._decorator;

@ccclass
export default class lhdown_item extends lhBaseComponent {
    public flushItem(data:any, index:number){
        // let _msg = data.result.split("_");

        var _list = data.result.split("_");
        var _list1 = _list[0].split(";");
        var _list2 = _list[1].split(";");
        var _num1 = _list1[0]-0;
        var _index1 = _list1[1];
        var _num2 = _list2[0]-0;
        var _index2 = _list2[1];
        console.log("图片","lhpoker_num_" + _num1 + "02")
        // console.log(this.getNode("scard_num_img1"))
        console.log(index)
        
        this.getNode("card_node1").getComponent(card_ctr).updateCardData(_num1,_index1)
        this.getNode("card_node2").getComponent(card_ctr).updateCardData(_num2,_index2)


        this.getNode("id_lb").getComponent(cc.Label).string = data.period;//期数
        var _time = window["Util"].getTimeBySjc3(data.time-0);
        this.getNode("time_lb").getComponent(cc.Label).string = _time;//时间
        // this.getNode("tz_type_lb").getComponent(cc.Label).string = (data.betType == 101)?window["config_ctr"].getLanguageMsg("大"):window["config_ctr"].getLanguageMsg("小");//投注类型
        this.getNode("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.money);//投注金额
        // this.getNode("result_lb").getComponent(cc.Label).string = (_num <= 10)?window["config_ctr"].getLanguageMsg("小"):window["config_ctr"].getLanguageMsg("大");//开奖结果
        let add = ""
        if(Number(data.winMoney) > 0){
            add = "+"
        }
        this.getNode("get_coin_lb").getComponent(cc.Label).string = add + window["Util"].numToRmb(data.winMoney);//获得金额
        this.getNode("sxf_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.fee);//手续费



    }
}
