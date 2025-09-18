// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import dansListView from "./list/dansListView";
import dansBaseComponent from "./dansBaseComponent";
import dansScrollViewCtr from "./dansScrollViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_dans_his extends dansBaseComponent {

    onEnable(): void {
        cc.game.on(3011+"", this.resBigLittleJoinHistory, this);//大小排行榜/
        window["net_ctr"].askMsg(3011, {
            type:2,
            param:"0"
        });
    }
    onDisable(): void {
        cc.game.off(3011+"", this.resBigLittleJoinHistory, this);//大小排行榜
    }
    resBigLittleJoinHistory(data:any){
        if(data.type != 2){
            return;
        }
        this.getCom("his_scr", dansListView).dataList = data.records;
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
        var _type = this.getDropName(data.betType);
        if(typeof(_type) == "string"){
            item.getChildByName("tz_type_lb").active = true;
            item.getChildByName("tz_type_lb").getComponent(cc.Label).string = window["config_ctr"].getLanguageMsg(_type);//投注类型
            item.getChildByName("type_list").active = false;
        }else{
            item.getChildByName("tz_type_lb").active = false;
            item.getChildByName("type_list").active = true;
            item.getChildByName("type_list").getComponent(dansScrollViewCtr).dataList = _type;//开奖结果
        }
        item.getChildByName("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.money);//投注金额
        item.getChildByName("result_list").getComponent(dansScrollViewCtr).dataList = _msg;//开奖结果
        let add = ""
        if(Number(data.winMoney) > 0){
            add = "+"
        }
        item.getChildByName("get_coin_lb").getComponent(cc.Label).string = add + window["Util"].numToRmb(data.winMoney);//获得金额
        item.getChildByName("sxf_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.fee);//手续费
    }
    flushResultItem(item:cc.Node, data:any, index:number){
        window["AssetsUtil"].loadBundleImg("game_dans_resources", "sz_" + data, item.getChildByName("result_img").getComponent(cc.Sprite));
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_dans10","关闭单双押注记录")
                window["AssetsUtil"].hideBundleUi("pre_dans_his");
            break;
        }
    }
}
