// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import pre_yxx_hitItem from "./pre_yxx_hitItem";
import yxxBaseComponent from "./yxxBaseComponent";
import yxxScrollViewCtr from "./yxxScrollViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_yxx_his extends yxxBaseComponent {
    @property(cc.Node)
    hit_item:cc.Node = null

    @property(cc.Node)
    content:cc.Node = null

    onEnable(): void {
        cc.game.on(3009+"", this.resBigLittleJoinHistory, this);//大小排行榜/
        window["net_ctr"].askMsg(3009, {
            type:2,
            param:"0"
        });
    }
    onDisable(): void {
        cc.game.off(3009+"", this.resBigLittleJoinHistory, this);//大小排行榜
    }
    resBigLittleJoinHistory(data:any){
        if(data.type != 2){
            return;
        }
        // this.getCom("his_scr", yxxListView).dataList = data.records;
        this.content.removeAllChildren()
        for (let index = 0; index < data.records.length; index++) {
            let element = data.records[index];
            this.createItem(element,index)
        }
        this.countPer(data);
    }

    createItem(data:any, index:number){
        let item = cc.instantiate(this.hit_item)
        item.getComponent(pre_yxx_hitItem).flushItem(data, index)
        item.active = true
        this.content.addChild(item)
    }

    //计算百分比
    countPer(data:any){
        var _perList = {};
        var _maxNum = data.records.length*3;
        for(let i in data.records){
            let _msg = data.records[i];
            let _resultList = _msg.result.split("_");
            if(!_perList[_resultList[0]]){
                _perList[_resultList[0]] = {
                    result: _resultList[0]-0,
                    num: 1
                };
            }else{
                _perList[_resultList[0]].num++;
            }
            if(!_perList[_resultList[1]]){
                _perList[_resultList[1]] = {
                    result: _resultList[1]-0,
                    num: 1
                };
            }else{
                _perList[_resultList[1]].num++;
            }
            if(!_perList[_resultList[2]]){
                _perList[_resultList[2]] = {
                    result: _resultList[2]-0,
                    num: 1
                };
            }else{
                _perList[_resultList[2]].num++;
            }
        }
        for(let j in _perList){
            let _msg = _perList[j];
            this.setString(j + "_per_lb", this.getDropName(_msg.result) + "(" + (100*_msg.num/_maxNum).toFixed(1) + "%)");
        }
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
    flushItem(item:cc.Node, data:any, index:number){
        let _msg = data.result.split("_");

        item.getChildByName("id_lb").getComponent(cc.Label).string = data.period;//期数
        var _time = window["Util"].getTimeBySjc2(data.time-0);
        var _timeList = _time.split(" ");
        item.getChildByName("time_lb").getComponent(cc.Label).string = _timeList[0] + "\n" + _timeList[1];//时间
        item.getChildByName("tz_type_lb").getComponent(yxxScrollViewCtr).dataList = [this.getDropName(data.betType)];//投注类型

        item.getChildByName("tz_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.money);//投注金额
        var _resultList = [this.getDropName(_msg[0]-0), this.getDropName(_msg[1]-0), this.getDropName(_msg[2]-0)];
        item.getChildByName("result_lb").getComponent(yxxScrollViewCtr).dataList = _resultList;//开奖结果
        let add = ""
        if(Number(data.winMoney) > 0){
            add = "+"
        }
        item.getChildByName("get_coin_lb").getComponent(cc.Label).string = add + window["Util"].numToRmb(data.winMoney);//获得金额
        item.getChildByName("sxf_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.fee);//手续费
    }
    flushResultItem(item:cc.Node, data:any, index:number){
        window["AssetsUtil"].loadBundleImg("game_yxx_resources", data, item.getComponent(cc.Sprite));
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_yxx8","关闭鱼虾蟹押注记录")
                window["AssetsUtil"].hideBundleUi("pre_yxx_his");
            break;
        }
    }
}
