


import miniBaseComponent from "./miniBaseComponent";
import miniScrollViewCtr from "./miniScrollViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class card_scroll extends miniBaseComponent {

    @property({
        displayName:"递增量",
        tooltip:"每次移动增加量"
    })
    addNum = 30;
    @property({
        displayName:"最大子项",
        tooltip:"最大子项"
    })
    maxNum = 5;

    starPos = cc.v2(0, 0);

    onLoad(): void {
        this.starPos = cc.v2(this.node.x, this.node.y);
    }
    playScrollView(cardMsg:any, callFunc:Function|null = null, quickFlag:boolean = false){
        //初始化卡牌位置
        this.node.x = this.starPos.x;
        this.node.y = this.starPos.y;
        var _maxY = this.node.y - this.node.height + Math.abs(this.node.y*2);
        // 刷新卡牌图片
        this.flushCardMsg(this.maxNum, cardMsg);
        //转动
        this.unscheduleAllCallbacks();
        this.schedule(function(){
            this.node.y -= (this.addNum + window["Util"].symbolRandomNum(0, Math.ceil(this.addNum/4)));
            if(this.node.y <= _maxY){
                this.playMoveToAc(this.node, cc.v2(this.node.x, _maxY), 1500);
                //转动结束
                this.flushCardMsg(0, cardMsg);
                if(callFunc){
                    callFunc();
                }
                this.unscheduleAllCallbacks();
            }
        }.bind(this), quickFlag?0.01:0.015);
    }
    flushCardMsg(index:number = 5, cardMsg:any){
        var item = this.node.getComponent(miniScrollViewCtr).getItemByIndex(index);
        var _list = cardMsg.split(";");
        var _num = _list[0];
        if(_num == 14){
            _num = 1;
        }
        var _index = _list[1];
        if(_index > 2){
            window["AssetsUtil"].loadBundleImg("game_mini_resources", "poker_num_" + _num + "01", item.getChildByName("card_num_img").getComponent(cc.Sprite));
        }else{
            window["AssetsUtil"].loadBundleImg("game_mini_resources", "poker_num_" + _num + "02", item.getChildByName("card_num_img").getComponent(cc.Sprite));
        }
        window["AssetsUtil"].loadBundleImg("game_mini_resources", "poker_index_b" + _index, item.getChildByName("card_index_img").getComponent(cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_mini_resources", "poker_index_s" + _index, item.getChildByName("scard_index_img").getComponent(cc.Sprite));
    }
}
