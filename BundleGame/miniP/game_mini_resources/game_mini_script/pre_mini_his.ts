// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import miniListView from "./list/miniListView";
import miniBaseComponent from "./miniBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_mini_his extends miniBaseComponent {
    onEnable(): void {
        cc.game.on(3012+"", this.resBigLittleJoinHistory, this);//大小排行榜/
        window["net_ctr"].askMsg(3012, {
            type:3,
            param:"0"
        });
    }
    onDisable(): void {
        cc.game.off(3012+"", this.resBigLittleJoinHistory, this);//大小排行榜
    }
    //拆分投注记录
    fixHisList(list:any){
        var _list = [];
        for(let i in list){
            let _msg = list[i];
            var _bigNum = 0;
            _msg.BigCurrency.forEach((value , key) =>{
                _bigNum += value.Num;
            });
            var _smallNum = 0;
            _msg.LittleCurrency.forEach((value , key) =>{
                _smallNum += value.Num;
            });
            if(_bigNum){
                _list.push({
                    ID: (_msg.ID + "").substring(3,12),
                    OpenTime: _msg.OpenTime,
                    coin: _bigNum,
                    type: "大",
                    Result: (_msg.Result == 0)?"大":"小",
                    win: (_msg.Result == 0)?_msg.WinCurrency:0,
                    Commission: (_msg.Result == 0)?_msg.Commission:0
                });
            }
            if(_smallNum){
                _list.push({
                    ID: (_msg.ID + "").substring(3,12),
                    OpenTime: _msg.OpenTime,
                    coin: _smallNum,
                    type: "小",
                    Result: (_msg.Result == 0)?"大":"小",
                    win: (_msg.Result == 1)?_msg.WinCurrency:0,
                    Commission: (_msg.Result == 1)?_msg.Commission:0
                });
            }
        }
        return _list;
    }
    resBigLittleJoinHistory(data:any){
        if(data.type != 3){
            return;
        }
        this.getCom("rank_scr", miniListView).dataList = data.records;
    }

    flushItem(item:cc.Node, data:any, index:number){
        let _msg = data.result.split("_");
        var _numStr = "";
        for(let i in _msg){
            _numStr += _msg[i]+ " ";
        }
        var _time = window["Util"].getTimeBySjc2(data.time-0);
        var _timeList = _time.split(" ");
        item.getChildByName("time_lb").getComponent(cc.Label).string = _timeList[0] + "\n" + _timeList[1];//时间

        item.getChildByName("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.money);//投注金额
        // item.getChildByName("result_lb").getComponent(cc.Label).string = _numStr;//开奖结果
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
                window["DD_LOG"].addWithMsg("dd_mini4","关闭minipoker记录")
                window["AssetsUtil"].hideBundleUi("pre_mini_his");
            break;
        }
    }
}
