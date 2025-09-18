// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import zhaoListView from "./list/zhaoListView";
import zhaoBaseComponent from "./zhaoBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_zhao_his extends zhaoBaseComponent {
    onEnable(): void {
        cc.game.on(3013+"", this.resBigLittleJoinHistory, this);//大小排行榜/
        window["net_ctr"].askMsg(3013, {
            type:3,
            param:"0"
        });
    }
    onDisable(): void {
        cc.game.off(3013+"", this.resBigLittleJoinHistory, this);//大小排行榜
    }
    resBigLittleJoinHistory(data:any){
        if(data.type != 3){
            return;
        }
        this.getCom("rank_scr", zhaoListView).dataList = data.records;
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
                window["DD_LOG"].addWithMsg("dd_zhaoy13","关闭赵云押注记录按钮")
                window["AssetsUtil"].hideBundleUi("pre_zhao_his");
            break;
        }
    }
}
