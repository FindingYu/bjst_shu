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
export default class pre_firstDailyPay extends BaseComponent {

    @property(cc.Label)
    label: cc.Label = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        cc.game.on("2206", this.onFirstPayMsg, this);
        
        this.askMsg(2206, {
            type:0,
        });
        // cc.game.on("finishShowIn",this.finishShowIn,this);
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
        cc.game.off("2206", this.onFirstPayMsg, this);
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        
    }

    onFirstPayMsg(data){
        console.log("onFirstPayMsg data = ",data);
        if(data.type == 0){
            this.updateUI(data);
        }else if(data.type == 1){
            console.log("领取成功");
            this.updateUI(data);
            this.showFloatTip("Successfully received the reward");
        }
    }

    updateUI(data){
        let payInfo = data.reward;
            let num = payInfo.length> 0?Number(payInfo[0]["num"]):0;//
            this.setNodeString(cc.find("scale_node/New ScrollView/view/content/tipInfo/rechargeTitle/rechargeNum",this.node),this.getNationRateCoin(Number(data.payValue),2)+"");
            this.setNodeString(cc.find("scale_node/New ScrollView/view/content/tipInfo/rewardTitle/rewardNum",this.node),this.getNationRateCoin(num,2)+"");
            cc.find("scale_node/New ScrollView/view/content/buttons/receive",this.node).getComponent(cc.Button).interactable = data.state == 1;

            let progress = Number(data.needValue)> 0?Math.min(Number(data.activeValue)/Number(data.needValue),1):0;
            cc.find("scale_node/New ScrollView/view/content/New ProgressBar",this.node).getComponent(cc.ProgressBar).progress = progress;  
    }
    // start () {

    // }

    // update (dt) {}

    finishShowIn(nodeUUID){
        // this.node.x = 720;
        // cc.tween(this.node)
        // .to(0.3,{x:0})
        // .start();
    }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "receive":
                this.askMsg(2206, {
                    type:1,
                });
                break;
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_firstDailyPay",this.node);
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
