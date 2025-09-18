/**
 *记录
 */

import betBaseComponent from "./yxxBaseComponent";
import yxxScrollViewCtr from "./yxxScrollViewCtr";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_yxx_hitItem extends betBaseComponent {

    public flushItem(data:any, index:number){
        let _msg = data.result.split("_");

        this.getNode("id_lb").getComponent(cc.Label).string = data.period;//期数
        var _time = window["Util"].getTimeBySjc2(data.time-0);
        var _timeList = _time.split(" ");
        this.getNode("time_lb").getComponent(cc.Label).string = _timeList[0] + "\n" + _timeList[1];//时间
        this.getNode("tz_type_lb").getComponent(yxxScrollViewCtr).dataList = [this.getDropName(data.betType)];//投注类型

        this.getNode("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.money);//投注金额
        var _resultList = [this.getDropName(_msg[0]-0), this.getDropName(_msg[1]-0), this.getDropName(_msg[2]-0)];
        this.getNode("result_lb").getComponent(yxxScrollViewCtr).dataList = _resultList;//开奖结果
        
        let add = ""
        if(Number(data.winMoney) > 0){
            add = "+"
        }
        this.getNode("get_coin_lb").getComponent(cc.Label).string = add + window["Util"].numToRmb(data.winMoney);//获得金额
        this.getNode("sxf_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.fee);//手续费
    }

    //获取投注结果
    getDropName(dropId:number){
        switch(dropId){
            case 201:
                return "l葫芦";
            break;
            case 202:
                return "l蟹";
            break;
            case 203:
                return "l鱼";
            break;
            case 204:
                return "l虾";
            break;
            case 205:
                return "l鸡";
            break;
            case 206:
                return "l鹿";
            break;
        }
    }

    flushResultItem(item:cc.Node, data:any, index:number){
        // console.log(data)
        window["AssetsUtil"].loadBundleImg("game_yxx_resources", data, item.getComponent(cc.Sprite));
    }
}
