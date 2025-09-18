/**
 *记录
 */

import gameBaseComponent from "./gameBaseComponent";
import sbListView from "./list/sbListView";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_sb_his extends gameBaseComponent {

    onEnable(): void {
        cc.game.on(3008+"", this.resBigLittleJoinHistory, this);//大小排行榜/
        window["net_ctr"].askMsg(3008, {
            type:2,
            param:"0"
        });
    }
    onDisable(): void {
        cc.game.off(3008+"", this.resBigLittleJoinHistory, this);//大小排行榜
    }
    resBigLittleJoinHistory(data:any){
        if(data.type != 2){
            return;
        }
        this.getCom("rank_scr", sbListView).dataList = data.records;
    }

    flushItem(item:cc.Node, data:any, index:number){
        let _msg = data.result.split("_");
        var _num = (_msg[0]-0) + (_msg[1]-0) + (_msg[2]-0);

        item.getChildByName("id_lb").getComponent(cc.Label).string = data.period;//期数
        var _time = window["Util"].getTimeBySjc3(data.time-0);
        item.getChildByName("time_lb").getComponent(cc.Label).string = _time;//时间
        item.getChildByName("tz_type_lb").getComponent(cc.Label).string = (data.betType == 101)?window["config_ctr"].getLanguageMsg("大"):window["config_ctr"].getLanguageMsg("小");//投注类型
        item.getChildByName("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.money);//投注金额
        item.getChildByName("result_lb").getComponent(cc.Label).string = (_num <= 10)?window["config_ctr"].getLanguageMsg("小"):window["config_ctr"].getLanguageMsg("大");//开奖结果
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
                window["DD_LOG"].addWithMsg("dd_smallbig9","关闭大小押注记录")
                window["AssetsUtil"].hideBundleUi("pre_sb_his");
            break;
        }
    }
}
