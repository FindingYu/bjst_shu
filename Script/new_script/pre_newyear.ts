/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import pre_newyear_item from "./pre_newyear_item";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_newyear extends BaseComponent {
    @property(cc.PageView)
    pageView: cc.PageView = null;

    @property(cc.Prefab)
    itmeNode:cc.Prefab = null

   

    itemList = []

    onLoad(): void {
        this.pageView.node.on("scrolling", this.onScrollStart, this);
        this.pageView.node.on('page-turning', this.onPageTurned, this);
        for (let index = 0; index < 5; index++) {
            let item = cc.instantiate(this.itmeNode)
            item.active = true
            this.pageView.content.addChild(item)
            // item.getComponent(pre_newyear_item).updateItemData(element,index)
            this.itemList.push(item)
            // if(index == this.pageView.getCurrentPageIndex()){
            //     item.active = true
            // }
            // else{
            //     item.active = false
            // }
        }
        this.pageView.setCurrentPageIndex(0);
        this.pageView.scrollToPage(0, 0);
        console.log("创建item")
    }

    

    onDisable(): void {
        cc.game.off("2210", this.onZhuanMsg, this)
        for (let index = 0; index < this.itemList.length; index++) {
            this.itemList[index].getComponent(pre_newyear_item).clearnRecord()
        }
    }

    onEnable(): void {
        cc.game.on("2210", this.onZhuanMsg, this)

        // this.pageView.content.removeAllChildren()
        window["net_ctr"].loadJson("ActiveRoundConf", function(json:any){
            console.log("ActiveRoundConf ", json);
            for (let index = 0; index < json.length; index++) {
                const element = json[index];
                // let item = cc.instantiate(this.itmeNode)
                // item.active = true
                // this.pageView.content.addChild(item)
                this.itemList[index].getComponent(pre_newyear_item).updateItemData(element,index,this.pageView.getCurrentPageIndex())
            }
        }.bind(this));

        window["net_ctr"].askMsg(2210, {
            type:0,
        });
    }

    onScrollStart(){
        // for (let index = 0; index < this.itemList.length; index++) {
        //     const element = this.itemList[index];
        //     element.active = true
        // }

        
    }

    onPageTurned() {
        console.log("当前页面索引: " + String(this.pageView.getCurrentPageIndex()));
        this.getNode("toggle" + String(this.pageView.getCurrentPageIndex())).getComponent(cc.Toggle).isChecked = true
        for (let index = 0; index < this.itemList.length; index++) {
            this.itemList[index].getComponent(pre_newyear_item).updateRecord(this.pageView.getCurrentPageIndex())
        }
        
    }

    onZhuanMsg(data:any){
        if(data.type == 1){
            
            this.scheduleOnce(function(){
                this.getNode("jiangjin").active = true
                var _reward = data.reward;
                let coin = 0
                for(let i in _reward){
                    let _msg = _reward[i];
                    coin += _msg.num.toNumber();
                }
                let str = window["net_ctr"].getCoinStrByNum(coin)
                // if(coin > 10000){
                //     str = String(coin/1000) + "k"
                // }
                
                this.setString("jiangjinlb",str + "INR")
            }.bind(this),3)
        }

        for (let index = 0; index < 5; index++) {
            this.getNode("hongdian" + String(index)).active = false
        }
        for (let index = 0; index < data.roundInfo.length; index++) {
            const element = data.roundInfo[index];
            if(element.state == 1){
                this.getNode("hongdian" + String(index)).active = true
            }
        }
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "规则":
                this.getNode("guize").active = true
            break;
            case "关闭规则":
                this.getNode("guize").active = false
            break;
            case "关闭":
                window["DD_LOG"].addWithMsg("ping_newyear1","关闭新年转盘活动")
                window["AssetsUtil"].hideSecondUi("pre_newyear");
            break;
            case "关闭奖金":
                this.getNode("jiangjin").active = false
            break;
            
            case "0":
                this.pageView.scrollToPage(0, 0);
                for (let index = 0; index < this.itemList.length; index++) {
                    this.itemList[index].getComponent(pre_newyear_item).updateRecord(this.pageView.getCurrentPageIndex())
                }
            break;
            case "1":
                this.pageView.scrollToPage(1, 0);
                for (let index = 0; index < this.itemList.length; index++) {
                    this.itemList[index].getComponent(pre_newyear_item).updateRecord(this.pageView.getCurrentPageIndex())
                }
            break;
            case "2":
                this.pageView.scrollToPage(2, 0);
                for (let index = 0; index < this.itemList.length; index++) {
                    this.itemList[index].getComponent(pre_newyear_item).updateRecord(this.pageView.getCurrentPageIndex())
                }
            break;
            case "3":
                this.pageView.scrollToPage(3, 0);
                for (let index = 0; index < this.itemList.length; index++) {
                    this.itemList[index].getComponent(pre_newyear_item).updateRecord(this.pageView.getCurrentPageIndex())
                }
            break;
            case "4":
                this.pageView.scrollToPage(4, 0);
                for (let index = 0; index < this.itemList.length; index++) {
                    this.itemList[index].getComponent(pre_newyear_item).updateRecord(this.pageView.getCurrentPageIndex())
                }
            break;
           
        }
    }

    

    
}
