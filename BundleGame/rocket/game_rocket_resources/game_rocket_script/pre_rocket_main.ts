// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html


import lhBaseComponent from "./rocketBaseComponent";
import rocketList from "./rocketList";
import lhNodePool from "./rocketNodePool";
import lhScrollViewCtr from "./rocketScrollViewCtr";
import lhtimeLabel from "./rockettimeLabel";
import TableView from "./TableView"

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
    game_betdx :9,
    game_pdk :10,
})

@ccclass
export default class pre_rocket_main extends lhBaseComponent {
    chooseChip:cc.Node|null = null;
    chooseChipData:number = 0;
    talkList = [];
    hisList = [];
    results = [];
    seatInfo = [];
    chooseType = null;
    dropPer = 1;
    noFlushFlag = false;

    runtimer = null;
    isAutoBet = false; //自动押注
    isAutoCatch = false; //自动提取
    autoCatchRatio = 1.01;
    betListConf = null;

    // @property(cc.Node)
    // rewardPool:cc.Node = null

    @property(cc.Prefab)
    redPag:cc.Prefab = null

    @property(cc.Label)
    downtime:cc.Label = null

    @property(cc.Node)
    poolNode:cc.Node = null

    @property(cc.Label)
    poolLabel:cc.Label = null

    @property(cc.Node)
    downViewNode:cc.Node = null

    // @property(cc.Label)
    // selfDownLabel:cc.Label = null

    // @property(cc.Label)
    // allDownLabel:cc.Label = null
    
    @property({
        type: [cc.Node]
    })
    betLayout: cc.Node[] = [];

    // 大火箭
    @property(cc.Node)
    waitRocket_Sp:cc.Node = null

    // 小火箭
    @property(cc.Node)
    rocketSpine:cc.Node = null

    /**趋势图mask */
    @property(cc.Node)
    rocketRunMask:cc.Node = null;

    // //大火箭容器
    // @property(cc.Node)
    // waiteNode:cc.Node = null

    @property(cc.SpriteFrame)
    rocketRunBg_S:cc.SpriteFrame[] = [];

    /** 飞行背景*/
    @property(sp.Skeleton)
    rockbg:sp.Skeleton = null;

    //飞行火箭容器
    @property(cc.Node)
    runRocketNode:cc.Node = null


    //飞行火箭容器
    @property(cc.Node)
    ratioNode:cc.Node = null

    /**火箭走势线图 */
    @property(cc.Sprite)
    rocketRunBg:cc.Sprite = null;

    /**提现展示节点 */
    @property(cc.Node)
    withDrawItem:cc.Node = null;

    /**提出文字提示 */
    @property(cc.Node)
    withDrawTip:cc.Node = null;
    /**当前下注的底注 */
    curBetNum:number = 0;
    /**提现展示节点数组 */
    withDrawNodeL:cc.Node[] = [];

    // 自己玩家信息
    @property(cc.Node)
    playerInfo:cc.Node = null;

    /**历史趋势 */
    @property(cc.Node)
    historyRatioItem:cc.Node = null;

    /**历史趋势 */
    @property(cc.Node)
    historycontent:cc.Node = null;

    @property(cc.Node)
    historyMask:cc.Node = null;

    /**历史趋势背景 */
    @property(cc.SpriteFrame)
    historyRatioBg_S:cc.SpriteFrame[] = [];


    /**上一次玩家提现的时间 */
    lastWithDrawTime:number = 0;
    /**上一个最新倍率 */
    lastHistoryNew:cc.Node = null;

    //飞行火箭容器
    // @property(cc.Node)
    // runRocketNode:cc.Node = null

    
    
    /**走完贝塞尔需要时间 */
    bezierTime:number = 2;

    /**贝塞尔点 */
    rocketPoinit:cc.Vec2[] = [];
    /**时间坐标开始时间 */
    startTime:number = START_TIME;
    /**倍率坐标开始倍率 */
    startRatio:number = START_RATIO;

    // 断线需要清理的参数
    //时间容器容器
    @property(cc.Node)
    timeNode:cc.Node = null
    //提现动画红包容器
    @property(cc.Node)
    txNode:cc.Node = null

    /**玩家列表 */
    @property(TableView)
    playerView:TableView = null;

    playerlistArray = []

    gameStatus = 0

