// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import UiActionComponent from "../../common/baseComponent/UiActionComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_vip extends BaseComponent {

    @property(ScrollViewCtr)
    scrollView: ScrollViewCtr = null;

    max_vip_level = 28
    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        let scaleNode = this.node.getChildByName("scale_node");
        this.node.getComponent(UiActionComponent).showOutAc = (callback)=>{            
            cc.tween(scaleNode)
            .to(0.3,{x:scaleNode.width})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }

        this.node.getComponent(UiActionComponent).showInAc = (callback)=>{        
            scaleNode.x = scaleNode.width;   
            // scaleNode.active = true;  
            cc.tween(scaleNode)
            .to(0.3,{x:0})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }
    }

    onEnable(): void {        
        this.updateVipConfig();
        this.updateVipUI();
    }

    updateVipUI(){        
        let playerIcon = this.getPlayerInfo("playerIcon");
        let vipLevel = playerIcon?playerIcon.vip : 0;
        this.loadBundleAssert("res/vip/vipFrame/"+vipLevel,cc.SpriteFrame,"secondRes",(sf:cc.SpriteFrame)=>{
            cc.find("scale_node/bg/vipFrame",this.node).getComponent(cc.Sprite).spriteFrame =  sf;
        })
        let vipInfo = this.getVipInfo((info)=>{
            this.updateVipProgress(info,vipLevel);
        });

        if(vipInfo){
            this.updateVipProgress(vipInfo,vipLevel);
        }
        
    }

    updateVipProgress(vipInfo,vipLevel){             
        let vipExperience = this.getPlayerInfo("vipExperience")|| 0;
        let vipExperience2 = this.getPlayerInfo("vipExperience2")|| 0;
        let info = vipInfo[vipLevel+1];
        if(info){
            this.setNodeString(cc.find("scale_node/bg/vipRank",this.node),"vip"+(vipLevel+1))
            let needNum = this.getNationRateCoin((info.money-vipExperience),2);
            let str = "Ramaining Deposit";
            if(info.money2 > 0 && vipExperience > info.money ){
                needNum = this.getNationRateCoin((info.money2-vipExperience2),2);
                str = "Ramaining Bets "
            }
            this.setNodeString(cc.find("scale_node/bg/depositNum",this.node),needNum+"");
            this.setNodeString(cc.find("scale_node/bg/tip2",this.node),str);

        }else{
            this.setNodeString(cc.find("scale_node/bg/vipFrame",this.node),"Max")
            this.setNodeString(cc.find("scale_node/bg/depositNum",this.node),"Max")
        }
    }

    vipInfo = null;
    updateVipConfig(){

        let vipInfo = this.getVipInfo((info)=>{
            this.updateList(info);
        });
        if(vipInfo){
            this.updateList(vipInfo);
        }
    }

    typeIndex = 1;
    updateList(info){
        info.forEach((ele,i) => {
            info[i].itemType = this.typeIndex;
        });
        this.scrollView.dataList = info;
    }

    getVipInfo(callback){
        if(this.vipInfo) return this.vipInfo;
        window["net_ctr"].loadJson("VipConf", function(json2:any){
            // console.log("vip配置"+json2)
            this.vipinfo = json2;
            
            if(callback) callback(json2);
            // this.updateVIPCoinfig(json2)
            // window["net_ctr"].askMsg(1032, {
            //     type:0,
            //     param:""
            // });

        }.bind(this));
        return false;
        
    }

    start () {

    }

    // update (dt) {}

    onClickBtn(event,eventData){
        switch (eventData) {
            case "关闭":
                window["AssetsUtil"].hideUiByBundleUrl("pre_vip",this.node)
                break;
            case "显示告示":
                cc.find("scale_node/tipBlackMask",this.node).active = true;
                break;
            case "隐藏告示":
                cc.find("scale_node/tipBlackMask",this.node).active = false;
                break;
        
            default:
                break;
        }
    }

    lastTog = 1;
    onToggle(event,evData){
        this.typeIndex = Number(evData);
        this.updateVipConfig();
        if(this.lastTog > 0){
            cc.find("scale_node/levelList/titleBg/title"+this.lastTog,this.node).active = false;
        }
        this.lastTog = this.typeIndex;
        cc.find("scale_node/levelList/titleBg/title"+this.lastTog,this.node).active = true;

    }

    
    flushItem(item: cc.Node, data: any, index: number){
        let id = data.id;
        let money = data.money;
        let money2 = data.money2;
        let upgradeReward = data.upgradeReward;
        let dailyReward = data.dailyReward;
        let monthReward = data.monthReward;
        let relegation = data.relegation;
        let privilege = data.privilege;
        
        this.loadBundleAssert("res/vip/vipFrame/"+index,cc.SpriteFrame,"secondRes",(sf:cc.SpriteFrame)=>{
                item.getChildByName("vipFrame").getComponent(cc.Sprite).spriteFrame =  sf;
            })

        if(data.itemType == 1){
            let playerIcon = this.getPlayerInfo("playerIcon");
            let vipLevel = playerIcon?playerIcon.vip : 0;
            if(vipLevel+1 < this.max_vip_level && vipLevel+1 == index){
                item.getChildByName("ProgressBar1").active = true;
                item.getChildByName("ProgressBar2").active = true;
                let vipInfo = this.getVipInfo((info)=>{
                    this.updateVipSelfProgress(item,info,vipLevel);
                });

                if(vipInfo){
                    this.updateVipSelfProgress(item,vipInfo,vipLevel);
                }
                item.getChildByName("require1").active = false;
                item.getChildByName("require2").active = false;
                        
            }else{
                item.getChildByName("ProgressBar1").active = false;
                item.getChildByName("ProgressBar2").active = false;
                item.getChildByName("require1").active = true;
                item.getChildByName("require2").active = true;
            }
            this.setNodeString(item.getChildByName("require1"),this.getNationRateCoin(money,2)+"");
            this.setNodeString(item.getChildByName("require2"),this.getNationRateCoin(money2,2)+"");
            this.setNodeString(item.getChildByName("promotion"),this.getNationRateCoin(upgradeReward,2)+"");
            
        }else if(data.itemType == 2){
            this.setNodeString(item.getChildByName("promotion"),this.getNationRateCoin(dailyReward,2)+"");
        }else if(data.itemType == 3){
            this.setNodeString(item.getChildByName("promotion"),this.getNationRateCoin(monthReward,2)+"");
        }else if(data.itemType == 4){
            this.setNodeString(item.getChildByName("promotion"),this.getNationRateCoin(relegation,2)+"");
        }else if(data.itemType == 5){
            let arr = privilege.split(";");
            let total = arr[0];
            let count = arr[1];
            let freeFee = arr[2];
            this.setNodeString(item.getChildByName("total"),this.getNationRateCoin(total,2)+"");
            this.setNodeString(item.getChildByName("count"),count);
            this.setNodeString(item.getChildByName("freeFee"),freeFee);

        }
    }

    updateVipSelfProgress(item,info,vipLevel){
        
        let vipExperience = this.getPlayerInfo("vipExperience")|| 0;
        let vipExperience2 = this.getPlayerInfo("vipExperience2")|| 0;

        this.setNodeString(item.getChildByName("ProgressBar1").getChildByName("progressLab"),"Deposit "+this.getNationRateCoin(vipExperience)+"/"+this.getNationRateCoin(info[vipLevel+1].money))
        this.setNodeString(item.getChildByName("ProgressBar2").getChildByName("progressLab"),"Bets "+this.getNationRateCoin(vipExperience2)+"/"+this.getNationRateCoin(info[vipLevel+1].money2))
        item.getChildByName("ProgressBar1").getComponent(cc.ProgressBar).progress = vipExperience/info[vipLevel+1].money;
        item.getChildByName("ProgressBar2").getComponent(cc.ProgressBar).progress = info[vipLevel+1].money2 == 0?0:vipExperience2/info[vipLevel+1].money2;
    }
}
