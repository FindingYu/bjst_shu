/**
 * 排行榜
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import anyListView from "../../common/ui_extend/listView/anyListView";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_rank extends BaseComponent {
    onEnable(): void {
        cc.game.on("2303", this.resDayRank, this);
        this.getCom("toggle1", cc.Toggle).isChecked = true;
        this.scheduleOnce(function(){
            this.askRank(0);
        }.bind(this),0.2)
        
    }
    onDisable(): void {
        cc.game.off("2303", this.resDayRank, this);
    }
    askRank(type:number = 1){
        let data = {
            type : 1,
            mode : type
        }
        window["net_ctr"].askMsg(2303,data);
    }
    resDayRank(data:any){
        this.flushView(data.ranks);
    }
    //清空前三名信息
    clearThreeMsg(){
    }
    flushView(list:any = null){
        // this.clearThreeMsg();
        this.getCom("ranListView", anyListView).dataList = list;
        // var _num = 1;
        // for(let i in list){
        //     let _msg = list[i];
        //     let _rank = this.getNode("rank_node_" + _num);
        //     _rank.getChildByName("head_node").active = true;
        //     //加载头像
        //     let _headImg = _rank.getChildByName("head_node").getChildByName("head_msk").getChildByName("head_img");
        //     // if(_msg.player.vip > 0){
        //     //     console.log("修改VIP头像框")
        //     //     window["AssetsUtil"].setSpriteFrame("V" + String(_msg.player.vip), _rank.getChildByName("head_bg").getComponent(cc.Sprite));
        //     // }
        //     window["AssetsUtil"].setSpriteFrame("head_" + _msg.playerIcon.icon, _headImg.getComponent(cc.Sprite));
        //     _rank.getChildByName("name_lb").getComponent(cc.Label).string = _msg.playerIcon.name;
        //     _rank.getChildByName("coin_lb").getComponent(cc.Label).string = window["config_ctr"].getLanguageMsg("金币：") + window["Util"].numToRmb(_msg.score.toNumber());
        //     _num++;
        // }
    }
    flushRankItem(item:cc.Node, data:any, index:number){
        item.getChildByName("lv1").active = false
        item.getChildByName("lv2").active = false
        item.getChildByName("lv3").active = false

        item.getChildByName("heng1").active = false
        item.getChildByName("heng2").active = false
        item.getChildByName("heng3").active = false

        if(index < 3)
        {
            item.getChildByName("lv" + String(index + 1)).active = true
            item.getChildByName("heng" + String(index + 1)).active = true
        }



        item.getChildByName("rank_lb").getComponent(cc.Label).string = (index + 1)+"";
        item.getChildByName("nick_lb").getComponent(cc.Label).string = data.playerIcon.name;
        item.getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.score.toNumber());
        let _headImg = item.getChildByName("head_node").getChildByName("head_msk").getChildByName("head_img");
        window["AssetsUtil"].setSpriteFrame("head_" + data.playerIcon.icon, _headImg.getComponent(cc.Sprite));
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideSecondUi("pre_rank");
            break;
            case "今日榜":
                this.askRank(0);
            break;
            case "昨日榜":
                this.askRank(1);
            break;
        }
    }

}
