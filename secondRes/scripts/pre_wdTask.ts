// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";





const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_wdTask extends BaseComponent {

    @property(ScrollViewCtr)
    scrollCtr: ScrollViewCtr = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        
    }

    onDisable(): void {
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        
    }

    updateList(list){
        this.scrollCtr.dataList = list;
        let all = 0;
        let cur = 0;
        list.forEach(info => {
            all+=Number(info.money);
            cur+= Number(info.curValue);
        });
        let sNeed = this.num2Coin(all-cur);
        cc.find("scale_node/bg/itemTop/topLab",this.node).getComponent(cc.RichText).string = `You still need <color=#f2ff1a>${sNeed}</c> valid bets to withdraw 
money!<color=#1aeaaa>Go bet</color>`;
    }
    // start () {

    // }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "关闭":
                window["AssetsUtil"].hideUiByBundleUrl("pre_wdTask",this.node);
                break;
            case "tgClick":
                window.open("https://t.me/jq777game");
                
                break;
            case "打开规则":
                cc.find("scale_node/rule",this.node).active = true;
                break;
            case "关闭规则":
                cc.find("scale_node/rule",this.node).active = false;
                break;
        
        
            default:
                break;
        }
    }

    flushItem(item,data,index){
        let progress = Math.floor((Number(data.curValue)/Number(data.money))*100);
        let state = data.state == 0?"Not started":(data.state == 1?"started":"completed")
        this.setNodeString(cc.find("layout1/lab",item),data.desc);
        this.setNodeString(cc.find("layout1/lab2",item),"+"+this.num2Coin(Number(data.money)));
        this.setNodeString(cc.find("state",item),state);
        this.setNodeString(cc.find("date",item),this.formatTimestamp(Number(data.createTime)));
        this.setNodeString(cc.find("layout2/lab2",item),"+"+this.num2Coin(Number(data.money)*data.multi));
        cc.find("ProgressBar",item).getComponent(cc.ProgressBar).progress = Number(data.curValue)/Number(data.money);
        cc.find("ProgressBar/progress",item).x = cc.find("ProgressBar",item).width*(Number(data.curValue)/Number(data.money));
        this.setNodeString(cc.find("ProgressBar/progress/num",item),progress+"%")
        item.on(cc.Node.EventType.TOUCH_END,this.onTaskClick.bind(this,data),this);
    }

    onTaskClick(data,event){
        this.updateTaskDetail(data);
        cc.find("scale_node/taskDetail",this.node).active = true;
    }

    hideTaskDetail(){
        cc.find("scale_node/taskDetail",this.node).active = false;

    }

    updateTaskDetail(data){
        let layout = cc.find("scale_node/taskDetail/itemTop/layout",this.node);

        const reason = data.reason;
        window["net_ctr"].loadJson("ItemRecordConf", (json:any)=>{
            console.log("商店配置 ", json);
            var _list = [];
            for(let i =0;i<json.length;i++){
                let info = json[i];
                if(info.id == reason){
                    let state = data.state == 0?"Not started":(data.state == 1?"started":"completed")
                    this.setNodeString(cc.find("item1/lab2",layout),info.typeEn);
                    this.setNodeString(cc.find("item2/lab2",layout),info.subTypeEn);
                    this.setNodeString(cc.find("item3/lab2",layout),this.formatTimestamp(Number(data.createTime)));
                    this.setNodeString(cc.find("item4/lab2",layout),this.num2Coin(Number(data.money)));
                    this.setNodeString(cc.find("item5/lab2",layout),this.num2Coin(Number(data.money)*data.multi));
                    this.setNodeString(cc.find("item6/lab2",layout),this.num2Coin(Number(data.curValue)));
                    this.setNodeString(cc.find("item7/lab2",layout),state);

                    break;
                }
            }
            
        });
    }
}
