/**
 *记录
 */

import betBaseComponent from "./betBaseComponent";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_bet_downitem extends betBaseComponent {
    @property(cc.SpriteAtlas)
    touziSpriteAtlas:cc.SpriteAtlas = null

    public flushItem(data:any, index:number){
        // let _msg = data.result.split("_");

        let _msg = data.result.split("_");
        var tou1 = _msg[0];
        var tou2 = _msg[1];

        this.getNode("id_lb").getComponent(cc.Label).string = data.period;//期数
        var _time = window["Util"].getTimeBySjc3(data.time-0);
        this.getNode("time_lb").getComponent(cc.Label).string = _time;//时间
        
                    
        if(data.betType == 701)
        {
            this.getNode("tz_type_lb").getComponent(cc.Label).string = window["config_ctr"].getLanguageMsg("小")
        }else if(data.betType == 702)
        {
            this.getNode("tz_type_lb").getComponent(cc.Label).string = window["config_ctr"].getLanguageMsg("大")
        }else{
            this.getNode("tz_type_lb").getComponent(cc.Label).string = "Hòa"
        }
        
        this.getNode("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.money);//投注金额
        let add = ""
        if(Number(data.winMoney) > 0){
            add = "+"
        }
        this.getNode("get_coin_lb").getComponent(cc.Label).string = add + window["Util"].numToRmb(data.winMoney);//获得金额
        this.getNode("sxf_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.fee);//手续费

        this.touziSpriteAtlas.getSpriteFrames().forEach(element => {

            if(element.name == "Jg_0" + String(tou1)){
                this.getNode("touzi").getComponent(cc.Sprite).spriteFrame = element
            }

            if(element.name == "Jg_0" + String(tou2)){
                this.getNode("touzi1").getComponent(cc.Sprite).spriteFrame = element
            }
        });

    }
}
