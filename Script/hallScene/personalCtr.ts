// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import customBar from "../../common/UI/customBar";
import { NetManager } from "../NetWork/Socket/NetManager";
import { HallScene } from "../new_script/HallScene";
import rechargeCtr from "./rechargeCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class personalCtr extends BaseComponent {

    @property(HallScene)
    hallSceneTs:HallScene = null;

    onEnable(): void {
        cc.game.on("1032", this.userVipData, this);
        cc.game.on("changeHeadSuc",this.onChangeHead,this);
        this.askMsg(1032,{type:0,param:""});
        if(window["gameData_ctr"].getPlayerInfo() && window["gameData_ctr"].getPlayerInfo().playerId){
            cc.find("playerBg/idLayout/id",this.node).getComponent(cc.Label).string = window["gameData_ctr"].getPlayerInfo().playerId;
            cc.find("playerBg/coinLayout/coinNum",this.node).getComponent(cc.Label).string = window["Util"].numToRmb(window["gameData_ctr"].getPlayerInfo().gold)
        }

        this.updateVipInfo();
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), cc.find("playerBg/head",this.node).getComponent(cc.Sprite));
    }

    onDisable(): void {
        cc.game.off("1032", this.userVipData, this);
        cc.game.on("changeHeadSuc",this.onChangeHead,this);
        
    }

    onChangeHead(){
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), cc.find("playerBg/head",this.node).getComponent(cc.Sprite));

    }

    userVipData(data){
        console.log("data === ",data);
        if(data.type == 6){
            //vip经验改变

        }
    }

    updateVipInfo(){
        
        let playerIcon = this.getPlayerInfo("playerIcon");
        let vipLevel = playerIcon?playerIcon.vip : 0;
        this.loadBundleAssert("res/vip/vipFrame/"+vipLevel,cc.SpriteFrame,"secondRes",(sf:cc.SpriteFrame)=>{
            cc.find("vipBg/vip",this.node).getComponent(cc.Sprite).spriteFrame =  sf;
            cc.find("playerBg/head/vipFrame",this.node).getComponent(cc.Sprite).spriteFrame =  sf;
        })
        let vipInfo = this.getVipInfo((info)=>{
            this.updateVipProgress(info,vipLevel);
        });

        if(vipInfo){
            this.updateVipProgress(vipInfo,vipLevel);
        }
        // this.setNodeString(cc.find("scale_node/bg/vipRank",this.node),vipExperience);
        // this.setNodeString(cc.find("scale_node/bg/depositNum",this.node),vipExperience2);

    }

    updateVipProgress(vipInfo,vipLevel){        
        let vipExperience = this.getPlayerInfo("vipExperience")|| 0;
        let vipExperience2 = this.getPlayerInfo("vipExperience2")|| 0;
        let info = vipInfo[vipLevel+1];
        if(info){            
            this.setNodeString(cc.find("vipBg/New Layout/vipLevel",this.node),"vip"+(vipLevel+1));
            this.setNodeString(cc.find("vipBg/New Layout/depositNum",this.node),this.getNationRateCoin((info.money-Number(vipExperience)),2)+"");
            let msg = "Remaining Deposit";
            if(info.money2 > 0){
                if(vipExperience >= info.money){
                    this.setNodeString(cc.find("vipBg/New Layout/depositNum",this.node),this.getNationRateCoin((info.money2-Number(vipExperience2)),2)+"");
                    msg = "Remaining Bets ";
                }
            }
            this.setNodeString(cc.find("vipBg/New Layout/tip2",this.node),msg)
            // this.setNodeString(cc.find("vipBg/title1/ProgressBar/progressLab",this.node),this.getNationRateCoin(vipExperience)+"/"+this.getNationRateCoin(info.money));
            // this.setNodeString(cc.find("vipBg/title2/ProgressBar/progressLab",this.node),this.getNationRateCoin(vipExperience2)+"/"+this.getNationRateCoin(info.money2));
            
            cc.find("vipBg/title1/ProgressBar",this.node).getComponent(customBar).progressLab = this.getNationRateCoin(vipExperience)+"/"+this.getNationRateCoin(info.money);
            cc.find("vipBg/title2/ProgressBar",this.node).getComponent(customBar).progressLab = this.getNationRateCoin(vipExperience2)+"/"+this.getNationRateCoin(info.money2);
            cc.find("vipBg/title1/ProgressBar",this.node).getComponent(customBar).progress = Number(vipExperience)/info.money;
            cc.find("vipBg/title2/ProgressBar",this.node).getComponent(customBar).progress = Number(vipExperience2)/info.money2;
        }else{

            this.setNodeString(cc.find("vipBg/New Layout/vipTip",this.node),"Max level !");
            cc.find("vipBg/New Layout/vipLevel",this.node).active = false;
            cc.find("vipBg/New Layout/tip2",this.node).active = false;
            cc.find("vipBg/New Layout/depositNum",this.node).active = false;
            cc.find("vipBg/New Layout/enterVip",this.node).active = false;

            // this.setNodeString(cc.find("vipBg/title1/ProgressBar/progressLab",this.node),"Max");
            // this.setNodeString(cc.find("vipBg/title2/ProgressBar/progressLab",this.node),"Max");
            cc.find("vipBg/title1/ProgressBar",this.node).getComponent(customBar).progressLab = "Max";
            cc.find("vipBg/title2/ProgressBar",this.node).getComponent(customBar).progressLab = "Max";
            
            cc.find("vipBg/title1/ProgressBar",this.node).getComponent(customBar).progress = 1;
            cc.find("vipBg/title2/ProgressBar",this.node).getComponent(customBar).progress = 1;
        }

    }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "Deposit":
                this.hallSceneTs.node.getChildByName("recharge").getComponent(rechargeCtr).quickEnter(customEventData);
                break;
            case "Withdraw":
                this.hallSceneTs.node.getChildByName("recharge").getComponent(rechargeCtr).quickEnter(customEventData);                
                break;
            case "copyPlayerId":
                window["Util"].copyStr(cc.find("playerBg/idLayout/id",this.node).getComponent(cc.Label).string);
                break
            case "acting":
                this.hallSceneTs.quickBottomSelect("acting");
                break
            case "luckWheel":
                this.showUIByBundleUrl("prefab/pre_pingDD");
                break
            case "betRecords":
                this.showUIByBundleUrl("prefab/pre_record",(node)=>{
                    node.getComponent("pre_record").onTopToggle(3);
                });
                break;
            case "rechargeRecords":
                this.showUIByBundleUrl("prefab/pre_record");
                break;
            case "giftCode":
                this.showUIByBundleUrl("prefab/pre_giftCode");
                break;
            case "prifile":
                this.showUIByBundleUrl("prefab/pre_profile")
                break;
            case "vip":
                // window["AssetsUtil"].showSecondUi("pre_vip");
                this.showUIByBundleUrl("prefab/pre_vip")
                break;
            case "logOut":
                window["DD_LOG"].addWithMsg("dd_set5","设置页面切换账号按钮");
                NetManager.getInstance().closeSocket();//
                NetManager.getInstance().closeBeat();//关闭心跳

                window["net_ctr"].isBackLogin = true
                window["gameData_ctr"].setPlayerInfo(null)
                cc.game.emit("onchangeAccount")
                // window["AssetsUtil"].hideSecondUi("pre_set");
                break;
            case "Customer":
                this.hallSceneTs.onClickBtn(null,customEventData);
            break
            case "emailMail":
                this.hallSceneTs.onClickBtn(null,customEventData);
            break
            
            default:
                break;
        }
    }
}
