// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_sign extends BaseComponent {

    jsonMsg = {};

    onEnable(): void {
        this.getNode("tip_node").active = false
        cc.game.on("2201", this.flushView, this);
        
        window["net_ctr"].loadJson("LoginConf", function(json1:any){
            window["net_ctr"].loadJson("GameParamConf", function(json2:any){
                this.setJsonMsg("LoginConf", json1);
                this.setJsonMsg("GameParamConf", json2);
                console.log("加载配置")
                if(window["gameData_ctr"].getPlayerInfo()){
                    window["net_ctr"].askMsg(2201, {
                        type: 0
                    });
                }
                
                
            }.bind(this));
        }.bind(this));
    }
    onDisable(): void {
        cc.game.off("2201", this.flushView, this);
    }
    setJsonMsg(jsonName:string, data:any){
        this.jsonMsg[jsonName] = data;
    }
    //
    //七日签到配置表
    getLanguageTypeList(){
        return this.jsonMsg["LoginConf"];
    }
    //签到额外奖励配置
    getSighRewardConfig(){
        var _config = this.jsonMsg["GameParamConf"][8];
        if(typeof(_config.value) == 'string'){
            _config.value = _config.value.replace("[","");
            _config.value = _config.value.replace("]","");
            _config.value = _config.value.split(",");
        }
        return _config.value[1];
    }

    signstatus = 0
    flushView(data:any){
        var _configList = this.getLanguageTypeList();
        console.log("签到数据 ", data,_configList);
        // if(data.type == 1){
        //     if(data.reward.length > 0){
        //         this.getCom("true_btn", cc.Button).interactable = false;
        //     }
            
        // }
        // if(data.type != 0){
        //     return;
        // }
        var _signNum = data.curDay;
        
        this.signstatus = data.sign
        if(data.sign == 1){
            //已领取
            this.getCom("true_btn", cc.Button).interactable = false;
        }else{
            this.getCom("true_btn", cc.Button).interactable = true;
        }

        var _nodeList = this.getNode("reward_list");
        for(let i in _nodeList.children){
            let _node = _nodeList.children[i];
            let _config = _configList[i];
            if(typeof(_config.reward) == 'string'){
                _config.reward = _config.reward.replace("[","");
                _config.reward = _config.reward.replace("]","");
                _config.reward = _config.reward.split(",");
            }
            _node.getChildByName("num_lb").getComponent(cc.Label).string = "x" + window["net_ctr"].getCoinStrByNum(Number(_config.reward[1]));
            if(i < _signNum){
                _node.getChildByName("已领取").active = true;
            }else{
                _node.getChildByName("已领取").active = false;
            }
            if(Number(_config.vip) > 0)
            {
                _node.getChildByName("viptip").getComponent(cc.Label).string = "Claim-vip" + String(_config.vip)
            }
            else
            {
                _node.getChildByName("viptip").getComponent(cc.Label).string = ""
            }
            
        }
        this.setString("all_lb", this.getSighRewardConfig());
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideSecondUi("pre_sign");
            break;
            case "绑定手机":
                this.getNode("tip_node").active = false
                //绑定手机
                window["net_ctr"].loadJson("GameParamConf", function(json2:any){
                    window["AssetsUtil"].showSecondUi("pre_bindPhone", function(node:cc.Node){
                        node.getComponent("pre_bindPhone").setJsonMsg("GameParamConf", json2);
                        node.getComponent("pre_bindPhone").initView();
                    }.bind(this));
                }.bind(this));
            break;
            case "升级VIP":
                window["AssetsUtil"].showSecondUi("pre_shopMain");
                cc.game.emit("opensavebox","shop")
            break;
            case "关闭绑定":
                this.getNode("tip_node").active = false
            break;
            case "领取奖励":
                if(!window["gameData_ctr"].getPlayerInfo()){
                    window["AssetsUtil"].showSecondUi("pre_login");
                    return
                }

                if(this.signstatus == 3)
                {
                    this.getNode("tip_node").active = true
                    return
                }

                if(this.signstatus == 2 && window["gameData_ctr"].getPlayerInfo().telephone.length == 0){
                    this.getNode("tip_node").active = true
                }
                else{
                    window["DD_LOG"].addWithMsg("dd_sign1","领取签到奖励")
                    window["AssetsUtil"].hideSecondUi("pre_sign");
                    window["net_ctr"].askMsg(2201, {
                        type: 1
                    });
                    
                    window["adjust_ctr"].sendEvent("wbke1i");//签到礼包
                }

                // if(window["gameData_ctr"].getPlayerInfo().telephone.length > 0){
                //     window["DD_LOG"].addWithMsg("dd_sign1","领取签到奖励")
                //     window["AssetsUtil"].hideSecondUi("pre_sign");
                //     window["net_ctr"].askMsg(2201, {
                //         type: 1
                //     });
                    
                //     window["adjust_ctr"].sendEvent("wbke1i");//签到礼包
                // }else{
                //     this.getNode("tip_node").active = true
                // }


                
            break;
        }
    }
}
