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
export default class pre_dailyWheel extends BaseComponent {

    @property(cc.Node)
    lbitem:cc.Node = null

    @property(cc.ScrollView)
    scrollView: cc.ScrollView = null;

    @property(cc.Node)
    scrocontent:cc.Node = null

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    roundInfo = null;
    onEnable(): void {
        cc.game.on("2210", this.onDailyWheelMsg, this);
        this.askMsg(2210,{
            type:0,
        })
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
        window["net_ctr"].askMsg(2210, {
            type:0,
        });
        
    }

    onDisable(): void {
        cc.game.off("2210", this.onDailyWheelMsg, this)
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        
    }

    itemIndex = 0;//选项
    isCanDraw = false;
    recordDataList = [];
    severData = null;
    onDailyWheelMsg(data){
        this.severData = data;
        if(data.type == 0){      
            this.recordDataList = []
            for (let index = 0; index < this.severData.record.length; index++) {
                const element = this.severData.record[index];
                this.recordDataList.push(element)
                
            }
            let ToggleContainer = cc.find("scale_node/recordBg/ToggleContainer",this.node);
            for (let index = 0; index < data.roundInfo.length; index++) {
                const info = data.roundInfo[index];
                this.setNodeString(cc.find("toggle"+info.id+"/checkmark/pan/frame/drawBtnt/Label",ToggleContainer),"spin*0");
                if(info.id == this.itemIndex+1){
                    
                    if(info.state == 1){                        
                        this.isCanDraw = true
                        this.setNodeString(cc.find("toggle"+info.id+"/checkmark/pan/frame/drawBtnt/Label",ToggleContainer),"spin*1");
                    }else if(info.state == 2){
                        this.getNode("zhuanpan").angle = -60*info.position;
                        cc.find("toggle"+info.id+"/checkmark/pan/receivePanel/receive"+info.position,ToggleContainer).active = true;
                    }else if(info.state == 0){
                        
                    }
                    
                }

                cc.find("toggle"+info.id+"/redPoint",ToggleContainer).active = info.state == 1;
                
            }            
            let roundInfo = this.getRoundInfo(()=>{
                this.updateRoundInfo(data.payValue,this.roundInfo[this.itemIndex])
            });
            if(roundInfo){
                this.updateRoundInfo(data.payValue,this.roundInfo[this.itemIndex])
            }

            this.createRecordsBatch(this.recordDataList)
        }else if(data.type == 1){
            //抽奖之后
            let ToggleContainer = cc.find("scale_node/recordBg/ToggleContainer",this.node);
            for (let index = 0; index < data.roundInfo.length; index++) {
                const info = data.roundInfo[index];
                this.setNodeString(cc.find("toggle"+info.id+"/checkmark/pan/frame/drawBtnt/Label",ToggleContainer),"spin*0");
                if(info.id == this.itemIndex+1){
                    this.rotateWheelToZero(cc.find("toggle"+(this.itemIndex+1)+"/checkmark/pan/zhuanpan"+(this.itemIndex+1),this.node),-info.position*60);
                    
                    if(info.state == 2){
                    }else if(info.state == 0){
                        
                    }                    
                    
                }
                cc.find("toggle"+info.id+"/redPoint",ToggleContainer).active = info.state == 1;
                
            }

            let roundInfo = this.getRoundInfo(()=>{
                this.updateRoundInfo(data.payValue,this.roundInfo[this.itemIndex]);
            });
            if(roundInfo){
                this.updateRoundInfo(data.payValue,this.roundInfo[this.itemIndex]);
            }

            this.scheduleOnce(()=>{
                let info = data.roundInfo[this.itemIndex];
                cc.find("toggle"+(this.itemIndex+1)+"/checkmark/pan/receivePanel/receive"+info.position,ToggleContainer).active = true;
                var _reward = data.reward;
                let coin = 0
                for(let i in _reward){
                    let _msg = _reward[i];
                    coin += _msg.num.toNumber();
                }

                let winNode = cc.find("scale_node/win",this.node);
                this.setNodeString(cc.find("bg/winNum",winNode),coin/window["net_ctr"].huilv+"");
                winNode.active =  true;
            },3)

            
            
                
        }else if(data.type == 2)
        {
            for (let index = 0; index < data.record.length; index++) {
                
                const element = data.record[index];
                if (element.playerId == window["net_ctr"].getPlayId()) {
                    this.scheduleOnce(function(){
                        this.createRecord(element)
                        this.scrollView.scrollToBottom(1)
                    }.bind(this),3)
                }else{
                    this.createRecord(element)
                    this.scrollView.scrollToBottom(1)
                }

                this.recordDataList.push(element)
                
            }
            
        }

        // for (let index = 0; index < 5; index++) {
        //     this.getNode("hongdian" + String(index)).active = false
        // }
        // for (let index = 0; index < data.roundInfo.length; index++) {
        //     const element = data.roundInfo[index];
        //     if(element.state == 1){
        //         this.getNode("hongdian" + String(index)).active = true
        //     }
        // }
    }

