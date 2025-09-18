/**
 *记录
 */

import betBaseComponent from "./betBaseComponent";

import pre_bet_downitem from "./pre_bet_downitem";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_bet_his extends betBaseComponent {
    @property(cc.SpriteAtlas)
    touziSpriteAtlas:cc.SpriteAtlas = null

    @property(cc.Node)
    item:cc.Node = null

    @property(cc.Node)
    content1:cc.Node = null

    onEnable(): void {
        cc.game.on(3014+"", this.resBigLittleJoinHistory, this);//大小排行榜/
        this.scheduleOnce(function(){
            window["net_ctr"].askMsg(3014, {
                type:2,
                param:"0"
            });
        }.bind(this),0.2)
    }
    onDisable(): void {
        cc.game.off(3014+"", this.resBigLittleJoinHistory, this);//大小排行榜
    }
    resBigLittleJoinHistory(data:any){
        if(data.type != 2){
            return;
        }
        // this.getCom("rank_scr", sbListView).dataList = data.records;
        console.log(this.item)
        this.getNode("content1").removeAllChildren()
        for (let index = 0; index < data.records.length; index++) {
            let element = data.records[index];
            this.createItem(element,index)
        }
    }

    createItem(data:any, index:number){
        let item = cc.instantiate(this.item)
        item.getComponent(pre_bet_downitem).flushItem(data, index)
        item.active = true
        this.getNode("content1").addChild(item)
    }

    flushItem(item:cc.Node, data:any, index:number){
        let _msg = data.result.split("_");
        var tou1 = _msg[0];
        var tou2 = _msg[1];

        item.getChildByName("id_lb").getComponent(cc.Label).string = data.period;//期数
        var _time = window["Util"].getTimeBySjc3(data.time-0);
        item.getChildByName("time_lb").getComponent(cc.Label).string = _time;//时间
        
                    
        if(data.betType == 701)
        {
            item.getChildByName("tz_type_lb").getComponent(cc.Label).string = window["config_ctr"].getLanguageMsg("小")
        }else if(data.betType == 702)
        {
            item.getChildByName("tz_type_lb").getComponent(cc.Label).string = window["config_ctr"].getLanguageMsg("大")
        }else{
            item.getChildByName("tz_type_lb").getComponent(cc.Label).string = "Hòa"
        }
        
        item.getChildByName("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.money);//投注金额
        let add = ""
        if(Number(data.winMoney) > 0){
            add = "+"
        }
        item.getChildByName("get_coin_lb").getComponent(cc.Label).string = add + window["Util"].numToRmb(data.winMoney);//获得金额
        item.getChildByName("sxf_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.fee);//手续费

        this.touziSpriteAtlas.getSpriteFrames().forEach(element => {

            if(element.name == "Jg_0" + String(tou1)){
                this.getNode("touzi").getComponent(cc.Sprite).spriteFrame = element
            }

            if(element.name == "Jg_0" + String(tou2)){
                this.getNode("touzi1").getComponent(cc.Sprite).spriteFrame = element
            }
        });
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_betdx7","关闭水浒押注记录")
                this.node.active = false
            break;
        }
    }
}
