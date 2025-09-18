// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import rocketBaseComponent from "./rocket2BaseComponent";
import TableView from "./TableView2";
import lhNodePool from "./rocket2NodePool";
import lhScrollViewCtr from "./rocket2ScrollViewCtr";
import lhtimeLabel from "./rocket2timeLabel";
import rocket2List from "./rocket2List";



const {ccclass, property} = cc._decorator;
const TIME_ADD = 1;
const START_TIME = 0.5;
const RATIO_ADD = 0.2;
const START_RATIO = 1.2;

/**游戏id */
export const GAME_ID = cc.Enum({ 
    /**比大小*/
    game_smallBig :1,
    game_longHu :2,
    game_yxx :3,
    game_mini :4,
    game_dans :5,
    game_zhaoy :6,
    FishBundle :7,
    game_rocket :8,
    game_rocket2 :9,
    game_pdk :10,
})

/**游戏id */
export const BET_SEL_STATE = cc.Enum({ 
    SIMPLE :1,
    AUTO :2,
})

@ccclass
export default class pre_rocket2_main extends rocketBaseComponent {
    chooseChip:cc.Node|null = null;
    chooseChipData1:number = 0;
    chooseChipData2:number = 0;
    talkList = [];
    hisList = [];
    results = [];
    seatInfo = [];
    chooseType = null;
    dropPer = 1;
    noFlushFlag = false;

    runtimer = null;
    isAutoBet1 = false; //自动押注
    isAutoCatch1 = false; //自动提取
    
    isAutoBet2 = false; //自动押注
    isAutoCatch2 = false; //自动提取
    autoCatchRatio = 1.01;
    autoCatchRatio2 = 1.01;
    betListConf = null;

    @property(cc.Node)
    downViewNode:cc.Node = null

    // 小火箭
    @property(cc.Node)
    planeNode:cc.Node = null

    /**趋势图mask */
    @property(cc.Node)
    planeRunMask:cc.Node = null;

    // /**火箭走势线图 */
    @property(cc.Node)
    planeRunBg:cc.Node = null;
    @property(cc.Node)
    betPanel:cc.Node = null;
    
    @property(cc.Node)
    flyPanel:cc.Node = null;

    //历史比率模板
    @property(cc.Node)
    historyRatioItem:cc.Node = null;

    /**历史趋势 */
    @property(cc.Node)
    historycontent:cc.Node = null;
    @property(cc.Node)
    singleHistorycontent:cc.Node = null;
    /**玩家列表 */
    @property(TableView)
    playerView:TableView = null;

    @property(TableView)
    playerTopView:TableView = null;


    /**上一次玩家提现的时间 */
    lastWithDrawTime:number = 0;
    /**上一个最新倍率 */
    lastHistoryNew:cc.Node = null;    
    
    /**走完贝塞尔需要时间 */
    bezierTime:number = 5;

    /**贝塞尔点 */
    rocketPoinit:cc.Vec2[] = [];
    /**时间坐标开始时间 */
    startTime:number = START_TIME;
    /**倍率坐标开始倍率 */
    startRatio:number = START_RATIO;

    // 断线需要清理的参数

    

    playerlistArray = []

    gameStage = 0

    //押注区域1的下注金额
    selfdowncoin1 = 0
    selfdowncoin2 = 0
    alldowncoin1 = 0
    alldowncoin2 = 0
    /**初始化玩家下注列表 */
    initTableView(PlayerList?:any){        
        if(!PlayerList){
            this.playerView.init([],(item,index,_data:any[])=>{
                item.active = true;
                let multi = Number(_data[index].multi);
                item.getChildByName("name").getComponent(cc.Label).string = _data[index].nickName
                if(multi > 0){
                    let ratioL = item.getChildByName("ratio");
                    ratioL.getComponent(cc.Label).string = "x" + String(multi);
                    ratioL.color = this.getRatioColor(multi);
                }else{
                    let ratioL = item.getChildByName("ratio");
                    ratioL.getComponent(cc.Label).string = "     -"
                    ratioL.color = this.getRatioColor(multi);
                }
                item.getChildByName("betNum").getComponent(cc.Label).string = window["Util"].numToRmb(_data[index].money);

                if(multi > 0){
                    item.getChildByName("winNum").getComponent(cc.Label).string = window["Util"].numToRmb(_data[index].winMoney);
                    item.getChildByName("cashOutBg").active = true;
                }else{
                    item.getChildByName("winNum").getComponent(cc.Label).string = "    -";
                    item.getChildByName("cashOutBg").active = false;
                }

            })
        }else{
            PlayerList.sort((a,b)=>{
                let multia = Number(a.multi)
                let multib = Number(b.multi)
                if(multia != 0 || multib != 0){
                    return multib - multia;
                }  
                return multia - multib;
            })
            this.playerView.updataData(PlayerList);
        }
    }

    initTopTableView(PlayerList?:any){        
        if(!PlayerList){
            this.playerTopView.init([],(item,index,_data:any[])=>{
                item.active = true;
                let multi = Number(_data[index].multi);
                item.getChildByName("name").getComponent(cc.Label).string = _data[index].nickName
                if(multi > 0){
                    let ratioL = item.getChildByName("ratio");
                    ratioL.getComponent(cc.Label).string = "x" + String(multi);
                    ratioL.color = this.getRatioColor(multi);
                }else{
                    let ratioL = item.getChildByName("ratio");
                    ratioL.getComponent(cc.Label).string = "     -"
                    ratioL.color = this.getRatioColor(multi);
                }
                item.getChildByName("betNum").getComponent(cc.Label).string = window["Util"].numToRmb(_data[index].money);

                if(multi > 0){
                    item.getChildByName("winNum").getComponent(cc.Label).string = window["Util"].numToRmb(_data[index].winMoney);
                    item.getChildByName("cashOutBg").active = true;
                }else{
                    item.getChildByName("winNum").getComponent(cc.Label).string = "    -";
                    item.getChildByName("cashOutBg").active = false;
                }

            })
        }else{
            PlayerList.sort((a,b)=>{
                let multia = Number(a.multi)
                let multib = Number(b.multi)
                if(multia != 0 || multib != 0){
                    return multib - multia;
                }  
                return multia - multib;
            })
            this.playerTopView.updataData(PlayerList);
        }
    }


    animationQueue: any[] = [];
    maxConcurrentAnimations: number = 5;
    activeAnimations: number = 0;

    showWithDrawAnima(userid: number, name: string, coin: number, bet: number) {
        // this.animationQueue.push({ userid, name, coin, bet });
        // this.processAnimationQueue();
        this.startWithDrawAnima(userid, name, coin, bet);
    }

    processAnimationQueue() {
        setTimeout(() => {
            if(!this.isbeginfly){
                return
            }
            while (this.activeAnimations < this.maxConcurrentAnimations && this.animationQueue.length > 0) {
                const { userid, name, coin, bet } = this.animationQueue.shift();
                this.startWithDrawAnima(userid, name, coin, bet);
            }
        }, this.getRandomBetween(1,30));
    }

    getRandomBetween(min: number, max: number): number {
        return Math.random() * (max - min) + min;
    }

    simpleNum3(num:number){
        // k m b t a 
        if(num < 1000){
            return String(num);
        } else if(num < 1000000){
            return (num/1000).toFixed(2) + "K";
        } else if(num < 1000000000){
            return (num/1000000).toFixed(2) + "M";
        } else if(num < 1000000000000){
            return (num/1000000000).toFixed(2) + "B";
        } else if(num < 1000000000000000){
            return (num/1000000000000).toFixed(2) + "T";
        } else {
            return (num/1000000000000000).toFixed(2) + "A";
        }

    }

    startWithDrawAnima(userid: number, name: string, coin: number, bet: number) {
        let pos1 = cc.v2(0, 0);
        let pos2 = cc.v2(-20, 160);
        const curTime = new Date().getTime();
        if (curTime - this.lastWithDrawTime <= 100) {
            pos2 = cc.v2(-40 + 80 * Math.random(), 140 + 40 * Math.random());
            pos1 = cc.v2(-20 + 40 * Math.random(), 0);
        }
        this.lastWithDrawTime = curTime;

        // let node = this.withDrawNodeL.pop();
        // if (!node) {
        //     node = cc.instantiate(this.withDrawItem);
        //     this.withDrawItem.parent.addChild(node);
        // }
        // node.setPosition(this.planeNode.position);

        // const animaNode = node.getChildByName("animaNode");
        // const nameLabel = animaNode.getChildByName("name").getComponent(cc.Label);
        // const ratioLabel = animaNode.getChildByName("ratio").getComponent(cc.Label);
        // const goldLabel = animaNode.getChildByName("gold").getComponent(cc.Label);

        // nameLabel.string = name;
        // ratioLabel.string = `${bet}x`;
        // ratioLabel.node.color = this.getRatioColor(bet);
        // // goldLabel.string = (bet * coin).toFixed(2);
        // goldLabel.string = this.simpleNum3(bet * coin)

        // animaNode.setPosition(0, 0);
        // node.opacity = 255;
        // node.active = true;

        // const obj = { a: 1 };
        // const updatePosition = (val: number) => {
        //     animaNode.setPosition(this.getWithDrawBezier(1 - val, pos1, pos2));
        // };

        this.activeAnimations++;

        // cc.tween(obj)
        //     .to(1.5, { a: 0 }, {
        //         progress: (start, end, current, t) => {
        //             if (cc.isValid(node)) {
        //                 const val = start + (end - start) * t;
        //                 updatePosition(val);
        //                 if (val <= 0.6) {
        //                     node.opacity = (val / 0.6) * 255;
        //                 }
        //             }
        //         }
        //     })
        //     .call(() => {
        //         if (cc.isValid(node)) {
        //             this.withDrawNodeL.push(node);
        //             node.active = false;
        //             this.activeAnimations--;
        //             this.processAnimationQueue();
        //         }
        //     })
        //     .start();

        // cc.tween(obj)
        //     .to(2.3, { a: 0 }, {
        //         progress: (start, end, current, t) => {
        //             if (cc.isValid(node)) {
        //                 const val = start + (end - start) * t;
        //                 // updatePosition(val);
        //                 // Update position to move towards bottom-left
        //                 const moveX = -3 * t; // Move left by 50 units over time
        //                 const moveY = -3 * t; // Move down by 50 units over time
        //                 node.setPosition(node.position.x + moveX, node.position.y + moveY);

        //                 // Gradually fade out
        //                 if (val <= 0.6) {
        //                     node.opacity = (val / 0.6) * 255;
        //                 }
        //             }
        //         }
        //     })
        //     .call(() => {
        //         if (cc.isValid(node)) {
        //             // this.withDrawNodeL.push(node);
        //             node.active = false;
        //             this.activeAnimations--;
        //             // this.processAnimationQueue();
        //         }
        //     })
        //     .start();
    }



    /**玩家提出展示 */
    // showWithDrawAnima(userid:number,name:string,coin:number,bet:number){
    //     let pos1 = cc.v2(0,0);
    //     let pos2 = cc.v2(-20,160);
    //     let curTime = new Date().getTime();
    //     if(curTime - this.lastWithDrawTime <= 100){
    //         pos2 = cc.v2(-40 + 80 * Math.random(),140 + 40 * Math.random());
    //         pos1 = cc.v2(-20 + 40 * Math.random(),0);
    //         this.lastWithDrawTime = curTime;
    //     }else{
    //         this.lastWithDrawTime = curTime;
    //     }
    //     let node = this.withDrawNodeL.pop();
    //     if(!node){
    //         node = cc.instantiate(this.withDrawItem);
    //         this.withDrawItem.parent.addChild(node);
    //     }
    //     node.setPosition(this.planeNode.position);
    //     let animaNode = node.getChildByName("animaNode");
    //     animaNode.setPosition(0,0);
    //     node.opacity = 255;
    //     node.active = true;
    //     let obj = {a:1}
    //     cc.tween(obj)
    //         .to(1.5, { a: 0} ,{progress : (start, end, current, t) => {
    //             if (cc.isValid(node)) {
    //                 let val =  start + (end - start) * t;
    //                 animaNode.setPosition(this.getWithDrawBezier(1 - val,pos1,pos2));
    //                 animaNode.getChildByName("name").getComponent(cc.Label).string =name;
    //                 animaNode.getChildByName("ratio").getComponent(cc.Label).string = String(bet) + "x";
    //                 animaNode.getChildByName("ratio").color = this.getRatioColor(bet);
    //                 animaNode.getChildByName("gold").getComponent(cc.Label).string = String((bet * coin).toFixed(2))
    //                 if(val <= 0.6){
    //                     node.opacity = (val/0.4) * 255;
    //                 }
    //             }
    //         }})
    //         .call(()=>{
    //             if (cc.isValid(node)) {
    //                 node.active = false;
    //                 if(this.withDrawNodeL.length < 20){
    //                     this.withDrawNodeL.push(node);
    //                 }else{
    //                     node.removeFromParent();
    //                 }
    //             }
    //         })
    //         .start()
        
    //     // 判断是否自己
    //     if(userid == window["net_ctr"].getPlayId()){
    //         this.showMyWithDrawAniam(coin,bet);
    //     }
    // }

    


