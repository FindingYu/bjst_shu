/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import { NetManager } from "../NetWork/Socket/NetManager";
import QRCode from '../../lib/TTQRcode';
import vipitem from "./vipitem";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_vip extends BaseComponent {
    @property(cc.PageView)
    pageView: cc.PageView = null;

    @property(cc.Prefab)
    pageItemPrefab: cc.Prefab = null;

    // @property(cc.Prefab)
    // pageItemPrefab2: cc.Prefab = null;

    itemList = []
    onLoad(): void {
        
        this.createPageItems(12)
    }

    onEnable(): void {
        this.getNode("xiangqing").active = false
        this.getNode("vipview").active = true
        this.getNode("close_btn").active = true
        this.getNode("xiangqinggb_btn").active = false
        this.getNode("xiangqing_btn").active = true
        this.isrun = true
        cc.game.on("1032", this.userVipData, this);
        cc.game.on("drumpVip", this.drumpVip, this);
        
        

        // this.pageView.content.removeAllChildren()
        

        this.scheduleOnce(function(){
            window["net_ctr"].loadJson("VipConf", function(json2:any){
                console.log("vip配置")
                console.log(json2)
                this.updateVIPCoinfig(json2)
                window["net_ctr"].askMsg(1032, {
                    type:0,
                    param:""
                });
    
            }.bind(this));
        }.bind(this),0.2)

        // this.pageView.scrollToPage(window["gameData_ctr"].getPlayerInfo().vip-1,0);
        
    }
    onDisable(): void {
        cc.game.off("1032", this.userVipData, this);
        cc.game.off("drumpVip", this.drumpVip, this);
    }

    drumpVip(data:any){
        this.pageView.scrollToPage(data.num,0.5);
    }

    isrun = true
    userVipData(data:any){
        console.log(data)
        if(data.type == 0){
            //获取数据
           let num = this.updateVIPData(data)
           console.log("跳到某页")
           if(this.isrun){
                this.pageView.scrollToPage(num,0);
           }
           
           this.isrun = false
        }else if(data.type == 1 || data.type == 5){
            //领取金币奖励
            window["net_ctr"].askMsg(1032, {
                type:0,
                param:""
            });
        }else if(data.type == 3){
            //领取头像
            window["gameData_ctr"].getPlayerInfo().vipt = Number(data.reward[0].id) - 205000
            window["net_ctr"].askMsg(1032, {
                type:0,
                param:""
            });
            cc.game.emit("PlayerInfo")
        }else if(data.type == 4){
            //vip变化
            let configArray = data.param.split("_");
            window["gameData_ctr"].getPlayerInfo().vipExperience = Number(configArray[0])
            window["gameData_ctr"].getPlayerInfo().vip = Number(configArray[1])
            this.updateVIPData1()
        }   
    }

    //更新vip配置
    updateVIPCoinfig(data:any){
        for (let index = 0; index < this.itemList.length; index++) {
            let newItem = this.itemList[index]
        
            let vipdata = data[index]
            let nextdata = data[index + 1]
            if(index + 1 >= this.itemList.length){
                nextdata = data[index]
            }
            if (index==0) {
                vipdata = data[index+1]
            }
            let script = newItem.getComponent(vipitem)
            script.updateconfig(vipdata,nextdata,index)
        }
    }

    //更新vip数据
    updateVIPData1(){
        for (let index = 0; index < this.itemList.length; index++) {
            let newItem = this.itemList[index]
            let script = newItem.getComponent(vipitem)
            script.updatedate(null)
        }
    }

    //更新vip数据
    updateVIPData(data:any){
        let num = -1
        for (let index = 0; index < this.itemList.length; index++) {
            let newItem = this.itemList[index]
            let awardnum = Number(data.upgrades[index])
            let kuanaward = Number(data.titleIds[index])
            let itemdata = {
                awardnum:awardnum,
                kuanaward:kuanaward,
                rewardMoney:Number(data.rewardMoney),
                todayMoney:Number(data.todayMoney)
            }
            let script = newItem.getComponent(vipitem)
            script.updatedate(itemdata)

            if(Number(data.upgrades[index]) == 1 && num < 0){
                num = index
            }
        }
        if(num < 0){
            if(window["gameData_ctr"].getPlayerInfo().vip > 0){
                num = window["gameData_ctr"].getPlayerInfo().vip
            }
            else{
                num = window["gameData_ctr"].getPlayerInfo().vip
            }
            
        }

        if(num < 0){
            num = 0
        }
        
        return num
    }

    createPageItems(count: number) {
        for (let i = 0; i < count; i++) {
            let data = {
                vip:i+1
            }

            // if(i == count-1)
            // {
            //     // 实例化一个新的 PageItem 节点
            //     let newItem = cc.instantiate(this.pageItemPrefab2);
            //     // let script = newItem.getComponent(vipitem)
            //     // script.updatedate(data)
            //     // 可以在这里对 newItem 进行一些初始化操作，例如设置内容
            //     // const label = newItem.getComponentInChildren(cc.Label);
            //     // if (label) {
            //     //     label.string = `Page ${i + 1}`;
            //     // }

            //     // 将新创建的 PageItem 添加到 PageView 的 Content 节点
            //     this.pageView.content.addChild(newItem);

            //     // 设置 PageView 的页面数
            //     // this.pageView.addPage(newItem);

            //     this.itemList.push(newItem)
            // }else
            // {
                // 实例化一个新的 PageItem 节点
                let newItem = cc.instantiate(this.pageItemPrefab);
                let script = newItem.getComponent(vipitem)
                // script.updatedate(data)
                // 可以在这里对 newItem 进行一些初始化操作，例如设置内容
                // const label = newItem.getComponentInChildren(cc.Label);
                // if (label) {
                //     label.string = `Page ${i + 1}`;
                // }

                // 将新创建的 PageItem 添加到 PageView 的 Content 节点
                this.pageView.content.addChild(newItem);

                // 设置 PageView 的页面数
                // this.pageView.addPage(newItem);

                this.itemList.push(newItem)
            // }
            
        }

        // 更新 PageView 的视图
        this.pageView.setCurrentPageIndex(0);
        this.pageView.scrollToPage(0, 0);
    }
    
    

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_vip_1","vip页面关闭按钮")
                window["AssetsUtil"].hideSecondUi("pre_vip");
            break;
            case "关闭详情":
                window["DD_LOG"].addWithMsg("dd_vip1","vip页面关闭详情按钮")
                this.getNode("xiangqing").active = false
                this.getNode("vipview").active = true
                this.getNode("close_btn").active = true
                this.getNode("xiangqinggb_btn").active = false
                this.getNode("xiangqing_btn").active = true
            break;
            case "详情":
                window["DD_LOG"].addWithMsg("dd_vip2","vip页面打开详情按钮")
                this.getNode("xiangqing").active = true
                this.getNode("vipview").active = false
                this.getNode("close_btn").active = false
                this.getNode("xiangqinggb_btn").active = true
                this.getNode("xiangqing_btn").active = false
            break;
        }
    }

}
