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
export default class pre_playEarn extends BaseComponent {

    @property(cc.Label)
    label: cc.Label = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        cc.game.on("2212", this.onPlayEarnMsg, this);
        
        this.askMsg(2212, {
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
        cc.game.off("2212", this.onPlayEarnMsg, this);
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        
    }

    onPlayEarnMsg(data){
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
        let payInfo = data.activeInfo;
        let val = data.activeValue;
        payInfo.forEach(info => {
            this.setNodeString(cc.find("scale_node/New ScrollView/view/content/BG/panel"+info.id+"/frame/lab",this.node),this.getNationRateCoin(Number(info.rewardValue))+"");
            let progress = Math.min(Number(val)/Number(info.activeValue),1);
            let progressBar = cc.find("scale_node/New ScrollView/view/content/BG/panel"+info.id+"/New ProgressBar",this.node);
            progressBar.getComponent(cc.ProgressBar).progress = progress; 
            cc.find("scale_node/New ScrollView/view/content/BG/panel"+info.id+"/claimBtn",this.node).getComponent(cc.Button).interactable = data.state == 1
            cc.find("proFrame",progressBar).x = progressBar.width*(Math.min(1,progress));
            this.setNodeString(cc.find("proFrame/lab",progressBar),Math.floor(Math.min(1,progress)*100)+"")
        });
            
            
    }

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "claim1":
                this.askMsg(2206, {
                    type:1,
                    param:1
                });
                break;
            case "claim2":
                this.askMsg(2206, {
                    type:1,
                    param:2
                });
                break;
            case "claim3":
                this.askMsg(2206, {
                    type:1,
                    param:3
                });
                break;
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_playEarn",this.node);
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
