/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_sign_tip extends BaseComponent {

    loginConf = null;
    onEnable(): void {
        cc.game.on("2201", this.onSignInMsg, this);
        
        window["net_ctr"].loadJson("LoginConf", function(json1:any){
            this.loginConf = json1;
            window["net_ctr"].askMsg(2201, {
                type: 0
            });
        }.bind(this));
        window["DD_LOG"].addWithMsg("dd_tishi__8","显示签到弹窗")
    }

    onDisable(): void {
        cc.game.off("2201", this.onSignInMsg, this);
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        
    }
    signstatus = 0;
    onSignInMsg(data){
        console.log("签到数据 ", data);
        if(data.type == 0 || data.type == 1){
            var _signNum = data.curDay;
            this.signstatus = data.sign
            if(data.sign == 1){
                //已领取
                this.getCom("checkIn", cc.Button).interactable = false;
            }else{
                this.getCom("checkIn", cc.Button).interactable = true;
            }

            var _nodeList = this.getNode("reward_list");
            let _configList = this.loginConf;
            for(let i = 0;i<= 6;i++){
                let _node = cc.find("scale_node/bg/unreceiveBg"+(i+1),this.node);
                let _config = _configList[i];
                if(typeof(_config.reward) == 'string'){
                    _config.reward = _config.reward.replace("[","");
                    _config.reward = _config.reward.replace("]","");
                    _config.reward = _config.reward.split(",");
                }
                _node.getChildByName("num").getComponent(cc.Label).string = "+" + window["net_ctr"].getCoinStrByNum(Number(_config.reward[1]));

                if(i < _signNum){
                    _node.getChildByName("receivedBg").active = true;
                }else{
                    _node.getChildByName("receivedBg").active = false;
                }
                if(Number(_config.vip) > 0)
                {
                    _node.getChildByName("vipTip").getComponent(cc.Label).string = "Claim-vip" + String(_config.vip)
                }
                else
                {
                    _node.getChildByName("vipTip").getComponent(cc.Label).string = ""
                }
                
            }
        }
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_tipchong","关闭首充提示页面")
                window["AssetsUtil"].hideSecondUi("pre_sign_tip");
                cc.game.emit("tanchuang")
            break;
            case "签到":
                if(!this.getPlayerInfo()){
                    this.showLoginRegistUI((node)=>{
                        node.getComponent("pre_loginRegist").onTopToggle(false);
                    });
                }
                window["net_ctr"].askMsg(2201, {
                    type: 1
                });
            break;
            
        }
    }
}