    createRecordsBatch(records: any[]) {
        // const batchSize = 2; // 每次处理 20 条记录
        // for (let i = 0; i < records.length; i += batchSize) {
        //     const batch = records.slice(i, i + batchSize); // 获取当前批次的数据
    
        //     // 批量创建记录
        //     this.createRecordBatch(batch);
        // }

        this.createRecordBatch(records);
    
        // 滚动到视图底部
        this.scrollView.scrollToBottom(0);
    }
    createRecordBatch(batch: any[]) {
        const promises = batch.map(data => {
            // return new Promise<void>(resolve => {
            //     this.createRecord(data);
            //     resolve();
            // });
            this.createRecord(data);
        });
    }

    updateRoundInfo(payValue,info){
        let progress = Number(payValue) / Number(info.condition);
        cc.find("scale_node/recordBg/ProgressBar",this.node).getComponent(cc.ProgressBar).progress = progress;
    }

    getRoundInfo(callback){
        if(this.roundInfo) return this.roundInfo;
        window["net_ctr"].loadJson("ActiveRoundConf", function(json:any){
            console.log("ActiveRoundConf ", json);
            this.roundInfo = json;
            if(callback) callback();
        }.bind(this));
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
                if(this.isCanDraw){
                    window["net_ctr"].askMsg(2210, {
                        type:1,
                        param:String(this.itemIndex+1)
                    });
                }
                break;
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_dailyWheel",this.node);
                break;
            case "打开规则":
                cc.find("scale_node/rule",this.node).active = true;
                break;
            case "关闭规则":
                cc.find("scale_node/rule",this.node).active = false;
                break;
            case "关闭奖金":
                cc.find("scale_node/win",this.node).active = false;
                break
            case "left":
                this.itemIndex = Math.max(0,--this.itemIndex);
                cc.find("scale_node/recordBg/ToggleContainer/toggle"+(this.itemIndex+1),this.node).getComponent(cc.Toggle).isChecked = true;
                cc.find("scale_node/recordBg/right",this.node).getComponent(cc.Button).interactable = this.itemIndex < 4;
                cc.find("scale_node/recordBg/left",this.node).getComponent(cc.Button).interactable = this.itemIndex > 0;
                break;
        
            
            case "right":
                this.itemIndex = Math.min(4,++this.itemIndex);
                cc.find("scale_node/recordBg/ToggleContainer/toggle"+(this.itemIndex+1),this.node).getComponent(cc.Toggle).isChecked = true;
                if(this.itemIndex >= 4) {
                    cc.find("scale_node/recordBg/right",this.node).getComponent(cc.Button).interactable = false;
                }
                cc.find("scale_node/recordBg/right",this.node).getComponent(cc.Button).interactable = this.itemIndex < 4;
                cc.find("scale_node/recordBg/left",this.node).getComponent(cc.Button).interactable = this.itemIndex > 0;
                break;
        
            default:
                break;
        }
    }

    //转盘旋转
    rotateWheelToZero(targetNode: cc.Node,targetAngle) {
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
        // const targetAngle = 60;      // 最终停留的角度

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

    onToggle(event,eventData){
        // console.log("event = ",event,eventData);
        this.itemIndex = Number(eventData)-1;
        this.askMsg(2210,{
            type:0,
        })
        this.scrocontent.removeAllChildren();

    }

    createRecord(data:any){
        let tip = ["Bronze Wheel","Silver Wheel","Gold Wheel","Diamond Wheel","King‘s Wheel"]
        let tip1 = ["xiaomi 15","iphone 16 pro","iphone 16 max"]
        let item = cc.instantiate(this.lbitem)
        item.active = true
        this.scrocontent.addChild(item)
        
        
        item.getComponent(cc.RichText).string = "<color=#ff8f8d>Congrats! Player </c><color=#eebb48>"+ data.nickName + "</c><color=#ff8f8d> has just won </c><color=#eebb48>" + window["net_ctr"].getCoinStrByNum(Number(data.value)) + " INR</c>" + "<color=#ff8f8d> on </c><color=#eebb48>" + tip[data.type-1] + "</c><color=#ff8f8d> wheel!</c>"
        // if(data.value < 0){
        //     item.getComponent(cc.RichText).string = "<color=#ff8f8d>Chúc mừng người chơi：</c><color=#eebb48>"+ data.nickName + "</c><color=#ff8f8d> ở </c><color=#eebb48>" + tip[data.type-1] + "</c><color=#ff8f8d> trúng được </c><color=#eebb48>" + tip1[data.value*-1 - 1] + "</c>"
        // }

    }
}