    selfdowncoin = 0
    alldowncoin = 0
    /**初始化玩家下注列表 */
    initTableView(PlayerList?:any){

        
        if(!PlayerList){
            this.playerView.init([],(item,index,_data:any[])=>{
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
                }else{
                    item.getChildByName("winNum").getComponent(cc.Label).string = "    -";
                }

                if(index%2 == 0){
                    item.getChildByName("bg").active = true
                }
                else
                {
                    item.getChildByName("bg").active = false
                }

                // this.getUseItemIcon().then((res)=>{
                //     item.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = res;
                // });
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

        // animationQueue: any[] = [];
        // maxConcurrentAnimations: number = 5;
        // activeAnimations: number = 0;
    
        // /** 玩家提出展示 */
        // showWithDrawAnima(userid: number, name: string, coin: number, bet: number) {
        //     // 将动画请求放入队列
        //     this.animationQueue.push({ userid, name, coin, bet });
        //     this.processAnimationQueue();
        // }
    
        // processAnimationQueue() {
        //     // 如果当前进行的动画少于最大限制，则处理队列中的下一个请求
        //     if (this.activeAnimations < this.maxConcurrentAnimations && this.animationQueue.length > 0) {
        //         const { userid, name, coin, bet } = this.animationQueue.shift();
        //         this.startWithDrawAnima(userid, name, coin, bet);
        //     }
        // }
    
        //  startWithDrawAnima(userid: number, name: string, coin: number, bet: number) {
        //     let pos1 = cc.v2(0, 0);
        //     let pos2 = cc.v2(-20, 160);
        //     const curTime = new Date().getTime();
        //     if (curTime - this.lastWithDrawTime <= 100) {
        //         pos2 = cc.v2(-40 + 80 * Math.random(), 140 + 40 * Math.random());
        //         pos1 = cc.v2(-20 + 40 * Math.random(), 0);
        //     }
        //     this.lastWithDrawTime = curTime;
    
        //     let node = this.withDrawNodeL.pop();
        //     if (!node) {
        //         node = cc.instantiate(this.withDrawItem);
        //         this.withDrawItem.parent.addChild(node);
        //     }
        //     node.setPosition(this.rocketSpine.position);
    
        //     const animaNode = node.getChildByName("animaNode");
        //     const nameLabel = animaNode.getChildByName("name").getComponent(cc.Label);
        //     const ratioLabel = animaNode.getChildByName("ratio").getComponent(cc.Label);
        //     const goldLabel = animaNode.getChildByName("gold").getComponent(cc.Label);
    
        //     nameLabel.string = name;
        //     ratioLabel.string = `${bet}x`;
        //     ratioLabel.node.color = this.getRatioColor(bet);
        //     goldLabel.string = (bet * coin).toFixed(2);
    
        //     animaNode.setPosition(0, 0);
        //     node.opacity = 255;
        //     node.active = true;
    
        //     const obj = { a: 1 };
        //     const updatePosition = (val: number) => {
        //         animaNode.setPosition(this.getWithDrawBezier(1 - val, pos1, pos2));
        //     };
    
        //     this.activeAnimations++;
    
        //     cc.tween(obj)
        //         .to(1.5, { a: 0 }, {
        //             progress: (start, end, current, t) => {
        //                 if (cc.isValid(node)) {
        //                     const val = start + (end - start) * t;
        //                     updatePosition(val);
        //                     if (val <= 0.6) {
        //                         node.opacity = (val / 0.6) * 255;
        //                     }
        //                 }
        //             }
        //         })
        //         .call(() => {
        //             if (cc.isValid(node)) {
        //                 node.active = false;
        //                 if (this.withDrawNodeL.length < 20) {
        //                     this.withDrawNodeL.push(node);
        //                 } else {
        //                     node.removeFromParent();
        //                 }
        //                 this.activeAnimations--;
        //                 this.processAnimationQueue();
        //             }
        //         })
        //         .start();
    
        //     // 判断是否自己
        //     if (userid === window["net_ctr"].getPlayId()) {
        //         this.showMyWithDrawAniam(coin, bet);
        //     }
        // }





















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

        let node = this.withDrawNodeL.pop();
        if (!node) {
            node = cc.instantiate(this.withDrawItem);
            this.withDrawItem.parent.addChild(node);
        }
        node.setPosition(this.rocketSpine.position);

        const animaNode = node.getChildByName("animaNode");
        const nameLabel = animaNode.getChildByName("name").getComponent(cc.Label);
        const ratioLabel = animaNode.getChildByName("ratio").getComponent(cc.Label);
        const goldLabel = animaNode.getChildByName("gold").getComponent(cc.Label);

        nameLabel.string = name;
        ratioLabel.string = `${bet}x`;
        ratioLabel.node.color = this.getRatioColor(bet);
        // goldLabel.string = (bet * coin).toFixed(2);
        goldLabel.string = this.simpleNum3(bet * coin)

        animaNode.setPosition(0, 0);
        node.opacity = 255;
        node.active = true;

        const obj = { a: 1 };
        const updatePosition = (val: number) => {
            animaNode.setPosition(this.getWithDrawBezier(1 - val, pos1, pos2));
        };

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

        cc.tween(obj)
            .to(2.3, { a: 0 }, {
                progress: (start, end, current, t) => {
                    if (cc.isValid(node)) {
                        const val = start + (end - start) * t;
                        // updatePosition(val);
                        // Update position to move towards bottom-left
                        const moveX = -3 * t; // Move left by 50 units over time
                        const moveY = -3 * t; // Move down by 50 units over time
                        node.setPosition(node.position.x + moveX, node.position.y + moveY);

                        // Gradually fade out
                        if (val <= 0.6) {
                            node.opacity = (val / 0.6) * 255;
                        }
                    }
                }
            })
            .call(() => {
                if (cc.isValid(node)) {
                    this.withDrawNodeL.push(node);
                    node.active = false;
                    this.activeAnimations--;
                    // this.processAnimationQueue();
                }
            })
            .start();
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
    //     node.setPosition(this.rocketSpine.position);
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

    


    /**我提出后的金币动画 */
    showMyWithDrawAniam(coin:number,bet:number){
        console.log("this.selfdowncoin=====6")
        this.selfdowncoin = 0
        this.updateMyGetNum(coin,bet)

        let pag = this.getNode("selfpag")
        let worldPos = pag.convertToWorldSpaceAR(cc.Vec2.ZERO);
        // let endPos = this.txNode.convertToWorldSpaceAR(this.txNode.convertToWorldSpaceAR(pag.position));
        let localPos = this.txNode.convertToNodeSpaceAR(worldPos);
        for (let index = 0; index < 45; index++) {
            // 随机生成位置
            // 随机生成目标位置
            let targetPosition = cc.v2(this.randomNum(-100,100),this.randomNum(-100,140));
            // let targetPosition = cc.v2(0,0);
            // 移动动作持续时间
            let duration = 0.4;

            // 使用cc.instantiate方法创建Prefab实例
            let prefabInstance = cc.instantiate(this.redPag);
            // 设置Prefab实例的位置为随机生成的位置
            prefabInstance.setPosition(targetPosition);
            prefabInstance.setScale(1.1)
            this.txNode.addChild(prefabInstance);
            
            let oc = 0.7
            // 添加随机延迟移动动画
            let randomDelay = Math.random() * (0.8 - 0.1) + 0.1
            let moveAction = cc.sequence(
                cc.scaleTo(0.1, 0.3 +oc),
                // cc.delayTime(randomDelay),
                cc.scaleTo(0.2, 0.6 +oc),
                cc.delayTime(randomDelay),
                
            );
            // 同时执行世界坐标转换和放大缩小动作
            let action = cc.spawn(
                cc.moveTo(0.3, localPos),
                // cc.delayTime(0.4),
                cc.scaleTo(0.2, 0.3+oc),
                
            );
            let moveAction1 = cc.sequence(
                moveAction,
                action,
                cc.delayTime(0.3),
                cc.callFunc(() => {
                    prefabInstance.removeFromParent(); // 移动到目标位置后销毁节点
                })
            );

            prefabInstance.runAction(moveAction1);


            
        }
        
        let goldNum1 = this.getNode("pagNumLabel")
        if(goldNum1.getNumberOfRunningActions() > 0){
            goldNum1.stopAllActions()
        }
        goldNum1.setPosition(cc.v2(0,33))
        goldNum1.active = true;
        goldNum1.getComponent(cc.Label).string = "+" + String(coin)
        goldNum1.opacity = 0
        let action2 = cc.spawn(
            cc.moveTo(0.7, cc.v2(0,60)),
            cc.fadeTo(0.7,255)
        );
        let moveAction3 = cc.sequence(
            cc.delayTime(1.5),
            cc.callFunc(() => {
                this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
                // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
                
            }),
            action2,
            cc.delayTime(0.6),
            cc.callFunc(() => {
                goldNum1.opacity = 0
                goldNum1.active = false;
            })
        );
        goldNum1.runAction(moveAction3);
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
                let numL = item.getChildByName("num").getComponent(cc.Label);
                numL.string = ratio[index] + "x";
                if(ratio[index] < 1.5){
                    item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[0];
                    numL.getComponent(cc.LabelOutline).color = cc.color(9,105,5)
                    numL.node.color
                }else if(ratio[index] < 2){
                    item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[1];
                    numL.getComponent(cc.LabelOutline).color = cc.color(10,84,138);
                }else if(ratio[index] < 3){
                    item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[2];
                    numL.getComponent(cc.LabelOutline).color = cc.color(87,41,0);
                }else if(ratio[index] < 5){
                    item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[3];
                    numL.getComponent(cc.LabelOutline).color = cc.color(71,10,111);
                }else if(ratio[index] < 10){
                    item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[4];
                    numL.getComponent(cc.LabelOutline).color = cc.color(99,0,0);
                }else{
                    item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[5];
                    numL.getComponent(cc.LabelOutline).color = cc.color(126,21,0);
                }
            }




            // let lastItem:cc.Node = null;
            // console.log("提现个数",num)
            // for (let index = 0; index < num; index++) {
            //     let item = content.children[index];
            //     if(ratio[index]){
            //         if(!item){
            //             item = cc.instantiate(this.historyRatioItem);
            //             if(!item.parent){
            //                 this.historycontent.addChild(item);
            //             }
            //         }
            //         item.active = true;
            //         let numL = item.getChildByName("num").getComponent(cc.Label);
            //         numL.string = ratio[index] + "x";
            //         lastItem = item;
            //         if(ratio[index] < 1.5){
            //             item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[0];
            //             numL.getComponent(cc.LabelOutline).color = cc.color(9,105,5)
            //         }else if(ratio[index] < 2){
            //             item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[1];
            //             numL.getComponent(cc.LabelOutline).color = cc.color(10,84,138);
            //         }else if(ratio[index] < 3){
            //             item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[2];
            //             numL.getComponent(cc.LabelOutline).color = cc.color(87,41,0);
            //         }else if(ratio[index] < 5){
            //             item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[3];
            //             numL.getComponent(cc.LabelOutline).color = cc.color(71,10,111);
            //         }else if(ratio[index] < 10){
            //             item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[4];
            //             numL.getComponent(cc.LabelOutline).color = cc.color(99,0,0);
            //         }else{
            //             item.getComponent(cc.Sprite).spriteFrame = this.historyRatioBg_S[5];
            //             numL.getComponent(cc.LabelOutline).color = cc.color(126,21,0);
            //         }
            //     }else{
            //         if(item){
            //             item.active = false;
            //         }
            //     }
            // }
            // content.getComponent(cc.Layout).updateLayout();
            // let posX = content.parent.width - content.width;
            // if(posX >= 0){
            //     posX = 0;
            // }
            // content.parent.parent.getComponent(cc.ScrollView).scrollToOffset(cc.v2(-posX,0),0);
            // if(this.lastHistoryNew){
            //     this.lastHistoryNew.getChildByName("new").active = false;
            // }
            // this.lastHistoryNew = lastItem;
            // if(this.isbeginfly){
            //     cc.tween(lastItem)
            //         .to(0.15,{scale:1.2})
            //         .to(0.15,{scale:1})
            //         .to(0.15,{scale:1.2})
            //         .to(0.15,{scale:1})
            //         .call(()=>{
            //             lastItem.getChildByName("new").active = true;
            //         })
            //         .start();
            // }else{
            //     lastItem.getChildByName("new").active = true;
            // }
    }

    //上次选择的筹码
    selectDownIndex = 0
    // 选择筹码
    selectPag(selectnode:cc.Node,clickName:string){
        if(this.downbuttonstatus != 1){
            return
        }
        // 递归遍历节点的子节点
        // for (let i = 0; i < this.betLayout.length; i++) {
        //     this.betLayout[i].getChildByName("huang").getComponent(cc.Sprite).node.active = false;
        //     this.betLayout[i].getChildByName("lan").getComponent(cc.Sprite).node.active = true;

        // }

        // selectnode.getChildByName("huang").getComponent(cc.Sprite).node.active = true;
        // selectnode.getChildByName("lan").getComponent(cc.Sprite).node.active = false;


        // let labelNode = selectnode.getChildByName("num");
        // if (!labelNode) {
        //     console.error("找不到名为 'num' 的子节点！");
        //     return null;
        // }
        
        // // 获取 Label 组件
        // let label = labelNode.getComponent(cc.Label);
        // if (!label) {
        //     console.error("名为 'num' 的子节点上找不到 Label 组件！");
        //     return null;
        // }

        let coinIndex = Number(clickName.replace("downpag_",""))

        

        let downcoin = this.DOWN_COIN_LIST[coinIndex]
        if(this.selectDownIndex > coinIndex){
            this.chooseChipData = this.DOWN_COIN_LIST[coinIndex]
        }
        else{
            this.chooseChipData += this.DOWN_COIN_LIST[coinIndex]
        }
        this.selectDownIndex = coinIndex

        var _coin = window["net_ctr"].getPlayCoin();
        if(this.chooseChipData > _coin){
            window["public_ctr"].showFloatTip("金币不足");
            this.chooseChipData = _coin
        }
        // this.setString("downnumlb",window["Util"].numToRmb(this.chooseChipData))
        this.getNode("downnumlb").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
        this.getNode("JettonStr").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);

        console.log("当前选择的筹码",this.chooseChipData)
    }

    // 设置奖池
    setpoolcoin(coin:number){
        this.poolLabel.getComponent(cc.Label).string = window["Util"].numToRmb(Number(coin))
    }

    flytime = 0
    flytimebegin = 0
    isbeginfly = false
    //大火箭起飞
    rocketUp(){
        this.isbeginfly = false
        // window["AssetsUtil"].playSound("launch");
        this.waitRocket_Sp.getComponent(sp.Skeleton).setAnimation(0,"qifei",false);
        this.waitRocket_Sp.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
            console.log("起飞结束")
            
            // this.clearGoldIcon();
            // this.updateBetState();
            // this.updatePrizePos();
            // this.updateBetPlayer();
            
            // this.showRocketBg(3)
        })
    }

    

    getSystemOffsetMs() {
        let date = new Date();
        return date.getTime(); // 返回当前时间的时间戳（以毫秒为单位）
    }

    

    // 开始飞行
    initRocket(){
        
        // this.showRocketBg(3);
        this.isbeginfly = true
        this.rocketRunBg.node.active = true;

        // this.waiteNode.active = false;
        this.runRocketNode.active = true;
        this.rocketSpine.setPosition(0,22);
        // this.rocketSpine.angle = -88;
        this.rocketRunMask.width = 0;
        this.rocketRunMask.height = 0;
        this.curRatio = 1;
        this.startRatio = START_RATIO;
        // this.rocketRunBg.spriteFrame = this.rocketRunBg_S[0];
        this.runTimes(0);
        // this.poolNode.setPosition(cc.v2(-400,214))
        this.getNode("unBet").active = false;
        console.log("起飞，我的押注",this.selfdowncoin)
        if(this.selfdowncoin > 0){
            // this.getNode("withDraw").active = true;
            // this.getNode("nodowntip").active = false;
            this.setdownBtnstatus(3)
        }else{
            // this.getNode("withDraw").active = false;
            // this.getNode("nodowntip").active = true;
            this.setdownBtnstatus(1)
        }

        // this.initStartPoin()
        
        this.rocketRunBg.node.width = 617; //550
        this.rocketRunBg.node.height = 363; //350
    }



    //结束飞行
    endFly(){
        this.isbeginfly = false
        this.rocketRunBg.node.active = false;
        this.getNode("withDraw").active = false;
        this.getNode("nodowntip").active = false;
        this.getNode("unBet").active = false;
        // this.waiteNode.active = true;
        // this.runRocketNode.active = false;
        this.runRocketNode.active = true;
        this.rocketSpine.setPosition(0,22);
        this.rocketSpine.getComponent(sp.Skeleton).setAnimation(0,"fly",true);
        // this.poolNode.setPosition(cc.v2(-3,214))
        console.log("this.selfdowncoin=====0")
        this.selfdowncoin = 0
        this.alldowncoin = 0
        this.allticoin = 0
        this.setDownLabel()
        this.rocketRunMask.width = 0;
        this.rocketRunMask.height = 0;
        
        // this.selectDownIndex = 0
        // this.chooseChipData = 0
        // this.setString("downnumlb",String(this.chooseChipData))
    }

    allticoin = 0
    // 设置用户下注金额文本
    setDownLabel(){
        this.setString("selfdownLabel",window["Util"].numToRmb(this.selfdowncoin) + "/")
        this.setString("allDownLabel",window["Util"].numToRmb(this.alldowncoin))
        this.setString("allDownLabel_1",window["Util"].numToRmb(this.alldowncoin))
        this.setString("allTiLabel_1",window["Util"].numToRmb(this.allticoin))
    }
    
    /**显示火箭爆炸动画 */
    showRocketBomb(data:any){
        
        this.rocketSpine.getComponent(sp.Skeleton).getComponent(sp.Skeleton).timeScale = 1.2
        this.rocketSpine.getComponent(sp.Skeleton).setAnimation(0,"boom",false);
        // this.rocketRunBg.spriteFrame = this.rocketRunBg_S[1];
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

    /**拉取数据的时候是飞行阶段初始化时间坐标的初始时间和倍率坐标的初始倍率 */
    initStartPoin(){
        if(this.isbeginfly){
            this.initRocket();
            let stageTime = this.getStageTime();
            if(stageTime < 3){
                this.startTime = START_TIME;
            }else if(stageTime < 7.99){
                this.startTime = START_TIME + TIME_ADD;
            }else{
                let curPos = this.getRocketBezier(stageTime/this.bezierTime);
                let _startTime = 2.5;
                while (this.startTime == START_TIME && _startTime < 100) {
                    if((_startTime * this.timeNode.children.length)/stageTime * curPos.x > 900){
                        this.startTime = _startTime;
                    }
                    _startTime+=TIME_ADD;
                }
            }

            if(stageTime < this.bezierTime){
                this.startRatio = START_RATIO;
            }else{
                let curPos = this.getRocketBezier(stageTime/this.bezierTime);
                let _startRatio = 1.4;
                while (this.startRatio == START_RATIO && _startRatio < 40) {
                    if(((this.startRatio + ((this.timeNode.children.length - 1) * (this.startRatio - 1))) - 1)/(this._curRatio - 1) * curPos.y > 600){
                        this.startRatio = _startRatio;
                    }
                    _startRatio+=RATIO_ADD;
                }
            }
        }
    }

    isshang = false
    bodong = 0
    waitTime = 0;
    /**根据时间设置火箭位置 */
    runRocketLocation(time:number){
        let curPos = null;
        // console.log("已经飞了多久",time)
        let timet = time/this.bezierTime;//
        if(timet <= 1){
            if(this.rocketSpine.getComponent(sp.Skeleton).timeScale != Math.ceil(timet*10)/10){
                this.rocketSpine.getComponent(sp.Skeleton).timeScale = Math.ceil(timet*10)/10;
            }

            this.isshang = false
            this.bodong = 0
            
            curPos = this.getRocketBezier(time/this.bezierTime);
            // console.log("火箭开始飞",curPos)
            let nor = cc.v2(curPos.sub(cc.v2(this.rocketSpine.position)));
            if(!(nor.x == 0 && nor.y == 0)){
                let angle = -((nor.signAngle(cc.v2(1,0))) * 180/Math.PI + 90);
                // this.rocketSpine.angle = angle;
            }
            
            this.rocketSpine.setPosition(curPos);
            this.runTimes(time,curPos);
            // if((curPos.x <= this.rocketSpine.width || curPos.x <= this.rocketSpine.x) && this.bezierTime - time <= 0.1){
            //     this.rocketRunMask.width = Math.min(720,this.rocketRunMask.width + 4);
            // }else{
            // this.rocketRunMask.width = curPos.x;
            // }
            // this.rocketRunMask.height = curPos.y;
            this.rocketRunMask.width = this.rocketSpine.x+67 ;
            this.rocketRunMask.height = this.rocketSpine.y+13;
        }else{
            if(this.rocketSpine.getComponent(sp.Skeleton).timeScale != 1){
                this.rocketSpine.getComponent(sp.Skeleton).timeScale = 1;
            }
            
            curPos = this.rocketMaxPos;

            // this.rocketRunMask.width = 558;
            // this.rocketRunMask.height = 370;            
            this.rocketRunMask.width = this.rocketSpine.x+67 ;
            this.rocketRunMask.height = this.rocketSpine.y+13;

            if(this.isfirstenter){
                this.rocketSpine.setPosition(curPos);
            }
            else{
                if(!this.startMiss){
                    if(this.bodong <= 230){
                        // this.rocketMaxPos = cc.Vec2()
                        
                        if(!this.isshang){
                            this.bodong = this.bodong + 2
                            // console.log("向下走")
                            this.rocketSpine.setPosition(cc.v2(this.rocketSpine.position.x,this.rocketSpine.position.y - 0.5));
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
                            this.rocketSpine.setPosition(cc.v2(this.rocketSpine.position.x,this.rocketSpine.position.y + 0.5));
                        }
                    }
                    else{
                        this.isshang = !this.isshang
                        this.bodong = 0
                    }
                }
                
            }
            
            this.updateShadowSize();
            // 
            // this.rocketSpine.angle = 0.7;
            this.runTimes(time,curPos);
        }
        
        
    }

    //改变走势图尺寸
    updateShadowSize() {
        //550 350  617 363
        this.rocketRunBg.node.width = this.rocketSpine.x + 67;
        this.rocketRunBg.node.height = this.rocketSpine.y + 13;


    }

    updaeMissShadowSize(){
        
        // if(this.isfirstmiss){
        //     cc.tween(this.rocketRunBg.node)
        //     .by(0.2,{height:-60})
        //     // .to(0.3,{height:-50,width:this.rocketSpine.x + 25})
        //     .to(0.33,{height:this.rocketSpine.y + 13,width:this.rocketSpine.x + 25})
        //     .start();
        // }else{
            cc.tween(this.rocketRunBg.node)
            .by(0.2,{height:-60})
            // .to(0.3,{height:-50,width:this.rocketSpine.x + 25})
            .to(0.33,{height:this.rocketSpine.y + 13,width:this.rocketSpine.x + 67})
            .start();
        // }
        
    }

    /**根据时间设置时间标尺位置 */
    runTimes(time:number,pos?:cc.Vec2){
        let _time = time;
        if(_time < 1){//初始化位置 1秒之前坐标不移动
            _time = 0.1;
            pos = cc.v2(30,0);
            this.startTime = START_TIME;
        }else{
            if(_time <= 3){//3秒之前移动速度快
                let time2 = _time - 1;
                pos = cc.v2(30 - (8 * time2 + (-0.7 * time2 * time2)),0);
                _time = 0.1;
                this.startTime = START_TIME;
            }else if(_time <= 7.99){ //7.99秒内移动速度又快到慢最终和真实位置同步
                let time1 = _time - 3;
                this.startTime = START_TIME + TIME_ADD;
                let realPosX = (this.startTime * (0 + 1))/_time * pos.x;
                let _pos = cc.v2(16 - (2.61 * time1 + (-0.213 * time1 * time1)),0);
                let posX = (this.startTime * (0 + 1))/0.1 * _pos.x;
                if(posX > realPosX){
                    pos = _pos;
                    _time = 0.1;
                }
            }else{
                if(this.timeNode.children[this.timeNode.children.length - 1].x <= 750){
                    this.startTime += TIME_ADD;
                }
            }
        }
        this.timeNode.children.forEach((node,idx)=>{
            node.setPosition((this.startTime * (idx + 1))/_time * pos.x,node.y);
            node.name = (idx * this.startTime) + "";
            node.getChildByName("num").getComponent(cc.Label).string = ((idx + 1) * this.startTime).toFixed(1) + "s";
        })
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
        if(this._curRatio > 1.02){
            if((value > 11 && this._curRatio <= bigNum && value >= bigNum) || 
            this.ratioNum.node.color.r != curColor.r){
                cc.tween(this.ratioNum.node)
                    .to(0.1,{scale:1.2})
                    .to(0.1,{scale:1})
                    .start();
            }  
        }
        this.ratioNum.string = ratio + "x";
        this.ratioNum.node.color = curColor;
        this.updateRocketAniam();
        // this.updateMyGetNum();

        this.updateMyGetNum1(Number(ratio));

    }

    /**根据当前倍率更新火箭的飞行动画 */
    updateRocketAniam(){
        // if(this.isbeginfly){
        //     let curAnima = this.rocketSpine.getComponent(sp.Skeleton).animation;
        //     if(this._curRatio < 1.5){
        //         if(curAnima != "feixing1"){
        //             this.rocketSpine.getComponent(sp.Skeleton).setAnimation(0,"feixing1",true);
        //         }
        //     }else if(this._curRatio < 10){
        //         if(curAnima != "feixing2"){
        //             this.rocketSpine.getComponent(sp.Skeleton).setAnimation(0,"feixing2",true);
        //         }
        //     }else{
        //         if(curAnima != "feixing3"){
        //             this.rocketSpine.getComponent(sp.Skeleton).setAnimation(0,"feixing3",true);
        //         }
        //     }
        // }
    }

    

    getRatioColor(multi:number){
        if(multi < 1.5){//绿色
            return cc.color(9,255,90);
        }else if(multi < 2){//蓝色
            return cc.color(0,255,255);
        }else if(multi < 3){//黄
            return cc.color(255,255,0);
        }else if(multi < 5){//紫
            return cc.color(235,63,255);
        }else if(multi < 10){//红
            return cc.color(255,44,44);
        }else{//橙
            return cc.color(255,150,0);
        }
    }


    /**更新提现金额飞行过程中 */
    updateMyGetNum1(bet:number){
        if(this.selfdowncoin > 0){
            let money = Math.floor(bet*this.selfdowncoin)
            this.setActive("setGetGoldCoin",true)

            this.setString("setGoldTNum", "x" + window["Util"].numToRmb(money));
        }
    }

    // 当前倍数=1+0.5*A*时间*时间，A 为可配参数 0.01 
    /**根据时间设置倍数标尺位置 */
    runRatio(time:number){
        this.curRatio = this.ratioArr[0] + 0.5 * this.ratioArr[1] * time * time;
        if(time <= this.bezierTime&&time == 0){//初始化位置
            this.ratioNode.children.forEach((node,idx)=>{
                if(idx < 5){
                    node.name = (this.startRatio + (idx * 0.2)).toFixed(1);
                    node.getChildByName("num").getComponent(cc.Label).string = node.name + "x"; 
                    node.setPosition(node.x,this.getRocketBezier(Math.sqrt((Number(node.name) - 1)/(0.5 * this.ratioArr[1]))/this.bezierTime).y)
                    
                }else{
                    node.active = false;
                }
            })
        }
        if(time > this.bezierTime){
            if(this.startRatio == START_RATIO){
                this.startRatio += RATIO_ADD;
            }else{
                if(this.ratioNode.children[this.ratioNode.children.length - 1].y <= 400){
                    this.startRatio += RATIO_ADD;
                }
            }
            
            this.ratioNode.children.forEach((node,idx)=>{
                node.setPosition(node.x,((this.startRatio + (idx * (this.startRatio - 1))) - 1)/(this._curRatio - 1) * this.rocketSpine.y);
                node.name = ((this.startRatio + (idx * (this.startRatio - 1)))).toFixed(1);
                node.getChildByName("num").getComponent(cc.Label).string = node.name + "x";
                node.active = true;
                
            })
        }
    }

    // 获取敌机旋转角度
    getdijiangle() {
        this.getNode("diji").angle = 0
        // 获取 rocketSpine 的世界坐标
        const posA = this.rocketSpine.getPosition()
    
        // 获取 diji 的世界坐标
        const posB = this.getNode("diji").getPosition()
    
        // 计算位置差
        const dx = posA.x - posB.x;
        const dy = posA.y - posB.y;
    
        // 计算角度（弧度），Math.atan2 的结果是从 X 轴正方向逆时针计算
        const angleRad = Math.atan2(dy, dx);
    
        // 转换为角度
        const angleDeg = cc.misc.radiansToDegrees(angleRad);
    
        // 设置 diji 的旋转角度，减去 90 是因为 diji 默认朝向为 Y 轴正方向
        this.getNode("diji").angle = angleDeg-22+180
    }
    

    // 飞机射击和躲避
    setbaozha(){
        if(!this.isbeginfly)
        {
            return
        }
        console.log("飞机爆炸")
        window["AssetsUtil"].playSound("jiguang");
        window["AssetsUtil"].playSound("boom");
        // callWithRandomDelay();
        this.unschedule(this.nextdiaoyong)
        this.rocketSpine.getComponent(sp.Skeleton).timeScale = 1.2
        this.rocketSpine.getComponent(sp.Skeleton).setAnimation(0,"boom",false);
        this.getdijiangle()
        this.getNode("diji").getComponent(sp.Skeleton).setAnimation(0,"attack",false);
        if (this.rocketSpine.getComponent(sp.Skeleton)) {
            // 监听动画结束事件
            this.rocketSpine.getComponent(sp.Skeleton).setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
                this.getNode("diji").getComponent(sp.Skeleton).setAnimation(0,"idle",true);
                this.getNode("diji").angle = 0

            });
        }
        this.isbeginfly = false
        this.rocketRunBg.node.active = false;
    }


    // 飞机射击和躲避
    planepull(num:number){
        if(!this.isbeginfly)
        {
            return
        }
        this.rocketSpine.getComponent(sp.Skeleton).timeScale = 1
        this.rocketSpine.getComponent(sp.Skeleton).setAnimation(0,"fly",true);  
        const randomDelay = num + Math.random() * 1.5;

        // 设置下一次调用
        // this.scheduleOnce(() => {
        //     // callWithRandomDelay();
        //     this.nextdiaoyong()
        // }, randomDelay);
        this.scheduleOnce(this.nextdiaoyong,randomDelay)
    }

    isfirstmiss = false
    startMiss = false
    nextdiaoyong(){
        this.rocketSpine.getComponent(sp.Skeleton).timeScale = 1
        // if(this.isfirstmiss){
        //     this.rocketSpine.getComponent(sp.Skeleton).timeScale = 1.3
        // }
        this.isfirstmiss = false
        this.startMiss = true;
        this.rocketSpine.getComponent(sp.Skeleton).setAnimation(0,"miss",false);
        this.updaeMissShadowSize();
        this.getdijiangle()
        window["AssetsUtil"].playSound("jiguang");
        this.getNode("diji").getComponent(sp.Skeleton).setAnimation(0,"attack",false);
        if (this.rocketSpine.getComponent(sp.Skeleton)) {
            // 监听动画结束事件
            this.rocketSpine.getComponent(sp.Skeleton).setCompleteListener((trackEntry: sp.spine.TrackEntry) => {
                const animationName = trackEntry.animation ? trackEntry.animation.name : "";
                if(animationName == "miss"){
                    this.startMiss = false;
                    this.rocketSpine.getComponent(sp.Skeleton).timeScale = 1
                    this.rocketSpine.getComponent(sp.Skeleton).setAnimation(0,"fly",true);  
                    this.getNode("diji").getComponent(sp.Skeleton).setAnimation(0,"idle",true);
                    this.getNode("diji").angle = 0
                    this.planepull(2.5)
                }

            });
        }
    }

    /**获取火箭贝塞尔 */
    getRocketBezier(t: number){
        let posArray = [cc.v2(0,22),cc.v2(550,170),cc.v2(550,350)];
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
        this.downtime.getComponent(cc.Label).string = String(this.runt.toFixed(1))
        this.updateWaitTime(this.runt)
        if(this.runt <= 0){
            this.unschedule(this.rundowntimefun);
            this.downtime.getComponent(cc.Label).string = "0"
        }
    }



    downruntime(totalTime) {
        // 如果已经有计时器在运行，则停止当前计时器
        if (this.runtimer) {
            clearInterval(this.runtimer);
            this.runtimer = null;
            this.downtime.getComponent(cc.Label).string = "0"
        }
    
        // 如果 totalTime 大于 0，则创建新的计时器
        if (totalTime > 0) {
            
            let elapsedTime = 0;
    
            this.runtimer = setInterval(()=> {
                // 计时器每次执行间隔为 0.1 秒
                const interval = 0.1;
    
                // 更新已经经过的时间
                totalTime -= interval;
                this.downtime.getComponent(cc.Label).string = String(totalTime.toFixed(1))
                // 执行你的计时器逻辑，例如打印当前已经过去的时间
                // console.log("Elapsed Time: ", totalTime);
    
                // 如果已经超过总时长 totalTime，则停止计时器
                if (totalTime <= 0) {
                    clearInterval(this.runtimer);
                    this.runtimer = null;
                    // console.log("Timer stopped.");
                    this.downtime.getComponent(cc.Label).string = "0"
                }
            }, 0.1*1000); // 将秒转换为毫秒
        }
    }


    runt = 0
    //下注时间
    // downruntime(timeNum:number){
    //     if(this.runtimer){
    //         this.unschedule(this.runtimer);
    //         this.runtimer = null;
    //     }
    //     this.runt = timeNum
    //     if(timeNum == 0){
    //         this.unschedule(this.rundowntimefun);
    //         this.downtime.getComponent(cc.Label).string = "0"
    //         return
    //     }

    //     this.downtime.getComponent(cc.Label).string = String(timeNum.toFixed(1))
    //     // this.scheduleOnce(this.rundowntimefun, 0.1);

    //     this.runtimer = this.schedule(function(){
    //         timeNum = timeNum - 0.1
    //         this.downtime.getComponent(cc.Label).string = String(timeNum.toFixed(1))
    //         this.updateWaitTime(timeNum)
    //         if(timeNum <= 0){
    //             if(this.runtimer){
                    
    //                 this.unschedule(this.runtimer);
    //                 this.runtimer = null;
    //             }
    //             this.downtime.getComponent(cc.Label).string = "0"
    //         }
    //     }, 0.1);
    // }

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

    touchContent = null;
    touchContent1 = null;
    onLoad(): void {
        if(window["net_ctr"].IS_H5){
            this.getNode("back").active = false
        }

        var _num = this.getMaxChip();
        this.chooseChipData = 1000;
        this.bezierTime = this.ratioArr[2]
        // this.clearAllDownSelf()
        this.initTableView()
        console.log("我的ID",window["net_ctr"].getPlayId())
        window["net_ctr"].loadJson("BetListConf", function(json:any){
            console.log("BetListConf ", json);
            for(let j = 0;j < json.length; j++) {
                let info = json[j];
                if(info.id == GAME_ID.game_rocket){
                    this.betListConf = info;
                    let level = info.level.split(";");
                    for(let i = 0;i < level.length;i++){
                        if(this.getNode("Jetton"+i)){
                            this.getNode("Jetton"+i).getChildByName("num").getComponent(cc.Label).string = (Number(level[i])/window["net_ctr"].huilv).toString();
                        }
                        
                    }
                    break;
                }
            }
            
            
            
        }.bind(this));

        this.touchContent = cc.find("game/gamemask/AllBetPanel/AutoPanel/Bg/catchMulBg/content",this.node)
        this.touchContent1 = cc.find("game/gamemask/AllBetPanel/AutoPanel/Bg/catchMulBg/content1",this.node)
        let touchNode1 = cc.find("game/gamemask/AllBetPanel/AutoPanel/Bg/catchMulBg/opt1",this.node)
        let touchNode = cc.find("game/gamemask/AllBetPanel/AutoPanel/Bg/catchMulBg/opt",this.node)
        touchNode1.on(cc.Node.EventType.TOUCH_START,this.onTouchStart1,this);   
        touchNode1.on(cc.Node.EventType.TOUCH_MOVE,this.onTouchMove1,this);   
        touchNode1.on(cc.Node.EventType.TOUCH_END,this.onTouchEnd1,this);   
        touchNode1.on(cc.Node.EventType.TOUCH_CANCEL,this.onTouchCanel1,this); 
        // touchNode.on(cc.Node.EventType.TOUCH_START,this.onTouchStart,this);   
        // touchNode.on(cc.Node.EventType.TOUCH_MOVE,this.onTouchMove,this);   
        // touchNode.on(cc.Node.EventType.TOUCH_END,this.onTouchEnd,this);   
        // touchNode.on(cc.Node.EventType.TOUCH_CANCEL,this.onTouchCanel,this);   
        
        let item = this.touchContent.parent.getChildByName("temp");
        // for(let i = 0;i < 9; i++){
        //     let node = cc.instantiate(item);
        //     node.parent = this.touchContent.getChildByName("scrollView");
        //     node.y = i*30-15;
        //     node.x = 3;
        //     node.active = true;
        //     // node.getComponent(cc.Label).string = (i+1).toString().padStart(2,"0");
        //     node.getComponent(cc.Label).string = ((i+1)*10).toString();
        // }
        for(let i = 0;i < 99; i++){
            let node = cc.instantiate(item);
            node.parent = this.touchContent1.getChildByName("scrollView");
            node.y = i*30;
            node.x = 3;
            node.active = true;
            node.getComponent(cc.Label).string = (i+1);
        }

        
    }
    onEnable(): void {
        // var _ctr = this.getCom("chip_list", lhScrollViewCtr)
        // _ctr.dataList = [1000, 10000, 100000, 1000000, 50000000];
        this.chooseChipData = 1000;
        //请求进入房间  
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:8
        });
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("flushGameCoin", this.flushGameCoin, this);
        cc.game.on("relogin", this.relogin, this);
        this.registNetEvent();

        this.setString("my_nick_lb", window["net_ctr"].getPlayNick());
        // this.noFlushFlag = false;
        this.flushGameCoin();
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), this.getCom("my_head_img", cc.Sprite));
        if(window["net_ctr"].getPlayerVip() > 0){
            console.log("修改VIP头像框")
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang", cc.Sprite));
        }
        // this.closeRewardFlag();
        cc.game["hall_ctr"].stopMusic();
        window["AssetsUtil"].playMusicBg("get_into");
        this.recoverMusic();
    }
    onDisable(): void {
        this.isbeginfly = false
        this.downruntime(0)
        window["net_ctr"].askPlayInfo();
        cc.game.emit("backhall")
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("flushGameCoin", this.flushGameCoin, this);
        cc.game.off("relogin", this.relogin, this);
        this.deleNetEvent();
        this.stopMusic();
        cc.game["hall_ctr"].recoverMusic();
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
            window["AssetsUtil"].playMusicBg("get_into");
        }else{
            
        }
    }
    //关闭游戏音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("get_into");
    }
    flushGameCoin(){
        if(this.noFlushFlag){
            console.log("延迟18秒刷新");
            this.scheduleOnce(function(){
                this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
                // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
            }.bind(this), 18);
        }else{
            console.log("直接刷新火箭金币");
            this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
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
        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:8
        });
    }
    hideDesk(){
        console.log("切换后台");
        //离开房间
        this.unscheduleAllCallbacks();
        // window["net_ctr"].askMsg(3007, {});
    }
    showDesk(){
        console.log("切换前台");
        this.noFlushFlag = false;
        this.flushGameCoin();
        
    }
    //注册网络监听
    registNetEvent(){
        cc.game.on(3001 + "", this.emterRoom, this);//进入房间
        cc.game.on(3015 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.on(2504 + "", this.flushTalkList, this);//聊天消息
        cc.game.on(2503 + "", this.flushTalkList, this);
        cc.game.on(3007 + "", this.onbackroom, this);//退出房间
        cc.game.on("relogin", this.showDesk, this);
        cc.game.on("flushPlayCoin", this.flushPlayCoin, this);
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off(3001 + "", this.emterRoom, this);//进入房间
        cc.game.off(3015 + "", this.gameMsg, this);
        cc.game.off(2504 + "", this.flushTalkList, this);
        cc.game.off(2503 + "", this.flushTalkList, this);
        cc.game.off("relogin", this.showDesk, this);
        cc.game.off("flushPlayCoin", this.flushPlayCoin, this);
        cc.game.off(3007 + "", this.onbackroom, this);//退出房间
    }

    isfirstenter = false
    emterRoom(data:any){
        console.log("玩家进入房间 ");
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(3015, {
            type:0,
            param:""
        });
    }

    onbackroom(data:any){
        //退出房间
        if(data.playerId == window["net_ctr"].getPlayId()){
            window["net_ctr"].setRoomId(-1);
            // window["AssetsUtil"].hideBundleUi("pre_game_longHu_talk");
            window["AssetsUtil"].hideBundleUi("PoolView");
            window["AssetsUtil"].hideBundleUi("RuleDescriptionUI");
            window["AssetsUtil"].hideBundleUi("pre_rocket_game");
        }
    }
    initView(){
        this.ratioArray = []
        this.playerlistArray = []
        // this.rewardPool.removeAllChildren()
        // this.clearAllChip();
        // this.clearAllDownSelf();
        // this.closeRewardFlag();
        // this.setActive("左边", false);
        // this.setActive("右边", false);
        // this.setActive("card_node1", false);
        // this.setActive("card_node2", false);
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
        //推送下一期
        if(data.gameInfo.stage == 1){
            if(window["net_ctr"].getPlayCoin() < this.chooseChipData){
                this.chooseChipData = 1000
                // this.setString("downnumlb",window["Util"].numToRmb(this.chooseChipData))
                this.getNode("downnumlb").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
                this.getNode("JettonStr").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
                this.getNode("CashOutBtn").getChildByName("Num").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);


            }
            this.setString("pollqi",data.gameInfo.period)
            this.ratioNum.string = ""

            // 开始下注
            this.updateMyGetNum(0,0)
            this.waitRocket_Sp.getComponent(sp.Skeleton).setAnimation(0,"daiji1",false);
            
            // this.rewardPool.removeAllChildren()
            this.playerlistArray = []
            this.initTableView(this.playerlistArray)//设置压注信息
            //押注
            this.endFly()
            let nnow = this.getSystemOffsetMs()

            let lastTime = nnow - data.gameInfo.endTime
            // 
            this.downtimeNum = Number(((Number(data.gameInfo.forbidTime) - Number(data.gameInfo.endTime) - lastTime + window["net_ctr"].serverTime)/1000).toFixed(1))
            // let time = this.downtime - (new Date().getTime() - Number(data.deskInfo.turnTime) +  window["net_ctr"].serverTime)
            this.downruntime(this.downtimeNum)

            console.log("显示下注面板")
            this.downViewNode.active = true
            

            this.isfirstenter = false
            if(data.type == 0){
                this.isfirstenter = true
                //进房设置押注信息
                for (let index = 0; index < data.record.length; index++) {
                    let user = data.record[index];
                    this.playerlistArray.push(user)
                    
                    if(user.playerId == window["net_ctr"].getPlayId()){
                        
                        this.selfdowncoin = Number(user.money)
                        if(user.winMoney > 0){
                            console.log("this.selfdowncoin=====3")
                            this.selfdowncoin = 0
                        }

                        this.chooseChipData = this.selfdowncoin
                    }
                }
            }

            this.setString("playerNum",String(this.playerlistArray.length))
            this.setString("playerNum1",String(this.playerlistArray.length))

            if(this.selfdowncoin > 0){
                this.setdownBtnstatus(4,this.selfdowncoin)
            }else{
                console.log("this.selfdowncoin=====1")
                this.selfdowncoin = 0
                this.alldowncoin = 0
                this.allticoin = 0
                this.setDownLabel()

                // this.selectDownIndex = 0
                // this.chooseChipData = 0
                console.log("自己下注的钱",this.chooseChipData)
                // this.setString("downnumlb",window["Util"].numToRmb(this.chooseChipData))
                this.getNode("downnumlb").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
                this.getNode("JettonStr").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
                this.getNode("CashOutBtn").getChildByName("Num").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);

                this.setdownBtnstatus(1)
            }

            // 提前下注
            if(this.istiqiandown || this.isAutoBet){
                if(!this.chooseChipData){
                    return;
                }
                var _coin = window["net_ctr"].getPlayCoin();
                var _num = this.chooseChipData;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                console.log("请求下注")
                window["net_ctr"].askMsg(3015, {
                    type:1,
                    param: String(this.chooseChipData)
                });
            }


        }else if(data.gameInfo.stage == 2){
            console.log("隐藏下注面板")
            this.downViewNode.active = false
            this.istiqiandown = false
            this.updateMyGetNum(0,0)
            this.downruntime(0)
            //准备飞行
            this.rocketUp()
            this.isfirstmiss = true
            // this.rewardPool.removeAllChildren()
        }else if(data.gameInfo.stage == 3){
            window["AssetsUtil"].playSound("runbegin");
            console.log("隐藏下注面板1")
            this.downViewNode.active = false
            this.istiqiandown = false

            // this.getNode("runbgfei").getComponent(sp.Skeleton).setAnimation(0,"loop",true)
            // this.playerlistArray = []
            // this.initTableView(this.playerlistArray)//设置压注信息
            // this.downruntime(0)
            this.flytimebegin = data.gameInfo.endTime
            
            // 飞行
            this.flytime = data.gameInfo.endTime - this.getSystemOffsetMs()
            if(data.type == 0){
                this.flytime = 0
            }
            console.log("起飞时间",String(data.gameInfo.endTime))
            console.log("当前时间",this.getSystemOffsetMs())
            console.log("时间差值",String(this.flytime))
            let stageTime = -this.getCountDown(Number(this.flytimebegin),Number(this.flytime)).seconds;
            console.log("时间起飞了：",String(stageTime))

            
            this.initRocket()
            this.initStartPoin()
            this.isbeginfly = true
            // this.rewardPool.removeAllChildren()
            this.planepull(8)

            if(data.type == 0){
                console.log("断线重连飞行状态")
                //进房设置押注信息
                for (let index = 0; index < data.record.length; index++) {
                    let user = data.record[index];
                    this.playerlistArray.push(user)
                    
                    if(user.playerId == window["net_ctr"].getPlayId()){
                        
                        this.selfdowncoin = Number(user.money)
                        if(user.winMoney > 0){
                            console.log("this.selfdowncoin=====3")
                            this.selfdowncoin = 0
                        }

                        this.chooseChipData = this.selfdowncoin
                    }
                }
            }
            if(this.selfdowncoin > 0){
                this.setdownBtnstatus(3,this.selfdowncoin)
            }else{
                this.setdownBtnstatus(1)
            }

            
        }else if(data.gameInfo.stage == 4){
            console.log("隐藏下注面板2")
            this.downViewNode.active = false
            this.setbaozha()
            console.log("爆炸:",)
            this.updateCurRatio(Number(data.gameInfo.multi))
            // this.showRocketBomb(data.gameInfo)
            this.ratioArray = data.gameInfo.results
            this.initHistoryRatio();
            // this.downruntime(0)
            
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
        
        
        this.setString("playerNum",String(this.playerlistArray.length))
        this.setString("playerNum1",String(this.playerlistArray.length))
        
    }

    iscandownsound = true

    iscanupdateti = true

    titime = 0
    istiqiandown = false
    //游戏逻辑
    gameMsg(data:any){
        let param = data.param;
        switch(data.type){
            case 0:
                this.setString("pollqi",data.gameInfo.period)
                this.isfirstenter = true
                this.getNode("setNodeView").active = false
                this.istiqiandown = false
                // this.getNode("runbgfei").getComponent(sp.Skeleton).clearTracks()
                this.iscanupdateti = true
                this.iscandownsound = true
                this.setString("playerNum",String(data.playerNum))
                this.setString("playerNum1",String(data.playerNum))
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
                this.gameStatus = data.gameInfo.stage
                
                this.updateMyGetNum(0,0)

                console.log("this.selfdowncoin=====2")
                this.selfdowncoin = 0
                this.alldowncoin = 0
                this.allticoin = 0
                
                //进房设置押注信息
                for (let index = 0; index < data.record.length; index++) {
                    let user = data.record[index];
                    this.playerlistArray.push(user)
                    this.userDown(user);

                    this.alldowncoin += Number(user.money)
                    if(user.playerId == window["net_ctr"].getPlayId()){
                        console.log("我的押注信息",user)
                        this.selfdowncoin = Number(user.money)
                        if(user.winMoney > 0){
                            this.allticoin = this.allticoin + Number(user.winMoney)
                            console.log("this.selfdowncoin=====3")
                            this.selfdowncoin = 0
                            this.updateMyGetNum(user.winMoney,user.multi)
                        }

                        console.log("我的押注:",this.selfdowncoin)
                    }
                }
                this.initTableView(this.playerlistArray)//设置压注信息
                // this.selfdowncoin
                this.setDownLabel()

                this.ongameMsg(data)
                
                this.checkAutoCatch(Number(data.autoMulti),true);

            break;
            case 1:
                // console.log("玩家押注")

                
                if(data.playerId == window["net_ctr"].getPlayId()){
                    // window["AssetsUtil"].playSound("dans_bet");
                    this.selfdowncoin = Number(data.param)
                    console.log("自己下注",data.param)
                    window["net_ctr"].setPlayCoin(-Number(data.param))
                    this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
                    // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
                    this.setdownBtnstatus(4)
                }
                this.alldowncoin = this.alldowncoin + Number(data.param)

                //押注
                for (let index = 0; index < data.record.length; index++) {
                    let user = data.record[index];
                    
                    this.setUserDownArray(user)
                    this.userDown(user);
                }

                if(this.iscanupdateti){
                    this.iscanupdateti = false
                    this.scheduleOnce(function(){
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
                //提现
                
                if(this.isbeginfly){
                    for (let index = 0; index < data.record.length; index++) {
                        let users = data.record[index];
                        // this.playerlistArray.push(user)
                        let multi = users.multi
                        for (let index1 = 0; index1 < this.playerlistArray.length; index1++) {
                            let element = this.playerlistArray[index1];
                            if(users.playerId == element.playerId){
                                this.playerlistArray[index1] = users
                            }
                        }
                        
                        this.allticoin = this.allticoin + Number(users.winMoney)

                        if(users.playerId == window["net_ctr"].getPlayId()){
                            window["net_ctr"].setPlayCoin(Number(users.winMoney))
                            this.getNode("withDraw").active = false;
                            window["AssetsUtil"].playSound("openReward");
                            console.log("this.selfdowncoin=====5")
                            this.selfdowncoin = 0
                            let timestamp = Date.now() - this.titime;

                            console.log("玩家提现",timestamp)

                            this.showMyWithDrawAniam(Number(users.winMoney), multi);
                            this.istiqiandown = false
                            this.setdownBtnstatus(1)
                        }
                        this.showWithDrawAnima(users.playerId,users.nickName,Number(users.winMoney),multi)
                        
                        // 
                        // this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
                    }
                    //刷新提现金额
                    this.setDownLabel()
                    if(this.iscanupdateti){
                        this.iscanupdateti = false
                        this.scheduleOnce(function(){
                            this.initTableView(this.playerlistArray)//设置压注信息
                            this.iscanupdateti = true
                        }.bind(this),1)
                    }
                    
                }
                
            break;
            case 3:
                
                this.setpoolcoin(data.gameInfo.pool)
                // this.isbeginfly = false
                this.showRocketBg(data.gameInfo.stage)
                this.gameStatus = data.gameInfo.stage
                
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
                //排行榜
                // this.noFlushFlag = true;
                // this.resBigLittleOpen(data);
                // window["net_ctr"].askMsg(3015, {
                //     type:2,
                //     param:"0"
                // });
                // this.flushChipClickType();
                // this.setActive("open_flag", true);
                // this.scheduleOnce(function(){
                //     this.setActive("open_flag", false);
                // }.bind(this), 1);
            break;
            case 7:
                //人数变化
                // this.setString("playerNum",String(data.playerNum))
                
            break;
            case 11:
                this.checkAutoCatch(Number(data.param),false);

            break
        }
    }

    checkAutoCatch(autoMulti,isFirst){
        if(isFirst && autoMulti > 1) this.getNode("cashMul").getComponent(cc.Label).string = String(autoMulti)
        if(this.isAutoCatch === autoMulti > 1) return
        this.isAutoCatch = autoMulti > 1;
        if(isFirst && !this.isAutoCatch) return;
        this.getNode("AutoCashOutSwitch").getComponent(cc.Animation).play(this.isAutoCatch?"SwitchOn":"SwitchOff");
    }

    /**更新提现金额 */
    updateMyGetNum(money:number,bet:number){
        if(money > 0){
            this.setActive("getGoldLayout",true)
            this.setActive("getRatioLayout",true)

            this.setString("getGoldNum", "x" + window["Util"].numToRmb(money));
            this.setString("getRatioNum", String(bet) + "x");
        }
        else{
            this.setActive("getGoldLayout",false)
            this.setActive("getRatioLayout",false)

            this.setString("getGoldNum", "x" + window["Util"].numToRmb(money));
            this.setString("getRatioNum", String(bet) + "x");
        }
        this.setActive("setGetGoldCoin",false)
        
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
            if(_playId == window["net_ctr"].getPlayId()){
                window["AssetsUtil"].playSound("lh_win");
            }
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
                window["AssetsUtil"].playSound("l_win");
                this.playSpineAc(this.getNode("long_zhong_ac"), "animation", function(){
                    this.playSpineAc(this.getNode("long_zhong_ac"), "animation", function(){
                    
                    }.bind(this), false);
                }.bind(this), false);
            }else{
                //虎
                window["AssetsUtil"].playSound("h_win");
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
            window["AssetsUtil"].playSound("lh_card");
            this.setActive("左边", true);
            this.playAnimationAc(this.getNode("左边"), "scale_ac");
        }.bind(this));
        //右边卡牌动作
        this.scheduleOnce(function(){
            this.playAnimationAc(this.getNode("card_node2"), "card_open_ac", function(){
                window["AssetsUtil"].playSound("lh_card");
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
        this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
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
        window["AssetsUtil"].playSound("lh_bet");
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
    onClickChip(event:cc.Event, data:string){
        var _node = event["node"];
        this.chooseChipData = this.getCom("chip_list", lhScrollViewCtr).getDataByUuid(_node.uuid);
    }
    onClickDrop(event:cc.Event, data:string){
        if(this.noFlushFlag){
            console.log("投注时间结束");
            return;
        }
        var _num = 0;
        var _dropType = event.target.name;
        if(this.chooseChipData){
            this.chooseType = _dropType;
            this.dropPer = 1;
            _num = this.chooseChipData;
        }else{
            window["public_ctr"].showFloatTip("请选择筹码");
            return;
        }
        var _coin = window["net_ctr"].getPlayCoin();
        if(_num > _coin){
            window["public_ctr"].showFloatTip("金币不足");
            return;
        }
        window["net_ctr"].askMsg(3015, {
            type:1,
            param: _dropType + "_" + _num
        });
    }

    downbuttonstatus = 1
    //设置下注按钮状态 type： 1，下注  2取消下注下注 3提现按钮 4已下注不可取消  5提前下注下一把  downcoin：下注或者提现的金额
    setdownBtnstatus(type:number,downcoin?:number){
        // console.log("setdownBtnstatus  type == ",type,this.istiqiandown);
        this.downbuttonstatus = type
        // for (let index = 0; index < 5; index++) {
        //     let element = this.getNode("coinbutton").getChildByName("statu" + String(index+1))
        //     element.active = false            
        // }
        // this.getNode("coinbutton").getChildByName("statu" + String(type)).active = true

        //提前下注
        if(this.istiqiandown && type == 1 ){
            return;
        }
        if(this.isbeginfly && type == 2 ){
            type = 5;
            // this.getNode("coinbutton").getChildByName("statu" + String(5)).active = true
            // this.getNode("coinbutton").getChildByName("statu" + String(1)).active = false
        }

        if(downcoin){            
            this.chooseChipData = this.selfdowncoin
            console.log("强制设置下注或提现金额",this.chooseChipData)
        }
        //根据状态显示按钮
        this.updateBetBtnShow(type);
        // this.setString("downnumlb",window["Util"].numToRmb(this.chooseChipData))
        this.getNode("downnumlb").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
        this.getNode("JettonStr").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
        this.getNode("CashOutBtn").getChildByName("Num").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
        console.log("赋值后的coin",this.chooseChipData)
        
    }

    //type： 1，下注  2取消下注下注 3提现按钮 4已下注不可取消  5提前下注下一把
    updateBetBtnShow(type){
        let betBtn = this.getNode("BetBtn");
        let CancelBtn = this.getNode("CancelBtn");
        let WaitBtn = this.getNode("WaitBtn");
        let CashOutBtn = this.getNode("CashOutBtn");
        let Block1 = this.getNode("Block1");
        let Block2 = this.getNode("Block2");
        Block1.active = false;
        Block2.active = false;
        if(type == 1){
            betBtn.active = true;
            CancelBtn.active = false;
            WaitBtn.active = false;
            CashOutBtn.active = false;
            betBtn.interactable = true;
        }else if(type == 2){
            betBtn.active = false;
            CancelBtn.active = true;
            WaitBtn.active = false;
            CashOutBtn.active = false;
        }else if(type == 3){
            betBtn.active = false;
            CancelBtn.active = false;
            WaitBtn.active = false;
            CashOutBtn.active = true;
            Block2.active = true;
        }else if(type == 4){
            betBtn.active = false;
            CancelBtn.active = true;
            WaitBtn.active = false;
            CashOutBtn.active = false;
            Block1.active = true;
        }else if(type == 5){
            betBtn.active = false;
            CancelBtn.active = false;
            WaitBtn.active = true;
            CashOutBtn.active = false;
            Block2.active = true;
        }
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "返回":
                if(this.selfdowncoin > 0){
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

                window["DD_LOG"].addWithMsg("dd_rocket1","退出火箭游戏")
                window["net_ctr"].askMsg(3007, {});
                
            break;
            case "玩家列表":
                window["DD_LOG"].addWithMsg("dd_rocket2","打开火箭玩家列表")
                window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_playList");
            break;
            case "聊天":
                window["DD_LOG"].addWithMsg("dd_rocket5","打开火箭聊天")
                window["AssetsUtil"].loadBundlePrefab("game_rocket_resources", "pre_rocket_chat");
            break;
            case "路子":
                window["DD_LOG"].addWithMsg("dd_rocket6","打开火箭路子")
                window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_luzi", function(node:cc.Node){
                    node.getComponent("pre_game_longHu_luzi").initView(this.results);
                }.bind(this));
            break;
            case "下注":



                // this.flytimebegin = this.getSystemOffsetMs()
                // // 飞行
                // this.flytime = this.getSystemOffsetMs() - this.getSystemOffsetMs()
                
                // this.isbeginfly = true
                // this.initRocket()
                // return

                // console.log("请求下注",this.chooseChipData)

                // if(this.downbuttonstatus == 2){
                //     console.log("取消下注")
                //     return
                // }

                if(this.downbuttonstatus == 3){
                    console.log("提现按钮")
                    this.titime = Date.now();
                    console.log("玩家请求提现",this.titime)
                    console.log("玩家请求提现参数_curRatio：",this._curRatio)
                    window["DD_LOG"].addWithMsg("dd_rocket7","火箭提现按钮")
                    window["net_ctr"].askMsg(3015, {
                        type:2,
                        param: String(this._curRatio)
                    });

                    return
                }

                if(this.downbuttonstatus == 4){
                    console.log("已下注")
                    return
                }


                if(this.gameStatus != 1){
                    if(this.downbuttonstatus == 1){
                        console.log("提前下注")
                        this.istiqiandown = true
                        this.setdownBtnstatus(2)
                        return
                    }

                    if(this.downbuttonstatus == 2){
                        console.log("取消提前下注")
                        this.istiqiandown = false
                        this.setdownBtnstatus(1)
                        return
                    }
                    return
                }
                if(!this.chooseChipData){
                    return;
                }
                var _coin = window["net_ctr"].getPlayCoin();
                var _num = this.chooseChipData;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                console.log("请求下注")
                window["net_ctr"].askMsg(3015, {
                    type:1,
                    param: String(this.chooseChipData)
                });
                // if(this.chooseChipData >200){
                //     this.beginDown(true)
                // }else{
                //     this.beginDown(false)
                // }
                
            break;
            case "提现":
                //测试
                // if(this.isbeginfly){
                //     this.initHistoryRatio()
                //     this.showWithDrawAnima("hskds",888888,2)
                //     return
                // }
                this.titime = Date.now();
                console.log("玩家请求提现",this.titime)
                window["DD_LOG"].addWithMsg("dd_rocket7","火箭提现按钮")
                window["net_ctr"].askMsg(3015, {
                    type:2,
                    param: String(this._curRatio)
                });
                
            break;
            case "选择倍数":
                let curCashMul = Number(this.getNode("cashMul").getComponent(cc.Label).string);
                this.autoCashNum1 = Math.floor(curCashMul*100/100);
                let index = (curCashMul*10)%10
                this.autoCashNum2 = (index%10)/10;
                let scrollView1 = this.touchContent1.getChildByName("scrollView") as cc.Node
                let scrollView = this.touchContent.getChildByName("scrollView") as cc.Node
                
                // scrollView1.setPosition(0,60- (this.autoCashNum1-1)*30,0)
                // scrollView.setPosition(0,60- (index-1)*30,0)
                this.getNode("catchMulBg").active = true;
                
                setTimeout(() => {
                    scrollView1.y = 60- (this.autoCashNum1-1)*30
                    // scrollView.y = 60- (index-1)*30
                    let scrollView2 = this.touchContent.getChildByName("scrollView");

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
                        this.getNode("cashMul").getComponent(cc.Label).string = String(this.autoCatchRatio);
                        if(this.autoCatchRatio < 1.1){
                            this.autoCatchRatio = 1.1;
                            this.getCom("cashMul",cc.Label).string = this.autoCatchRatio.toString();
                        }
                        if(this.isAutoCatch){            
                            window["net_ctr"].askMsg(3015, {
                                type:11,
                                param: String(this.autoCatchRatio)
                            });
                        }
                    }
                    let dataList = []
                    for (let i = 0; i < 9; i++) {
                        dataList[dataList.length] = i+1
                    }
                    // let scrollView2 = this.touchContent.getChildByName("scrollView");
                    scrollView2.getComponent(rocketList).initData(dataList,onUpdateItem,index,onUpdateSelect)
                }, 100);
                

            break
            case "隐藏选择倍数":
                this.getNode("catchMulBg").active = false;
            break
            
            case "downpag_0":
                this.selectPag(event.target,data)
            break;
            case "downpag_1":
                this.selectPag(event.target,data)
            break;
            case "downpag_2":
                this.selectPag(event.target,data)
            break;
            case "downpag_3":
                this.selectPag(event.target,data)
            break;
            case "downpag_4":
                this.selectPag(event.target,data)
            case "downpag_5":
                // this.selectPag(event.target,data)

            break;
            case "增加押注":
                this.chooseChipData+= 100;
                this.getNode("downnumlb").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
                this.getNode("JettonStr").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
            break;
            case "减少押注":
                this.chooseChipData= Math.max(this.DOWN_COIN_LIST[0],this.chooseChipData-100);
                this.getNode("downnumlb").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
                this.getNode("JettonStr").getComponent(cc.Label).string = window["Util"].numToRmb(this.chooseChipData);
            break;
            case "自动押注":
                this.isAutoBet = !this.isAutoBet;
                // if(this.isAutoBet){
                //     this.onClickBtn(event,"下注");
                // }
                this.getNode("AutoBetSwitch").getComponent(cc.Animation).play(this.isAutoBet?"SwitchOn":"SwitchOff");
                
            break;
            case "自动提取":    
                this.autoCatchRatio = Number(this.getCom("cashMul",cc.Label).string);              
                window["net_ctr"].askMsg(3015, {
                    type:11,
                    param: String(this.isAutoCatch?0:this.autoCatchRatio)
                });
                

            break;
            case "自动提取倍率":
                // this.autoCatchRatio = Number(this.getCom("cashMul",cc.Label).string);  
                // if(this.autoCatchRatio < 1.1){
                //     this.autoCatchRatio = 1.1;
                //     this.getCom("cashMul",cc.Label).string = this.autoCatchRatio.toString();
                // }
                // if(this.isAutoCatch){            
                //     window["net_ctr"].askMsg(3015, {
                //         type:11,
                //         param: String(this.autoCatchRatio)
                //     });
                // } 
            break;
            
            case "加倍":
                if(!this.chooseChipData){
                    return;
                }
                var _coin = window["net_ctr"].getPlayCoin();
                this.dropPer = this.dropPer*2;
                var _num = this.chooseChipData*this.dropPer;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                window["net_ctr"].askMsg(3015, {
                    type:1,
                    param: this.chooseType + "_" + _num
                });
            break;
            case "奖池":
                window["DD_LOG"].addWithMsg("dd_rocket8","打开火箭奖池")
                window["AssetsUtil"].loadBundlePrefab("game_rocket_resources", "PoolView");
            break;
            case "历史记录":
                if(this.historyMask.getContentSize().height > 100){
                    this.historyMask.setContentSize(1280,67)
                    this.getNode("historymianban").active = false
                }
                else{
                    this.historyMask.setContentSize(1280,500)
                    this.getNode("historymianban").active = true
                }
            break;
            case "打开设置":
                this.getNode("setNodeView").active = !this.getNode("setNodeView").active
            break;
            case "投注记录":
                this.getNode("setNodeView").active = false
                
                window["AssetsUtil"].loadBundlePrefab("game_rocket_resources", "pre_rocket_his");
            break;
            case "排行榜":
                this.getNode("setNodeView").active = false
                window["AssetsUtil"].loadBundlePrefab("game_rocket_resources", "pre_rocket_rank");
            break;
            case "规则":
                this.getNode("setNodeView").active = false
                window["DD_LOG"].addWithMsg("dd_rocket3","打开火箭规则")
                // window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "RuleDescriptionUI");
                window["AssetsUtil"].loadBundlePrefab("game_rocket_resources", "RuleDescriptionUI");
            break;
            case "关闭规则":
                window["DD_LOG"].addWithMsg("dd_rocket4","关闭火箭规则")
                // window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "RuleDescriptionUI");
                window["AssetsUtil"].hideBundleUi("RuleDescriptionUI");
            break;
            

        }
    }

    startPos = cc.v2(0);
    endPos = cc.v2(0);
    autoCashNum1 = 0;
    autoCashNum2 = 0;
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

        let scrollView = this.touchContent.getChildByName("scrollView");

        cc.tween(scrollView)
            .by(0.5*ratio2,{y:deltaY*4})
            .call(()=>{    
                if(scrollView.y > 60){
                    cc.tween(this.touchContent.getChildByName("scrollView"))
                    .to(0.2,{y:60})
                    .start();  
                }         
                
                if(scrollView.y < -180){
                    cc.tween(this.touchContent.getChildByName("scrollView"))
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
        let scrollView = this.touchContent.getChildByName("scrollView");
        let modY = scrollView.y%30;
        
        console.log("next y == ",scrollView.y," mody == ",modY)
        if(Math.abs(modY) > 15){
            modY = -(30-Math.abs(modY));
        }else{
            modY = -modY;
        }
        console.log("next modY == ",modY)

        cc.tween(this.touchContent.getChildByName("scrollView"))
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
                this.getNode("cashMul").getComponent(cc.Label).string = String(this.autoCashNum1+this.autoCashNum2)
            })
            .start();

            
        
        
    }

    onTouchStart1(event){
        this.startPos = event.getLocation();
        console.log("offY this.startPos============= ",this.startPos.y);

    }

    onTouchMove1(event){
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
        let scrollView = this.touchContent1.getChildByName("scrollView");
        let modY = scrollView.y%30;
        
        console.log("next y == ",scrollView.y," mody == ",modY)
        if(Math.abs(modY) > 15){
            modY = -(30-Math.abs(modY));
        }else{
            modY = -modY;
        }
        console.log("next modY == ",modY)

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
                index = Math.ceil(index)+1;
                this.autoCashNum1 = index;
                console.log(" this.autoCashNum 1 = ",this.autoCashNum1)
                this.getNode("cashMul").getComponent(cc.Label).string = String(this.autoCashNum1+this.autoCashNum2)

                // this.autoCashNum2 = data/10;
                this.autoCatchRatio = this.autoCashNum1+this.autoCashNum2;  
                this.getNode("cashMul").getComponent(cc.Label).string = String(this.autoCatchRatio);
                if(this.autoCatchRatio < 1.1){
                    this.autoCatchRatio = 1.1;
                    this.getCom("cashMul",cc.Label).string = this.autoCatchRatio.toString();
                }
                if(this.isAutoCatch){            
                    window["net_ctr"].askMsg(3015, {
                        type:11,
                        param: String(this.autoCatchRatio)
                    });
                }
            })
            .start();

            
        
    }
}
