/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import { ProtoId } from "../Config/ProtoMsgType";
import { NetManager } from "../NetWork/Socket/NetManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_user extends BaseComponent {

    onEnable(): void {
        cc.game.on(ProtoId.GET_PLAYER_INFO+"", this.resPlayMsg, this);
        cc.game.on(ProtoId.USE_MODIFY_PLAYER_ICO+"", this.resPlaIcon, this);
        cc.game.on(ProtoId.USER_BINDACCOUNT+"", this.resBindPhone, this);
        cc.game.on("userbingdingphone", this.flushPhone, this);//验证码
        let data = {
            playerId : window["gameData_ctr"].getPlayerInfo().playerId
        }
        window["net_ctr"].askMsg(ProtoId.GET_PLAYER_INFO, data);
        this.setString("vipinfo","VIP" + String(window["net_ctr"].getPlayerVip()))
    }
    onDisable(): void {
        cc.game.off(ProtoId.GET_PLAYER_INFO+"", this.resPlayMsg, this);
        cc.game.off(ProtoId.USE_MODIFY_PLAYER_ICO+"", this.resPlaIcon, this);
        cc.game.off(ProtoId.USER_BINDACCOUNT+"", this.resBindPhone, this);
        cc.game.off("userbingdingphone", this.flushPhone, this);//验证码
    }
    resBindPhone(data:any){
        console.log("绑定手机回调 ", data);
        window["gameData_ctr"].getPlayerInfo().telephone = data.account;
        //手机是否绑定
        this.flushPhone();
    }
    resPlayMsg(data:any){
        this.setString("nick_lb", data.playerInfo.playerIcon.name);//昵称
        this.setString("id_lb", data.playerInfo.playerIcon.showId);//id
        this.setString("coin_lb", window["Util"].numToRmb(data.playerInfo.gold.toNumber()));//金币
        // this.setString("save_coin_lb", window["Util"].numToRmb(data.playerInfo.goldWin.toNumber()));//金币
        this.setString("play_num_lb", data.playerInfo.roundTotal);
        this.setString("win_lb", (data.playerInfo.winRate*100).toFixed(1) + "%");
        //手机是否绑定
        this.flushPhone();
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + data.playerInfo.playerIcon.icon, this.getCom("head_img", cc.Sprite));
        if(window["net_ctr"].getPlayerVip() > 0){
            console.log("修改VIP头像框")
            this.getNode("vipkuan").active = true
            this.getNode("userkuang").active = false
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("vipkuan", cc.Sprite));
        }
        else
        {
            this.getNode("vipkuan").active = false
            this.getNode("userkuang").active = true
        }
    }

    flushPhone(){
        var _phone = window["gameData_ctr"].getPlayerInfo().telephone;
        if(_phone){
            this.setString("phone_lb", _phone);
        }else{
            this.setString("phone_lb", "Binding your phone");
        }
    }
    resPlaIcon(data:any){
        console.log("修改头像回调 ", data);
        //加载头像
        window["gameData_ctr"].getPlayerInfo().icon = data.icon;
        window["gameData_ctr"].getPlayerInfo().nickName = data.nickName;
        window["AssetsUtil"].setSpriteFrame("head_" + data.icon, this.getCom("head_img", cc.Sprite));
        if(window["net_ctr"].getPlayerVip() > 0){
            console.log("修改VIP头像框")
            this.getNode("vipkuan").active = true
            this.getNode("userkuang").active = false
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("vipkuan", cc.Sprite));
        }
        else
        {
            this.getNode("vipkuan").active = false
            this.getNode("userkuang").active = true
        }
        this.setString("nick_lb", data.nickName);//昵称
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "修改昵称":
                // this.getCom("nick_edit", cc.EditBox).focus();
                window["DD_LOG"].addWithMsg("dd_user1","个人页面修改昵称按钮")
                window["AssetsUtil"].showSecondUi("pre_changeNick");
            break;
            case "复制id":
                window["DD_LOG"].addWithMsg("dd_user2","个人页面复制ID按钮")
                window["Util"].copyStr(this.getCom("id_lb", cc.Label).string);
                // window["http_ctr"].showFloatTip("复制成功");
            break;
            case "修改头像":
                window["DD_LOG"].addWithMsg("dd_user3","个人页面修改头像按钮")
                window["AssetsUtil"].showSecondUi("pre_editHead");
            break;
            case "绑定手机":
                if(window["gameData_ctr"].getPlayerInfo().telephone.length > 0){
                    return
                }
                window["DD_LOG"].addWithMsg("dd_user4","个人页面绑定手机按钮")
                window["net_ctr"].loadJson("GameParamConf", function(json2:any){
                    window["AssetsUtil"].showSecondUi("pre_bindPhone", function(node:cc.Node){
                        node.getComponent("pre_bindPhone").setJsonMsg("GameParamConf", json2);
                        node.getComponent("pre_bindPhone").initView();
                    }.bind(this));
                }.bind(this));
            break;
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_user5","个人页面关闭按钮")
                window["AssetsUtil"].hideSecondUi("pre_user");
            break;
            
            case "确定":
                window["AssetsUtil"].hideSecondUi("pre_user");
            break;
            case "商城":
                window["DD_LOG"].addWithMsg("dd_user55","个人页面商城按钮")
                window["AssetsUtil"].showSecondUi("pre_shopMain");
            break;
            case "修改密码":
                window["DD_LOG"].addWithMsg("dd_user7","个人页面修改密码按钮")
                window["AssetsUtil"].showSecondUi("pre_reset_psd");
            break;
            case "退出":
                window["DD_LOG"].addWithMsg("dd_user8","个人页面却换账号按钮")
                NetManager.getInstance().closeSocket();//
                NetManager.getInstance().closeBeat();//关闭心跳

                window["net_ctr"].isBackLogin = true
                window["gameData_ctr"].setPlayerInfo(null)
                // cc.director.loadScene("HallScene");
                cc.game.emit("onchangeAccount")
                window["AssetsUtil"].hideSecondUi("pre_user");
            break;
            
        }
    }
}
