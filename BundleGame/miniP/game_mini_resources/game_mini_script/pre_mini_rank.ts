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
export default class pre_mini_rank extends miniBaseComponent {
    onLoad(): void {
        
    }
    onEnable(): void {
        cc.game.on(3012+"", this.resBigLittleRank, this);//大小排行榜
        this.askRank(2);
    }
    onDisable(): void {
        cc.game.off(3012+"", this.resBigLittleRank, this);//大小排行榜
    }
    /**
     * 
     * @param type 1: 赢金 2：彩金 3：投注
     */
    askRank(type:number){
        window["net_ctr"].askMsg(3012, {
            type:6,
            param: type + "_0"
        });
    }
    resBigLittleRank(data:any){
        if(data.type != 6){
            return;
        }
        this.getCom("rank_scr", miniListView).dataList = data.ranks;
    }
    getTypeName(type:number):string{
        var _typeName = "Không hợp lệ";
        switch(type){
            case 501:
                _typeName = "对子"
            break;
            case 502:
                _typeName = "两对"
            break;
            case 503:
                _typeName = "三条"
            break;
            case 504:
                _typeName = "顺子"
            break;
            case 505:
                _typeName = "同花"
            break;
            case 506:
                _typeName = "葫芦"
            break;
            case 507:
                _typeName = "四条"
            break;
            case 508:
                _typeName = "同花顺"
            break;
            case 509:
                _typeName = "皇家同花顺"
            break;
        }
        return _typeName;
    }
    flushRankItem(item:cc.Node, data:any, index:number){
        var _time = window["Util"].getTimeBySjc2(data.time-0);
        var _timeList = _time.split(" ");
        item.getChildByName("time_lb").getComponent(cc.Label).string = _timeList[0] + "\n" + _timeList[1];//时间
        //彩金
        item.getChildByName("cj_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.poolTotal.toNumber());
        //获奖人
        item.getChildByName("nick_lb").getComponent(cc.Label).string = data.nickName;
        //金额
        item.getChildByName("get_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.value.toNumber());

    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_mini5","关闭minipoker排行榜")
                window["AssetsUtil"].hideBundleUi("pre_mini_rank");
            break;
        }
    }
}
