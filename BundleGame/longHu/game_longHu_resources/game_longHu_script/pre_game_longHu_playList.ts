/**
 * 聊天
 */

import lhBaseComponent from "./lhBaseComponent";
import lhScrollViewCtr from "./lhScrollViewCtr";
import lhtimeLabel from "./lhtimeLabel";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_game_longHu_playList extends lhBaseComponent {

    onEnable(): void {
        window["net_ctr"].askMsg(3010, {
            type:8,
            param: ""
        });
        cc.game.on(3010 + "", this.resPlayList, this);//游戏逻辑处理
    }
    onDisable(): void {
        cc.game.off(3010 + "", this.resPlayList, this);//游戏逻辑处理
    }
    resPlayList(data:any){
        if(data.type == 8){
            this.initView(data.playerInfo);
        }
    }
    initView(playList:any){
        this.getCom("play_view", lhScrollViewCtr).dataList = playList;
    }
    flushTalkItem(item:cc.Node, data:any, index:number){
        item.getChildByName("nick_lb").getComponent(cc.Label).string = data.player.name;
        item.getChildByName("coin_lb").getComponent(cc.Label).string = "$" + window["Util"].simpleNum(data.gold.toNumber());
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + data.player.icon, item.getChildByName("head_img").getComponent(cc.Sprite));
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideBundleUi("pre_game_longHu_playList");
            break;

        }
    }
}
