// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import pre_lh_rankItem from "./pre_lh_rankItem";
import lhBaseComponent from "./lhBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_lh_rank extends lhBaseComponent {
    @property(cc.Node)
    lhdown_item:cc.Node = null

    @property(cc.Node)
    content:cc.Node = null

    onLoad(): void {
        
    }
    onEnable(): void {
        cc.game.on(3010+"", this.resBigLittleRank, this);//大小排行榜
        this.isclick = true
        window["net_ctr"].askMsg(3010, {
            type:6,
            param: 1 + "_0"
        });

        // this.scheduleOnce(function(){
        //     window["net_ctr"].askMsg(3010, {
        //         type:6,
        //         param: 1 + "_1"
        //     });
        // }.bind(this),0.5)
       
    }
    onDisable(): void {
        cc.game.off(3010+"", this.resBigLittleRank, this);//大小排行榜
    }
    resBigLittleRank(data:any){
        if(data.type != 6){
            return;
        }

        if(!this.isclick){
            if(data.param == "1_0"){
                this.data_list[0] = data
            }else{
                this.data_list[1] = data
            }
            return
        }
        this.isclick = false
        this.content.removeAllChildren()
        if(data.param == "1_0"){
            this.getNode("today").active = true
            this.getNode("lastday").active = false
            this.getNode("left_btn").active = true
            this.getNode("right_btn").active = false
            this.data_list[0] = data
        }else{
            this.getNode("today").active = false
            this.getNode("lastday").active = true
            this.getNode("left_btn").active = false
            this.getNode("right_btn").active = true
            this.data_list[1] = data
        }
        // this.getCom("rank_scr", lhScrollViewCtr).dataList = data.ranks;

        for (let index = 0; index < data.ranks.length; index++) {
            let element = data.ranks[index];
            this.createItem(element,index)
        }
    }

    createItem(data:any, index:number){
        let item = cc.instantiate(this.lhdown_item)
        item.getComponent(pre_lh_rankItem).flushItem(data, index)
        item.active = true
        this.content.addChild(item)
    }

    flushItem(item:cc.Node, data:any, index:number){
        if(index > 2){
            item.getChildByName("icon0").active = false
            item.getChildByName("icon1").active = false
            item.getChildByName("icon2").active = false

            item.getChildByName("nick_lb").color = cc.color(16,148,212)
        }
        else{
            item.getChildByName("icon0").active = false
            item.getChildByName("icon1").active = false
            item.getChildByName("icon2").active = false
            item.getChildByName("icon" + String(index)).active = true
            if(index == 0){
                item.getChildByName("nick_lb").color = cc.color(250,5,25)
            }else if(index == 1){
                item.getChildByName("nick_lb").color = cc.color(250,241,5)
            }else{
                item.getChildByName("nick_lb").color = cc.color(235,228,9)
            }
            
        }

        if(index%2 == 0){
            item.getChildByName("bgindex").active = false
        }else{
            item.getChildByName("bgindex").active = true
        }
        item.getChildByName("num_lb").getComponent(cc.Label).string = "" + (index+1);
        item.getChildByName("nick_lb").getComponent(cc.Label).string = data.nickName;
        item.getChildByName("money_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.value.toNumber());
    }
    data_list = []
    isclick = false
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_longhu12","关闭龙虎排行榜按钮")
                window["AssetsUtil"].hideBundleUi("pre_lh_rank");
            break;
            case "上一页":
                window["DD_LOG"].addWithMsg("dd_longhu13","龙虎排行版上一页")
                this.isclick = true
                if(this.data_list.length < 2){
                    window["net_ctr"].askMsg(3010, {
                        type:6,
                        param: 1 + "_1"
                    });
                }else{
                    this.resBigLittleRank(this.data_list[1])
                }
                
            break;
            case "下一页":
                window["DD_LOG"].addWithMsg("dd_longhu14","龙虎排行榜下一页")
                this.isclick = true
                if(this.data_list.length < 2){
                    window["net_ctr"].askMsg(3010, {
                        type:6,
                        param: 1 + "_0"
                    });
                }else{
                    this.resBigLittleRank(this.data_list[0])
                }

                
            break;
        }
    }
}
