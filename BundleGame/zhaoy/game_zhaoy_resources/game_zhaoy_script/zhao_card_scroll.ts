


import zhaoBaseComponent from "./zhaoBaseComponent";
import zhaoScrollViewCtr from "./zhaoScrollViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class zhao_card_scroll extends zhaoBaseComponent {

    @property({
        displayName:"递增量",
        tooltip:"每次移动增加量"
    })
    addNum = 30;
    @property({
        displayName:"子项高度",
        tooltip:"子项高度"
    })
    itemHeight = 150;
    @property({
        displayName:"最大子项",
        tooltip:"最大子项"
    })
    maxNum = 15;

    starPos = cc.v2(0, 0);

    onLoad(): void {
        this.starPos = cc.v2(this.node.x, this.node.y);
        
    }
    onDisable(): void {
        this.unscheduleAllCallbacks();
    }
    playScrollView(cardMsg:any, callFunc:Function|null = null){
        console.log("开奖 ", cardMsg);
        //初始化卡牌位置
        this.node.x = this.starPos.x;
        this.node.y = this.starPos.y;
        var _maxY = this.node.y - this.node.height + (3*this.itemHeight);

        // var item3 = this.node.getComponent(zhaoScrollViewCtr).getItemByIndex(3);
        // var item4 = this.node.getComponent(zhaoScrollViewCtr).getItemByIndex(4);
        // var item5 = this.node.getComponent(zhaoScrollViewCtr).getItemByIndex(5);
        // item3.active = true
        // item4.active = true
        // item5.active = true


        // this.node.getComponent(zhaoScrollViewCtr).showAllItem();

        // this.node.getComponent(zhaoScrollViewCtr).setChildActive(true)
        // 刷新卡牌图片
        this.flushCardMsg(this.maxNum - 1, cardMsg[0]);
        this.flushCardMsg(this.maxNum - 2, cardMsg[1]);
        this.flushCardMsg(this.maxNum - 3, cardMsg[2]);

        
        //转动  
        this.unscheduleAllCallbacks();
        this.schedule(function(){
            this.node.y -= this.addNum;
            if(this.node.y <= _maxY){
                this.playMoveToAc(this.node, cc.v2(this.node.x, _maxY), 1500);

                // this.node.getComponent(zhaoScrollViewCtr).hideAllItem();
                // var item3 = this.node.getComponent(zhaoScrollViewCtr).getItemByIndex(0);
                // var item4 = this.node.getComponent(zhaoScrollViewCtr).getItemByIndex(1);
                // var item5 = this.node.getComponent(zhaoScrollViewCtr).getItemByIndex(2);
                // item3.active = true
                // item4.active = true
                // item5.active = true



                //转动结束
                this.flushCardMsg(2, cardMsg[0]);
                this.flushCardMsg(1, cardMsg[1]);
                this.flushCardMsg(0, cardMsg[2]);
                if(callFunc){
                    callFunc();
                }
                this.unscheduleAllCallbacks();

                
                
            }
        }.bind(this), 0.01);
    }
    flushCardMsg(index:number = 5, cardMsg:any){
        var item = this.node.getComponent(zhaoScrollViewCtr).getItemByIndex(index);
        // item.active = true;
        window["AssetsUtil"].loadBundleImg("game_zhaoy_resources", "left_" + cardMsg, item.getChildByName("icon_img").getComponent(cc.Sprite));
    }
}
