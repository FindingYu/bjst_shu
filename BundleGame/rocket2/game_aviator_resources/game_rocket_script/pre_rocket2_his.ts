// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import rockeyListView from "./list/rocket2ListView";
import rocketBaseComponent from "./rocket2BaseComponent";
import rocketScrollViewCtr from "./rocket2ScrollViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_rocket_his extends rocketBaseComponent {

    onEnable(): void {
        cc.game.on(3016+"", this.resBigLittleJoinHistory, this);//大小排行榜/
        window["net_ctr"].askMsg(3016, {
            type:12,
            param:"0"
        });
    }
    onDisable(): void {
        cc.game.off(3016+"", this.resBigLittleJoinHistory, this);//大小排行榜
    }
    resBigLittleJoinHistory(data:any){
        if(data.type != 12){
            return;
        }
        this.getCom("his_scr", rockeyListView).dataList = data.record;
    }
    //获取投注结果
    getDropName(dropId:number){
        switch(dropId){
            case 402:
                return "奇数";
            break;
            case 401:
                return "偶数";//偶数
            break;
            case 411:
                // return "红0";
                return [2, 2, 2, 2];
            break;
            case 412:
                // return "白4";
                return [1, 1, 1, 1];
            break;
            case 413:
                // return "白3";
                return [1, 2, 2, 2];
            break;
            case 414:
                // return "白3";
                return [2, 1, 1, 1];
            break;
        }
    }
    flushItem(item:cc.Node, data:any, index:number){
        let _msg = data.result.split("_");

        item.getChildByName("id_lb").getComponent(cc.Label).string = data.period;//期数
        var _time = window["Util"].getTimeBySjc2(data.time-0);
        var _timeList = _time.split(" ");
        item.getChildByName("time_lb").getComponent(cc.Label).string = _timeList[0] + "\n" + _timeList[1];//时间
        
        item.getChildByName("tz_bet_lb").getComponent(cc.Label).string = data.result
        item.getChildByName("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.money);//投注金额
        let add = ""
        if(Number(data.winMoney) > 0){
            add = "+"
        }
        item.getChildByName("get_coin_lb").getComponent(cc.Label).string = add + window["Util"].numToRmb(data.winMoney);//获得金额
        item.getChildByName("cashBg").active = Number(data.winMoney) > 0
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_dans10","关闭单双押注记录")
                window["AssetsUtil"].hideBundleUi("pre_rocket2_his");
            break;
        }
    }
}
