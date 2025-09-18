// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import UiActionComponent from "../../common/baseComponent/UiActionComponent";



const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_signIn extends BaseComponent {

    @property(cc.Label)
    label: cc.Label = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}
    loginConf = null;
    onEnable(): void {
        // cc.game.on("finishShowIn",this.finishShowIn,this);
        cc.game.on("2201", this.onSignInMsg, this);
        
        window["net_ctr"].loadJson("LoginConf", function(json1:any){
            this.loginConf = json1;
            window["net_ctr"].askMsg(2201, {
                type: 0
            });
        }.bind(this));
        this.node.getComponent(UiActionComponent).showOutAc = (callback)=>{            
            cc.tween(this.node)
            .to(0.3,{x:720})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }

        this.node.getComponent(UiActionComponent).showInAc = (callback)=>{      
            this.node.x = 720;      
            cc.tween(this.node)
            .to(0.3,{x:0})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }
    }

    onDisable(): void {
        cc.game.off("2201", this.onSignInMsg, this);
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        
    }
    // start () {

    // }

    // update (dt) {}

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
                _node.getChildByName("getNum").getComponent(cc.Label).string = "x" + window["net_ctr"].getCoinStrByNum(Number(_config.reward[1]));

                if(i < _signNum){
                    _node.getChildByName("已领取").active = true;
                }else{
                    _node.getChildByName("已领取").active = false;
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
    finishShowIn(nodeUUID){
        // this.node.x = 720;
        // cc.tween(this.node)
        // .to(0.3,{x:0})
        // .start();
    }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "freedraw":
                this.rotateWheelToZero(cc.find("scale_node/panBg/pan",this.node))
                break;
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_box",this.node);
                break;
            case "checkIn":
                if(!this.getPlayerInfo()){
                    this.showLoginRegistUI((node)=>{
                        node.getComponent("pre_loginRegist").onTopToggle(false);
                    });
                }
                window["net_ctr"].askMsg(2201, {
                    type: 1
                });
                break;
            case "关闭规则":
                // cc.find("scale_node/rule",this.node).active = false;
                break;
        
        
            default:
                break;
        }
    }

    //转盘旋转
    rotateWheelToZero(targetNode: cc.Node) {
        if (!targetNode || !targetNode.active) {
            console.error("目标节点不存在或未激活！");
            return;
        }
        // this.getNode("zbtn").getComponent(cc.Button).interactable = false

        cc.tween(targetNode).stop();
        targetNode.angle = 0
        // 设定初始旋转速度和减速时间
        const totalRotationTime = 3; // 总旋转时间（秒）
        const slowDownTime = 1.5;    // 减速的时间（秒）
    
        // 计算旋转的目标角度和圈数
        let totalRotations = 360*3; // 设置为两圈的旋转（你可以根据需要调整）
        const targetAngle = 60;      // 最终停留的角度

        //设置中奖角度
        totalRotations += targetAngle;

        //
        let curAngle = targetNode.angle%360;
        let difAngle = curAngle == 0?0:360+curAngle;

        
        // 使用 cc.tween 进行动画控制
        cc.tween(targetNode) // 确保目标节点设置在最前面
            .to(totalRotationTime, { angle: -totalRotations+difAngle }, { easing: 'quartOut' }) // 旋转两圈，并逐渐减速
            .call(() => {
                console.log("转盘结束")
                // this.getNode("zbtn").getComponent(cc.Button).interactable = true

            })
            .start();
    }
}
