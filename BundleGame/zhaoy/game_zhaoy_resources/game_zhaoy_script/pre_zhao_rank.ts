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
export default class pre_zhao_rank extends zhaoBaseComponent {
    onLoad(): void {
        
    }
    onEnable(): void {
        cc.game.on(3013+"", this.resBigLittleRank, this);//大小排行榜
        this.askRank(2);
    }
    onDisable(): void {
        cc.game.off(3013+"", this.resBigLittleRank, this);//大小排行榜
    }
    /**
     * 
     * @param type 1: 赢金 2：彩金 3：投注
     */
    askRank(type:number){
        window["net_ctr"].askMsg(3013, {
            type:6,
            param: type + "_0"
        });
    }
    resBigLittleRank(data:any){
        if(data.type != 6){
            return;
        }
        this.getCom("rank_scr", zhaoListView).dataList = data.ranks;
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
                window["DD_LOG"].addWithMsg("dd_zhaoy14","关闭赵云排行榜按钮")
                window["AssetsUtil"].hideBundleUi("pre_zhao_rank");
            break;
        }
    }
}