    /**我提取后的金币动画 */
    showMyWithDrawAniam(coin:number,bet:number){
        // console.log("this.selfdowncoin=====6")
        this.updateMyGetNum(coin,bet)

        this.setString("playerCoin", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
        this.setString("playercoinlabel", window["Util"].numToRmb(window["net_ctr"].getPlayCoin())+" INR");
       
    }


    ratioArray = []
    /**
     * 初始化历史趋势
     * @param ratio 
     * @param type -1-退出 0-获取 1-推送
     */
    initHistoryRatio(){
        let type = 2
        let ratio = this.ratioArray.slice().reverse()
        
        let content = this.historycontent;
        // let num = Math.max(ratio.length,this.historycontent.children.length);
        this.historycontent.removeAllChildren()


        for (let index = 0; index < ratio.length; index++) {
            let item = content.children[index];
            item = cc.instantiate(this.historyRatioItem);
            this.historycontent.addChild(item);
            item.active = true;
            let numL = item.getComponent(cc.Label);
            numL.string = ratio[index] + "x";
            let curColor = this.getRatioColor(ratio[index]);
            item.color = curColor;
        }

        this.singleHistorycontent.removeAllChildren();
        for (let index = 0; index < Math.min(ratio.length,17); index++) {
            let item = this.singleHistorycontent.children[index];
            item = cc.instantiate(this.historyRatioItem);
            this.singleHistorycontent.addChild(item);
            item.active = true;
            item.y = -15;
            // item.x = 20+(index+1)*51/2+index*20;
            let numL = item.getComponent(cc.Label);
            numL.string = ratio[index] + "x";
            let curColor = this.getRatioColor(ratio[index]);
            item.color = curColor;
        }


    }

    singleShowNum = 17;
    initHistoryRatio2(){
        let type = 2
        let ratio = this.ratioArray.slice().reverse()
        
        let content = this.historycontent;
        // let num = Math.max(ratio.length,this.historycontent.children.length);
        this.historycontent.removeAllChildren()


        for (let index = 0; index < ratio.length; index++) {
            let item = content.children[index];
            item = cc.instantiate(this.historyRatioItem);
            this.historycontent.addChild(item);
            item.active = true;
            let numL = item.getComponent(cc.Label);
            numL.string = ratio[index] + "x";
            let curColor = this.getRatioColor(ratio[index]);
            item.color = curColor;
        }
        let temp = cc.instantiate(this.historyRatioItem);
        temp.x = 0;
        temp.y = -15;
        temp.scale = 2;
        let numL = temp.getComponent(cc.Label);
        numL.string = ratio[0] + "x";
        let curColor = this.getRatioColor(ratio[0]);
        temp.color = curColor;
        let moveDiff = temp.width+20;
        let length = this.singleHistorycontent.children.length;
        // this.singleHistorycontent.removeAllChildren();
        this.singleHistorycontent.getComponent(cc.Layout).enabled = false;
        this.singleHistorycontent.addChild(temp);
        temp.active = true;

        if(length > 0){
            //做移动
            for (let index = 0; index < Math.min(ratio.length,this.singleShowNum); index++) {
                let item = this.singleHistorycontent.children[index];
                if(item){
                    item.zIndex = 1;
                    cc.tween(item)
                    .by(0.5,{x:moveDiff})
                    .start();
                }
            }
        }

        
        cc.tween(temp)
        .to(0.7,{x:temp.width/2+20,scale:1})
        .call(()=>{
            this.singleHistorycontent.getComponent(cc.Layout).enabled = true;
            temp.setSiblingIndex(0);
            if(this.singleHistorycontent.children.length > this.singleShowNum){
                let removeNode = this.singleHistorycontent.children[this.singleHistorycontent.children.length-1];
                removeNode.removeFromParent();
                removeNode.destroy();
            }
        })
        .start();
        


    }

    //上次选择的筹码
    selectDownIndex = 0
    // 选择筹码
    selectPag1(selectnode:cc.Node,clickName:string){
        if(this.downbuttonstatus != 1){
            return
        }
        let coinIndex = Number(clickName.split("_")[1])

        

        let downcoin = this.DOWN_COIN_LIST[coinIndex]
        if(this.selectDownIndex > coinIndex){
            this.chooseChipData1 = this.DOWN_COIN_LIST[coinIndex]
        }
        else{
            this.chooseChipData1 += this.DOWN_COIN_LIST[coinIndex]
        }
        this.selectDownIndex = coinIndex

        var _coin = window["net_ctr"].getPlayCoin();

        if(this.chooseChipData1 > _coin){
            window["public_ctr"].showFloatTip("金币不足");
            this.chooseChipData1 = _coin
        }
        this.getNode("rocket2BtnBetNum_1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
        this.getNode("rocket2betNum1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);

        console.log("当前选择的筹码",this.chooseChipData1)
    }

    selectDownIndex2 = 0

    selectPag2(selectnode:cc.Node,clickName:string){
        if(this.downbuttonstatus != 1){
            return
        }
        let coinIndex = Number(clickName.split("_")[1])

        

        let downcoin = this.DOWN_COIN_LIST[coinIndex]
        if(this.selectDownIndex2 > coinIndex){
            this.chooseChipData2 = this.DOWN_COIN_LIST[coinIndex]
        }
        else{
            this.chooseChipData2 += this.DOWN_COIN_LIST[coinIndex]
        }
        this.selectDownIndex2 = coinIndex

        var _coin = window["net_ctr"].getPlayCoin();

        if(this.chooseChipData2 > _coin){
            window["public_ctr"].showFloatTip("金币不足");
            this.chooseChipData2 = _coin
        }
        this.getNode("rocket2BtnBetNum_2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
        this.getNode("rocket2betNum2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);

        console.log("当前选择的筹码",this.chooseChipData2)
    }

    // 设置奖池
    setpoolcoin(coin:number){
        // this.poolLabel.getComponent(cc.Label).string = window["Util"].numToRmb(Number(coin))
    }

    flytime = 0
    flytimebegin = 0
    isbeginfly = false
    //大火箭起飞
    rocketUp(){
        // this.isbeginfly = false
        // this.waitRocket_Sp.getComponent(sp.Skeleton).setAnimation(0,"qifei",false);
        // this.waitRocket_Sp.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
        //     console.log("起飞结束")
            
        // })
    }

    

    getSystemOffsetMs() {
        let date = new Date();
        return date.getTime(); // 返回当前时间的时间戳（以毫秒为单位）
    }

    

    // 开始飞行
    initRocket(){
        
        // this.showRocketBg(3);
        this.isbeginfly = true
        this.planeRunBg.active = true;
        // this.runRocketNode.active = true;
        // this.planeNode.setPosition(0,22);
        this.cashNum = 0;
        
        this.planeRunMask.width = 0;
        this.planeRunMask.height = 0;
        // this.curRatio = 1;
        // this.startRatio = START_RATIO;
        this.runTimes(0);
        cc.tween(this.getNode("rocket2lightBg"))
        .to(0.5,{opacity:255})
        .start();
        // this.poolNode.setPosition(cc.v2(-400,214))
        console.log("rocket2起飞，我的押注1",this.selfdowncoin1)
        if(this.selfdowncoin1 > 0){
            this.setdownBtnstatus(3,1)
        }else{
            if(!this.istiqiandown1){
                this.setdownBtnstatus(1,1)
            }
            
        }
        if(this.selfdowncoin2 > 0){
            this.setdownBtnstatus(3,2)
        }else{
            if(!this.istiqiandown2){
                this.setdownBtnstatus(1,2)
            }            
        }
        
        this.planeRunBg.width = 702; //700
        this.planeRunBg.height = 305; //303
    }



    //结束飞行
    endFly(){
        this.isbeginfly = false
        this.planeRunBg.active = false;
        // this.runRocketNode.active = true;
        this.planeNode.setPosition(7,11);
        // this.planeNode.getComponent(sp.Skeleton).setAnimation(0,"fly",true);
        // console.log("this.selfdowncoin=====0")
        this.selfdowncoin1 = 0
        this.selfdowncoin2 = 0
        this.alldowncoin1 = 0
        this.alldowncoin2 = 0
        this.allticoin = 0
        this.setDownLabel()
        this.planeRunMask.width = 0;
        this.planeRunMask.height = 0;
        
        // this.selectDownIndex = 0
        // this.chooseChipData = 0
        // this.setString("downnumlb",String(this.chooseChipData))
    }

    allticoin = 0
    cashNum = 0;
    // 设置用户下注金额文本
    setDownLabel(){
        this.setString("selfdownLabel",window["Util"].numToRmb(this.selfdowncoin1) + "/")
        this.setString("allWinNum",window["Util"].numToRmb(this.allticoin))
    }
    
    /**显示火箭爆炸动画 */
    showRocketBomb(data:any){
        
        // this.planeNode.getComponent(sp.Skeleton).getComponent(sp.Skeleton).timeScale = 1.2
        // this.planeNode.getComponent(sp.Skeleton).setAnimation(0,"boom",false);
        this.sysServerRatio(data);
    }

    sysServerRatio(data:any){
        if(this._curRatio < data.multi){
            let obj = {a:this._curRatio};
            cc.tween(obj)
                .to(0.1, { a: data.multi} ,{progress : (start, end, current, t) => {
                    if (cc.isValid(this.node)) {
                        let val =  start + (end - start) * t;
                        this.curRatio = val;
                    }
                }})
                .start()
        }
    }

    /**获取当前阶段时间 */
    getStageTime(){
        // let stageTime = this.getTimestampDifferenceInSeconds(this.flytime,this.getSystemOffsetMs());
        // if(stageTime < 0){
        //     stageTime = 0;
        // }

        let stageTime = -this.getCountDown(Number(this.flytimebegin),Number(this.flytime)).seconds;
        if(stageTime < 0){
            stageTime = 0;
        }


        // console.log("时间1",this.flytime)
        // console.log("时间2",this.getSystemOffsetMs())
        
        return stageTime;
    }

    getTimestampDifferenceInSeconds(timestamp1, timestamp2) {
        let difference = Math.abs(timestamp1 - timestamp2); // 计算时间戳之间的差值（毫秒）
        // console.log("飞行时间",difference)
        let seconds = difference / 1000 // 将毫秒转换为秒
        return seconds;
    }

     /**
     * 倒计时
     * @param endTimeN 结束时间
     * @param offsetMs 服务器时间偏差
     * @return {d:number,h:number,m:number,s:number,seconds:number}
     */
    getCountDown(endTimeN:number,offsetMs:number):{d:number,h:number,m:number,s:number,seconds:number}{
        let endTime = new Date(Number(endTimeN));
        let seconds = Number((endTime.getTime() - (Number(new Date().getTime()) + offsetMs)) / 1000);//两个时间点的时间差(秒)
        let d = Number.parseInt((seconds / 3600 / 24) +"");//得到天数
        let h = Number.parseInt((seconds / 3600 % 24) + "");//小时
        let m = Number.parseInt((seconds / 60 % 60) + "");//分钟
        let s = Number.parseInt((seconds % 60) + "");//秒
        
        return { d : d , h : h , m : m , s : s , seconds : seconds };
    }

    update(dt){
            
        if(this.isbeginfly){
            let stageTime = this.getStageTime();
            // let time = this.luckRocketProxy.waitTime - stageTime;
            // if(time < 0){
            //     time = 0;
            // }
            // if(crashGetData.info.stage == 1){
            //     this.updateWaitTime(time)
            // }else if(crashGetData.info.stage == 3){//飞行阶段
                if(stageTime > 0){
                    this.runRocketLocation(stageTime);
                }
                
            // }
        }
    }


    /**火箭最大位置 */
    private _rocketMaxPos: cc.Vec2 = null;
    public get rocketMaxPos(): cc.Vec2 {
        if(!this._rocketMaxPos){
            this._rocketMaxPos = this.getRocketBezier(1);
        }
        return this._rocketMaxPos;
    }

    /**根据当前时间更新火箭的待机动画 */
    updateWaitTime(time:number){
        // let idx = Math.abs(Math.ceil(time/(this.downtimeNum/3)) - 3) + 1;
        // if(idx > 3){
        //     idx = 3;
        // }
        // let curAnima = this.waitRocket_Sp.getComponent(sp.Skeleton).animation;
        // let anima = "daiji" + idx;
        // if(curAnima != anima){
        //     this.waitRocket_Sp.getComponent(sp.Skeleton).setAnimation(0,anima,true);
        // }
    }


    isshang = false
    bodong = 0
    waitTime = 0;
    /**根据时间设置火箭位置 */
    runRocketLocation(time:number){
        let curPos = null;
        // console.log("rocket2 已经飞了多久",time)
        let timet = time/this.bezierTime;//
        if(timet <= 1){            
            this.isshang = false
            this.bodong = 0
            
            
            curPos = this.getRocketBezier(timet);
            // console.log("rocket2 火箭开始飞",curPos)
            // let nor = cc.v2(curPos.sub(cc.v2(this.planeNode.position)));
            // if(!(nor.x == 0 && nor.y == 0)){
            //     let angle = -((nor.signAngle(cc.v2(1,0))) * 180/Math.PI + 90);
            //     this.planeNode.angle = angle;
            // }
            
            this.planeNode.setPosition(curPos);
            this.runTimes(time,curPos);
            
            this.planeRunMask.width = this.planeNode.x-3 ;
            this.planeRunMask.height = this.planeNode.y-5;
        }else{
            
            curPos = this.rocketMaxPos;        
            this.planeRunMask.width = this.planeNode.x-3 ;
            this.planeRunMask.height = this.planeNode.y-5;
            
            if(this.isfirstenter){
                this.isfirstenter = false;
                this.planeNode.setPosition(curPos);
                // setTimeout(() => {
                //     this.updatePlaneDownUp();
                // }, 1000);
            }
            else{
                this.updatePlaneDownUp();                
            }
            
            this.updateShadowSize();
            this.runTimes(time,curPos);
        }
        
        
    }

    updatePlaneDownUp(){
        
        if(this.bodong <= 230){
            // this.rocketMaxPos = cc.Vec2()
            
            if(!this.isshang){
                this.bodong = this.bodong + 2
                // console.log("向下走")
                this.planeNode.setPosition(cc.v2(this.planeNode.position.x+0.5,this.planeNode.position.y - 0.6));
            }
        }
        else{
            this.isshang = !this.isshang
            this.bodong = 0            
        }

        if(this.bodong <= 230){
            // this.rocketMaxPos = cc.Vec2()
            
            if(this.isshang){
                this.bodong = this.bodong + 2
                // console.log("向上走")
                this.planeNode.setPosition(cc.v2(this.planeNode.position.x-0.5,this.planeNode.position.y + 0.6));
            }
        }
        else{
            this.isshang = !this.isshang
            this.bodong = 0
        }
    }

    //改变走势图尺寸
    updateShadowSize() {
        
        this.planeRunBg.width = this.planeNode.x -3; //703
        this.planeRunBg.height = this.planeNode.y -5; //308


    }

    updaeMissShadowSize(){
        
        
            // cc.tween(this.planeRunBg.node)
            // .by(0.2,{height:-60})
            // // .to(0.3,{height:-50,width:this.planeNode.x + 25})
            // .to(0.33,{height:this.planeNode.y + 13,width:this.planeNode.x + 67})
            // .start();
        
        
    }

    /**根据时间设置时间标尺位置 */
    runTimes(time:number,pos?:cc.Vec2){
        
        this.runRatio(time);
    }

    // 飞行配置
    ratioArr = [1,0.02,4.5]
    /** 当前的倍数 */
    private _curRatio: number = 1;
    public set curRatio(value: number) {
        this.updateCurRatio(value);

    }
    
    @property(cc.Label)
    ratioNum:cc.Label = null;

    updateCurRatio(value:number){
        let ratio = value.toFixed(2);
        let bigNum = Math.ceil(this._curRatio/5)*5;
        this._curRatio = Number(ratio);
        let curColor = this.getRatioColor(this._curRatio);
        // if(this._curRatio > 1.02){
        //     if((value > 11 && this._curRatio <= bigNum && value >= bigNum) || 
        //     this.ratioNum.node.color.r != curColor.r){
        //         cc.tween(this.ratioNum.node)
        //             .to(0.1,{scale:1.2})
        //             .to(0.1,{scale:1})
        //             .start();
        //     }  
        // }
        this.ratioNum.string = ratio+"x";
        // this.updateRocketAniam();

        this.updateMyGetNum1(Number(ratio));
        let lightBg = this.getNode("rocket2lightBg");
        lightBg.opacity = 255;
        lightBg.color = curColor;

    }

    /**根据当前倍率更新火箭的飞行动画 */
    updateRocketAniam(){
        // if(this.isbeginfly){
        //     let curAnima = this.planeNode.getComponent(sp.Skeleton).animation;
        //     if(this._curRatio < 1.5){
        //         if(curAnima != "feixing1"){
        //             this.planeNode.getComponent(sp.Skeleton).setAnimation(0,"feixing1",true);
        //         }
        //     }else if(this._curRatio < 10){
        //         if(curAnima != "feixing2"){
        //             this.planeNode.getComponent(sp.Skeleton).setAnimation(0,"feixing2",true);
        //         }
        //     }else{
        //         if(curAnima != "feixing3"){
        //             this.planeNode.getComponent(sp.Skeleton).setAnimation(0,"feixing3",true);
        //         }
        //     }
        // }
    }

    

    getRatioColor(multi:number){
        if(multi < 1.5){//绿色
            return cc.color(51, 178, 252);
        }else if(multi < 2){//蓝色
            return cc.color(51, 178, 252);
        }else if(multi < 3){//黄
            return cc.color(136, 59, 232);
        }else if(multi < 5){//紫
            return cc.color(136, 59, 232);
        }else if(multi < 10){//红
            return cc.color(136, 59, 232);
        }else{//橙
            return cc.color(179, 23, 168);
        }
    }


    /**更新提现金额飞行过程中 */
    updateMyGetNum1(bet:number){
        if(this.selfdowncoin1 > 0){
            let money = Math.floor(bet*this.selfdowncoin1)
            this.getNode("rocket2BtnCashOut_1").getComponent(cc.Label).string =  window["Util"].numToRmb(money);

        }
        if(this.selfdowncoin2 > 0){
            let money = Math.floor(bet*this.selfdowncoin2)
            this.getNode("rocket2BtnCashOut_2").getComponent(cc.Label).string =  window["Util"].numToRmb(money);

        }
    }

    // 当前倍数=1+0.5*A*时间*时间，A 为可配参数 0.01 
    /**根据时间设置倍数标尺位置 */
    runRatio(time:number){
        this.curRatio = this.ratioArr[0] + 0.5 * this.ratioArr[1] * time * time;
        // if(time <= this.bezierTime&&time == 0){//初始化位置
        //     this.ratioNode.children.forEach((node,idx)=>{
        //         if(idx < 5){
        //             node.name = (this.startRatio + (idx * 0.2)).toFixed(1);
        //             node.getChildByName("num").getComponent(cc.Label).string = node.name + "x"; 
        //             node.setPosition(node.x,this.getRocketBezier(Math.sqrt((Number(node.name) - 1)/(0.5 * this.ratioArr[1]))/this.bezierTime).y)
                    
        //         }else{
        //             node.active = false;
        //         }
        //     })
        // }
        // if(time > this.bezierTime){
        //     if(this.startRatio == START_RATIO){
        //         this.startRatio += RATIO_ADD;
        //     }else{
        //         if(this.ratioNode.children[this.ratioNode.children.length - 1].y <= 400){
        //             this.startRatio += RATIO_ADD;
        //         }
        //     }
            
        //     this.ratioNode.children.forEach((node,idx)=>{
        //         node.setPosition(node.x,((this.startRatio + (idx * (this.startRatio - 1))) - 1)/(this._curRatio - 1) * this.planeNode.y);
        //         node.name = ((this.startRatio + (idx * (this.startRatio - 1)))).toFixed(1);
        //         node.getChildByName("num").getComponent(cc.Label).string = node.name + "x";
        //         node.active = true;
                
        //     })
        // }
    }

    // 获取敌机旋转角度
    getdijiangle() {
        // this.getNode("diji").angle = 0
        // // 获取 planeNode 的世界坐标
        // const posA = this.planeNode.getPosition()
    
        // // 获取 diji 的世界坐标
        // const posB = this.getNode("diji").getPosition()
    
        // // 计算位置差
        // const dx = posA.x - posB.x;
        // const dy = posA.y - posB.y;
    
        // // 计算角度（弧度），Math.atan2 的结果是从 X 轴正方向逆时针计算
        // const angleRad = Math.atan2(dy, dx);
    
        // // 转换为角度
        // const angleDeg = cc.misc.radiansToDegrees(angleRad);
    
        // // 设置 diji 的旋转角度，减去 90 是因为 diji 默认朝向为 Y 轴正方向
        // this.getNode("diji").angle = angleDeg-22+180
    }
    

    // 飞机射击和躲避
    setbaozha(multi){
        // if(!this.isbeginfly)
        // {
        //     return
        // }
        // console.log("飞机爆炸")
        // window["AssetsUtil"].playSound("jiguang");
        window["AssetsUtil"].playSound("Over");
        //飞机飞离
        cc.tween(this.planeNode)
        .to(1,{position:cc.v3(1200,451,0)},{easing:t=>t*t})
        .start();
        this.ratioNum.node.color = cc.color(208,2,27);
        this.ratioNum.node.getChildByName("flewTip").active = true;
        this.ratioNum.string = (multi || 0)+"x";
        this.getNode("rocket2lightBg").opacity = 0;
        cc.find("gameFlyBg/bgMask/bgAni",this.flyPanel).getComponent(cc.Animation).pause();
        
        this.isbeginfly = false
        this.planeRunBg.active = false;
        this.getNode("betNumProgress").getComponent(cc.ProgressBar).progress = 0;
        this.winShowNum = 0;
    }


    // 飞机射击和躲避
    planepull(num:number){
        // if(!this.isbeginfly)
        // {
        //     return
        // }
        // this.planeNode.getComponent(sp.Skeleton).timeScale = 1
        // this.planeNode.getComponent(sp.Skeleton).setAnimation(0,"fly",true);  
        // const randomDelay = num + Math.random() * 1.5;

        // // 设置下一次调用
        // // this.scheduleOnce(() => {
        // //     // callWithRandomDelay();
        // //     this.nextdiaoyong()
        // // }, randomDelay);
        // this.scheduleOnce(this.nextdiaoyong,randomDelay)
    }

    isfirstmiss = false
    startMiss = false
    nextdiaoyong(){
        // this.planeNode.getComponent(sp.Skeleton).timeScale = 1
        // // if(this.isfirstmiss){
        // //     this.planeNode.getComponent(sp.Skeleton).timeScale = 1.3
        // // }
        // this.isfirstmiss = false
        // this.startMiss = true;
        // this.planeNode.getComponent(sp.Skeleton).setAnimation(0,"miss",false);
        // this.updaeMissShadowSize();
        // this.getdijiangle()
        // window["AssetsUtil"].playSound("jiguang");
        // this.getNode("diji").getComponent(sp.Skeleton).setAnimation(0,"attack",false);
        // if (this.planeNode.getComponent(sp.Skeleton)) {
        //     // 监听动画结束事件
        //     this.planeNode.getComponent(sp.Skeleton).setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
        //         const animationName = trackEntry.animation ? trackEntry.animation.name : "";
        //         if(animationName == "miss"){
        //             this.startMiss = false;
        //             this.planeNode.getComponent(sp.Skeleton).timeScale = 1
        //             this.planeNode.getComponent(sp.Skeleton).setAnimation(0,"fly",true);  
        //             this.getNode("diji").getComponent(sp.Skeleton).setAnimation(0,"idle",true);
        //             this.getNode("diji").angle = 0
        //             this.planepull(2.5)
        //         }

        //     });
        // }
    }

    /**获取火箭贝塞尔 */
    getRocketBezier(t: number){
        let posArray = [cc.v2(0,0),cc.v2(400,70),cc.v2(703,308)];
        return this.getTwoLevelBezier(t,posArray);
    }
    /**获取提出贝塞尔 */
    getWithDrawBezier(t: number,pos1:cc.Vec2,pos2:cc.Vec2){
        let posArray = [pos1,pos2,cc.v2(-70,34)];
        return this.getTwoLevelBezier(t,posArray);
    }
    //根据参数t(0-1) 返回二阶贝塞尔曲线坐标
    getTwoLevelBezier(t: number,posArray:cc.Vec2[]) {
        if(t > 1){
            t = 1;
        }
        if(t < 0){
            t = 0;
        }
        let x = 0;
        let y = 0;

        x = (1 - t) * (1 - t) * posArray[0].x + 2 * t * (1 - t) * posArray[1].x + t * t * posArray[2].x;
        y = (1 - t) * (1 - t) * posArray[0].y + 2 * t * (1 - t) * posArray[1].y + t * t * posArray[2].y;

        return cc.v2(x, y);
    };

    /**更新飞行背景动画 */
    showRocketBg(stage:number){
        // let anima = this.rockbg.getComponent(sp.Skeleton).animation;
        // if(stage == 1 || stage == 2){
        //     if(anima != "daiji"){
        //         this.rockbg.getComponent(sp.Skeleton).timeScale = 1;
        //         this.rockbg.getComponent(sp.Skeleton).setAnimation(0,"daiji",true);
        //     }
        // }else if(stage == 3){
        //     if(anima != "feixing"){
        //         this.rockbg.getComponent(sp.Skeleton).setAnimation(0,"feixing",true);
        //     }
        // }else if(stage == 4){
        //     if(anima == "feixing"){
        //         this.rockbg.getComponent(sp.Skeleton).timeScale = 0;
        //     }
        // }
    }

    rundowntimefun(){
        this.runt = this.runt - 0.1
        // this.downtime.getComponent(cc.Label).string = String(this.runt.toFixed(1))
        // this.updateWaitTime(this.runt)
        // if(this.runt <= 0){
        //     this.unschedule(this.rundowntimefun);
        //     this.downtime.getComponent(cc.Label).string = "0"
        // }
    }



    downruntime(totalTime) {
        // 如果已经有计时器在运行，则停止当前计时器
        if (this.runtimer) {
            clearInterval(this.runtimer);
            this.runtimer = null;
            this.getNode("downTimeProgress").getComponent(cc.ProgressBar).progress = 1;
        }
    
        // 如果 totalTime 大于 0，则创建新的计时器
        if (totalTime > 0) {
            
            let elapsedTime = 0;
    
            this.runtimer = setInterval(()=> {
                // 计时器每次执行间隔为 0.1 秒
                const interval = 0.1;
    
                // 更新已经经过的时间
                totalTime -= interval;
                // this.downtime.getComponent(cc.Label).string = String(totalTime.toFixed(1))
                this.getNode("downTimeProgress").getComponent(cc.ProgressBar).progress = totalTime/6;

                // 执行你的计时器逻辑，例如打印当前已经过去的时间
                // console.log("Elapsed Time: ", totalTime);
    
                // 如果已经超过总时长 totalTime，则停止计时器
                if (totalTime <= 0) {
                    clearInterval(this.runtimer);
                    this.runtimer = null;
                    // console.log("Timer stopped.");
                    this.getNode("downTimeProgress").getComponent(cc.ProgressBar).progress = 0;

                }
            }, 0.1*1000); // 将秒转换为毫秒
        }
    }


    runt = 0

    downtimeNum = 0
    
    //玩家下注动画
    beginDown(isSelf:Boolean){
        
        

        // // 随机生成位置
        // let position = cc.v2(333,347);
        // if(isSelf){
        //     position = cc.v2(-507,-233);
        // }
        // // 随机生成目标位置
        // let targetPosition = cc.v2(this.randomNum(-230,230),this.randomNum(-86,86));
        // // 移动动作持续时间
        // let duration = 0.4;
        // if(!isSelf){
        //     duration = 0.3
        // }

        // // 使用cc.instantiate方法创建Prefab实例
        // let prefabInstance = cc.instantiate(this.redPag);
        // // 设置Prefab实例的位置为随机生成的位置
        // prefabInstance.setPosition(position);
        // this.rewardPool.addChild(prefabInstance);

        // // 创建一个移动动作，将Prefab实例移动到随机生成的目标位置
        // let moveAction = cc.moveTo(duration , targetPosition);
        // // 创建一个旋转动作，随机自转旋转角度
        // let rotateAction = cc.rotateBy(duration , Math.random() * 360);
        // // 创建一个动作序列，先执行移动动作，再执行旋转动作
        // let sequenceAction = cc.spawn(moveAction, rotateAction);
        // // 执行动作序列
        // prefabInstance.runAction(sequenceAction);
    }

    touchContent2 = null;
    touchContent1 = null;
    touchContent2_2 = null;
    touchContent1_2 = null;
    onLoad(): void {
        // if(window["net_ctr"].IS_H5){
        //     this.getNode("back").active = false
        // }

        var _num = this.getMaxChip();
        this.chooseChipData1 = 1000;
        this.chooseChipData2 = 1000;
        this.bezierTime = this.ratioArr[2]
        
        this.initTableView();
        this.initTopTableView();
        // console.log("我的ID",window["net_ctr"].getPlayId())
        window["net_ctr"].loadJson("BetListConf", function(json:any){
            console.log("BetListConf ", json);
            for(let j = 0;j < json.length; j++) {
                let info = json[j];
                if(info.id == GAME_ID.game_rocket2){
                    this.betListConf = info;
                    let level = info.level.split(";");
                    for(let i = 1;i <= level.length;i++){
                        let node1 = cc.find("bg1/simple/betArea/numBg"+i,this.betPanel);
                        let node2 = cc.find("bg2/simple/betArea/numBg"+i,this.betPanel);
                        if(node1 && node2){
                            node1.getChildByName("num").getComponent(cc.Label).string = (Number(level[i-1])/window["net_ctr"].huilv).toString();
                            node2.getChildByName("num").getComponent(cc.Label).string = (Number(level[i-1])/window["net_ctr"].huilv).toString();
                        }
                        
                    }
                    break;
                }
            }
        }.bind(this));

        this.touchContent2 = cc.find("betPanel/bg1/simple/autoBet/catchMulBg/content2",this.node)
        this.touchContent1 = cc.find("betPanel/bg1/simple/autoBet/catchMulBg/content1",this.node)
        this.touchContent2_2 = cc.find("betPanel/bg2/simple/autoBet/catchMulBg/content2",this.node)
        this.touchContent1_2 = cc.find("betPanel/bg2/simple/autoBet/catchMulBg/content1",this.node)
        let touchNode1 = cc.find("betPanel/bg1/simple/autoBet/catchMulBg/opt1",this.node)
        let touchNode1_2 = cc.find("betPanel/bg2/simple/autoBet/catchMulBg/opt1",this.node)
        
        touchNode1.on(cc.Node.EventType.TOUCH_START,this.onTouchStart1,this);   
        touchNode1.on(cc.Node.EventType.TOUCH_MOVE,this.onTouchMove1,this);   
        touchNode1.on(cc.Node.EventType.TOUCH_END,this.onTouchEnd1,this);   
        touchNode1.on(cc.Node.EventType.TOUCH_CANCEL,this.onTouchCanel1,this);  

        touchNode1_2.on(cc.Node.EventType.TOUCH_START,this.onTouchStart1_2,this);   
        touchNode1_2.on(cc.Node.EventType.TOUCH_MOVE,this.onTouchMove1_2,this);   
        touchNode1_2.on(cc.Node.EventType.TOUCH_END,this.onTouchEnd1_2,this);   
        touchNode1_2.on(cc.Node.EventType.TOUCH_CANCEL,this.onTouchCanel1_2,this);
        
        let item = this.touchContent2.parent.getChildByName("temp");
        
        for(let i = 0;i < 99; i++){
            let node = cc.instantiate(item);
            node.parent = this.touchContent1.getChildByName("scrollView");
            node.y = i*30+6;
            node.x = 3;
            node.active = true;
            node.getComponent(cc.Label).string = (i+1);
        }
        for(let i = 0;i < 99; i++){
            let node = cc.instantiate(item);
            node.parent = this.touchContent1_2.getChildByName("scrollView");
            node.y = i*30+6;
            node.x = 3;
            node.active = true;
            node.getComponent(cc.Label).string = (i+1);
        }

        this.updateSelBtnState(BET_SEL_STATE.SIMPLE,BET_SEL_STATE.SIMPLE);
        this.updateSelBtnState(BET_SEL_STATE.AUTO,BET_SEL_STATE.SIMPLE);
        this.updateListSel(false)
        this.getNode("soundSwitch").getComponent(cc.Animation).play(window["public_ctr"].allowPlaySound()?"SwitchOn":"SwitchOff");
        this.getNode("musicSwitch").getComponent(cc.Animation).play(window["public_ctr"].allowPlayMusicBg()?"SwitchOn":"SwitchOff");
        cc.find("bg1/addBetArea",this.betPanel).active = !cc.find("bg2",this.betPanel).active;
        
        
    }
    onEnable(): void {
        // this.node.on("size-changed", this.changeSize, this);
        // this.changeSize();
        // this.chooseChipData = 1000;
        // //请求进入房间  
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:9
        });

        
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("flushGameCoin", this.flushGameCoin, this);
        cc.game.on("relogin", this.relogin, this);
        this.registNetEvent();

        // this.setString("my_nick_lb", window["net_ctr"].getPlayNick());
        // // this.noFlushFlag = false;
        // this.flushGameCoin();
        // //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), this.getCom("my_head_img", cc.Sprite));
        // if(window["net_ctr"].getPlayerVip() > 0){
        //     console.log("修改VIP头像框")
        //     window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang", cc.Sprite));
        // }
        cc.game["hall_ctr"].stopMusic();
        // window["AssetsUtil"].playMusicBg("GameMusic");
        this.recoverMusic();
    }
    onDisable(): void {
        this.isbeginfly = false;
        // this.downruntime(0)
        window["net_ctr"].askPlayInfo();
        cc.game.emit("backhall")
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("flushGameCoin", this.flushGameCoin, this);
        cc.game.off("relogin", this.relogin, this);
        this.deleNetEvent();
        this.stopMusic();
        cc.game["hall_ctr"].recoverMusic();
        clearTimeout(this.heartTimer);
        // if (this.node.parent){
        //     this.node.parent.off("size-changed", this.changeSize, this);
        // }

    }

    changeSize() {
        // let winSize = cc.view.getViewportRect();
        // let isHor = false;
        // if(winSize.width > winSize.height){
        //     isHor = true;
        // }
        // this.node.width = cc.winSize.width;
        // this.node.height = cc.winSize.height
        // // this.node.width = 100;
        // // this.node.height = 100;
        // // if(isHor){
        // //     const canvas = cc.find('Canvas').getComponent(cc.Canvas);
        // //     canvas.fitWidth  = false;
        // //     canvas.fitHeight = true;
        // // }
        // cc.view.setDesignResolutionSize(cc.winSize.width, cc.winSize.height, isHor?cc.ResolutionPolicy.FIXED_HEIGHT:cc.ResolutionPolicy.FIXED_WIDTH);

    }

    simpleSel1 = true; //是否普通下注界面1
    simpleSel2 = true; //是否普通下注界面2
    //更新押注区的选择自动的按钮状态
    updateSelBtnState(state,selState){
        let isSimple = state == BET_SEL_STATE.SIMPLE; //左右押注类型
        let isSelSimple = selState == BET_SEL_STATE.SIMPLE; //顶部选择类型
        let name = isSelSimple?"simple":"autoBet";
        let otherName = isSelSimple?"autoBet":"simple";
        
        cc.find("bg"+state+"/simple/simpleSel",this.betPanel).getComponent(cc.Button).interactable = !isSelSimple;
        cc.find("bg"+state+"/simple/autoBetSel",this.betPanel).getComponent(cc.Button).interactable = isSelSimple;
        cc.find("bg"+state+"/simple/simpleSel/Background",this.betPanel).active = isSelSimple;
        cc.find("bg"+state+"/simple/autoBetSel/Background",this.betPanel).active = !isSelSimple;

        if(isSimple){
            this.simpleSel1 = selState
        }else{
            this.simpleSel2 = selState
        }
        
        // if(state == 1){
        //     cc.find("bg1/simple",this.betPanel).getComponent(cc.Button).interactable = !isSimple;
        //     cc.find("bg1/autoBet",this.betPanel).getComponent(cc.Button).interactable = isSimple;
        //     cc.find("bg1/simple/Background",this.betPanel).active = isSimple;
        //     cc.find("bg1/autoBet/Background",this.betPanel).active = !isSimple;
        // }else{

        // }
    }

    //更新列表选择
    updateListSel(isTopSel){      
        let allBet = this.getNode("allBetSel");  
        let topSel = this.getNode("topSel");  
        allBet.getComponent(cc.Button).interactable = isTopSel;
        topSel.getComponent(cc.Button).interactable = !isTopSel;
        allBet.getChildByName("Background").active = !isTopSel;
        topSel.getChildByName("Background").active = isTopSel;
        if(isTopSel){
            //请求top排行榜 1:今日 2:昨日
            window["net_ctr"].askMsg(3016, {
                type:14,
                param:"0_1"
            });

            this.playerView.node.active = false;
            this.playerTopView.node.active = true;
        }else{
            
            this.playerView.node.active = true;
            this.playerTopView.node.active = false;
        }
    }

    stopAllActions(node: cc.Node) {
        // 停止该节点上所有的动作
        node.stopAllActions();

        // 递归处理所有子节点
        node.children.forEach(child => {
            this.stopAllActions(child);
        });
    }

    //恢复游戏音乐
    recoverMusic(){
        if(window["public_ctr"].allowPlayMusicBg()){
            //
            window["AssetsUtil"].playMusicBg("GameMusic");
        }else{
            
        }
    }
    //关闭游戏音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("GameMusic");
    }
    flushGameCoin(){
        if(this.noFlushFlag){
            console.log("延迟18秒刷新");
            this.scheduleOnce(function(){
                this.setString("playerCoin", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
                this.setString("playercoinlabel", window["Util"].numToRmb(window["net_ctr"].getPlayCoin())+" INR");
                // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
            }.bind(this), 18);
        }else{
            console.log("直接刷新火箭金币");
            this.setString("playerCoin", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
            this.setString("playercoinlabel", window["Util"].numToRmb(window["net_ctr"].getPlayCoin())+" INR");

            // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
        }
    }

    updateNumber(coinLabel: cc.Label,tocoin:number): void {
        let duration = 0.5;
        
        let odlstr = coinLabel.string
        let begincoin = Number(odlstr.replace(/,/g,""))

        let startValue = begincoin;
        console.log("开始金币",startValue)
        console.log("目标金币",Number(tocoin))
        let endValue = Number(tocoin);
    
        // 创建一个临时对象来保存数字变化
        let tempObject = { value: startValue };
    
        cc.tween(tempObject)
            .to(duration, { value: endValue }, {
                progress: (start, end, current, ratio) => {
                    let newValue = Math.round(start + (end - start) * ratio);
                    coinLabel.string = window["Util"].numToRmb(Number(newValue));
                    return current;
                }
            })
            .start();
    }

    flushPlayCoin(playId:number, coin:number){
        let _node = this.getTarNodeByPlayId(playId);
        if(_node){
            let _gold_lb = _node.getChildByName("gold_lb");
            if(_gold_lb){
                if(this.noFlushFlag){
                    this.scheduleOnce(function(){
                        _gold_lb.getComponent(cc.Label).string =  "$" + window["Util"].simpleNum(coin);
                    }.bind(this), 18);
                }else{
                    _gold_lb.getComponent(cc.Label).string =  "$" + window["Util"].simpleNum(coin);
                }
            }
        }
    }
    relogin(){
        console.log("检查 relogin ",new Date().getTime())
        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:9
        });
    }
    hideDesk(){
        console.log("切换后台");
        //离开房间
        this.unscheduleAllCallbacks();
        cc.Tween.stopAll();
        clearTimeout(this.heartTimer);

        // window["net_ctr"].askMsg(3007, {});
    }
    showDesk(){
        console.log("切换前台");
        this.noFlushFlag = false;
        this.flushGameCoin();
        cc.Tween.stopAll();

        // window["net_ctr"].askMsg(3001, {
        //     gameType:1,
        //     playType:9
        // });


    }
    //注册网络监听
    registNetEvent(){
        cc.game.on("1001", this.checkHeart, this);//检测心跳
        cc.game.on("2001", this.playerInfoChange, this);//玩家属性变化
        cc.game.on(3001 + "", this.emterRoom, this);//进入房间
        cc.game.on(3016 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.on(2504 + "", this.flushTalkList, this);//聊天消息
        cc.game.on(2503 + "", this.flushTalkList, this);
        cc.game.on(3007 + "", this.onbackroom, this);//退出房间
        cc.game.on("relogin", this.showDesk, this);
        cc.game.on("flushPlayCoin", this.flushPlayCoin, this);
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off("1001", this.checkHeart, this);//检测心跳
        cc.game.off("2001", this.playerInfoChange, this);//玩家属性变化
        cc.game.off(3001 + "", this.emterRoom, this);//进入房间
        cc.game.off(3016 + "", this.gameMsg, this);
        cc.game.off(2504 + "", this.flushTalkList, this);
        cc.game.off(2503 + "", this.flushTalkList, this);
        cc.game.off("relogin", this.showDesk, this);
        cc.game.off("flushPlayCoin", this.flushPlayCoin, this);
        cc.game.off(3007 + "", this.onbackroom, this);//退出房间
    }

    curTime = 0;
    heartTimer = null;
    checkHeart(){
        clearTimeout(this.heartTimer);
        if(this.curTime == 0) this.curTime = new Date().getTime();
        this.heartTimer = setTimeout(() => {
            console.log("心跳已经断开,正在重新连接");
            window["net_ctr"].askMsg(3001, {
                gameType:1,
                playType:8
            });
        }, 5000);
         
    }

    isfirstenter = false
    emterRoom(data:any){
        console.log("玩家进入房间 ");
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(3016, {
            type:0,
            param:""
        });

        
    }

    playerInfoChange(data:any){
        console.log("rocket2 playerInfoChange data == ",data)
    }

    onbackroom(data:any){
        //退出房间
        if(data.playerId == window["net_ctr"].getPlayId()){
            window["net_ctr"].setRoomId(-1);
            // window["AssetsUtil"].hideBundleUi("pre_game_longHu_talk");
            // window["AssetsUtil"].hideBundleUi("PoolView");
            window["AssetsUtil"].hideBundleUi("rocket2Rule");
            window["AssetsUtil"].hideBundleUi("pre_rocket2_main");
        }
    }
    initView(){
        this.ratioArray = []
        this.playerlistArray = []
    }
    
    downdetail(detail:any){
        for (const player of detail) {
            var _playerId = player.playerId;

            var _starNode = this.getNode("other_node");
            if(_playerId == window["net_ctr"].getPlayId()){
                //自己的投注
                _starNode = this.getNode("my_head");
            }else{
                //别人的投注
                _starNode = this.getTarNodeByPlayId(_playerId);
            }
            var _starPos = this.nodeSpacePosToNodeSpacePos(_starNode, this.getNode("chip_ac_node"));
            // var _param = data.param.split("_");
            var _type = player.betType;
            var _num = player.money;
            let _tarNode = this.getNode(_type);
            let _endPos = this.nodeSpacePosToNodeSpacePos(_tarNode, this.getNode("chip_ac_node"));
            this.playAnimationAc(_starNode, "drop_ac");
            this.playDropChip(_starPos, _endPos, _num-0, _playerId, _type);
        }
    }

    //玩家押注
    userDown(data:any){
        let isSelf = false
        if(data.playerId == window["net_ctr"].getPlayId()){
            
            isSelf = true
            
        }
        

        this.beginDown(isSelf)
        
    }

    ongameMsg(data:any){
        console.log("data.gameInfo.stage ==== ",data.gameInfo.stage)
        if(data.gameInfo.stage == 3){
            cc.find("gameFlyBg/bgMask/bgAni",this.flyPanel).getComponent(cc.Animation).play();
        }else{
            cc.find("gameFlyBg/bgMask/bgAni",this.flyPanel).getComponent(cc.Animation).pause();
        }
        // //推送下一期
        if(data.gameInfo.stage == 1){
            window["AssetsUtil"].playSound("Bet");
            cc.find("bg2/reduceBet",this.betPanel).opacity = this.selfdowncoin2 <= 0 ?255:150;
            cc.find("bg2/reduceBet",this.betPanel).getComponent(cc.Button).interactable = this.selfdowncoin2 <= 0;
            this.ratioNum.node.color = cc.color(255,255,255);
            this.ratioNum.node.getChildByName("flewTip").active = false;
            //金额不足,恢复默认
            if(window["net_ctr"].getPlayCoin() < this.chooseChipData1){
                this.chooseChipData1 = 1000;
                this.getNode("rocket2BtnBetNum_1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
                this.getNode("rocket2betNum1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
                this.getNode("rocket2BtnCashOut_1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);

            }

            if(window["net_ctr"].getPlayCoin() < this.chooseChipData2){
                this.chooseChipData2 = 1000;

                this.getNode("rocket2BtnBetNum_2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
                this.getNode("rocket2betNum2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
                this.getNode("rocket2BtnCashOut_2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);

            }
        //     this.setString("pollqi",data.gameInfo.period)
            this.ratioNum.string = "";
            this.getNode("rocket2lightBg").opacity = 0;

        //     // 开始下注
            // this.updateMyGetNum(0,0)
        //     this.waitRocket_Sp.getComponent(sp.Skeleton).setAnimation(0,"daiji1",false);
            
        //     // this.rewardPool.removeAllChildren()
            this.playerlistArray = []
            this.initTableView(this.playerlistArray)//押注阶段初始化玩家列表 设置压注信息
        //     //押注
            this.endFly()
            let nnow = this.getSystemOffsetMs()

            let lastTime = nnow - data.gameInfo.endTime
        //     // 
            this.downtimeNum = Number(((Number(data.gameInfo.forbidTime) - Number(data.gameInfo.endTime) - lastTime + window["net_ctr"].serverTime)/1000).toFixed(1))
        //     // let time = this.downtime - (new Date().getTime() - Number(data.deskInfo.turnTime) +  window["net_ctr"].serverTime)
            this.downruntime(this.downtimeNum)

        //     console.log("显示下注面板")
            this.downViewNode.active = true
            

            this.isfirstenter = false
            if(data.type == 0){
                this.isfirstenter = true
                //进房设置押注信息
                for (let index = 0; index < data.record.length; index++) {
                    let user = data.record[index];
                    this.playerlistArray.push(user)
                    let betType = user.betType;
                    if(user.playerId == window["net_ctr"].getPlayId()){
                        //这里要区分押注区?
                        // this.selfdowncoin1 = Number(user.money)
                        if(user.winMoney > 0 ){
                            // console.log("this.selfdowncoin=====3")
                            if(betType == 1){
                                this.selfdowncoin1 = Number(user.money)
                            }else{
                                this.selfdowncoin2 = Number(user.money)

                            }
                            
                        }
                        if(betType == 1){
                            this.chooseChipData1 = this.selfdowncoin1;
                        }else{
                            this.chooseChipData2 = this.selfdowncoin2;

                        }
                        
                    }
                }
            }


            if(this.selfdowncoin1 > 0){
                this.setdownBtnstatus(4,1,this.selfdowncoin1)
            }else{
        
                this.selfdowncoin1 = 0
                this.alldowncoin1 = 0
                // this.allticoin = 0
                this.setDownLabel()
                this.getNode("rocket2BtnBetNum_1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
                this.getNode("rocket2betNum1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
                this.getNode("rocket2BtnCashOut_1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);

                this.setdownBtnstatus(1,1)
            }

            if(this.selfdowncoin2 > 0){
                this.setdownBtnstatus(4,2,this.selfdowncoin1)
            }else{
        
                this.selfdowncoin2 = 0
                this.alldowncoin2 = 0
                // this.allticoin = 0
                this.setDownLabel()
                this.getNode("rocket2BtnBetNum_2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
                this.getNode("rocket2betNum2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
                this.getNode("rocket2BtnCashOut_2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);

                this.setdownBtnstatus(1,2)
            }

            // 下注1区域提前下注
            if(this.istiqiandown1 || this.isAutoBet1){
                if(!this.chooseChipData1){
                    return;
                }
                var _coin = window["net_ctr"].getPlayCoin();
                var _num = this.chooseChipData1;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                console.log("提前下注或者自动押注的请求下注 1")
                window["net_ctr"].askMsg(3016, {
                    type:1,
                    param: String(this.chooseChipData1)+"_1"
                });
            }

            if(this.istiqiandown2 || this.isAutoBet2){
                if(!this.chooseChipData2){
                    return;
                }
                var _coin = window["net_ctr"].getPlayCoin();
                var _num = this.chooseChipData2;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                console.log("提前下注或者自动押注的请求下注 2")
                window["net_ctr"].askMsg(3016, {
                    type:1,
                    param: String(this.chooseChipData2)+"_2"
                });
            }


        }else if(data.gameInfo.stage == 2){
        //     console.log("隐藏下注面板")
            this.istiqiandown1 = false
            this.istiqiandown2 = false
            this.downViewNode.active = false
            //不能下注了

        //     this.istiqiandown1 = false
        
        //     this.downruntime(0)
        //     //准备飞行
        //     this.rocketUp()
        //     this.isfirstmiss = true
        //     // this.rewardPool.removeAllChildren()
        }else if(data.gameInfo.stage == 3){
            
            cc.find("bg2/reduceBet",this.betPanel).opacity = 150;
            cc.find("bg2/reduceBet",this.betPanel).getComponent(cc.Button).interactable = false;
            // window["AssetsUtil"].playSound("Fly");
        //     console.log("隐藏下注面板1")
            this.downViewNode.active = false            

            this.flytimebegin = data.gameInfo.endTime;//上个状态结束时间
            console.log("rocket2 flytimebegin == ",Number(this.flytimebegin));

            
        //     // 飞行
            this.flytime = data.gameInfo.endTime - this.getSystemOffsetMs()
            if(data.type == 0){
                this.flytime = 0
            }
        //     console.log("起飞时间",String(data.gameInfo.endTime))
        //     console.log("当前时间",this.getSystemOffsetMs())
            // console.log("rocket2 时间差值",String(this.flytime))
            // console.log("rocket2 new Date().getTime() == ",new Date().getTime())
            console.log("rocket2 diff == ",Number(this.flytimebegin)-new Date().getTime())

            let stageTime = -this.getCountDown(Number(this.flytimebegin),Number(this.flytime)).seconds;
            console.log("时间起飞了：",String(stageTime))

            
            this.initRocket()
            this.isbeginfly = true;

            //断线重连飞行状态
            if(data.type == 0){
                // console.log("断线重连飞行状态")
                //进房设置押注信息
                for (let index = 0; index < data.record.length; index++) {
                    let user = data.record[index];
                    this.playerlistArray.push(user)
                    let betType = user.betType;
                    if(user.playerId == window["net_ctr"].getPlayId()){                       
                        
                        if(user.winMoney > 0){
                            // console.log("this.selfdowncoin=====3")
                            if(betType == 1){
                                this.selfdowncoin1 = 0
                            }else{
                                this.selfdowncoin2 = 0
                            }                            
                        }

                        if(betType == 1){
                            this.selfdowncoin1 = Number(user.winMoney) > 0?0:Number(user.money)
                            this.chooseChipData1 = this.selfdowncoin1
                        }else{
                            this.selfdowncoin2 = Number(user.winMoney) > 0?0:Number(user.money)
                            this.chooseChipData2 = this.selfdowncoin2
                        }

                        
                    }
                }
            }

            if(this.selfdowncoin1 > 0){
                this.setdownBtnstatus(3,1,this.selfdowncoin1)
            }else{
                if(!this.istiqiandown1){
                    this.setdownBtnstatus(1,1)
                }
                
            }
            if(this.selfdowncoin2 > 0){
                this.setdownBtnstatus(3,2,this.selfdowncoin2)
            }else{
                if(!this.istiqiandown2){
                    this.setdownBtnstatus(1,2)
                }                
            }
            
        }else if(data.gameInfo.stage == 4){
            
            cc.find("bg2/reduceBet",this.betPanel).opacity = 150;
            cc.find("bg2/reduceBet",this.betPanel).getComponent(cc.Button).interactable = false;
        //     console.log("隐藏下注面板2")
            this.downViewNode.active = false
            this.setbaozha(data.gameInfo.multi)
            console.log("爆炸:",data)
        //     this.updateCurRatio(Number(data.gameInfo.multi))
        //     // this.showRocketBomb(data.gameInfo)
            this.ratioArray = data.gameInfo.results
            if(data.type == 0){
                this.initHistoryRatio();
            }else{
                this.initHistoryRatio2();
            }
            
        //     // this.downruntime(0)
            
        }
    }

    setUserDownArray(record:any){
        let isSet = false
        for (let index = 0; index < this.playerlistArray.length; index++) {
            let data = this.playerlistArray[index];
            if(data.playerId == record.playerId){
                this.playerlistArray[index] = record
                isSet = true
            }
            
        }
        if(!isSet){
            this.playerlistArray.push(record)
        }
        
        
        this.setString("playerNum",String(this.playerlistArray.length)+"/"+this.playerlistArray.length+" Bets")
        this.getNode("betNumProgress").getComponent(cc.ProgressBar).progress = 1;
        
    }

    setCashNum(){
        this.setString("playerNum",Math.max(0,(this.playerlistArray.length-this.cashNum))+"/"+this.playerlistArray.length+" Bets");
        this.getNode("betNumProgress").getComponent(cc.ProgressBar).progress = Math.max(0,(this.playerlistArray.length-this.cashNum))/this.playerlistArray.length;
    }

    iscandownsound = true

    iscanupdateti = true

    titime = 0
    istiqiandown1 = false
    istiqiandown2 = false
    //游戏逻辑
    gameMsg(data:any){
        let param = data.param;
        // console.log("rocket2 回调 gameMsg data======= ",data)
        switch(data.type){
            case 0:
                // console.log("rocket2 进入房间 获取数据 gameMsg data======= ",data)
                this.setString("pollqi",data.gameInfo.period)
                this.isfirstenter = true
                this.getNode("menuShow").active = false
                this.istiqiandown1 = false
                this.istiqiandown2 = false
                // this.getNode("runbgfei").getComponent(sp.Skeleton).clearTracks()
                this.iscanupdateti = true
                this.iscandownsound = true
                this.setString("playerNum",String(data.playerNum))
                this.setpoolcoin(data.gameInfo.pool)
                //获取房间信息
                this.initView();
                this.flushRoomInfo(data.gameInfo);//刷新房间信息
                // this.userDown(data.record);
                this.ratioArray = data.gameInfo.results
                this.initHistoryRatio();
                // this.clearAllDownSelf();
                // this.flushSelfBetInfo(data.selfBet);//刷新自己的投注信息
                this.flushPlayList();//玩家列表
                // console.log("历史记录 ", JSON.stringify(data.gameInfo.results));
                // this.setString("play_num_lb", data.playerNum);
                // this.downdetail(data.detail)
                this.isbeginfly = false
                this.showRocketBg(data.gameInfo.stage)
                this.gameStage = data.gameInfo.stage
                
                this.selfdowncoin1 = 0
                this.selfdowncoin2 = 0
                this.alldowncoin1 = 0
                this.alldowncoin2 = 0
                this.allticoin = 0
                
                //进房设置押注信息
                for (let index = 0; index < data.record.length; index++) {
                    let user = data.record[index];
                    this.playerlistArray.push(user)
                    this.userDown(user);
                    if(user.betType == 1){
                        this.alldowncoin1 += Number(user.money)
                    }else if(user.betType == 2){
                        this.alldowncoin2 += Number(user.money)
                    }
                    
                    if(user.playerId == window["net_ctr"].getPlayId()){
                        console.log("我的押注信息",user)
                        let selfdowncoin = Number(user.money)
                        if(user.winMoney > 0){
                            this.allticoin = this.allticoin + Number(user.winMoney);
                            // console.log("this.selfdowncoin=====3")
                            if(user.betType == 1){
                                this.selfdowncoin1 = selfdowncoin;
                            }else if(user.betType == 2){
                                this.selfdowncoin2 = selfdowncoin;
                            }
                            
                            this.updateMyGetNum(user.winMoney,user.multi);
                        }

                        console.log("我的押注:",this.selfdowncoin1)
                    }
                }
                //初次进入游戏更新玩家列表
                this.initTableView(this.playerlistArray)//设置压注信息
                // this.selfdowncoin
                this.setDownLabel()

                this.ongameMsg(data)
                
                // this.checkAutoCatch(Number(data.autoMulti),true);

            break;
            case 1:
                            
                let betType = Number(data.param.split("_")[1]);
                

                if(data.playerId == window["net_ctr"].getPlayId()){
                    console.log("自己押注",data)  
                    if(betType == 1){
                        this.selfdowncoin1 = Number(data.param.split("_")[0]);
                    }else{
                        this.selfdowncoin2 = Number(data.param.split("_")[0]);   
                    }
                    console.log("自己下注",data.param)
                    window["net_ctr"].setPlayCoin(-Number(this.selfdowncoin1));//自己扣钱
                    this.setString("playerCoin", window["Util"].numToRmb(Number(window["net_ctr"].getPlayCoin())));
                    this.setString("playercoinlabel", window["Util"].numToRmb(window["net_ctr"].getPlayCoin())+" INR");
                    // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
                    this.setdownBtnstatus(4,betType)
                }
                if(betType == 1){
                    this.alldowncoin1 = this.alldowncoin1 + Number(this.selfdowncoin1)
                }else{
                    this.alldowncoin2 = this.alldowncoin2 + Number(this.selfdowncoin2)
                }
                

                //押注
                for (let index = 0; index < data.record.length; index++) {
                    let user = data.record[index];
                    
                    this.setUserDownArray(user)
                    this.userDown(user);
                }

                if(this.iscanupdateti){
                    this.iscanupdateti = false
                    this.scheduleOnce(function(){
                        //押注后更新玩家列表
                        this.initTableView(this.playerlistArray)//设置压注信息
                        this.iscanupdateti = true
                    }.bind(this),0.5)
                }
                

                //刷新下注金额
                this.setDownLabel()
                if(this.iscandownsound){
                    // window["AssetsUtil"].playSound("dans_bet");
                    this.iscandownsound = false
                    this.scheduleOnce(function(){
                        this.iscandownsound = true
                    }.bind(this),0.3)
                }   
                
                // this.flushChipClickType();
                // this.flushSelfBetInfo(data.selfBet);//刷新自己的投注信息
            break;
            case 2:
                betType = Number(data.param.split("_")[1]);
                //提现                
                if(this.isbeginfly){
                    // console.log("rocket2 提现 data = ",data)
                    
                    for (let index = 0; index < data.record.length; index++) {
                        let users = data.record[index];
                        
                        let multi = users.multi
                        for (let index1 = 0; index1 < this.playerlistArray.length; index1++) {
                            let element = this.playerlistArray[index1];
                            if(users.playerId == element.playerId && users.betType == element.betType ){
                                this.playerlistArray[index1] = users
                            }
                        }
                        
                        this.allticoin = this.allticoin + Number(users.winMoney)
                        this.cashNum ++;
                        this.setCashNum();

                        if(users.playerId == window["net_ctr"].getPlayId() && betType != 0){
                            window["net_ctr"].setPlayCoin(Number(users.winMoney))
                            window["AssetsUtil"].playSound("Release");
                            console.log("this.selfdowncoin==bettype===",betType)
                            if(betType == 1){
                                this.selfdowncoin1 = 0
                                
                            }else if(betType == 2){
                                this.selfdowncoin2 = 0
                            }
                            
                            let timestamp = Date.now() - this.titime;

                            console.log("rocket2 玩家提现",timestamp)
                            console.log("rocket2 提现 data = ",data)

                            this.showMyWithDrawAniam(Number(users.winMoney), multi);
                            this.istiqiandown1 = false
                            this.istiqiandown2 = false
                            this.setdownBtnstatus(1,betType)
                        }
                        // this.showWithDrawAnima(users.playerId,users.nickName,Number(users.winMoney),multi)
                        
                        // 
                        // this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
                    }
                    //刷新提现金额
                    this.setDownLabel()
                    if(this.iscanupdateti){
                        this.iscanupdateti = false
                        this.scheduleOnce(function(){
                            //提现后刷新玩家列表
                            this.initTableView(this.playerlistArray)//设置压注信息
                            this.iscanupdateti = true
                        }.bind(this),1)
                    }
                    
                }
                
            break;
            case 3:
                console.log("rocket2 推送状态  gameMsg data======= ",data.gameInfo.stage)
                
                // this.setpoolcoin(data.gameInfo.pool)
                this.isbeginfly = false
                // this.showRocketBg(data.gameInfo.stage)
                this.gameStage = data.gameInfo.stage
                
                //设置游戏状态
                this.ongameMsg(data)
                //初始化
                // this.initView();
                // this.flushRoomInfo(data.gameInfo);//刷新房间信息
                // this.flushSelfBetInfo(data.selfBet);//刷新自己的投注信息
                // this.flushPlayList(data.seatInfo);//玩家列表
                
                // this.setActive("star_ac", true);
                // this.playSpineAc(this.getNode("star_ac"), "animation3", function(){
                //     this.setActive("star_ac", false);
                // }.bind(this));
                // this.setString("play_num_lb", data.playerNum);
                // this.setString("self_all_lb", "0");//自己总的投注额
                // this.clearAllDownSelf();//清除自己所有投注信息
                // this.setActive("star_flag", true);
                // this.scheduleOnce(function(){
                //     this.setActive("star_flag", false);
                // }.bind(this), 1);
                // this.noFlushFlag = false;
                
            break;
            case 6:
                
            break;
            case 7:
                //人数变化
                // this.setString("playerNum",String(data.playerNum))
                
            break;
            case 11:
                let splitS = data.param.split("_");
                let autoMul = splitS[0]
                let index = Number(splitS[1])
                console.log("自动提取回调",data.param)
                
                this.checkAutoCatch(Number(autoMul),index,false);

            break
            case 13:
                //取消押注成功
                console.log("rocket2 取消押注成功",data)
                betType = Number(data.param.split("_")[1]);

                if(betType == 1){
                    this.selfdowncoin1 = 0;                    

                    this.istiqiandown1 = false;
                }else{
                    this.selfdowncoin2 = 0;
                    this.istiqiandown2 = false;
                    cc.find("bg2/reduceBet",this.betPanel).opacity = 255;
                    cc.find("bg2/reduceBet",this.betPanel).getComponent(cc.Button).interactable = true;
                }
                this.setdownBtnstatus(1,betType)
                
            break
            case 14:
                console.log("rocket2 排行榜",data.record)

                this.initTopTableView(data.record);
            break
        }
    }

    checkAutoCatch(autoMulti,index,isFirst){
        if(index == 1){
            if(isFirst && autoMulti > 1) cc.find("bg1/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string = String(autoMulti)
            if(this.isAutoCatch1 === autoMulti > 1) return
            this.isAutoCatch1 = autoMulti > 1;
            if(isFirst && !this.isAutoCatch1) return;
            cc.find("bg1/simple/autoBet/AutoCashOut/AutoCashOutSwitch",this.betPanel).getComponent(cc.Animation).play(this.isAutoCatch1?"SwitchOn":"SwitchOff");
        }else if(index == 2){
            if(isFirst && autoMulti > 1) cc.find("bg2/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string = String(autoMulti)
            if(this.isAutoCatch2 === autoMulti > 1) return
            this.isAutoCatch2 = autoMulti > 1;
            if(isFirst && !this.isAutoCatch1) return;
            cc.find("bg2/simple/autoBet/AutoCashOut/AutoCashOutSwitch",this.betPanel).getComponent(cc.Animation).play(this.isAutoCatch2?"SwitchOn":"SwitchOff");
        }
    }

    winShowNum = 0;
    /**更新提现金额 */
    updateMyGetNum(money:number,bet:number){
        if(money > 0){
            let spacingY = 10;
            let winShowLayout = this.getNode("winShowLayout");
            let winShowTemp = this.getNode("winShowTemp");
            let node = cc.instantiate(winShowTemp);
            node.getChildByName("winNum").getComponent(cc.Label).string = window["Util"].numToRmb(money);
            node.getChildByName("winRatio").getComponent(cc.Label).string = bet+"X";
            node.parent = winShowLayout;
            node.active = true;
            node.opacity = 255;
            this.winShowNum++;
            node.y = (this.winShowNum-1)*(node.height+spacingY)+node.height/2;
            node.x = node.width/2;
            cc.tween(node)
            .delay(1)
            .by(0.5,{y:25,opacity:-255})
            .call(()=>{
                node.active = false;
                node.removeFromParent();
                node.destroy();
            })
            .start();
        }
        else{
            
        }
        
    }

    //中奖金币表现
    resReward(rewards:any){
        
        let _fixList = [];
        for(let j in rewards){
            let _addMsg = rewards[j];
            let _playId = _addMsg.playerId;
            let _money = _addMsg.winMoney.toNumber();
            if(_fixList[_playId]){
                _fixList[_playId].showMoney += _money;
            }else{
                _fixList[_playId] = {
                    playerId: _playId,
                    showMoney: _money
                }
            }
        }
        for(let i in _fixList){
            let _msg = _fixList[i];
            let _playId = _msg.playerId;
            let _money = _msg.showMoney;
            if(_money){
                // console.log("_playId ", _playId);
                // console.log("赢取金币 ", _money);
            }
            let _playNode = this.getTarNodeByPlayId(_playId);
            if(!_playNode.getChildByName("show_coin_node")){
                continue;
            }
            // if(_playId == window["net_ctr"].getPlayId()){
            //     window["AssetsUtil"].playSound("lh_win");
            // }
            let _show_coin_lb = _playNode.getChildByName("show_coin_node").getChildByName("show_coin_lb");
            _show_coin_lb.getComponent(cc.Label).string = "+" + window["Util"].numToRmb(_money);
            _show_coin_lb.y = 0;
            _show_coin_lb.active = true;
            this.playMoveToAc(_show_coin_lb, cc.v2(0, 50), 80, function(){
                this.playWaitAc(_show_coin_lb, 0.2, function(){
                   _show_coin_lb.active = false; 
                }.bind(this));
            }.bind(this));
        }
        this.noFlushFlag = false;
        this.flushGameCoin();
    }
    //开奖
    resBigLittleOpen(data:any){
        console.log("大小开奖");
        this.setActive("wait_lb", true);
        this.setActive("down_time_lb", false);
        this.chooseType = null;
        //发牌
        this.playPutCardAc();
        //开牌
        this.scheduleOnce(function(){
            this.playOpenCardAc(data.result.curResult);
        }.bind(this), 2);
        
        //开奖
        var _list = data.result.curResult.split("_");
        var _num1 = _list[0].split(";")[0]-0;
        var _num2 = _list[1].split(";")[0]-0;
        this.scheduleOnce(function(){
            if(_num1 == _num2){
                //和
            }else if(_num1 > _num2){
                //龙
                // window["AssetsUtil"].playSound("l_win");
                this.playSpineAc(this.getNode("long_zhong_ac"), "animation", function(){
                    this.playSpineAc(this.getNode("long_zhong_ac"), "animation", function(){
                    
                    }.bind(this), false);
                }.bind(this), false);
            }else{
                //虎
                // window["AssetsUtil"].playSound("h_win");
                this.playSpineAc(this.getNode("hu_zhong_ac"), "animation", function(){
                    this.playSpineAc(this.getNode("hu_zhong_ac"), "animation", function(){
                    
                    }.bind(this), false);
                }.bind(this), false);
            }
            var _list = data.gameInfo.results.concat([]).slice(data.gameInfo.results.length-11, data.gameInfo.results.length);
            this.hisList = _list;
            console.log("开奖 ", this.hisList);
            this.getCom("his_list", lhScrollViewCtr).dataList = this.hisList;
            this.results = data.gameInfo.results;
            cc.game.emit("flushLuzi", data.gameInfo.results); 
            //筹码回收
            var _betTypeId = data.result.betTypeId;//中奖的位置
            this.showRewardFlag(_betTypeId);//显示中奖区域特效
            this.scheduleOnce(function(){
                this.deleEmptyChip(_betTypeId);//回收没中奖筹码
            }.bind(this), 1);
            this.scheduleOnce(function(){
                this.playWinChipAc();//中奖筹码
            }.bind(this), 3);

        }.bind(this), 11.5);
        
        

    }
    //关闭投注区域的中奖特效
    closeRewardFlag(){
        var _left_node = this.getNode("left_node");
        var _center_node = this.getNode("center_node");
        var _right_node = this.getNode("right_node");
        for(let i in _left_node.children){
            let _node = _left_node.children[i];
            _node.getChildByName("reward_flag").active = false;
            _node.getComponent(cc.Button).setSoundFlag(false);
        }
        for(let j in _center_node.children){
            let _node = _center_node.children[j];
            _node.getChildByName("reward_flag").active = false;
            _node.getComponent(cc.Button).setSoundFlag(false);
        }
        for(let k in _right_node.children){
            let _node = _right_node.children[k];
            _node.getChildByName("reward_flag").active = false;
            _node.getComponent(cc.Button).setSoundFlag(false);
        }
    }
    //显示投注区的中奖特效
    showRewardFlag(betTypeList:Array<number>){
        for(let i in betTypeList){
            let _type = betTypeList[i];
            this.getNode(_type+"").getChildByName("reward_flag").active = true;
        }
    }
    //回收没有中将的筹码
    deleEmptyChip(betTypeList:Array<number>){
        var _chip_ac_node = this.getNode("chip_ac_node");
        var _list = [];
        for(let i in _chip_ac_node.children){
            let _node = _chip_ac_node.children[i];
            let _betType = _node["betType"]-0;
            if(betTypeList.indexOf(_betType) < 0){
                //没中奖，回收
                _list.push(_node);
            }
        }
        var _tarNode = this.getNode("发牌器");
        while(_list.length){
            let _acNode = _list.shift();
            _acNode.zIndex = 1;
            this.moveToNode(_tarNode, _acNode, function(){
                _acNode.zIndex = 0;
                _chip_ac_node.getComponent(lhNodePool).recoveryItem(_acNode); 
            }.bind(this), 600 + window["Util"].symbolRandomNum(20,100))
        }
    }
    //往中奖区域抛筹码并且回收筹码
    playWinChipAc(){
        var _chip_ac_node = this.getNode("chip_ac_node");
        var _tarNode = this.getNode("发牌器");
        var _starPos = this.nodeSpacePosToNodeSpacePos(_tarNode, _chip_ac_node);
        //庄家抛出筹码
        var _acList = {};
        for(let i in _chip_ac_node.children){
            let _node = _chip_ac_node.children[i];
            let _endNode = this.getNode(_node["betType"]);
            let _endPos = this.nodeSpacePosToNodeSpacePos(_endNode, _chip_ac_node);
            let _key = _endNode.name + _node["betType"];
            if(!_acList[_key]){
                _acList[_key] = {
                    endPos: _endPos,
                    playId: _node["playId"],
                    num: _node["num"],
                    betType: _node["betType"]
                };
            }else{
                _acList[_key].num += _node["num"];
            }
        }
        console.log("合单 ", JSON.stringify(_acList));
        for(let k in _acList){
            let _chipAc = _acList[k];
            this.scheduleOnce(function(){
                this.playDropChip(_starPos, _chipAc.endPos, _chipAc.num, _chipAc.playId, _chipAc.betType); 
             }.bind(this), window["Util"].randomNum(1,10)/100);
        }
        //筹码回收到玩家身上
        this.scheduleOnce(function(){
            for(let j in _chip_ac_node.children){
                let _acNode = _chip_ac_node.children[j];
                let _endNode = this.getTarNodeByPlayId(_acNode["playId"]);
                _acNode.zIndex = 1;
                this.moveToNode(_endNode, _acNode, function(){
                    _acNode.zIndex = 0;
                    _chip_ac_node.getComponent(lhNodePool).recoveryItem(_acNode); 
                }.bind(this), 600 + window["Util"].symbolRandomNum(20,100))
            }
        }.bind(this), 2);
    }
    //播放发牌动作
    playPutCardAc(){
        this.setActive("show_card_1", true);
        this.getNode("show_card_1").scale = 0.1;
        var _starPos1 = this.nodeSpacePosToNodeSpacePos(this.getNode("发牌器"), this.getNode("card_1"));
        var _endPos1 = this.nodeSpacePosToNodeSpacePos(this.getNode("show_card_1"), this.getNode("card_1"));
        this.getNode("show_card_1").position = _starPos1;
        this.playMoveAndScale(this.getNode("show_card_1"), _endPos1, 600, function(){
            this.setActive("show_card_1", false);
            this.setActive("card_node1", true);
            this.getCom("card_node1", "card_ctr").resetCard();
        }.bind(this));
        
        this.setActive("card_node2", false);
        this.setActive("show_card_2", false);
        var _starPos2 = this.nodeSpacePosToNodeSpacePos(this.getNode("发牌器"), this.getNode("card_2"));
        var _endPos2 = this.nodeSpacePosToNodeSpacePos(this.getNode("show_card_2"), this.getNode("card_2"));
        this.scheduleOnce(function(){
            this.setActive("show_card_2", true);
            this.getNode("show_card_2").scale = 0.1;
            this.getNode("show_card_2").position = _starPos2;
            this.playMoveAndScale(this.getNode("show_card_2"), _endPos2, 500, function(){
                this.setActive("show_card_2", false);
                this.setActive("card_node2", true);
                this.getCom("card_node2", "card_ctr").resetCard();
            }.bind(this));
        }.bind(this), 1);
    }
    //播放开牌动作
    playOpenCardAc(curResult:any){
        var _list = curResult.split("_");
        var _list1 = _list[0].split(";");
        var _list2 = _list[1].split(";");
        var _num1 = _list1[0]-0;
        var _index1 = _list1[1];
        var _num2 = _list2[0]-0;
        var _index2 = _list2[1];
        this.setString("red_num_lb", _num1+"");
        this.setString("black_num_lb", _num2+"");
        this.setActive("左边", false);
        this.setActive("右边", false);
        this.getCom("card_node1", "card_ctr").setCardImg(_num1, _index1);
        this.getCom("card_node2", "card_ctr").setCardImg(_num2, _index2);
        window["AssetsUtil"].loadBundleImg("game_longHu_resources", "红底", this.getCom("左边", cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_longHu_resources", "红底", this.getCom("右边", cc.Sprite));
        //左边卡牌动作
        console.log("测试点， 播放卡牌动作");
        this.playAnimationAc(this.getNode("card_node1"), "card_open_ac", function(){
            // window["AssetsUtil"].playSound("lh_card");
            this.setActive("左边", true);
            this.playAnimationAc(this.getNode("左边"), "scale_ac");
        }.bind(this));
        //右边卡牌动作
        this.scheduleOnce(function(){
            this.playAnimationAc(this.getNode("card_node2"), "card_open_ac", function(){
                // window["AssetsUtil"].playSound("lh_card");
                this.setActive("右边", true);
                this.playAnimationAc(this.getNode("右边"), "scale_ac");
                //
                this.scheduleOnce(function(){
                    if(_num1 == _num2){
                        window["AssetsUtil"].loadBundleImg("game_longHu_resources", "lan", this.getCom("左边", cc.Sprite));
                        window["AssetsUtil"].loadBundleImg("game_longHu_resources", "lan", this.getCom("右边", cc.Sprite));
                    }else{
                        if(_num1 > _num2){
                            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "红底", this.getCom("左边", cc.Sprite));
                            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "黑底", this.getCom("右边", cc.Sprite));
                        }else{
                            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "黑底", this.getCom("左边", cc.Sprite));
                            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "红底", this.getCom("右边", cc.Sprite));
                        }
                    }
                }.bind(this), 1);
            }.bind(this));
        }.bind(this), 4.5);
    }
    //刷新房间信息
    flushRoomInfo(gameInfo:any){
        
        //游戏开始时间
        var _OpenTime = gameInfo.forbidTime;//开奖时间
        var _EndTime = gameInfo.endTime;//结束时间
        var _curTime = new Date().getTime() + window["net_ctr"].getSystemOffsetMs();
        // console.log("结束时间 ", (_EndTime - _curTime));
        if(_curTime >= _OpenTime){
            //已经开奖

        }else{
            //投注中
            
        }
        this.results = gameInfo.results;//历史记录
        //填充数据
        var _list = gameInfo.results.concat([]).slice(gameInfo.results.length-11, gameInfo.results.length);
        this.hisList = _list;
        console.log("刷新房间信息 ", this.hisList);
        // this.getCom("his_list", lhScrollViewCtr).dataList = this.hisList;
        // cc.game.emit("flushLuzi", this.results);
        
    }
    
    //刷新自己信息
    flushPlayList(){
        this.setString("nicknamelabel",window["net_ctr"].getPlayNick());
        this.setString("playerCoin", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
        this.setString("playercoinlabel", window["Util"].numToRmb(window["net_ctr"].getPlayCoin())+" INR");
        
        // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), this.getNode("my_head_img").getComponent(cc.Sprite));
    }
    
    //获取玩家id对应的节点
    getTarNodeByPlayId(playId:number){
        for(let i in this.seatInfo){
            let _msg = this.seatInfo[i];
            if(_msg.player.playerId == playId){
                var _node = this.getNode("player_" + (Number(i)+1));
                return _node;
            }
        }
        if(playId == window["net_ctr"].getPlayId()){
            return this.getNode("my_head");
        }
        return this.getNode("other_node");
    }
    //投掷回复
    resJoinBigLittle(data:any){
        // console.log("参与大小信息回复");
        var _playerId = data.playerId;
        var _starNode = this.getNode("other_node");
        if(_playerId == window["net_ctr"].getPlayId()){
            //自己的投注
            _starNode = this.getNode("my_head");
        }else{
            //别人的投注
            _starNode = this.getTarNodeByPlayId(_playerId);
        }
        var _starPos = this.nodeSpacePosToNodeSpacePos(_starNode, this.getNode("chip_ac_node"));
        var _param = data.param.split("_");
        var _type = _param[0];
        var _num = _param[1];
        let _tarNode = this.getNode(_type);
        let _endPos = this.nodeSpacePosToNodeSpacePos(_tarNode, this.getNode("chip_ac_node"));
        this.playAnimationAc(_starNode, "drop_ac");
        this.playDropChip(_starPos, _endPos, _num-0, _playerId, _type);
        var _betInfo = data.betInfo;
        var _longCount = 0;
        var _huCount = 0;
        var _heCount = 0;
        for(let i in _betInfo){
            let _msg = _betInfo[i];
            switch(_msg.type){
                case 301:
                    _longCount += _msg.value.toNumber();
                break;
                case 302:
                    _huCount += _msg.value.toNumber();
                break;
                case 303:
                    _heCount += _msg.value.toNumber();
                break;
            }
        }
        this.setString("all_long_lb", window["Util"].simpleNum(_longCount));
        this.setString("all_hu_lb", window["Util"].simpleNum(_huCount));
        this.setString("all_he_lb", window["Util"].simpleNum(_heCount));
    }
    //播放一个筹码投掷动作
    playDropChip(starPos:cc.Vec2, endPos:cc.Vec2, num:number = 1000, playId:number = 0, betType:number = 0){
        var _chipList = this.cliptChipList(num);
        if(_chipList.length > 10){
            _chipList = _chipList.splice(0, 10);
            // console.log("拆分超出上限数组 ", _chipList);
        }
        for(let i in _chipList){
            let _chipNum = _chipList[i];
            let _item = this.getCom("chip_ac_node", lhNodePool).getItem();
            let _pos = cc.v2(endPos.x, endPos.y);
            _item.parent = this.getNode("chip_ac_node");
            _item.zIndex = 1;
            _item.setPosition(starPos);
            _item["playId"] = playId;
            _item["num"] = num;
            _item["betType"] = betType;
            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "lh_chip_" + this.getChipIdByNum(_chipNum), _item.getComponent(cc.Sprite));
            let _dt = 0.4 + window["Util"].symbolRandomNum(10, 20)/200;
            _pos.x += window["Util"].symbolRandomNum(40, 60);
            _pos.y += window["Util"].randomNum(20, 30);
            if(betType == 301){
                _pos.x -= 40;
                _pos.y += 30;
            }
            if(betType == 302){
                _pos.x += 40;
                _pos.y += 30;
            }
            this.scheduleOnce(function(){
                _item.active = true;
                this.playJumpAcByHeight(_item, _pos, function(){
                    _item.zIndex = 0;
                }.bind(this), _dt, 150);
            }.bind(this), window["Util"].symbolRandomNum(10, 20)/200);
        }
        // window["AssetsUtil"].playSound("lh_bet");
    }
    //清空筹码
    clearAllChip(){
        var _chip_ac_node = this.getNode("chip_ac_node");
        while(_chip_ac_node.children.length){
            _chip_ac_node.getComponent(lhNodePool).recoveryItem(_chip_ac_node.children[0]);
            console.log("回收筹码");
        }
        this.setString("all_long_lb", window["Util"].simpleNum(0));
        this.setString("all_hu_lb", window["Util"].simpleNum(0));
        this.setString("all_he_lb", window["Util"].simpleNum(0));
    }
    //匹配最大筹码
    getMaxChip(){
        var _coin = window["net_ctr"].getPlayCoin();//金币
        var _list = this.DOWN_COIN_LIST;
        let _chooseNum = 1000;
        // for(let i in _list){
        //     let _num = _list[i];
        //     if(_num <= _coin){
        //         _chooseNum = _num;
        //     }
        // }
        return _chooseNum;
    }

    DOWN_COIN_LIST = [1000, 5000, 10000, 100000, 1000000,5000000]
    //拆分筹码数组
    cliptChipList(chipNum:number){
        var _list = this.DOWN_COIN_LIST;
        _list = _list.reverse();
        var _clipList = [];
        while(chipNum >= 1000){
            for(let i in _list){
                let _num = _list[i];
                if(_num <= chipNum){
                    _clipList.push(_num);
                    chipNum -= _num;
                }
            }
        }
        return _clipList;
    }
    //刷新路子
    flushLuziItem(item:cc.Node, data:any, index:number){
        var _list = data.split("_");
        var _num1 = _list[0].split(";")[0]-0;
        var _num2 = _list[1].split(";")[0]-0;
        if(_num1 == _num2){
            // 和
            item.getChildByName("和").active = true;
            item.getChildByName("龙").active = false;
            item.getChildByName("虎").active = false;
        }else if(_num1 > _num2){
            //龙
            item.getChildByName("和").active = false;
            item.getChildByName("龙").active = true;
            item.getChildByName("虎").active = false;
        }else{
            //虎
            item.getChildByName("和").active = false;
            item.getChildByName("龙").active = false;
            item.getChildByName("虎").active = true;
        }
        if(index == (this.getCom("his_list", lhScrollViewCtr).dataList.length-1)){
            item.getChildByName("当前").active = true;
        }else{
            item.getChildByName("当前").active = false;
        }
    }
    //刷新筹码的可点击状态
    flushChipClickType(){
        var _chip_list = this.getNode("chip_list");
        var _coin = window["net_ctr"].getPlayCoin();//金币
        for(let i in _chip_list.children){
            let _node = _chip_list.children[i];
            if(_node.active){
                let _data = this.getCom("chip_list", lhScrollViewCtr).getDataByUuid(_node.uuid);
                if(_coin >= _data){
                    //可选中
                    _node.getComponent(cc.Toggle).interactable = true;
                }else{
                    _node.getComponent(cc.Toggle).interactable = false;
                }
            }
        }
    }

    // 清除自己所有下注
    clearAllDownSelf(){
        var downList = [];
        downList.push(301);
        downList.push(302);
        downList.push(303);
        for (let index = 311; index < 319; index++) {
            downList.push(index)
        }

        for (let index = 321; index < 329; index++) {
            downList.push(index)
        }

        for (let index = 0; index < downList.length; index++) {
            var element = downList[index];
            // this.setString("down"+element.toString(), "");
            this.getNode(element.toString()).getChildByName("downlabel").getComponent(cc.Label).string = "";
        }

    }

    //刷新自己的投注信息
    flushSelfBetInfo(selfBet:any){
        var _num = 0;
        var self_down = {}
        for(let i in selfBet){
            let _msg = selfBet[i];
            _num += (_msg.value.toNumber());
            if (self_down[_msg.type.toString()]){
                self_down[_msg.type.toString()] = self_down[_msg.type.toString()] + _msg.value.toNumber()
            }
            else{
                self_down[_msg.type.toString()] = _msg.value.toNumber()
            }
        }
        //设置自己下注信息
        for (let key in self_down) {
            // this.setString("down"+key, window["Util"].simpleNum(self_down[key]));//自己总的投注额
            this.getNode(key).getChildByName("downlabel").getComponent(cc.Label).string = window["Util"].simpleNum(self_down[key]);
        }

        if(_num){
            this.setString("self_all_lb", window["Util"].simpleNum(_num));//自己总的投注额
        }
        
    }
    flushTalkList(data:any){
        console.log("聊天消息 ", data);
        if(data.chatInfo){
            this.talkList.push(data.chatInfo);
        }
        if(data.chats){
            this.talkList = data.chats.reverse();
        }
        cc.game.emit("flushTalkList", this.talkList);
    }
    //获取筹码值对应的图片id
    getChipIdByNum(num:number){
        switch(num){
            case 1000:
                return 1;
            break;
            case 5000:
                return 2;
            break;
            case 10000:
                return 3;
            break;
            case 100000:
                return 4;
            break;
            case 1000000:
                return 5;
            break;
            case 100000000:
                return 6;
            break;
            case 1000000000:
                return 7;
            break;
            case 500000000:
                return 8;
            break;
        }
        return 1;
    }
    //刷新筹码
    flushChipItem(item:cc.Node, data:any, index:number){
        // console.log("刷新筹码 ");
        // window["AssetsUtil"].loadBundleImg("game_longHu_resources", "lh_chip_" + this.getChipIdByNum(data), item.getChildByName("chip_bg_img").getComponent(cc.Sprite));
        // var _coin = window["net_ctr"].getPlayCoin();//金币
        // if(_coin >= data){
        //     //可选中
        //     item.getComponent(cc.Toggle).interactable = true;
        // }else{
        //     item.getComponent(cc.Toggle).interactable = false;
        // }
        // if(this.chooseChipData){
        //     if(this.chooseChipData == data){
        //         this.scheduleOnce(function(){
        //             item.getComponent(cc.Toggle).isChecked = true;
        //         }.bind(this), 0.1);
        //     }
        // }
    }
    

    downbuttonstatus = 1
    downbuttonstatus2 = 1
    //设置下注按钮状态 type： 1，下注  2取消下注下注 3提现按钮 4已下注  5提前下注下一把  downcoin：下注或者提现的金额
    setdownBtnstatus(type:number,betIndex:number,downcoin?:number){
               
        //提前下注
        if(betIndex == 1){
            this.downbuttonstatus = type
            if(this.istiqiandown1 && type == 1 ){
                type = 2;
            }
            if(type == 5){
                console.log("111")
            }
        }else if(betIndex == 2){
            this.downbuttonstatus2 = type;
            if(this.istiqiandown2 && type == 1 ){
                type = 2;
            }
        }
        
        if(this.isbeginfly && type == 2 ){
            type = 5;
        }

        if(betIndex == 1){      
            if(downcoin){
                this.chooseChipData1 = this.selfdowncoin1  
            }      
                     
            this.getNode("rocket2BtnBetNum_1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
            this.getNode("rocket2betNum1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
        // this.getNode("CashOutBtn").getChildByName("Num").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
        }else if(betIndex == 2){            
            if(downcoin){
                this.chooseChipData2 = this.selfdowncoin2;  
            } 
            this.getNode("rocket2BtnBetNum_2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
            this.getNode("rocket2betNum2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
        // this.getNode("CashOutBtn").getChildByName("Num").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
        }
        
        //根据状态显示按钮
        this.updateBetBtnShow(type,betIndex);
        
        
    }

    //type： 1，下注  2取消下注下注 3提现按钮 4已下注不可取消  5提前下注下一把
    updateBetBtnShow(type,betIndex){
        let betBtn = cc.find("bg"+betIndex+"/simple/betArea/betBtn",this.betPanel);
        let CancelBtn = cc.find("bg"+betIndex+"/simple/betArea/cancelBtn",this.betPanel);
        let WaitBtn = cc.find("bg"+betIndex+"/simple/betArea/waitBtn",this.betPanel);
        let CashOutBtn = cc.find("bg"+betIndex+"/simple/betArea/cashOutBtn",this.betPanel);
        // let Block1 = this.getNode("Block1");
        // let Block2 = this.getNode("Block2");
        // Block1.active = false;
        // Block2.active = false;
        
        if(type == 1){
            //押注
            betBtn.active = true;
            CancelBtn.active = false;
            WaitBtn.active = false;
            CashOutBtn.active = false;
            // betBtn.interactable = true;
        }else if(type == 2){
            //取消
            betBtn.active = false;
            CancelBtn.active = true;
            WaitBtn.active = false;
            CashOutBtn.active = false;
        }else if(type == 3){
            //提取
            betBtn.active = false;
            CancelBtn.active = false;
            WaitBtn.active = false;
            CashOutBtn.active = true;
            // Block2.active = true;
        }else if(type == 4){
            //取消
            betBtn.active = false;
            CancelBtn.active = true;
            WaitBtn.active = false;
            CashOutBtn.active = false;
            // Block1.active = true;
        }else if(type == 5){
            //等待下一局
            betBtn.active = false;
            CancelBtn.active = false;
            WaitBtn.active = true;
            CashOutBtn.active = false;
            // Block2.active = true;
        }
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "返回":
                if(this.selfdowncoin1 > 0){
                    window["public_ctr"].showFloatTip("游戏正在进行中不能退房");
                    return
                }

                if(window["net_ctr"].IS_H5)
                {
                    console.log("向vue3发送请求")
                    const message = {
                        message: 'gobacklobby',
                        data: { score: 100 }
                        };
                        // 发送消息给父窗口 (Vue 应用)
                        window.parent.postMessage(message, '*');
                        window["net_ctr"].askMsg(3007, {});
                    return
                }

                window["DD_LOG"].addWithMsg("dd_rocket1","退出火箭2游戏")
                window["net_ctr"].askMsg(3007, {});
                
            break;
            case "玩家列表":
                window["DD_LOG"].addWithMsg("dd_rocket2","打开火箭玩家列表")
                window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_playList");
            break;
            case "聊天":
                window["DD_LOG"].addWithMsg("dd_rocket5","打开火箭聊天")
                // window["AssetsUtil"].loadBundlePrefab("game_rocket_resources", "pre_rocket_chat");
            break;
            case "路子":
                window["DD_LOG"].addWithMsg("dd_rocket6","打开火箭路子")
                window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_luzi", function(node:cc.Node){
                    node.getComponent("pre_game_longHu_luzi").initView(this.results);
                }.bind(this));
            break;
            case "选择普通1":
                this.updateSelBtnState(BET_SEL_STATE.SIMPLE,BET_SEL_STATE.SIMPLE);
                let betArea = cc.find("bg1/simple/betArea",this.betPanel)
                cc.find("bg1/simple/autoBet",this.betPanel).active = false;
                
                betArea.y = -26;

            break            
            case "选择自动1":
                this.updateSelBtnState(BET_SEL_STATE.SIMPLE,BET_SEL_STATE.AUTO);
                betArea = cc.find("bg1/simple/betArea",this.betPanel)
                cc.find("bg1/simple/autoBet",this.betPanel).active = true;
                
                betArea.y = -9;
            break
            case "选择普通2":
                this.updateSelBtnState(BET_SEL_STATE.AUTO,BET_SEL_STATE.SIMPLE);
                betArea = cc.find("bg2/simple/betArea",this.betPanel)
                cc.find("bg2/simple/autoBet",this.betPanel).active = false;
                betArea.y = -26;
            break            
            case "选择自动2":
                this.updateSelBtnState(BET_SEL_STATE.AUTO,BET_SEL_STATE.AUTO);
                betArea = cc.find("bg2/simple/betArea",this.betPanel)
                cc.find("bg2/simple/autoBet",this.betPanel).active = true;
                betArea.y = -9;
            break
            case "AllBetSel":
                this.updateListSel(false)
            break;
            case "TopSel":
                this.updateListSel(true)
            break;
            case "下注1":
                
                window["AssetsUtil"].playSound("Press");
                if(this.downbuttonstatus == 3){
                    
                    this.titime = Date.now();
                    console.log("玩家请求提现",this.titime)
                    console.log("玩家请求提现参数_curRatio：",this._curRatio)
                    window["DD_LOG"].addWithMsg("dd_rocket7","火箭提现按钮")
                    window["net_ctr"].askMsg(3016, {
                        type:2,
                        param: String(this._curRatio)+"_1"
                    });

                    return
                }

                //取消下注
                if(this.downbuttonstatus == 4){
                    console.log("rocket2 取消下注")
                    window["net_ctr"].askMsg(3016, {
                        type:13,
                        param: "0_1"
                    });
                    return
                }


                if(this.gameStage != 1){
                    if(this.gameStage == 2){
                        this.istiqiandown1 = true
                        this.setdownBtnstatus(5,1)
                    }else{
                        if(this.downbuttonstatus == 1){
                            console.log("提前下注")
                            this.istiqiandown1 = true
                            this.setdownBtnstatus(2,1)
                            return
                        }

                        if(this.downbuttonstatus == 2){
                            console.log("取消提前下注")
                            this.istiqiandown1 = false
                            this.setdownBtnstatus(1,1)
                            return
                        }
                    }
                    
                    return
                }
                if(!this.chooseChipData1){
                    return;
                }
                
                var _coin = window["net_ctr"].getPlayCoin();
                var _num = this.chooseChipData1;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                console.log("rocket2请求下注")
                console.log("rocket2 下注了 data = ",String(this.chooseChipData1)+"_1")
                window["net_ctr"].askMsg(3016, {
                    type:1,
                    param: String(this.chooseChipData1)+"_1"
                });
                
            break;
            case "下注2":

                if(this.downbuttonstatus2 == 3){
                    
                    this.titime = Date.now();
                    console.log("玩家请求提现",this.titime)
                    console.log("玩家请求提现参数_curRatio：",this._curRatio)
                    window["DD_LOG"].addWithMsg("dd_rocket7","火箭提现按钮")
                    window["net_ctr"].askMsg(3016, {
                        type:2,
                        param: String(this._curRatio)+"_2"
                    });

                    return
                }

                //取消下注
                if(this.downbuttonstatus2 == 4){
                    console.log("rocket2 取消下注")
                    window["net_ctr"].askMsg(3016, {
                        type:13,
                        param: "0_2"
                    });
                    return
                }


                if(this.gameStage != 1){
                    if(this.gameStage == 2){
                        this.istiqiandown2 = true
                        this.setdownBtnstatus(5,2)
                    }else{
                        if(this.downbuttonstatus2 == 1){
                            console.log("提前下注")
                            this.istiqiandown2 = true
                            this.setdownBtnstatus(2,2)
                            return
                        }

                        if(this.downbuttonstatus2 == 2){
                            console.log("取消提前下注")
                            this.istiqiandown2 = false
                            this.setdownBtnstatus(1,2)
                            return
                        }
                    }
                    
                    return
                }
                if(!this.chooseChipData2){
                    return;
                }
                var _coin = window["net_ctr"].getPlayCoin();
                var _num = this.chooseChipData2;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                console.log("rocket2请求下注")
                console.log("rocket2 下注了 data = ",String(this.chooseChipData2)+"_1")
                window["net_ctr"].askMsg(3016, {
                    type:1,
                    param: String(this.chooseChipData2)+"_2"
                });
                
            break;
            case "提现1":
                //测试
                // if(this.isbeginfly){
                //     this.initHistoryRatio()
                //     this.showWithDrawAnima("hskds",888888,2)
                //     return
                // }
                this.titime = Date.now();
                console.log("玩家请求提现",this.titime)
                window["DD_LOG"].addWithMsg("dd_rocket7","火箭提现按钮")
                window["net_ctr"].askMsg(3016, {
                    type:2,
                    param: String(this._curRatio)+"_1"
                });
                
            break;
            case "提现2":
                this.titime = Date.now();
                console.log("玩家请求提现",this.titime)
                window["DD_LOG"].addWithMsg("dd_rocket7","火箭2提现按钮")
                window["net_ctr"].askMsg(3016, {
                    type:2,
                    param: String(this._curRatio)+"_2"
                });
                
            break;
            case "选择倍数1":
                cc.find("bg1",this.betPanel).zIndex = 2;
                cc.find("bg2",this.betPanel).zIndex = 1;
                let curCashMul = Number(cc.find("bg1/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string);
                this.autoCashNum1 = Math.floor(curCashMul*100/100);
                let index = (curCashMul*10)%10
                this.autoCashNum2 = (index%10)/10;
                let scrollView1 = this.touchContent1.getChildByName("scrollView") as cc.Node
                // let scrollView = this.touchContent.getChildByName("scrollView") as cc.Node
                
                // scrollView1.setPosition(0,60- (this.autoCashNum1-1)*30,0)
                // scrollView.setPosition(0,60- (index-1)*30,0)
                cc.find("bg1/simple/autoBet/catchMulBg",this.betPanel).active = true;
                
                setTimeout(() => {
                    scrollView1.y = 60- (this.autoCashNum1-1)*30;
                    let scrollView2 = this.touchContent2.getChildByName("scrollView");

                    //循环列表
                    let onUpdateItem:any = (data, item: cc.Node) =>
                    {
                        if (data == null) 
                        {
                            item.active = false
                            return;
                        }
                        item.active = true
                        let label = item.getComponent(cc.Label);
                        label.string = data;
                    }
                    let onUpdateSelect = (data)=>{
                        console.log("data === ",data)
                        this.autoCashNum2 = data/10;
                        this.autoCatchRatio = this.autoCashNum1+this.autoCashNum2;  
                        cc.find("bg1/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string = String(this.autoCatchRatio);
                        if(this.autoCatchRatio < 1.1){
                            this.autoCatchRatio = 1.1;
                            this.getCom("cashMul",cc.Label).string = this.autoCatchRatio.toString();
                        }
                        if(this.isAutoCatch1){            
                            window["net_ctr"].askMsg(3016, {
                                type:11,
                                param: String(this.autoCatchRatio)+"_1"
                            });
                        }
                    }
                    let dataList = []
                    for (let i = 0; i < 9; i++) {
                        dataList[dataList.length] = i+1
                    }
                    scrollView2.getComponent(rocket2List).initData(dataList,onUpdateItem,index,onUpdateSelect)
                }, 100);
                

            break
            case "隐藏选择倍数1":
                cc.find("bg1/simple/autoBet/catchMulBg",this.betPanel).active = false;
            break
            case "选择倍数2":                
                cc.find("bg1",this.betPanel).zIndex = 1;
                cc.find("bg2",this.betPanel).zIndex = 2;
                curCashMul = Number(cc.find("bg2/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string);
                this.autoCashNum1_2 = Math.floor(curCashMul*100/100);
                index = (curCashMul*10)%10
                this.autoCashNum2_2 = (index%10)/10;
                scrollView1 = this.touchContent1_2.getChildByName("scrollView") as cc.Node;
                cc.find("bg2/simple/autoBet/catchMulBg",this.betPanel).active = true;
                
                setTimeout(() => {
                    scrollView1.y = 60- (this.autoCashNum1_2-1)*30
                    // scrollView.y = 60- (index-1)*30
                    let scrollView2 = this.touchContent2_2.getChildByName("scrollView");

                    //循环列表
                    let onUpdateItem:any = (data, item: cc.Node) =>
                    {
                        if (data == null) 
                        {
                            item.active = false
                            return;
                        }
                        item.active = true
                        let label = item.getComponent(cc.Label);
                        label.string = data;
                    }
                    let onUpdateSelect = (data)=>{
                        console.log("data === ",data)
                        this.autoCashNum2_2 = data/10;
                        this.autoCatchRatio2 = this.autoCashNum1_2+this.autoCashNum2_2;  
                        cc.find("bg2/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string = String(this.autoCatchRatio2);
                        if(this.autoCatchRatio2 < 1.1){
                            this.autoCatchRatio2 = 1.1;
                            this.getCom("cashMul",cc.Label).string = this.autoCatchRatio2.toString();
                        }
                        if(this.isAutoCatch1){            
                            window["net_ctr"].askMsg(3016, {
                                type:11,
                                param: String(this.autoCatchRatio2)+"_2"
                            });
                        }
                    }
                    let dataList = []
                    for (let i = 0; i < 9; i++) {
                        dataList[dataList.length] = i+1
                    }
                    scrollView2.getComponent(rocket2List).initData(dataList,onUpdateItem,index,onUpdateSelect)
                }, 100);
                

            break
            case "隐藏选择倍数2":
                cc.find("bg2/simple/autoBet/catchMulBg",this.betPanel).active = false;
            break
            
            case "取消押注":
                // cc.find("bg1/simple/autoBet/catchMulBg",this.betPanel).active = false;

            break
            case "downpag_0_1":
                this.selectPag1(event.target,data)
            break;
            case "downpag_1_1":
                this.selectPag1(event.target,data)
            break;
            case "downpag_2_1":
                this.selectPag1(event.target,data)
            break;
            case "downpag_3_1":
                this.selectPag1(event.target,data)
            break;
            case "downpag_4_1":
                this.selectPag1(event.target,data)
            case "downpag_5_1":
                // this.selectPag(event.target,data)

            break;
            case "downpag_0_2":
                this.selectPag2(event.target,data)
            break;
            case "downpag_1_2":
                this.selectPag2(event.target,data)
            break;
            case "downpag_2_2":
                this.selectPag2(event.target,data)
            break;
            case "downpag_3_2":
                this.selectPag2(event.target,data)
            break;
            case "downpag_4_2":
                this.selectPag2(event.target,data)
            case "downpag_5_2":
                // this.selectPag2(event.target,data)

            break;
            case "增加押注1":
                this.chooseChipData1+= 100;
                this.getNode("rocket2BtnBetNum_1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
                this.getNode("rocket2betNum1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
            break;
            case "减少押注1":
                this.chooseChipData1= Math.max(this.DOWN_COIN_LIST[0],this.chooseChipData1-100);
                this.getNode("rocket2BtnBetNum_1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
                this.getNode("rocket2betNum1").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData1);
            break;
            case "增加押注2":
                this.chooseChipData2+= 100;
                this.getNode("rocket2BtnBetNum_2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
                this.getNode("rocket2betNum2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
            break;
            case "减少押注2":
                this.chooseChipData2= Math.max(this.DOWN_COIN_LIST[0],this.chooseChipData2-100);
                this.getNode("rocket2BtnBetNum_2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
                this.getNode("rocket2betNum2").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData2);
            break
            case "自动押注1":
                this.isAutoBet1 = !this.isAutoBet1;
                if(this.isAutoBet1 && (this.selfdowncoin1 <= 0 && !this.istiqiandown1)){
                    this.onClickBtn(event,"下注1");
                }
                cc.find("bg1/simple/autoBet/AutoBet/AutoBetSwitch",this.betPanel).getComponent(cc.Animation).play(this.isAutoBet1?"SwitchOn":"SwitchOff");
                
            break;
            
            case "自动押注2":
                this.isAutoBet2 = !this.isAutoBet2;
                if(this.isAutoBet2 && (this.selfdowncoin2 <= 0 && !this.istiqiandown2)){
                    this.onClickBtn(event,"下注2");
                }
                cc.find("bg2/simple/autoBet/AutoBet/AutoBetSwitch",this.betPanel).getComponent(cc.Animation).play(this.isAutoBet2?"SwitchOn":"SwitchOff");
                
            break;
            case "自动提取1":    
                this.autoCatchRatio = Number(cc.find("bg1/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string);              
                window["net_ctr"].askMsg(3016, {
                    type:11,
                    param: String(this.isAutoCatch1?0:this.autoCatchRatio)+"_1"
                });
                

            break;            
            case "自动提取2":    
                this.autoCatchRatio2 = Number(cc.find("bg2/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string);              
                window["net_ctr"].askMsg(3016, {
                    type:11,
                    param: String(this.isAutoCatch2?0:this.autoCatchRatio2)+"_2"
                });
                

            break;
            case "自动提取倍率":
                // this.autoCatchRatio = Number(this.getCom("cashMul",cc.Label).string);  
                // if(this.autoCatchRatio < 1.1){
                //     this.autoCatchRatio = 1.1;
                //     this.getCom("cashMul",cc.Label).string = this.autoCatchRatio.toString();
                // }
                // if(this.isAutoCatch){            
                //     window["net_ctr"].askMsg(3016, {
                //         type:11,
                //         param: String(this.autoCatchRatio)
                //     });
                // } 
            break;
            
            case "加倍":
                // if(!this.chooseChipData){
                //     return;
                // }
                // var _coin = window["net_ctr"].getPlayCoin();
                // this.dropPer = this.dropPer*2;
                // var _num = this.chooseChipData*this.dropPer;
                // if(_num > _coin){
                //     window["public_ctr"].showFloatTip("金币不足");
                //     return;
                // }
                // window["net_ctr"].askMsg(3016, {
                //     type:1,
                //     param: this.chooseType + "_" + _num
                // });
            break;
            case "奖池":
                // window["DD_LOG"].addWithMsg("dd_rocket8","打开火箭奖池")
                // window["AssetsUtil"].loadBundlePrefab("game_rocket_resources", "PoolView");
            break;
            case "历史记录":
                // if(this.historyMask.getContentSize().height > 100){
                //     this.historyMask.setContentSize(1280,67)
                //     this.getNode("historymianban").active = false
                // }
                // else{
                //     this.historyMask.setContentSize(1280,500)
                //     this.getNode("historymianban").active = true
                // }
            break;
            
            case "隐藏菜单":
                this.getNode("menuShow").active = false;
            break;
            case "点击菜单":
                this.getNode("menuShow").active = !this.getNode("menuShow").active
            break;
            case "投注记录":
                this.getNode("menuShow").active = false
                
                window["AssetsUtil"].loadBundlePrefab("game_aviator_resources", "pre_rocket2_his");
            break;
            case "排行榜":
                this.getNode("menuShow").active = false
                // window["AssetsUtil"].loadBundlePrefab("game_rocket_resources", "pre_rocket_rank");
            break;
            case "规则":
                this.getNode("menuShow").active = false
                window["DD_LOG"].addWithMsg("dd_rocket3","打开火箭规则")
                window["AssetsUtil"].loadBundlePrefab("game_aviator_resources", "rocket2Rule");
            break;
            case "关闭规则":
                window["DD_LOG"].addWithMsg("dd_rocket4","关闭火箭2规则")
                window["AssetsUtil"].hideBundleUi("rocket2Rule");
            break;            
            case "打开多列记录":
                cc.find("historyScr/roundHistoryView",this.node).active = true;
            break;
            case "关闭多列记录":
                cc.find("historyScr/roundHistoryView",this.node).active = false;
            break;

            case "播放音效":
                var _sound = window["Util"].getDate("playSound");
                if(window["public_ctr"].allowPlaySound()){
                }
                this.getNode("soundSwitch").getComponent(cc.Animation).play(!window["public_ctr"].allowPlaySound()?"SwitchOn":"SwitchOff");

                window["Util"].saveDate("playSound", JSON.stringify({
                    playFlag: !window["public_ctr"].allowPlaySound()
                }));
            break;
            case "播放音乐":
                
                this.getNode("musicSwitch").getComponent(cc.Animation).play(!window["public_ctr"].allowPlayMusicBg()?"SwitchOn":"SwitchOff");
                
                window["Util"].saveDate("playMusic", JSON.stringify({
                    playFlag: !window["public_ctr"].allowPlayMusicBg()
                }));
                if(window["public_ctr"].allowPlayMusicBg()){
                    // console.log("开启音乐");
                    if(!cc.audioEngine.isMusicPlaying()){
                        window["AssetsUtil"].playMusicBg("GameMusic");
                    }
                }else{
                    // console.log("关闭音乐");
                    window["AssetsUtil"].stopMusicBg("GameMusic");
                }
            break;
            case "减少押注区域":
                cc.find("bg2",this.betPanel).active = false;
                cc.find("bg1",this.betPanel).y = 0;
                cc.find("bg1/addBetArea",this.betPanel).active = true;
            break;
            case "增加押注区域":
                cc.find("bg2",this.betPanel).active = true;
                cc.find("bg1",this.betPanel).y = 144;
                cc.find("bg1/addBetArea",this.betPanel).active = false;

            break;

        }
    }

    startPos = cc.v2(0);
    endPos = cc.v2(0);
    autoCashNum1 = 0;
    autoCashNum2 = 0;
    autoCashNum1_2 = 0;
    autoCashNum2_2 = 0;
    onTouchStart(event){
        this.startPos = event.getLocation();
        console.log("offY this.startPos============= ",this.startPos.y);

    }

    onTouchMove(event){
        const deltaY = event.getLocation().y-this.startPos.y;
        let offY = Math.abs(deltaY);
        // if(offY < 3) return;
        this.startPos = event.getLocation();
        console.log("offY onTouchMove this.startPos 2============= ",this.startPos.y);

        // if (offY < 10) return;
        let ratio = deltaY/30;//122 带方向
        let ratio2 = offY/30;//122
        console.log("offY ============= ",offY," ratio2 = ",ratio2);

        let scrollView2 = this.touchContent2.getChildByName("scrollView");

        cc.tween(scrollView2)
            .by(0.5*ratio2,{y:deltaY*4})
            .call(()=>{    
                if(scrollView2.y > 60){
                    cc.tween(this.touchContent2.getChildByName("scrollView"))
                    .to(0.2,{y:60})
                    .start();  
                }         
                
                if(scrollView2.y < -180){
                    cc.tween(this.touchContent2.getChildByName("scrollView"))
                    .to(0.2,{y:-180})
                    .start();  
                }

                
            })
            .start();
    }

    onTouchEnd(event){
        this.touchEndNext(event)
    }

    onTouchCanel(event){
        this.touchEndNext(event)

    }

    touchEndNext(event){
        let scrollView = this.touchContent2.getChildByName("scrollView");
        let modY = scrollView.y%30;
        
        console.log("next y == ",scrollView.y," mody == ",modY)
        if(Math.abs(modY) > 15){
            modY = -(30-Math.abs(modY));
        }else{
            modY = -modY;
        }
        console.log("next modY == ",modY)

        cc.tween(this.touchContent2.getChildByName("scrollView"))
            .to(0.2,{y:scrollView.y+modY})
            .call(()=>{   
                //计算选中
                let mul = scrollView.y/30;
                let index = Math.abs(mul)+3;
                if(scrollView.y > 0){
                    index = 2-mul;
                }
                index = Math.ceil(index)+1;
                this.autoCashNum2 = index/10;
                console.log(" this.autoCashNum 2 = ",this.autoCashNum2)
                cc.find("bg1/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string = String(this.autoCashNum1+this.autoCashNum2)
            })
            .start();

            
        
        
    }

    onTouchStart1(event){
        this.startPos = event.getLocation();
        console.log("offY this.startPos============= ",this.startPos.y);

    }

    onTouchMove1(event){
        console.log("touchmove")
        const deltaY = event.getLocation().y-this.startPos.y;
        let offY = Math.abs(deltaY);
        
        this.startPos = event.getLocation();
        console.log("offY onTouchMove this.startPos 2============= ",this.startPos.y);

        // if (offY < 10) return;
        let ratio = deltaY/30;//122 带方向
        let ratio2 = offY/30;//122
        console.log("offY ============= ",offY," ratio2 = ",ratio2);

        let scrollView = this.touchContent1.getChildByName("scrollView");

        cc.tween(scrollView)
            .by(0.5*ratio2,{y:deltaY*4})
            .call(()=>{    
                if(scrollView.y > 60){
                    cc.tween(this.touchContent1.getChildByName("scrollView"))
                    .to(0.2,{y:60})
                    .start();  
                }         
                
                if(scrollView.y > 2970){
                    cc.tween(this.touchContent1.getChildByName("scrollView"))
                    .to(0.2,{y:2970})
                    .start();  
                }

                
            })
            .start();
    }

    onTouchEnd1(event){
        this.touchEndNext1(event)
    }

    onTouchCanel1(event){
        this.touchEndNext1(event)

    }

    touchEndNext1(event){
        setTimeout(() => {
            let scrollView = this.touchContent1.getChildByName("scrollView");
            let modY = scrollView.y%30;
            
            console.log("next scrollviewy 1== ",scrollView.y," mody == ",modY)
            if(Math.abs(modY) > 15){
                if(modY > 0){
                    modY = 30-modY;
                }else{
                    modY = -(30+modY);
                }
                
            }else{
                modY = -modY;
            }
            console.log("next modY 2== ",modY," scrollview y = ",scrollView.y)

            cc.tween(this.touchContent1.getChildByName("scrollView"))
                .to(0.2,{y:scrollView.y+modY})
                .call(()=>{   
                    //计算选中
                    let mul = scrollView.y/30; // 0 3
                    let index = Math.abs(mul)+3;
                    if(scrollView.y > 0){
                        index = 2-mul;
                    }else{
                        index--;
                    }
                    index = Math.max(1,Math.ceil(index)+1);
                    this.autoCashNum1 = index;
                    console.log(" this.autoCashNum 1 = ",this.autoCashNum1," scrollview y = ",scrollView.y)
                    cc.find("bg1/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string = String(this.autoCashNum1+this.autoCashNum2)

                    // this.autoCashNum2 = data/10;
                    this.autoCatchRatio = this.autoCashNum1+this.autoCashNum2;  
                    cc.find("bg1/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string = String(this.autoCatchRatio);
                    if(this.autoCatchRatio < 1.1){
                        this.autoCatchRatio = 1.1;
                        this.getCom("cashMul",cc.Label).string = this.autoCatchRatio.toString();
                    }
                    if(this.isAutoCatch1){            
                        window["net_ctr"].askMsg(3016, {
                            type:11,
                            param: String(this.autoCatchRatio)
                        });
                    }
                })
            .start();
        }, 100);

            
        
    }

    onTouchStart1_2(event){
        this.startPos = event.getLocation();
        console.log("offY this.startPos============= ",this.startPos.y);

    }

    onTouchMove1_2(event){
        console.log("touchmove")
        const deltaY = event.getLocation().y-this.startPos.y;
        let offY = Math.abs(deltaY);
        
        this.startPos = event.getLocation();
        console.log("offY onTouchMove this.startPos 2============= ",this.startPos.y);

        // if (offY < 10) return;
        let ratio = deltaY/30;//122 带方向
        let ratio2 = offY/30;//122
        console.log("offY ============= ",offY," ratio2 = ",ratio2);

        let scrollView = this.touchContent1_2.getChildByName("scrollView");

        cc.tween(scrollView)
            .by(0.5*ratio2,{y:deltaY*4})
            .call(()=>{    
                if(scrollView.y > 60){
                    cc.tween(this.touchContent1_2.getChildByName("scrollView"))
                    .to(0.2,{y:60})
                    .start();  
                }         
                
                if(scrollView.y > 2970){
                    cc.tween(this.touchContent1_2.getChildByName("scrollView"))
                    .to(0.2,{y:2970})
                    .start();  
                }

                
            })
            .start();
    }

    onTouchEnd1_2(event){
        this.touchEndNext1_2(event)
    }

    onTouchCanel1_2(event){
        this.touchEndNext1_2(event)

    }

    touchEndNext1_2(event){
        setTimeout(() => {
            let scrollView = this.touchContent1_2.getChildByName("scrollView");
        let modY = scrollView.y%30;
        
        console.log("next y == ",scrollView.y," mody == ",modY)
        if(Math.abs(modY) > 15){
            if(modY > 0){
                modY = 30-modY;
            }else{
                modY = -(30+modY);
            }
        }else{
            modY = -modY;
        }
        console.log("next modY == ",modY)

        cc.tween(this.touchContent1_2.getChildByName("scrollView"))
            .to(0.2,{y:scrollView.y+modY})
            .call(()=>{   
                //计算选中
                let mul = scrollView.y/30; // 0 3
                let index = Math.abs(mul)+3;
                if(scrollView.y > 0){
                    index = 2-mul;
                }else{
                    index--;
                }
                index = Math.max(1,Math.ceil(index)+1);
                this.autoCashNum1_2 = index;
                console.log(" this.autoCashNum 1 = ",this.autoCashNum1_2)
                cc.find("bg2/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string = String(this.autoCashNum1_2+this.autoCashNum2_2)

                // this.autoCashNum2 = data/10;
                this.autoCatchRatio2 = this.autoCashNum1_2+this.autoCashNum2_2;  
                cc.find("bg2/simple/autoBet/CashOutMult/cashMul",this.betPanel).getComponent(cc.Label).string = String(this.autoCatchRatio2);
                if(this.autoCatchRatio2 < 1.1){
                    this.autoCatchRatio2 = 1.1;
                    this.getCom("cashMul",cc.Label).string = this.autoCatchRatio2.toString();
                }
                if(this.isAutoCatch1){            
                    window["net_ctr"].askMsg(3016, {
                        type:11,
                        param: String(this.autoCatchRatio2)+"_2"
                    });
                }
            })
            .start();
        }, 100);

            
        
    }
}
