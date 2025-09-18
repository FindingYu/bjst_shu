/**
 * 游戏记录
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_tptRoom extends BaseComponent {
    @property(cc.Node)
    Item: cc.Node = null;

    @property(cc.Node)
    coinBtn: cc.Node = null;

    @property(cc.Node)
    content:cc.Node = null

    onLoad(): void {
        
    }

    roomData = []
    selectRoom = null
    onEnable(): void {
        cc.game.on(2310 + "", this.onsetroomonline, this);

        window["net_ctr"].loadJson("TeenPattiRoomConf", function(json:any){
            console.log("房间数据tpt:",json)
            this.roomData = json
            this.updateListData(json)
        }.bind(this));

        if(window["net_ctr"].IS_H5)
        {
            this.getNode("close_btn").active = false
        }
    }

    onDisable():void{
        cc.game.off(2310 + "", this.onsetroomonline, this);//进入房间
    }


    onsetroomonline(data:any){
        for (let index = 0; index < this.roomlist.length; index++) {
            let element = this.roomlist[index];
            for (let index1 = 0; index1 < data.playerNums.length; index1++) {
                let itemdata = data.playerNums[index];
                if(itemdata.playType == Number(element.getChildByName("onlinelb").getComponent(cc.Label).string)){
                    element.getChildByName("onlinelb").getComponent(cc.Label).string = String(itemdata.playerNum);
                    element.getChildByName("onlinelb").active = true
                }
            }
            
        }
    }

    roomlist = []
    updateListData(data:any){
        this.content.removeAllChildren()
        this.roomlist = []
        let newindex = 0
        for (let index = 0; index < data.length; index++) {
            let itemdata = data[index];
            // if(itemdata.type == 0){
                let item = cc.instantiate(this.Item);
                item.active = true;
                this.content.addChild(item);
            
                item.getChildByName("namelb").getComponent(cc.Label).string = window["net_ctr"].getCoinStrByNum(Number(itemdata.base));
                item.getChildByName("maxlb").getComponent(cc.Label).string = "₹" + window["net_ctr"].getCoinStrByNum(Number(itemdata.goldMin)) + "~" + window["net_ctr"].getCoinStrByNum(Number(itemdata.goldMax))
                if(Number(itemdata.goldMax) < 0)
                {
                    item.getChildByName("maxlb").getComponent(cc.Label).string = "₹" + window["net_ctr"].getCoinStrByNum(Number(itemdata.goldMin)) + "+"
                }
                item.getChildByName("onlinelb").getComponent(cc.Label).string = String(itemdata.id);
                item.getChildByName("onlinelb").active = false

                if(window["gameData_ctr"].getPlayerInfo().gold < itemdata.goldMin){
                    item.getChildByName("shopbtn").active = true
                    item.getChildByName("enterbtn").active = false
                    
                }
                else
                {
                    item.getChildByName("shopbtn").active = false
                    item.getChildByName("enterbtn").active = true
                }
            
                // 为 minlb 添加点击事件
                let minlbNode = item.getChildByName("tiao");
                minlbNode.addComponent(cc.Button); // 添加 Button 组件
            
                // 创建点击事件
                minlbNode.on('click', () => {
                    this.onMinlbClicked(index);
                }, this);

                this.roomlist.push(item)
            // }
            
        }

        window["net_ctr"].askMsg(2310, {
            gameType:1002
        });
        
    }

    onMinlbClicked(index: number) {
        cc.log("minlb clicked, index:", index);
        // 在这里可以根据传入的 index 进行相关操作
        this.selectRoom = this.roomData[index]

        if(window["gameData_ctr"].getPlayerInfo().gold > this.selectRoom.goldMax){
            window["public_ctr"].showFloatTip("Gold exceeds the limit");
            return
        }



        

        if(window["gameData_ctr"].getPlayerInfo().gold < this.selectRoom.goldMin){
            
            if(window["net_ctr"].IS_H5)
                {
                    // const event = new CustomEvent('gameMessage', {
                    //     detail: { message: 'gameMessage', data: { error: 1 } }
                    // });
                    // window.dispatchEvent(event); // 发送自定义事件到全局 window



                    // const event = new cc.Event.EventCustom('gameMessage', true);  // 自定义事件
                    // event.setUserData({ message: 'Hello from Cocos Creator!' }); // 设置事件数据
                    // this.node.dispatchEvent(event);  // 触发事件


                    console.log("向vue3发送请求")
                    const message = {
                        message: 'gotoshop',
                        data: { score: 100 }
                        };
                        // 发送消息给父窗口 (Vue 应用)
                        window.parent.postMessage(message, '*');
                    return
                }
                window["public_ctr"].showFloatTip("金币不足");
                window["AssetsUtil"].hideSecondUi("pre_tptRoom");
                window["AssetsUtil"].showSecondUi("pre_shopMain");
                cc.game.emit("opensavebox","shop")
            return
        }

        window["AssetsUtil"].hideSecondUi("pre_tptRoom");
        window["net_ctr"].setRoomId(this.selectRoom.id);
        // window["net_ctr"].setPDKCoin(this.selectCoin);
        cc.game.emit("entertptroom")
    }

    setCoinBtnData(){
        
    }

    selectCoin = 0
    onSelectCoin(coin: string) {
        // 在这里可以根据传入的 index 进行相关操作
        
        this.getNode("selectlb").getComponent(cc.Label).string = coin
    }
    

    
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideSecondUi("pre_tptRoom");
            break;
            case "关闭1":
                this.getNode("roomnode").active = false
            break;
            case "进入":
                


                // if(this.getNode("gou").active){
                //     //进入房间
                //     this.getNode("roomnode").active = false
                //     window["AssetsUtil"].hideSecondUi("pre_tptRoom");
                //     window["net_ctr"].setRoomId(this.selectRoom.id);
                //     window["net_ctr"].setPDKCoin(this.selectCoin);
                //     cc.game.emit("entertptroom")
                // }
            break;
            case "规则":
                this.getNode("guizeNode").active = true
            break;
            case "关闭规则":
                this.getNode("guizeNode").active = false
            break;
            case "记录":

            break;
            case "勾选":
                this.getNode("gou").active = !this.getNode("gou").active
            break;
            case "商城":
                if(window["net_ctr"].IS_H5)
                {
                    // const event = new CustomEvent('gameMessage', {
                    //     detail: { message: 'gameMessage', data: { error: 1 } }
                    // });
                    // window.dispatchEvent(event); // 发送自定义事件到全局 window



                    // const event = new cc.Event.EventCustom('gameMessage', true);  // 自定义事件
                    // event.setUserData({ message: 'Hello from Cocos Creator!' }); // 设置事件数据
                    // this.node.dispatchEvent(event);  // 触发事件


                    console.log("向vue3发送请求")
                    const message = {
                        message: 'gotoshop',
                        data: { score: 100 }
                        };
                        // 发送消息给父窗口 (Vue 应用)
                        window.parent.postMessage(message, '*');
                    return
                }
                window["AssetsUtil"].hideSecondUi("pre_tptRoom");
                window["AssetsUtil"].showSecondUi("pre_shopMain");
                cc.game.emit("opensavebox","shop")
            break;
            
        }
    }
}
