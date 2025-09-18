/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_newyear_item extends BaseComponent {
    
    @property(cc.SpriteFrame)
    biaoti_sp:cc.SpriteFrame[] = []

    @property(cc.SpriteFrame)
    zhizhen_sp:cc.SpriteFrame[] = []

    @property(cc.SpriteFrame)
    dipan_sp:cc.SpriteFrame[] = []

    @property(cc.Prefab)
    lbitem:cc.Prefab = null

    @property(cc.ScrollView)
    scrollView: cc.ScrollView = null;

    @property(cc.Node)
    scrocontent:cc.Node = null
    onDisable(): void {
        cc.game.off("2210", this.updateServe, this)
    }

    onEnable(): void {
        cc.game.on("2210", this.updateServe, this)
        this.getNode("zhuanguang").active = false
    }

    maxPoolSize: number = 50; // 池中最大预制件数

    private pool: cc.Node[] = []; // 对象池

    

    itemIndex = 0
    itemData = null
    page = 0
    updateItemData(data:any,index:number,pageIndex:number){
        this.itemIndex = index
        this.itemData = data
        this.page = pageIndex
        this.getNode("biaoti").getComponent(cc.Sprite).spriteFrame = this.biaoti_sp[this.itemIndex]
        // this.getNode("zhizhen").getComponent(cc.Sprite).spriteFrame = this.zhizhen_sp[this.itemIndex]
        this.getNode("dipan").getComponent(cc.Sprite).spriteFrame = this.dipan_sp[this.itemIndex]
        let reward = this.itemData.reward.split(";")
        this.getNode("lb0").active = true
        this.getNode("phone1").active = false
        this.getNode("phone2").active = false
        this.getNode("phone3").active = false
        console.log("sdashksdhkas",reward)
        let dat = data.endTime.split("-")
        this.getNode("endlb").getComponent(cc.Label).string = String(dat[2]) + "/"+String(dat[1]) + "/"+String(dat[0])
        for (let index1 = 0; index1 < reward.length; index1++) {
            let element = reward[index1];
            element = element.replace("[","")
            element = element.replace("]","")
            let element1 = element.split(",")[0]

            if(element1 > 0){
                let str = String(element1)
                // if(element1 > 10000){
                //     str = String(element1/1000) + "k"
                // }
                
                this.getNode("lb" + String(index1)).getComponent(cc.Label).string = "a" + window["net_ctr"].getCoinStrByNum(Number(str))
            }
            // else
            // {
            //     this.getNode("lb0").active = false
            //     this.getNode("phone" + String(element1*-1)).active = true
            // }
        }
        
        this.getNode("jindulb").getComponent(cc.Label).string = "Tips: A player gets one spin once his recharged amount that dayaccumulates to a total of " + window["Util"].simpleNum3(this.itemData.condition) + " INR."
        

        // if(this.itemIndex == 4){
        //     this.getNode("dipan").setPosition(cc.v2(-1,-12))
        //     this.getNode("timenode").setPosition(cc.v2(4,-18))
        //     // this.getNode("zhizhen").setPosition(cc.v2(0,240))
            
        // }

        // if(this.itemIndex == 3){
        //     this.getNode("dipan").setPosition(cc.v2(-1,-6))
        // }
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

    // updateRecord(pageIndex:number){
    //     if(pageIndex == this.itemIndex){
    //         this.scheduleOnce(function(){
    //             if(this.scrocontent.children.length > 0){
    //                 return
    //             }
    //             for (let index = 0; index < this.severData.record.length; index++) {
    //                 const element = this.severData.record[index];
    //                 this.createRecord(element)
    
    //             }
    //             this.scrollView.scrollToBottom(0)
    //         }.bind(this),0.5)

            
    //     }
    // }

    async updateRecord(pageIndex: number) {
        if (pageIndex === this.itemIndex) {
            // 延迟处理，避免阻塞主线程
            await this.delay(0.2);
    
            // 如果没有子节点，开始加载记录
            if (this.scrocontent.children.length < 8) {
                this.clearnRecord()
                console.log("this.severData.record",this.recordDataList)
                // 批量处理记录
                await this.createRecordsBatch(this.recordDataList);
            }
    
            
        }
    }
    
    /**
     * 延迟指定时间
     * @param seconds 延迟的时间（单位：秒）
     * @returns 返回一个 Promise，延迟后继续执行
     */
    delay(seconds: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, seconds * 1000));
    }
    
    /**
     * 批量处理记录
     * @param records 记录数据数组
     */
    async createRecordsBatch(records: any[]) {
        const batchSize = 2; // 每次处理 20 条记录
        for (let i = 0; i < records.length; i += batchSize) {
            const batch = records.slice(i, i + batchSize); // 获取当前批次的数据
    
            // 批量创建记录
            await this.createRecordBatch(batch);
    
            // 稍作延迟，避免卡顿
            await this.delay(0.1); // 0.1秒延迟
        }
    
        // 滚动到视图底部
        this.scrollView.scrollToBottom(0);
    }
    
    /**
     * 创建一批记录
     * @param batch 一批记录数据
     */
    async createRecordBatch(batch: any[]) {
        const promises = batch.map(data => {
            return new Promise<void>(resolve => {
                this.createRecord(data);
                resolve();
            });
        });
    
        await Promise.all(promises); // 等待所有记录创建完成
    }

    clearnRecord(){
        this.scrocontent.removeAllChildren()
    }

    severData = null
    isCanChou = false
    recordDataList = []
    //获取服务器数据
    updateServe(data:any){
        if(data.type == 0){
            this.severData = data
            
            this.severData.record.reverse()
            this.recordDataList = []
            for (let index = 0; index < this.severData.record.length; index++) {
                const element = this.severData.record[index];
                this.recordDataList.push(element)
                
            }
            let wid = data.payValue/this.itemData.condition*438
            if(wid > 438){
                wid = 438
            }


            let nn = Number(data.payValue) / Number(this.itemData.condition);

            // 使用 `Math.round` 保留 3 位小数
            let numbai = Math.round(nn * 1000) / 1000; // 保留 3 位小数

            // 输出调试信息
            console.log("充值金额和总金额", data.payValue, this.itemData.condition, numbai);

            // 如果 `numbai` 大于等于 1，设置为 1
            if (numbai >= 1) {
                numbai = 1;
            }

            // 使用 `toFixed(2)` 来确保百分比结果只保留 2 位小数
            this.setString("jdlb", String((numbai * 100).toFixed(1)) + "%");



            this.getNode("jindumack").width = wid
            this.isCanChou = false
            this.getNode("timelb").getComponent(cc.Label).string = "spin*0"

            for (let index = 0; index < 6; index++) {
                const element = index;
                this.getNode("lq"+String(index)).active = false
            }
            this.getNode("timenode").active = true
            for (let index = 0; index < data.roundInfo.length; index++) {
                const element = data.roundInfo[index];
                if(element.id == this.itemIndex+1 && element.state == 1){
                    this.isCanChou = true
                    this.getNode("timelb").getComponent(cc.Label).string = "spin*1"
                }

                if(element.id == this.itemIndex+1 && element.state == 2){
                    this.getNode("lq"+String(element.position)).active = true
                    this.getNode("timenode").active = false
                }

                if(element.id == this.itemIndex+1 && element.state == 0){
                    this.getNode("zhuanpan").angle = 0
                }

                if(element.id == this.itemIndex+1 && element.state == 2){
                    this.getNode("zhuanpan").angle = -60*element.position
                }
            }

            this.scrocontent.removeAllChildren()
            
            let delay = 1.5
            if(this.page == this.itemIndex){
                delay = 0.5
                console.log("延迟加载",delay)
                this.scheduleOnce(function(){
                    // for (let index = 0; index < data.record.length; index++) {
                    //     const element = data.record[index];
                    //     this.createRecord(element)

        
                    // }
                    // this.scrollView.scrollToBottom(0)
                    this.updateRecord(this.itemIndex)
                }.bind(this),delay)
            }
            else{

            }
            

        }
        else if(data.type == 1)
        {
            for (let index = 0; index < data.roundInfo.length; index++) {
                const element = data.roundInfo[index];
                if(element.id == this.itemIndex+1 && element.id == Number(data.param)){
                    this.isCanChou = false
                    this.getNode("timelb").getComponent(cc.Label).string = "spin*0"
                    this.rotateWheelToZero(this.getNode("zhuanpan"),element.position)
                }

                this.scheduleOnce(function(){
                    // this.createRecord(element)
                    if(element.id == this.itemIndex+1 && element.state == 2){
                        this.getNode("lq"+String(element.position)).active = true
                        this.getNode("timenode").active = false
                    }

                    
                    if(element.id == this.itemIndex+1 && element.state == 0){
                        this.getNode("zhuanpan").angle = 0
                    }
                }.bind(this),3)
                
            }


            
        }else if(data.type == 2)
        {
            
            // data.record.reverse();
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
        
        
        
    }

    isRun = false
    rotateWheelToZero(targetNode: cc.Node,indexID:number) {
        if (!targetNode || !targetNode.active) {
            console.error("目标节点不存在或未激活！");
            return;
        }
        if(this.isRun){
            return
        }
        this.isRun = true
        // this.getNode("zbtn").getComponent(cc.Button).interactable = false
        cc.tween(targetNode).stop();
        // targetNode.angle = 0
        if(targetNode.angle != 0){
            targetNode.angle = Math.floor(targetNode.angle) + 360*3
        }
        console.log("当前转盘角度",targetNode.angle)
        // 设定初始旋转速度和减速时间
        const totalRotationTime = 3; // 总旋转时间（秒）
        const slowDownTime = 1.5;    // 减速的时间（秒）
    
        // 计算旋转的目标角度和圈数
        let totalRotations = 360*3; // 设置为两圈的旋转（你可以根据需要调整）
        let targetAngle = 0;      // 最终停留的角度
        targetAngle = 360/6*indexID
        totalRotations = totalRotations + targetAngle
        // if(this.msgdata.reward.length > 0){
        //     if(this.msgdata.reward[0].num > 0){
        //         totalRotations = 360*3
        //     }
        //     else{
        //         totalRotations = totalRotations + 45
        //     }
            
        // }

        
        // 使用 cc.tween 进行动画控制
        cc.tween(targetNode) // 确保目标节点设置在最前面
            .to(totalRotationTime, { angle: -totalRotations }, { easing: 'quartOut' }) // 旋转两圈，并逐渐减速
            .call(() => {
                console.log("转盘结束")
                this.isRun = false
                // this.getNode("zbtn").getComponent(cc.Button).interactable = true
                this.getNode("zhuanguang").active = true
                this.scheduleOnce(function(){
                    this.getNode("zhuanguang").active = false
                }.bind(this),2)
            })
            .start();
    }
    
    
    
    

    onClickBtn(event:cc.Event, data:string){
        switch(data){
           
            case "转动":
                if (this.isCanChou) {
                    window["net_ctr"].askMsg(2210, {
                        type:1,
                        param:String(this.itemIndex+1)
                    });
                }
                else{

                }
                
                
            break;
            
            case "关闭":
                window["DD_LOG"].addWithMsg("ping_newyear1","关闭新年转盘活动")
                window["AssetsUtil"].hideSecondUi("pre_newyear");
            break;
           
        }
    }

    

    
}
