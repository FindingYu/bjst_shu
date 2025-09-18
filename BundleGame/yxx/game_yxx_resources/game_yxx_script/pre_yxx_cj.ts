// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import yxxListView from "./list/yxxListView";
import yxxBaseComponent from "./yxxBaseComponent";
import yxxScrollViewCtr from "./yxxScrollViewCtr";
import pre_yxx_cjitem from "./pre_yxx_cjitem";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_yxx_cj extends yxxBaseComponent {
    @property(cc.Node)
    cj_item:cc.Node = null

    @property(cc.Node)
    content:cc.Node = null

    onEnable(): void {
        cc.game.on(3009+"", this.resBigLittleJoinHistory, this);//大小排行榜/
        window["net_ctr"].askMsg(3009, {
            type:6,
            param: 2 + "_0"
        });

        
    }
    onDisable(): void {
        cc.game.off(3009+"", this.resBigLittleJoinHistory, this);//大小排行榜
    }
    resBigLittleJoinHistory(data:any){
        if(data.type != 6){
            return;
        }
        var _fixList = {};
        for(let i in data.ranks){
            let _msg = data.ranks[i];
            if(!_fixList[_msg.period]){
                _fixList[_msg.period] = [];
            }
            _fixList[_msg.period].push(_msg);
        }
        for(let j in _fixList){
            let _listMsg = _fixList[j];
            window["Util"].sortObj(_listMsg, "value");
        }
        let _scrollList = [];
        for(let k in _fixList){
            let _list = _fixList[k];
            for(let d in _list){
                _scrollList.push(_list[d]);
            }
            
        }
        // this.getCom("his_scr", yxxListView).dataList = _scrollList;
        this.content.removeAllChildren()
        for (let index = 0; index < _scrollList.length; index++) {
            let element = _scrollList[index];
            this.createItem(element,index)
            
        }
        this.countPer(data);
    }
    //计算百分比
    countPer(data:any){
        //同一期去重
        var deleList = {};
        for(let j in data.ranks){
            let _rankMsg = data.ranks[j];
            deleList[_rankMsg.period] = _rankMsg;
        }
        var _perList = {};
        var _maxNum = 0;
        for(let i in deleList){
            _maxNum++;
            let _msg = deleList[i];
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
        _maxNum = _maxNum*3;
        for(let j in _perList){
            let _msg = _perList[j];
            this.setString(j + "_per_lb", (100*_msg.num/_maxNum).toFixed(2) + "%");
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

    createItem(data:any, index:number){
        let item = cc.instantiate(this.cj_item)
        item.getComponent(pre_yxx_cjitem).flushItem(data, index)
        item.active = true
        this.content.addChild(item)
    }

    flushItem(item:cc.Node, data:any, index:number){
        let _msg = data.result.split("_");

        item.getChildByName("id_lb").getComponent(cc.Label).string = data.period;//期数
        var _time = window["Util"].getTimeBySjc2(data.time-0);
        var _timeList = _time.split(" ");
        item.getChildByName("time_lb").getComponent(cc.Label).string = _timeList[0] + "\n" + _timeList[1];//时间
        // 奖项
        var _resultList = [this.getDropName(_msg[0]-0), this.getDropName(_msg[1]-0), this.getDropName(_msg[2]-0)];
        item.getChildByName("result_lb").getComponent(yxxScrollViewCtr).dataList = _resultList;//开奖结果
        //彩金
        item.getChildByName("cj_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.poolTotal.toNumber());
        //获奖人
        item.getChildByName("nick_lb").getComponent(cc.Label).string = data.nickName;
        //金额
        item.getChildByName("get_coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.value.toNumber());

    }
    flushResultItem(item:cc.Node, data:any, index:number){
        window["AssetsUtil"].loadBundleImg("game_yxx_resources", data, item.getComponent(cc.Sprite));
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideBundleUi("pre_yxx_cj");
            break;
        }
    }
}
