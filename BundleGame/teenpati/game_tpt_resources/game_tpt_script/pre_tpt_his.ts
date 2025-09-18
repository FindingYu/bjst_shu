/**
 *记录
 */

import tptBaseComponent from "./tptBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_tpt_his extends tptBaseComponent {

    @property(cc.Node)
    lhdown_item:cc.Node = null

    @property(cc.Node)
    content:cc.Node = null

    onEnable(): void {
        cc.game.on(2311+"", this.S2CRecordRoom, this);//大小排行榜/
        this.scheduleOnce(function(){
            
            window["net_ctr"].askMsg(2311, {
                gameType:1002,
                playType:0,
                page:0
            });
        }.bind(this),0.2)
    }
    onDisable(): void {
        cc.game.off(2311+"", this.S2CRecordRoom, this);//大小排行榜
    }
    S2CRecordRoom(data:any){
        if(data.gameType != 1002){
            return;
        }
        // this.getCom("rank_scr", lhListView).dataList = data.records;
        this.content.removeAllChildren()
        for (let index = 0; index < data.record.length; index++) {
            let itemdata = data.record[index];
            this.createItem(itemdata,index)
        }
    }

    createItem(data:any, index:number){
        let item = cc.instantiate(this.lhdown_item)
        item.active = true
        this.content.addChild(item)
        this.flushItem(item,data,index)
    }

    flushItem(item:cc.Node, data:any, index:number){
        // let _msg = data.result.split("_");
        

        item.getChildByName("id_lb").getComponent(cc.Label).string = data.roomId;//期数
        var _time = window["Util"].getTimeBySjc3(data.time-0);
        item.getChildByName("time_lb").getComponent(cc.Label).string = _time;//时间
        item.getChildByName("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(Number(data.costGold));//投注金额
        // item.getChildByName("result_lb").getComponent(cc.Label).string = (_num <= 10)?window["config_ctr"].getLanguageMsg("小"):window["config_ctr"].getLanguageMsg("大");//开奖结果
        let add = ""
        if(Number(data.winMoney) > 0){
            add = "+"
        }
        item.getChildByName("get_coin_lb").getComponent(cc.Label).string = add + window["Util"].numToRmb(Number(data.winGold));//获得金额
       

    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_tpt_his");
                console.log("关闭")
                this.node.active = false
            break;
        }
    }
}
