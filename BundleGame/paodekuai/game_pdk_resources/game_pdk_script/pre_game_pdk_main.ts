// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import pdk_card from "./pdk_card";
import pdkBaseComponent from "./pdkBaseComponent";
import { pdk_pokerData } from "./pdk_pokerData"
import { pdk_comparecard } from "./pdk_comparecard"
import pdktimeLabel from "./pdktimeLabel";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_game_pdk_main extends pdkBaseComponent {
    @property(cc.Node)
    cardMo: cc.Node = null;

    selfCardList = [];
    otherCardList = [];
    private selectedCards = [] // 存储被选中的牌
    downtime = 0
    private lastTouchedCard: cc.Node = null; // 记录上一个触摸的牌
    private isTouching: boolean = false; // 记录是否正在触摸
    noFlushFlag = false;
    onLoad(): void {

    }

    

    onEnable(): void {
        window["DD_LOG"].addWithMsg("dd_entergamepdk1","进入跑得快房间")
        this.onGameOverClearn()
        // this.onGameBegin()
        this.getNode("selfinfo").active = false
        this.getNode("otherinfo").active = false

        //请求进入房间
        window["net_ctr"].askMsg(5001, {
            gameType: 1001,
            playType:window["net_ctr"].getRoomId(),
            goldCarry:window["net_ctr"].getPDKCoin(),
        });
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        
        this.registNetEvent();
        this.setString("my_nick_lb", window["net_ctr"].getPlayNick());

        if(window["net_ctr"].IS_H5){
            this.getNode("backBtn").active = false
        }
        

        // let carddatalist = [
        //     { value: 3, point: 1 },
        //     { value: 3, point: 2 },
        //     { value: 3, point: 3 },
        //     { value: 4, point: 4 },
        //     { value: 7, point: 1 },
        //     { value: 7, point: 2 },
        //     { value: 7, point: 3 },
        //     { value: 6, point: 4 },
        //     { value: 5, point: 1 },
        //     { value: 5, point: 2 },
        //     { value: 5, point: 3 },
        //     { value: 6, point: 4 },
        //     { value: 6, point: 3 }
        // ]
        // const game = new pdk_comparecard(carddatalist);
        // game.getAllCard(carddatalist,7,4)
       
    }
    onDisable(): void {
        window["net_ctr"].askPlayInfo();
        cc.game.emit("backhall")
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        this.deleNetEvent();
        this.stopMusic();
        cc.game["hall_ctr"].recoverMusic();

        if(window["net_ctr"].IS_H5){
            window["AssetsUtil"].showSecondUi("pre_pdkRoom");
        }
    }

    //恢复游戏音乐
    recoverMusic(){
        // if(window["public_ctr"].allowPlayMusicBg()){
        //     //
        //     window["AssetsUtil"].playMusicBg("lh_bg");
        // }else{
            
        // }
    }

    //关闭游戏音乐
    stopMusic(){
        // window["AssetsUtil"].stopMusicBg("lh_bg");
    }

    relogin(){
        this.onGameOverClearn()
        //请求进入房间
        window["net_ctr"].askMsg(5010, {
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
        // this.noFlushFlag = false;
        
    }
    //注册网络监听
    registNetEvent(){
        cc.game.on(5001 + "", this.emterRoom, this);//进入房间
        cc.game.on(5010 + "", this.getRoomData, this);//获取房间信息
        cc.game.on("relogin", this.relogin, this);
        cc.game.on(5003 + "", this.S2CChessEnterNotice, this);//有玩家加入通知
        cc.game.on(5006 + "", this.S2CChessReady, this);//玩家准备
        cc.game.on(5008 + "", this.S2CChessOutCard, this);//玩家准备
        cc.game.on(5002 + "", this.S2CChessQuitRoom, this);//玩家退出
        cc.game.on(5016 + "", this.S2CChessTrust, this);//玩家取消托管
        cc.game.on("5004", this.S2CChessRoomChange, this);//游戏状态
        
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off(5001 + "", this.emterRoom, this);//进入房间
        cc.game.off(5010 + "", this.getRoomData, this);//获取房间信息
        cc.game.off(5003 + "", this.S2CChessEnterNotice, this);//有玩家加入通知
        cc.game.off(5006 + "", this.S2CChessReady, this);//玩家准备
        cc.game.off(5008 + "", this.S2CChessOutCard, this);//玩家准备
        cc.game.off("5004", this.S2CChessRoomChange, this);
        cc.game.off("relogin", this.relogin, this);
        cc.game.off(5002 + "", this.S2CChessQuitRoom, this);//玩家退出
        cc.game.off(5016 + "", this.S2CChessTrust, this);//玩家取消托管
    }
    emterRoom(data:any){
        console.log("玩家进入房间 ");
        if(data.roomInfo.roomId < 1){
            return
        }
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(5010, {
        });
    }

    //取消托管
    S2CChessTrust(data:any){
        if(data.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
            if(data.isTrust < 2)
            {
                this.getNode("tuoguang").active = false
                this.getNode("selftuo").active = false
            }
        }   
    }

    // 获取房间信息
    getRoomData(data:any){
        console.log("房间当前数据:",data)
        this.downtime = Number(data.setting.trust)*1000
        this.onGameOverClearn()
        for (let index = 0; index < data.players.length; index++) {
            let userdata = data.players[index];
            this.setRoomUser(userdata)
        }

        console.log("当前房间状态:",data.deskInfo.phase)
        if(data.deskInfo.phase == 1 || data.deskInfo.phase == 4){
            //设置准备按钮
            this.isShowReady(!this.selfIsReady)
        }else{
            this.isShowReady(false)
        }

        this.getNode("tuoguang").active = false
        this.getNode("selftuo").active = false

        this.setActive("othertimeNode", false);
        this.setActive("selftimeNode", false);
        //进入房间恢复游戏数据
        if(data.deskInfo.phase == 3){
            for (let index = 0; index < data.players.length; index++) {
                let element = data.players[index];
                if(element.playerIcon.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
                    console.log("断线重连自己的牌",element.outCards)
                    this.createSelfCard(element.handCards)
                    if(element.outCards.length > 0){
                        //自己出牌
                        this.selfPutCards(element.outCards,true)
                    }

                    if(element.isTrust >= 2){
                        this.getNode("tuoguang").active = true
                        this.getNode("selftuo").active = true
                    }

                }
                else
                {
                    console.log("断线重连bieren的牌",element.outCards)
                    if(element.outCards.length > 0){
                        this.tizuhe = []
                        this.putcards = []
                        for (let index = 0; index < element.outCards.length; index++) {
                            let put = element.outCards[index];
                            let card = {value:put.point,point:put.suit}
                            this.putcards.push(card)
                        }
                        let type = this.cheackPoker(this.putcards)
                        this.puttype = type
                        //玩家出牌出牌
                        this.otherPutCards(element.outCards,true)
                    }
                    this.createOtherHandCards(element.handCards.length)
                }
                
            }

            if(data.deskInfo.turnId == window["gameData_ctr"].getPlayerInfo().playerId){
                //轮到自己出牌
                this.getNode("gamebtnnode").active = true
                if(this.putcards.length > 0){
                    this.getNode("tishibtn").active = true
                }else{
                    this.getNode("tishibtn").active = false
                }

                let time = this.downtime - (new Date().getTime() - Number(data.deskInfo.turnTime) +  window["net_ctr"].serverTime)
                console.log("倒计时",Number(data.deskInfo.turnTime),window["net_ctr"].serverTime,new Date().getTime(),time,new Date().getTime() - Number(data.deskInfo.turnTime))
                this.setActive("selftimeNode", true);
                this.getCom("self_down_time_lb", pdktimeLabel).starDownTime(time/1000, function(){

                }.bind(this), 1);

            }else{
                //轮到别人出牌
                this.getNode("gamebtnnode").active = false
                this.getNode("tishibtn").active = false

                let time = this.downtime - (new Date().getTime() - Number(data.deskInfo.turnTime) +  window["net_ctr"].serverTime)
                console.log("倒计时",Number(data.deskInfo.turnTime),window["net_ctr"].serverTime,new Date().getTime(),time,new Date().getTime() - Number(data.deskInfo.turnTime))
                this.setActive("othertimeNode", true);
                this.getCom("other_down_time_lb", pdktimeLabel).starDownTime(time/1000, function(){

                }.bind(this), 1);
            }

            
            
            
            
        }
        

        // optional ChessSetting setting                   = 2;                        // 桌子设置
        // optional ChessOption option                     = 3;                        // 开房选项
        // optional ChessDeskInfo deskInfo                 = 4;                        // 桌子数据
        // repeated ChessPlayerInfo players                = 5;                        // 玩家列表
    }

    selfIsReady = false
    isShowReady(isshow:boolean){
        this.getNode("readybtn").active = isshow
    }

    //玩家准备
    S2CChessReady(data:any){
        if(data.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
            if(data.readyState == 1){
                this.getNode("readybtn").active = false
                this.getNode("selfReady").active = true
            }
            
        }else{
            //其他玩家
            if(data.readyState == 1){
                this.getNode("otherReady").active = true
            }
        }

        
    }

    //有玩家加入通知
    S2CChessEnterNotice(data:any){
        this.setRoomUser(data.playerInfo)
    }

    //玩家退出房间
    S2CChessQuitRoom(data:any){
        if(data.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
            window["net_ctr"].setRoomId(-1);
            window["AssetsUtil"].hideBundleUi("pre_game_pdk_main");
            this.userList = []
        }else{
            //其他玩家
            this.getNode("otherinfo").active = false
        }

        for (let index = 0; index < this.userList.length; index++) {
            let element = this.userList[index];
            if(element.playerIcon.playerId == data.playerId){
                this.userList.splice(index,1)
            }
        }
    }


    userList = []
    //设置房间玩家
    setRoomUser(data:any){
        this.userList.push(data)
        if(data.playerIcon.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
            this.getNode("selfinfo").active = true
            //自己坐下
            window["AssetsUtil"].setSpriteFrame("head_" + data.playerIcon.icon, this.getNode("self_head_img").getComponent(cc.Sprite));
            this.setString("self_nick_lb",window["gameData_ctr"].getPlayerInfo().nickName)
            this.setString("selfcoin",window["Util"].numToRmb(data.goldCarry))
            if(data.state == 1){
                this.selfIsReady = true
                this.getNode("selfReady").active = true
                
            }else{
                this.selfIsReady = false
                this.getNode("selfReady").active = false
            }
        }else{
            this.getNode("otherinfo").active = true
            window["AssetsUtil"].setSpriteFrame("head_" + data.playerIcon.icon, this.getNode("other_head_img").getComponent(cc.Sprite));
            this.setString("other_nick_lb",data.playerIcon.name)
            this.setString("othercoin",window["Util"].numToRmb(data.goldCarry))
            if(data.state == 1){
                this.getNode("otherReady").active = true
                
            }else{
                this.getNode("otherReady").active = false
            }
        }
    }

    
    //游戏数据
    S2CChessRoomChange(data:any){
        if(data.protoId == 5100){
            this.getNode("tuoguang").active = true
            this.getNode("selftuo").active = true
            this.getNode("selfReady").active = false
            this.getNode("otherReady").active = false
            //游戏开始。发牌动画
            for (let index = 0; index < data.changePlayer.length; index++) {
                let element = data.changePlayer[index];
                if(element.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
                    this.onGameBegin(element.playerInfo.handCards)
                }
            }
            
            this.setActive("selftimeNode", false);
            this.setActive("othertimeNode", false);
            if(data.changeDesk.deskInfo.turnId == window["gameData_ctr"].getPlayerInfo().playerId){
                //轮到自己出牌
                this.getNode("gamebtnnode").active = true
                if(this.putcards.length > 0){
                    this.getNode("tishibtn").active = true
                }else{
                    this.getNode("tishibtn").active = false
                }
                this.setActive("selftimeNode", true);
                this.getCom("self_down_time_lb", pdktimeLabel).starDownTime(this.downtime/1000, function(){

                }.bind(this), 1);
            }else{
                //轮到别人出牌
                this.getNode("gamebtnnode").active = false
                this.setActive("othertimeNode", true);
                this.getCom("other_down_time_lb", pdktimeLabel).starDownTime(this.downtime/1000, function(){

                }.bind(this), 1);
            }

            // data.changeDesk.deskInfo.changeDesk
            // optional int64 turnTime                         = 7;                        // 本轮时间1
            // optional int64 createTime                       = 8;                        // 创建时间
            
        }   
        
        if(data.protoId == 5103){
            this.setActive("selftimeNode", false);
            this.setActive("othertimeNode", false);
            //进入下一回合
            if(data.changeDesk.deskInfo.turnId == window["gameData_ctr"].getPlayerInfo().playerId){
                //轮到自己出牌
                this.getNode("gamebtnnode").active = true
                if(this.putcards.length > 0){
                    this.getNode("tishibtn").active = true
                }else{
                    this.getNode("tishibtn").active = false
                }
                this.setActive("selftimeNode", true);
                this.getCom("self_down_time_lb", pdktimeLabel).starDownTime(this.downtime/1000, function(){

                }.bind(this), 1);
            }else{
                //轮到别人出牌
                this.getNode("gamebtnnode").active = false
                this.setActive("othertimeNode", true);
                this.getCom("other_down_time_lb", pdktimeLabel).starDownTime(this.downtime/1000, function(){

                }.bind(this), 1);
            }

            

            //设置自己托管
            for (let index = 0; index < data.changePlayer.length; index++) {
                let element = data.changePlayer[index];
                if(element.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
                   
                    if(element.playerInfo.isTrust >= 2){
                        this.getNode("tuoguang").active = true
                        this.getNode("selftuo").active = true
                    }
                }

            }
        }
        
        if(data.protoId == 5101){
            this.setActive("selftimeNode", false);
            this.setActive("othertimeNode", false);
            //游戏结束
            this.getNode("gamebtnnode").active = false
            let handnum = 0
            for (let index = 0; index < data.changeDesk.deskInfo.scoreResult.length; index++) {
                let user = data.changeDesk.deskInfo.scoreResult[index];
                if(user.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
                    //自己结算
                    this.getNode("selfshow_coin_node").active = true
                    if(user.totalScore > 0){
                        this.setString("selfshow_coin_lb","+"+String(user.totalScore))
                        this.getNode("selfshow_coin_lb").active = true
                        this.getNode("selfshow_coin_lb1").active = false
                        
                    }else{
                        this.setString("selfshow_coin_lb1",String(user.totalScore))
                        this.getNode("selfshow_coin_lb").active = false
                        this.getNode("selfshow_coin_lb1").active = true
                    }

                    if (user.handCards.length > 0)
                    {
                        handnum = handnum+1
                    }
                }else{
                    // 别人结算
                    this.getNode("othershow_coin_node").active = true
                    if(user.totalScore > 0){
                        this.setString("othershow_coin_lb","+"+String(user.totalScore))
                        this.getNode("othershow_coin_lb").active = true
                        this.getNode("othershow_coin_lb1").active = false
                    }else{
                        this.setString("othershow_coin_lb1",String(user.totalScore))
                        this.getNode("othershow_coin_lb1").active = true
                        this.getNode("othershow_coin_lb").active = false
                    }

                    if (user.handCards.length > 0)
                    {
                        handnum = handnum+1
                    }

                    let newcards = this.pokerSort1(user.handCards)
                    console.log("玩家剩余手牌",newcards)
                    for (let index = 0; index < this.otherCardList.length; index++) {
                        let usercard = this.otherCardList[index];
                        let cardData = newcards[index]
                        // console.log("玩家手牌",cardData)
                        usercard.getComponent(pdk_card).showCard(cardData.point,cardData.suit)
                        
                    }


                }

                
            }

            //刷新玩家身上的金币
            for (let index = 0; index < data.changePlayer.length; index++) {
                let element = data.changePlayer[index];
                let coin = element.playerInfo.goldCarry
                if(element.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
                    this.setString("selfcoin",window["Util"].numToRmb(coin))
                }else{
                    this.setString("othercoin",window["Util"].numToRmb(coin))
                }
            }

            let delaytime = 3
            if(handnum == 2){
                delaytime=5
            }

            this.scheduleOnce(function(){
                this.onGameOverClearn()
                this.getNode("readybtn").active = true
            }.bind(this),delaytime)
            

        }

        

        
    }

    

    // 游戏开始,开始发牌
    onGameBegin(data:any){
        this.onGameOverClearn()
        this.createSelfCard(data)
        this.createOtherHandCards(13)
        this.createSendCards()
    }

    onGameOverClearn(){
        this.getNode("tuoguang").active = false
        this.getNode("selftuo").active = false

        this.setActive("selftimeNode", false);
        this.setActive("othertimeNode", false);
        this.selfCardList = [];
        this.otherCardList = [];
        this.selectedCards = []
        this.tizuhe = []
        this.putcards = []
        this.puttype = 0
        this.getNode("gamebtnnode").active = false
        this.getNode("sendnode").removeAllChildren()
        this.getNode("selfcard").removeAllChildren()
        this.getNode("selfputcardNode").removeAllChildren()
        this.getNode("othercard").removeAllChildren()
        this.getNode("otherputcardNode").removeAllChildren()
        this.getNode("selfshow_coin_node").active = false
        this.getNode("othershow_coin_node").active = false
    }

    

    creatlist = []
    //创建发牌
    createSendCards(){
        this.creatlist = []
        this.getNode("sendnode").removeAllChildren()
        for (let index = 0; index < 40; index++) {
            let item = cc.instantiate(this.cardMo)
            item.active = true
            this.getNode("sendnode").addChild(item)
            item.getComponent(pdk_card).isShowCard(false)
            item.setPosition(0,0.15*index)
            this.creatlist.push(item)
        }

        //自己发牌
        for (let index = this.creatlist.length; index > 27; index--) {
            let element = this.creatlist[index];
            this.scheduleOnce(function(){
                this.moveNodeWithRotation(element,cc.v2(0,-400),0.2)
                
            }.bind(this),0.05*(40-index))
        }

        //其他玩家发牌
        for (let index = 27; index > 14; index--) {
            let element = this.creatlist[index];
            this.scheduleOnce(function(){
                this.moveNodeWithRotation(element,cc.v2(200,400),0.2)
            }.bind(this),0.05*(27-index))
        }

        this.scheduleOnce(function(){
            this.getNode("sendnode").removeAllChildren()
            this.creatlist = []
        }.bind(this),1)
    }

    moveNodeWithRotation(node, targetPosition, duration) {
        // 确保节点存在
        if (!node) {
            cc.error("Node is not valid!");
            return;
        }
    
        // 创建动画：移动到目标位置，并添加旋转效果
        cc.tween(node)
            // .to(duration, { position: targetPosition, angle: 360 }) // 旋转360度
            .to(duration, { position: targetPosition, angle: -95 }) // 旋转360度
            .call(() => {
                node.active = false; // 到达目标位置后隐藏节点
            })
            .start();
    }
    

    

    //创建自己手牌
    createSelfCard(data:any){
        this.getNode("selfcard").removeAllChildren()
        

        // 模拟测试牌
        // let carddatalist = [
        //     { value: 3, point: 1 },
        //     { value: 3, point: 2 },
        //     { value: 4, point: 3 },
        //     { value: 4, point: 4 },
        //     { value: 7, point: 1 },
        //     { value: 7, point: 2 },
        //     { value: 8, point: 3 },
        //     { value: 8, point: 4 },
        //     { value: 5, point: 1 },
        //     { value: 9, point: 2 },
        //     { value: 5, point: 3 },
        //     { value: 6, point: 4 },
        //     { value: 6, point: 3 }
        // ]

        let carddatalist = []

        for (let index = 0; index < data.length; index++) {
            let element = data[index];
            let card = {value:element.point,point:element.suit}
            carddatalist.push(card)
        }
        
        carddatalist = this.pokerSort(carddatalist)


        for (let index = 0; index < carddatalist.length; index++) {
            let item = cc.instantiate(this.cardMo)
            
            this.getNode("selfcard").addChild(item)
            this.selfCardList.push(item)
            item.getComponent(pdk_card).showCard(carddatalist[index].value,carddatalist[index].point)
            // item.active = true
            this.scheduleOnce(function(){
                item.active = true
                window["AssetsUtil"].playSound("pdk_chu");
            }.bind(this),index*0.05)
            // 为每张牌添加触摸事件
            item.on(cc.Node.EventType.TOUCH_START, (event) => this.onCardTouchStart(event));
            item.on(cc.Node.EventType.TOUCH_MOVE, this.onCardTouchMove, this);
            item.on(cc.Node.EventType.TOUCH_END, this.onCardTouchEnd, this);
            item.on(cc.Node.EventType.TOUCH_CANCEL, this.onCardTouchCancel, this);
        }
    }

    private startCardIndex: number = -1; // 记录开始选中的牌索引
    private endCardIndex: number = -1; // 记录结束选中的牌索引
    beginlocation = null
    private onCardTouchStart(event: cc.Event.EventTouch) {
        this.beginlocation = this.convertWorldToLocal(event,this.getNode("selfcard")); 
        this.isTouching = true; // 记录为正在触摸
        const card = event.target; // 获取当前选中的牌
        this.toggleCardSelection(card); // 选中或取消选中当前牌
    }

    pokerSort(cardlist:any){
        // 排序函数
        cardlist.sort((a, b) => {
            // 首先比较 value 的大小（降序）
            if (b.value !== a.value) {
                return a.value - b.value; // 大的在前
            }
            // 如果 value 相同，则比较 point 的大小（降序）
            return a.point - b.point; // 大的在前
        });

        return cardlist
    }

    pokerSort1(cardlist:any){
        // 排序函数
        cardlist.sort((a, b) => {
            // 首先比较 value 的大小（降序）
            if (b.point !== a.point) {
                return a.point - b.point; // 大的在前
            }
            // 如果 value 相同，则比较 point 的大小（降序）
            return a.suit - b.suit; // 大的在前
        });

        return cardlist
    }

    //创建其他玩家手牌
    createOtherHandCards(cardsNums:number){
        this.otherCardList = []
        this.getNode("othercard").removeAllChildren()
        for (let index = 0; index < cardsNums; index++) {
            let item = cc.instantiate(this.cardMo)
            // item.active = true
            this.scheduleOnce(function(){
                item.active = true
            }.bind(this),index*0.05)
            this.getNode("othercard").addChild(item)
            this.otherCardList.push(item)
            item.getComponent(pdk_card).isShowCard(false)
            if(index == cardsNums-1){
                item.getComponent(pdk_card).setCardNum(cardsNums)
            }
        }
    }

    //检查牌型
    cheackPoker(cards:any){
        // 使用示例
        // const cards: Card[] = [
        //     { value: 3, point: 1 },
        //     { value: 4, point: 1 },
        //     { value: 5, point: 1 },
        // ];
        const game = new pdk_pokerData(cards);
        // if(>0){
        //     console.log("不能出牌")
        //     return false
        // }
        console.log(game.getHandType()); // 输出: "顺子"
        // this.selfPutCards(cards)

        return game.getHandType()
    }

    //玩家出牌
    S2CChessOutCard(data:any){
        if(data.outCards.length > 0){
            if(data.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
                this.tizuhe = []
                this.putcards = []
                this.puttype = 0
                //自己出牌
                this.selfPutCards(data.outCards)
                
                this.getNode("otherputcardNode").removeAllChildren()
            }else{
                this.otherPutCards(data.outCards)
                this.getNode("selfputcardNode").removeAllChildren()
                this.tizuhe = []
                this.putcards = []
                for (let index = 0; index < data.outCards.length; index++) {
                    let element = data.outCards[index];
                    let card = {value:element.point,point:element.suit}
                    this.putcards.push(card)
                }
                this.puttype = this.cheackPoker(this.putcards)
                // this.puttype = data.type

                
            }
        }else{
            this.tizuhe = []
            this.putcards = []
            this.puttype = 0
            // 玩家不出牌
            this.getNode("otherputcardNode").removeAllChildren()
            this.getNode("selfputcardNode").removeAllChildren()
        }
        
    }

    //自己出牌
    selfPutCards(datacards:any,isduan?:boolean){

        let cards = []

        for (let index = 0; index < datacards.length; index++) {
            let element = datacards[index];
            let card = {value:element.point,point:element.suit}
            cards.push(card)
        }

        cards = this.pokerSort(cards)
        this.getNode("selfputcardNode").removeAllChildren()
        for (let index1 = 0; index1 < cards.length; index1++) {
            let chucard = cards[index1];
            // 创建桌面的牌
            let item = cc.instantiate(this.cardMo)
            item.active = true
            this.getNode("selfputcardNode").addChild(item)
            item.getComponent(pdk_card).showCard(chucard.value,chucard.point)

            if(!isduan){
                //移除手牌
                for (let index = 0; index < this.selfCardList.length; index++) {
                    let handcard = this.selfCardList[index];
                    let carddata = handcard.getComponent(pdk_card).getCardData()
                    if(chucard.value == carddata.value && chucard.point == carddata.point){
                        handcard.removeFromParent()
                        this.selfCardList.splice(index, 1);
                        continue;
                    }
                }
            }
            
        }

        this.selectedCards = []

        // this.otherPutCards(cards)
    }

    //其他玩家出牌
    otherPutCards(datacards:any,isduan?:boolean){

        let cards = []

        for (let index = 0; index < datacards.length; index++) {
            let element = datacards[index];
            let card = {value:element.point,point:element.suit}
            cards.push(card)
        }

        cards = this.pokerSort(cards)
        console.log("其他玩家出牌",cards)
        this.getNode("otherputcardNode").removeAllChildren()
        for (let index1 = 0; index1 < cards.length; index1++) {
            let chucard = cards[index1];
            // 创建桌面的牌
            let item = cc.instantiate(this.cardMo)
            item.active = true
            this.getNode("otherputcardNode").addChild(item)
            item.getComponent(pdk_card).showCard(chucard.value,chucard.point)

            if(!isduan){
                //移除手牌
                let handcard = this.otherCardList[0];
                handcard.removeFromParent()
                this.otherCardList.splice(0, 1);
            }
            
        }

        
        // 显示牌数量
        if(this.otherCardList.length > 0){
            this.otherCardList[this.otherCardList.length - 1].getComponent(pdk_card).setCardNum(this.otherCardList.length)
        }

    }


    // 自己请求出牌
    userPlayCard(){
        if(this.selectedCards.length > 0){
            
        }else{
            window["public_ctr"].showFloatTip("Hãy chọn bài");
            return
        }
        let cardDatalist = []
        let cardDatalist1 = []
        for (let index = 0; index < this.selectedCards.length; index++) {
            let cardNode = this.selectedCards[index];
            let carddata = cardNode.getComponent(pdk_card).getCardData()
            let carddata1 = {point:carddata.value,suit:carddata.point}
            cardDatalist.push(carddata)
            cardDatalist1.push(carddata1)
        }
        console.log("选中的牌",cardDatalist)
        let type = this.cheackPoker(cardDatalist)
        if(type > 0){
            window["net_ctr"].askMsg(5008, {
                outCards:cardDatalist1,
                type:type
            });
        }else{
            window["public_ctr"].showFloatTip("Bộ bài không đúng");
        }
        
        
    }

    getRandomValue<T>(arr: T[]): T {
        const randomIndex = Math.floor(Math.random() * arr.length);  // 随机生成索引
        return arr[randomIndex];  // 返回数组中的随机元素
    }

    

    tizuhe = []
    putcards = []
    puttype = 0
    chuindex = 0
    onTishi(){
        if(this.tizuhe.length > 0){
            this.chuindex++
            if(this.chuindex >= this.tizuhe.length){
                this.chuindex = 0
            }
        }else{
            this.chuindex = 0
            let handlist = []
            for (let index = 0; index < this.selfCardList.length; index++) {
                let handcard = this.selfCardList[index];
                let carddata = handcard.getComponent(pdk_card).getCardData()
                handlist.push(carddata)
            }

            const game = new pdk_comparecard(handlist);
            this.tizuhe = game.getAllCard(handlist,this.puttype,this.putcards,this.putcards.length)
            console.log("精确选中后的组合",this.tizuhe)
        }


        //取消之前选中的牌
        for (let index = 0; index < this.selectedCards.length; index++) {
            let element = this.selectedCards[index];
            element.y = 0
        }
        this.selectedCards = []

        if(this.tizuhe.length > 0){
            //提示出的牌组合
            let chu = this.tizuhe[this.chuindex]
            for (let index = 0; index < chu.length; index++) {
                const element = chu[index];
                for (let index = 0; index < this.selfCardList.length; index++) {
                    let handcard = this.selfCardList[index];
                    let carddata = handcard.getComponent(pdk_card).getCardData()
                    if(carddata.value == element.value && carddata.point == element.point){
                        this.toggleCardSelection(handcard)
                    }
                }
            }
        }else{
            window["net_ctr"].askMsg(5008, {
                outCards:[],
            });
        }
        
        
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "出牌":
                this.userPlayCard()
            break;
            case "准备":
                // this.userPlayCard()
                window["net_ctr"].askMsg(5006, {
                    readyState:1,
                });
            break;
            case "不出":
                window["net_ctr"].askMsg(5008, {
                    outCards:[],
                });
                //取消之前选中的牌
                for (let index = 0; index < this.selectedCards.length; index++) {
                    let element = this.selectedCards[index];
                    element.y = 0
                }
                this.selectedCards = []
            break;
            case "退出":
                window["net_ctr"].askMsg(5002, {
                    playerId:0,
                });
            break;
            case "取消托管":
                window["net_ctr"].askMsg(5016, {
                    isTrust:0,
                });
            break;
            case "提示":
                this.onTishi()
            break;

            
        }
        
    }



    // 扑克手势
    private convertWorldToLocal(event: cc.Event.EventTouch, parentNode: cc.Node): cc.Vec2 {
        // 获取触摸事件的世界坐标
        const worldPosition = event.getLocation();
        
        // 将世界坐标转换为父节点的本地坐标
        const localPosition = parentNode.convertToNodeSpaceAR(worldPosition);
        
        return localPosition; // 返回转换后的本地坐标
    }

    private onCardTouchMove(event: cc.Event.EventTouch) {
        if (this.isTouching) {
            // const touchLocation = this.convertWorldToLocal(event,this.getNode("selfcard"));  // 获取当前触摸位置
            // console.log(this.beginlocation.x,touchLocation.x)
            // // 遍历所有牌，检查哪些牌被选中
            // for (const card of this.selfCardList) {
            //     if(((card.x - card.width/2) > this.beginlocation.x && (card.x - card.width/2) < touchLocation.x) 
            //         || ((card.x - card.width/2) < this.beginlocation.x && (card.x - card.width/2) > touchLocation.x) 
            //     ){
            //         // 选中
            //         if (!this.selectedCards.includes(card)) {
            //             // 如果不存在，则将卡片添加到选中数组中
            //             this.selectedCards.push(card);
            //         }
            //         card.y = 15; // 移动到选中状态
            //     }else{
            //         const index = this.selectedCards.indexOf(card);
            //         if (index !== -1) {
            //             // 如果对象在数组中，移除该对象
            //             this.selectedCards.splice(index, 1); // 从数组中移除该对象
            //         }
            //         // this.selectedCards.splice(index, 1);
            //         card.y = 0; // 恢复到未选中状态
            //     }   
            // }
        }
    }

    private isCardTouched(card: cc.Node, touchLocation: cc.Vec2): boolean {
        // 计算牌的边界
        const cardBoundingBox = card.getBoundingBox();
        return cardBoundingBox.contains(touchLocation); // 检查触摸位置是否在牌的边界内
    }

    private onCardTouchEnd(event: cc.Event.EventTouch) {
        this.isTouching = false; // 重置触摸状态
    }

    private onCardTouchCancel(event: cc.Event.EventTouch) {
        this.isTouching = false; // 重置触摸状态
    }

    private toggleCardSelection(card: cc.Node) {
        const index = this.selectedCards.indexOf(card);
        if (index !== -1) {
            // 取消选中
            this.selectedCards.splice(index, 1);
            card.y = 0; // 恢复到未选中状态
        } else {
            // 选中
            this.selectedCards.push(card);
            card.y = 15; // 移动到选中状态
        }
    }
}
