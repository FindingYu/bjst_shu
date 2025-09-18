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
export default class pre_onlineRewards extends BaseComponent {

    @property(cc.Label)
    label: cc.Label = null;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    onEnable(): void {
        // cc.game.on("finishShowIn",this.finishShowIn,this);
        cc.game.on("2202", this.onOnlineRewardMsg, this);
        this.askMsg(2202,{
            type:0
        })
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
        let vipExperience = this.getPlayerInfo("vipExperience")|| 0;//充值
        if(vipExperience <= 0){
            //去弹窗
        }
    }

    onDisable(): void {
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        cc.game.off("2202", this.onOnlineRewardMsg, this);
        this.unschedule(this.getDifTime);
        
    }
    
    onOnlineRewardMsg(data){
        if(data.type == 0 || data.type == 1){
            console.log("onOnlineRewardMsg data = ",data);
            let info = data.data;
            info.forEach(obj => {
                let id = obj.id;
                let state = obj.state;
                if(state == 1){
                    cc.find("scale_node/bg/unreceiveBg"+id+"/btn",this.node).getComponent(cc.Button).interactable = true;
                    this.setNodeString(cc.find("scale_node/bg/unreceiveBg"+id+"/btn/lab",this.node),"receive");
                    
                }else{
                    cc.find("scale_node/bg/unreceiveBg"+id+"/btn",this.node).getComponent(cc.Button).interactable = false;
                    this.setNodeString(cc.find("scale_node/bg/unreceiveBg"+id+"/btn/lab",this.node),state == 0?"":(state == 2?"Claimed":(state == 3?"Expired":"Not unlock")));
                    if(state == 0){
                        this.updateBtnStr(id);
                        this.schedule(this.updateBtnStr.bind(this,id),1)
                    }
                }
            });
        }
    }

    updateBtnStr(id){
        let sHour = id==1?"15":(id == 2)?"21":"23";
        this.setNodeString(cc.find("scale_node/bg/unreceiveBg"+id+"/btn/lab",this.node),this.getDifTime(sHour));
    }

    getDifTime(shour){
        let cur = new Date();
        let time = new Date(cur.getFullYear(),cur.getMonth(),cur.getDate(),shour);
        let diff = time.getTime()-cur.getTime();
        if(diff <= 0){
            this.unschedule(this.getDifTime)
            this.askMsg(2202,{
                type:0
            })
            return "0";
        }else{
            let hour = Math.floor(diff/3600000);
            let minute = Math.floor((diff-hour*3600000)/60000);
            let second = Math.floor((diff-hour*3600000-minute*60000)/1000);
            return hour.toString().padStart(2,'0')+":"+minute.toString().padStart(2,'0')+":"+second.toString().padStart(2,'0');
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
                window["AssetsUtil"].hideUiByBundleUrl("pre_onlineRewards",this.node);
                break;
            case "打开规则":
                cc.find("scale_node/rule",this.node).active = true;
                break;
            case "关闭规则":
                cc.find("scale_node/rule",this.node).active = false;
                break;                
            case "receive1":
                this.askMsg(2202,{
                    type:1,
                    id:1
                })
                break;    
            case "receive2":
                this.askMsg(2202,{
                    type:1,
                    id:2
                })
                break;    
            case "receive3":
                this.askMsg(2202,{
                    type:1,
                    id:3
                })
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
