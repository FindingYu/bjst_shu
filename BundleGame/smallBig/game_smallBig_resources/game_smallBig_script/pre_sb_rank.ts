/**
 * 比大小排行榜
 */

import gameBaseComponent from "./gameBaseComponent";
import sbListView from "./list/sbListView";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_sb_rank extends gameBaseComponent {
    data_list = []
    onLoad(): void {
        
    }
    onEnable(): void {
        cc.game.on(3008+"", this.resBigLittleRank, this);//大小排行榜
        this.isclick = true
        window["net_ctr"].askMsg(3008, {
            type:6,
            param: 1 + "_0"
        });

        // this.scheduleOnce(function(){
        //     window["net_ctr"].askMsg(3008, {
        //         type:6,
        //         param: 1 + "_1"
        //     });
        // }.bind(this),0.5)
    }
    onDisable(): void {
        cc.game.off(3008+"", this.resBigLittleRank, this);//大小排行榜
    }
    resBigLittleRank(data:any){
        
        if(data.type != 6){
            return;
        }

        if(!this.isclick){
            if(data.param == "1_0"){
                this.data_list[0] = data
            }else{
                console.log("保存数据")
                this.data_list[1] = data
            }
            return
        }
        this.isclick = false

        this.getCom("rank_scr", sbListView).dataList = []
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
        
        this.getCom("rank_scr", sbListView).dataList = data.ranks;
        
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
    isclick = false
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_smallbig14","关闭大小排行榜")
                window["AssetsUtil"].hideBundleUi("pre_sb_rank");
            break;
            case "上一页":
                window["DD_LOG"].addWithMsg("dd_smallbig15","大小排行榜上一页")
                this.isclick = true
                if(this.data_list.length < 2){
                    window["net_ctr"].askMsg(3008, {
                        type:6,
                        param: 1 + "_1"
                    });
                }else{
                    this.resBigLittleRank(this.data_list[1])
                }
                
            break;
            case "下一页":
                window["DD_LOG"].addWithMsg("dd_smallbig16","大小排行榜下一页")
                this.isclick = true
                if(this.data_list.length < 2){
                    window["net_ctr"].askMsg(3008, {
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
