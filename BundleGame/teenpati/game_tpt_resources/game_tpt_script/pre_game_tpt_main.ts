// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import pdk_card from "./tpt_card";
import pdkBaseComponent from "./tptBaseComponent";
import { tpt_pokerData } from "./tpt_pokerData"
import pdktimeLabel from "./tpttimeLabel";
import tpt_CardSit from "./tpt_CardSit";
import tpt_User from "./tpt_User";
import tpt_chip from "./tpt_chip";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_game_tpt_main extends pdkBaseComponent {

    @property(cc.SpriteFrame)
    tip_sp:cc.SpriteFrame[] = []

    noFlushFlag = false;
    onLoad(): void {
        // this.initSit(5)
    }

    isIntherGame = false
    // 初始化座位 传入自己的服务器作为ID
    initSit(serverSit:number){
        let lf = serverSit - 1
        this.getNode("UserSit1").getComponent(tpt_User).clientSit = 1
        this.getNode("UserSit1").getComponent(tpt_User).serverSit = serverSit
        this.getNode("UserSit1").getComponent(tpt_User).playerInfo = false
        this.getNode("UserSit1").active = false



        this.getNode("pokerSit1").getComponent(tpt_CardSit).tip_sp = this.tip_sp
        for (let index = 2; index < 6; index++) {
            let sit = index + lf
            if(sit < 1)
            {
                sit = 5
            }

            if(sit > 5)
            {
                sit = sit - 5
            }

            
            this.getNode("UserSit" + String(index)).getComponent(tpt_User).clientSit = index
            this.getNode("UserSit" + String(index)).getComponent(tpt_User).serverSit = sit
            this.getNode("UserSit" + String(index)).getComponent(tpt_User).playerInfo = null
            this.getNode("UserSit" + String(index)).active = false
            this.getNode("pokerSit" + String(index)).getComponent(tpt_CardSit).tip_sp = this.tip_sp
            
            console.log("旋转后座位 UserSit client-server",this.getNode("UserSit" + String(index)).getComponent(tpt_User).clientSit,this.getNode("UserSit" + String(index)).getComponent(tpt_User).serverSit)
        }
    }

    onEnable(): void {
        // window["DD_LOG"].addWithMsg("dd_entergamepdk1","进入跑得快房间")
        this.onGameOverClearn()
        this.getNode("changeBtn").getComponent(cc.Button).interactable = true
        //请求进入房间
        window["net_ctr"].askMsg(5001, {
            gameType: 1002,
            playType:window["net_ctr"].getRoomId(),
        });
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("nofindroom", this.nofindroom, this);
        cc.game.on("update_game_Coin", this.update_game_Coin, this);
        this.recoverMusic()
        this.registNetEvent();
        // this.setString("my_nick_lb", window["net_ctr"].getPlayNick());

        // if(window["net_ctr"].IS_H5){
        //     this.getNode("backBtn").active = false
        // }
        this.isIntherGame = false

       
    }
    onDisable(): void {
        window["net_ctr"].askPlayInfo();
        cc.game.emit("backhall")
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("nofindroom", this.nofindroom, this);
        cc.game.off("update_game_Coin", this.update_game_Coin, this);
        this.deleNetEvent();
        this.stopMusic();
        cc.game["hall_ctr"].recoverMusic();

        if(window["net_ctr"].IS_H5){
            window["AssetsUtil"].showSecondUi("pre_tptRoom");
        }
    }

    //恢复游戏音乐
    recoverMusic(){
        if(window["public_ctr"].allowPlayMusicBg()){
            //
            window["AssetsUtil"].playMusicBg("tpt_bg");
        }else{
            
        }
    }

    //关闭游戏音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("tpt_bg");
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
        cc.game.on(5002 + "", this.S2CChessQuitRoom, this);//玩家退出
        cc.game.on("5004", this.S2CChessRoomChange, this);//游戏状态
        cc.game.on("5011", this.S2CChessBet, this);//玩家操作
        cc.game.on("5018", this.S2CChessFighting, this);//玩家比牌
        cc.game.on("5013", this.S2CChessShowCard, this);//玩家看牌
        cc.game.on("5017", this.S2CChessChangeRoom, this);//玩家看牌
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off(5001 + "", this.emterRoom, this);//进入房间
        cc.game.off(5010 + "", this.getRoomData, this);//获取房间信息
        cc.game.off(5003 + "", this.S2CChessEnterNotice, this);//有玩家加入通知
        cc.game.off(5006 + "", this.S2CChessReady, this);//玩家准备
        cc.game.off("5004", this.S2CChessRoomChange, this);
        cc.game.off("relogin", this.relogin, this);
        cc.game.off(5002 + "", this.S2CChessQuitRoom, this);//玩家退出

        cc.game.off("5011", this.S2CChessBet, this);//玩家操作
        cc.game.off("5018", this.S2CChessFighting, this);//玩家比牌
        cc.game.off("5013", this.S2CChessShowCard, this);//玩家看牌
        cc.game.off("5017", this.S2CChessChangeRoom, this);//玩家看牌
    }
    emterRoom(data:any){
        console.log("玩家进入房间 ");
        if(data.roomInfo.roomId < 1){
            return
        }

        this.gameClearn()
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(5010, {
        });

        this.setString("self_coin_lb",window["net_ctr"].getCoinStr())
        
    }

    

    S2CChessChangeRoom(data:any){
        console.log("玩家进入房间 ");
        if(data.roomInfo.roomId < 1){
            return
        }

        this.gameClearn()
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(5010, {

        });

        this.setString("self_coin_lb",window["net_ctr"].getCoinStr())
    }

    // 换桌
// message C2SChessChangeRoom { // proto=ChessChangeRoom
//     optional int32 type                             = 1[default=0];             // 类型 0-正常换房
//     optional int32 gameType                         = 2[default=0];             // 游戏类型
//     optional int32 playType                         = 3[default=0];             // 玩法类型
// }
// message S2CChessChangeRoom {
//     optional int32 type                             = 1;                        // 类型 0-正常换房
//     optional RoomInfo roomInfo                      = 2;                        // 房间信息
// }

    

    //玩家准备
    S2CChessReady(data:any){

        
    }

    //有玩家加入通知
    S2CChessEnterNotice(data:any){
        let userSit = this.getUserSit(data.playerInfo.seat)
        userSit.active = true
        
        if(userSit)
        {
            userSit.getComponent(tpt_User).gameOver()
            userSit.getComponent(tpt_User).updateUserData(data.playerInfo)
            userSit.getComponent(tpt_User).setZhuang(false)
            let pokerSit = this.getPokerClientSit(userSit.getComponent(tpt_User).clientSit)
            pokerSit.getComponent(tpt_CardSit).playerInfo = data.playerInfo
        }
        


    }

    nofindroom(){
        window["net_ctr"].setRoomId(-1);
        window["AssetsUtil"].hideBundleUi("pre_game_tpt_main");
        this.userList = []
    }

    //玩家退出房间
    S2CChessQuitRoom(data:any){
        if(data.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
            this.isIntherGame = false
            if(data.reason == 4)
            {
                window["net_ctr"].setRoomId(-1);
                this.userList = []
                this.gameClearn()
            }
            else
            {
                window["net_ctr"].setRoomId(-1);
                window["AssetsUtil"].hideBundleUi("pre_game_tpt_main");
                this.userList = []
            }
            
            if(data.reason == 8)
            {
                window["public_ctr"].showFloatTip("The amount of your gold coins exceeded the limit");
            }

            if(data.reason == 3)
            {
                window["public_ctr"].showFloatTip("You don’t have enough gold coins");
            }

            if(data.reason == 7)
            {
                window["public_ctr"].showFloatTip("You’ve been inactive for a prolonged time and were moved out of the room automatically");
            }
        }else{
            let user = this.getUserFromID(data.playerId)
            if(user)
            {
                user.active = false
                let pokerview = this.getPokerClientSit(user.getComponent(tpt_User).clientSit)
                user.getComponent(tpt_User).gameOver()
                if(pokerview)
                {
                    pokerview.getComponent(tpt_CardSit).playerInfo = null
                    //消除扑克
                    pokerview.active = false

                }
                user.getComponent(tpt_User).playerInfo = null
            }
        }

        // for (let index = 0; index < this.userList.length; index++) {
        //     let element = this.userList[index];
        //     if(element.playerIcon.playerId == data.playerId){
        //         this.userList.splice(index,1)
        //     }
        // }
    }


    userList = []
    downtime = 0
    //设置房间玩家
    setRoomUser(data:any){
        
    }

    // optional int32 playerId                         = 1;                        // 玩家Id
    // optional int64 betNum                           = 2;                        // 投注数量 -1-弃牌 0-过牌 >0 投注数量
    coinList = [100000,50000,10000,5000,1000,500,200,100,50,10]
    //玩家操作
    S2CChessBet(data:any)
    {
        this.waitchong1(0)
        this.waitchong(0)
        let pokerSit = this.getPokerFromID(data.playerId)
        if(pokerSit)
        {
            if(Number(data.betNum) < 0)
            {
                // 玩家弃牌
                pokerSit.getComponent(tpt_CardSit).userGiveUp()
                if(data.playerId == window["net_ctr"].getPlayId())
                {
                    this.isIntherGame = false
                    this.getNode("seebtn").active = false
                    this.getNode("changeBtn").active = true
                }
            }
            else if(Number(data.betNum) > 0){
                // this.onclearnUserCall()
                window["AssetsUtil"].playSound("lh_bet");
                // 玩家下注
                let userSit = this.getUserFromID(data.playerId)
                if(data.playerId == window["net_ctr"].getPlayId())
                {
                    window["net_ctr"].setPlayCoin(-1*Number(data.betNum))
                    this.setString("self_coin_lb",window["net_ctr"].getCoinStr())

                    let test1 = new Date().getTime()
                    console.log("收到下注时间",test1)

                    console.log("时间差",test1 - this.test)
                }
                if(userSit)
                {
                    userSit.getComponent(tpt_User).userDownCoin(Number(data.betNum))

                    let cardSit = this.getPokerFromID(data.playerId)
                    
                    userSit.getComponent(tpt_User).setqipao(Number(data.betNum),cardSit.getComponent(tpt_CardSit).isShow,Number(data.type))

                    let creatcoin = []
                    let coinNum = Number(data.betNum)
                    for (let index = 0; index < this.coinList.length; index++) {
                        const element = this.coinList[index];
                        let zheng = Math.floor(coinNum/element)
                        if(zheng > 0)
                        {
                            for (let index1 = 0; index1 < zheng; index1++) {
                                creatcoin.push(index)
                                coinNum = coinNum - element
                            }
                        }
                    }

                    //创建筹码
                    for (let index = 0; index < creatcoin.length; index++) {
                        const element = creatcoin[index];
                        let coinNode = cc.instantiate(this.getNode("chipNode"))
                        coinNode.active = true
                        coinNode.getComponent(tpt_chip).updateCoin(element)
                        this.getNode("ChipContain").addChild(coinNode)
                        // var _starPos = this.nodeSpacePosToNodeSpacePos(userSit, this.getNode("chip_ac_node"));
                        // // coinNode.position = cc.v2(0,0)
                        // let _endPos = this.nodeSpacePosToNodeSpacePos(this.getNode("chipNode"), this.getNode("chip_ac_node"));
                        this.playDropChip(coinNode,userSit.position, this.getNode("chipNode11").position);
                    }
                    // 
                    // let _tarNode = this.getNode(_type);
                    
                }






            }
        }
        
    }



    /**
     * 计算 A Node 到 B Node 之间的距离和旋转角度
     * @param nodeA - 起始节点
     * @param nodeB - 目标节点
     * @returns { distance: number, angle: number } 距离和角度
     */
    // setBiAngle(nodeA: cc.Node, nodeB: cc.Node) {
    //     // 获取 nodeB 在 nodeA 本地坐标系下的位置
    //     const localPosB = nodeA.convertToNodeSpaceAR(nodeB.convertToWorldSpaceAR(cc.Vec2.ZERO));
    
    //     // 计算角度
    //     let angle = cc.misc.radiansToDegrees(Math.atan2(localPosB.y, localPosB.x));
    
    //     // 设置 `bi` 角度
    //     let biNode = nodeA.getChildByName("bi");
    //     if (biNode) {
    //         biNode.active = true;
    //         biNode.angle = angle;
    //         // if(nodeA.getComponent(tpt_User).clientSit > 3)
    //         // {
    //         //     biNode.angle = biNode.angle + 180
    //         // }

    //         console.log("旋转角度",biNode.angle)
    //     }

    //     biNode.getComponent(sp.Skeleton).setAnimation(0,"lightning",false)
    //     // 设置动画完成监听器
    //     biNode.getComponent(sp.Skeleton).setCompleteListener((entry: sp.spine.TrackEntry) => {

    //         biNode.active = false;
    //         biNode.angle = 0
    //     })
    // }

    setBiAngle(nodeA: cc.Node, nodeB: cc.Node) {
        // 获取 `nodeB` 在 `nodeA` 本地坐标系下的位置
        const localPosB = nodeA.convertToNodeSpaceAR(nodeB.convertToWorldSpaceAR(cc.Vec2.ZERO));
    
        // 计算旋转角度
        let angle = cc.misc.radiansToDegrees(Math.atan2(localPosB.y, localPosB.x));
    
        let biNode = nodeA.getChildByName("bi");
        if (biNode) {
            biNode.active = true;
            biNode.angle = 0;
            biNode.scaleX = 1;
            // 修正当 B 在 A 的右边时的角度偏差
            if (angle > 90 || angle < -90) {
                biNode.scaleX = -1;  // 让 `biNode` 翻转，避免旋转方向错误
                angle += 180;        // 纠正方向
            } else {
                biNode.scaleX= 1;
            }
    
            biNode.angle = angle;
            console.log("旋转角度", biNode.angle,nodeA.getComponent(tpt_User).clientSit,nodeB.getComponent(tpt_User).clientSit);

            if(nodeA.getComponent(tpt_User).clientSit == 5 && nodeB.getComponent(tpt_User).clientSit == 4)
            {
                biNode.scaleX= 1;
                biNode.angle = 90
            }
    
            // 播放骨骼动画
            let skeleton = biNode.getComponent(sp.Skeleton);
            skeleton.setAnimation(0, "lightning", false);
    
            // 设置动画完成监听器
            skeleton.setCompleteListener((entry: sp.spine.TrackEntry) => {
                biNode.active = false;
                biNode.angle = 0;
                biNode.scaleX = 1; // 恢复 scaleY，避免影响下次动画
            });
        }
    }
    
    
    



    //玩家比牌
    S2CChessFighting(data:any)
    {
        
        this.waitchong(0)
        this.waitchong1(0)

        this.getNode("downNode").active = false
        this.onClearnUserTime()
        //发起玩家扣钱
        let userSit = this.getUserFromID(data.playerId)
        if(userSit)
        {
            userSit.getComponent(tpt_User).userDownCoin(Number(data.betNum))

            if(data.playerId == window["net_ctr"].getPlayId())
            {
                window["net_ctr"].setPlayCoin(-1*Number(data.betNum))
                this.setString("self_coin_lb",window["net_ctr"].getCoinStr())
                
            }


            let creatcoin = []
            let coinNum = Number(data.betNum)
            for (let index = 0; index < this.coinList.length; index++) {
                const element = this.coinList[index];
                let zheng = Math.floor(coinNum/element)
                if(zheng > 0)
                {
                    for (let index1 = 0; index1 < zheng; index1++) {
                        creatcoin.push(index)
                        coinNum = coinNum - element
                    }
                }
            }

            

            //创建筹码
            for (let index = 0; index < creatcoin.length; index++) {
                const element = creatcoin[index];
                let coinNode = cc.instantiate(this.getNode("chipNode"))
                coinNode.active = true
                coinNode.getComponent(tpt_chip).updateCoin(element)
                this.getNode("ChipContain").addChild(coinNode)
                var _starPos = this.nodeSpacePosToNodeSpacePos(userSit, this.getNode("chip_ac_node"));
                coinNode.position = _starPos
                let _endPos = this.nodeSpacePosToNodeSpacePos(this.getNode("chipNode"), this.getNode("chip_ac_node"));
                this.playDropChip(coinNode,_starPos, _endPos);
            }
        }

        //设置比牌动画
        for (let index = 0; index < data.fightInfo.length; index++) {
            const element = data.fightInfo[index];
            if(data.playerId != element.playerId)
            {
                let userSit1 = this.getUserFromID(element.playerId)
                if(data.type != 0)
                {
                    this.setBiAngle(userSit,userSit1)
                }
            }
        }

        if(data.type == 0)
        {
            this.getNode("poplimit").active = true

            this.getNode("poplimit").getComponent(sp.Skeleton).setAnimation(0,"animation",false)
            // 设置动画完成监听器
            this.getNode("poplimit").getComponent(sp.Skeleton).setCompleteListener((entry: sp.spine.TrackEntry) => {
                this.getNode("poplimit").active = false
                // this.onclearnUserCall()

                //设置输家头像
                for (let index = 0; index < data.fightInfo.length; index++) {
                    const element = data.fightInfo[index];
                    if(Number(element.result) == 0)
                    {
                        let userSit1 = this.getUserFromID(element.playerId)
                        if(userSit1)
                        {
                            userSit1.getComponent(tpt_User).userLose()
                        }


                        let pokerSit1 = this.getPokerFromID(element.playerId)
                        if(pokerSit1)
                        {
                            pokerSit1.getComponent(tpt_CardSit).userLose()
                        }
                    }

                    if(element.playerId == window["net_ctr"].getPlayId() && Number(element.result) == 0)
                    {
                        this.isIntherGame = false
                        this.getNode("seebtn").active = false
                        this.getNode("changeBtn").active = true
                    }

                    if(Number(element.result) == 1)
                    {
                        let userSit1 = this.getUserFromID(element.playerId)
                        if(userSit1)
                        {
                            userSit1.getComponent(tpt_User).userWin()
                        }
                    }
                }

            });

            

        }
        else
        {
            //比牌动画
            this.getNode("VSNode").active = true
            this.getNode("VSNode").getComponent(sp.Skeleton).setAnimation(0,"vs",false)
            // 设置动画完成监听器
            this.getNode("VSNode").getComponent(sp.Skeleton).setCompleteListener((entry: sp.spine.TrackEntry) => {
                this.getNode("VSNode").active = false
                // this.onclearnUserCall()

                //设置输家头像
                for (let index = 0; index < data.fightInfo.length; index++) {
                    const element = data.fightInfo[index];
                    if(Number(element.result) == 0)
                    {
                        let userSit1 = this.getUserFromID(element.playerId)
                        if(userSit1)
                        {
                            userSit1.getComponent(tpt_User).userLose()
                        }


                        let pokerSit1 = this.getPokerFromID(element.playerId)
                        if(pokerSit1)
                        {
                            pokerSit1.getComponent(tpt_CardSit).userLose()
                        }
                    }

                    if(element.playerId == window["net_ctr"].getPlayId() && Number(element.result) == 0)
                    {
                        this.isIntherGame = false
                        this.getNode("seebtn").active = false
                        this.getNode("changeBtn").active = true
                    }

                    if(Number(element.result) == 1)
                    {
                        let userSit1 = this.getUserFromID(element.playerId)
                        if(userSit1)
                        {
                            userSit1.getComponent(tpt_User).userWin()
                        }
                    }
                }

            });
        }


        //比牌动画
        // this.getNode("VSNode").active = true
        // this.getNode("VSNode").getComponent(sp.Skeleton).setAnimation(0,"vs",false)
        // // 设置动画完成监听器
        // this.getNode("VSNode").getComponent(sp.Skeleton).setCompleteListener((entry: sp.spine.TrackEntry) => {
        //     this.getNode("VSNode").active = false
        //     // this.onclearnUserCall()

        //     //设置输家头像
        //     for (let index = 0; index < data.fightInfo.length; index++) {
        //         const element = data.fightInfo[index];
        //         if(Number(element.result) == 0)
        //         {
        //             let userSit1 = this.getUserFromID(element.playerId)
        //             if(userSit1)
        //             {
        //                 userSit1.getComponent(tpt_User).userLose()
        //             }


        //             let pokerSit1 = this.getPokerFromID(element.playerId)
        //             if(pokerSit1)
        //             {
        //                 pokerSit1.getComponent(tpt_CardSit).userLose()
        //             }
        //         }

        //         if(element.playerId == window["net_ctr"].getPlayId())
        //         {
        //             this.isIntherGame = false
        //             this.getNode("seebtn").active = false
        //             this.getNode("changeBtn").active = true
        //         }

        //         if(Number(element.result) == 1)
        //         {
        //             let userSit1 = this.getUserFromID(element.playerId)
        //             if(userSit1)
        //             {
        //                 userSit1.getComponent(tpt_User).userWin()
        //             }
        //         }
        //     }

        // });
        
    }
    
    //玩家看牌
    S2CChessShowCard(data:any)
    {
        if(data.playerId == window["net_ctr"].getPlayId())
        {
            this.getNode("seebtn").active = false
            this.firstDownCoin = this.maxDown
            this.setString("downcoin1",window["net_ctr"].getCoinStrByNum(this.firstDownCoin))
            if(this.maxDown >= this.maxdowncoin)
            {
                this.getNode("downBtn2").active = false
            }
            else
            {
                this.getNode("downBtn2").active = true
                this.setString("downcoin2",window["net_ctr"].getCoinStrByNum(this.firstDownCoin*2))
            }
        }


        
        let pokerSit = this.getPokerFromID(data.playerId)
        if(pokerSit)
        {
            pokerSit.getComponent(tpt_CardSit).userSee()
        }
        
    }

    update_game_Coin()
    {
        console.log("玩家充值",this.firstDownCoin,window["net_ctr"].getPlayCoin())
        if(this.firstDownCoin <= window["net_ctr"].getPlayCoin())
        {
            this.getNode("downBtn1").getComponent(cc.Button).interactable = true
            this.getNode("downBtn2").getComponent(cc.Button).interactable = true
            this.setString("self_coin_lb",window["net_ctr"].getCoinStr())
        }
    }

    waitTimeNum = 0
    maxHuihe = 0
    maxdowncoin = 0
    waitchongtimes = 0
    // 获取房间信息 断线
    getRoomData(data:any){
        console.log("房间数据:",data)
        this.gameClearn()
        this.maxHuihe = data.setting.limitTimes
        this.setString("maxcoinlb",window["net_ctr"].getCoinStrByNum(Number(data.setting.pool)))
        this.setString("min_chong",window["net_ctr"].getCoinStrByNum(Number(data.setting.pool)*0.6))
        this.downtime = Number(data.setting.trust)*1000
        this.waitTimeNum = Number(data.setting.startTime)*1000
        this.waitchongtimes = Number(data.setting.rechargeTime)*1000

        this.setString("guizelb1",window["net_ctr"].getCoinStrByNum(Number(data.setting.multi)))
        this.setString("guizelb2",String(Number(data.setting.limitTimes)))
        this.setString("guizelb3",window["net_ctr"].getCoinStrByNum(Number(data.setting.limit)))
        this.setString("guizelb4",window["net_ctr"].getCoinStrByNum(Number(data.setting.pool)))
        this.maxdowncoin = Number(data.setting.limit)

        this.getNode("turnlb").active = false
        this.getNode("downNode").active = false
        this.getNode("seebtn").active = false

        //先初始化座位
        for (let index = 0; index < data.players.length; index++) {
            const element = data.players[index];
            if(element.playerIcon.playerId == window["net_ctr"].getPlayId())
            {
                console.log("先初始化座位",element.seat)
                //初始化座位
                this.initSit(element.seat)
            }
        }

        //设置座位上的玩家数据
        for (let index = 0; index < data.players.length; index++) {
            let element = data.players[index];
            let userSit = this.getUserSit(element.seat)
            userSit.active = true
            userSit.getComponent(tpt_User).updateUserData(element)
            console.log("设置座位玩家client-server",userSit.getComponent(tpt_User).clientSit,element.seat)
            let pokerSit = this.getPokerClientSit(userSit.getComponent(tpt_User).clientSit)
            // let pokerSit = this.getPokerSit(element.seat)
            if(pokerSit)
            {   
                console.log("设置座位牌client-server",pokerSit.getComponent(tpt_CardSit).clientSit,element.seat)
                pokerSit.getComponent(tpt_CardSit).playerInfo = element
            }
            
        }

        if(data.players.length < 2)
        {
            this.getNode("waitnode1").active = true
        }
        else
        {
            this.getNode("waitnode1").active = false
        }

        //断线重连
        if(data.deskInfo.stepNum)
        {
            this.lun = Number(data.deskInfo.stepNum)
            this.setString("turnlb","Turn " + data.deskInfo.stepNum)
        }

        
        if(data.deskInfo.teenPattiDeskInfo)
        {
            if(data.deskInfo.teenPattiDeskInfo.bigBetNum)
            {
                this.maxDown = data.deskInfo.teenPattiDeskInfo.bigBetNum
            }

            if(data.deskInfo.teenPattiDeskInfo.totalBetNum && Number(data.deskInfo.teenPattiDeskInfo.totalBetNum) > 0)
            {
                this.setString("heguan_coin",window["net_ctr"].getCoinStrByNum(Number(data.deskInfo.teenPattiDeskInfo.totalBetNum)))
            }
            
        }

        this.statu = data.deskInfo.phase

        if(this.statu == 8)
        {
            this.getNode("waitnode").active = true
            let dela = new Date().getTime() - Number(data.deskInfo.turnTime) -  window["net_ctr"].serverTime
            console.log("倒计时111",new Date().getTime(),Number(data.deskInfo.turnTime),window["net_ctr"].serverTime)
            let time = this.waitTimeNum - dela
            console.log("倒计时",this.waitTimeNum,time)
            this.userCheack(time/1000)
        }
        else
        {
            this.getNode("waitnode").active = false
        }


        if(this.statu == 2 || this.statu == 3 || this.statu == 6 || this.statu == 9)
        {
            
            this.maxDown = data.deskInfo.teenPattiDeskInfo.bigBetNum
            this.getNode("downNode").active = false
            this.getNode("turnlb").active = true
            
            for (let index = 0; index < data.players.length; index++) {
                const element = data.players[index];
                

                if(element.state == 0)
                {
                    console.log("不在游戏中")
                    //不在游戏的玩家
                    if(element.playerIcon.playerId == window["net_ctr"].getPlayId())
                    {
                        this.isIntherGame = false
                        console.log("自己不在游戏中")
                        this.getNode("changeBtn").active = true
                        this.getNode("waitnode1").active = true
                    }
                    continue
                }
                let userSit = this.getUserFromID(element.playerIcon.playerId)
                if(userSit)
                {
                    userSit.getComponent(tpt_User).gameBegin1(element)

                    //设置庄家
                    if(data.deskInfo.firstId == element.playerIcon.playerId)
                    {
                        userSit.getComponent(tpt_User).setZhuang(true)
                    }
                    else
                    {
                        userSit.getComponent(tpt_User).setZhuang(false)
                    }

                    let creatcoin = []
                    let coinNum = Number(element.tpPlayerInfo.totalBetNum)
                    for (let index = 0; index < this.coinList.length; index++) {
                        const element1 = this.coinList[index];
                        let zheng = Math.floor(coinNum/element1)
                        if(zheng > 0)
                        {
                            for (let index1 = 0; index1 < zheng; index1++) {
                                creatcoin.push(index)
                                coinNum = coinNum - element1
                            }
                        }
                    }
                    if(element.playerIcon.playerId == window["net_ctr"].getPlayId())
                    {
                        
                        // window["net_ctr"].setPlayCoin(coinNum)
                        this.setString("self_coin_lb",window["net_ctr"].getCoinStr())
                        if(element.state == 2)
                        {
                            this.isIntherGame = true
                            this.getNode("changeBtn").active = false
                        }
                        else
                        {
                            this.getNode("changeBtn").active = true
                        }

                        
                        
                    }
            
                    

                    //创建筹码
                    for (let index = 0; index < creatcoin.length; index++) {
                        const element = creatcoin[index];
                        let coinNode = cc.instantiate(this.getNode("chipNode"))
                        coinNode.active = true
                        coinNode.getComponent(tpt_chip).updateCoin(element)
                        this.getNode("ChipContain").addChild(coinNode)
                        var _starPos = this.nodeSpacePosToNodeSpacePos(userSit, this.getNode("chip_ac_node"));
                        coinNode.position = _starPos
                        let _endPos = this.nodeSpacePosToNodeSpacePos(this.getNode("chipNode"), this.getNode("chip_ac_node"));
                        this.playDropChip(coinNode,_starPos, _endPos);
                    }

                    //已比牌失败
                    if(element.state == 5)
                    {
                        userSit.getComponent(tpt_User).userLoseResult()
                        let pokerSit1 = this.getPokerFromID(element.playerIcon.playerId)
                        pokerSit1.getComponent(tpt_CardSit).userLose()


                    }
                }


                if(element.playerIcon.playerId == window["net_ctr"].getPlayId() && element.state != 3 && element.state != 5)
                {
                    this.getNode("seebtn").active = true
                }


                let pokerSit = this.getPokerFromID(element.playerIcon.playerId)
                if(pokerSit)
                {
                    // 显示牌
                    pokerSit.active = true
                    pokerSit.getComponent(tpt_CardSit).gameBegin1(element)

                    // 设置玩家状态 已看牌
                    if(element.isShow >= 0)
                    {
                        if(element.playerIcon.playerId == window["net_ctr"].getPlayId())
                        {
                            this.getNode("seebtn").active = false
                            this.firstDownCoin = this.maxDown
                            this.setString("downcoin1",window["net_ctr"].getCoinStrByNum(this.firstDownCoin))
                            if(this.maxDown >= this.maxdowncoin)
                            {
                                this.getNode("downBtn2").active = false
                            }
                            else
                            {
                                this.getNode("downBtn2").active = true
                                this.setString("downcoin2",window["net_ctr"].getCoinStrByNum(this.firstDownCoin*2))
                            }
                        }
                
                        pokerSit.getComponent(tpt_CardSit).userSee()
                    }

                    //已弃牌
                    if(element.state == 3)
                    {
                        pokerSit.getComponent(tpt_CardSit).userGiveUp()
                    }

                    
                }

                

                

                //设置装家
                // data.changeDesk.deskInfo.firstId
            }
        }

        
        
        if(this.statu == 3 || this.statu == 9)
        {   
            
            // 先清除所有玩家倒计时
            this.onClearnUserTime()
            // 轮到某个玩家操作
            let userSit = this.getUserFromID(data.deskInfo.turnId)
            let time = this.downtime - (new Date().getTime() - Number(data.deskInfo.turnTime) -  window["net_ctr"].serverTime)
            console.log("倒计时",this.downtime,time)
            userSit.getComponent(tpt_User).userCheack(time/1000)

            //设置用户当前状态
            

            //轮到自己出牌
            if(data.deskInfo.turnId == window["net_ctr"].getPlayId())
            {
                this.getNode("downNode").active = true

                // 设置下注金额
                // 
                let pokerSit = this.getPokerFromID(data.deskInfo.turnId)
                if(pokerSit)
                {
                    if(pokerSit.getComponent(tpt_CardSit).isShow >= 0)
                    {
                        //已看牌
                        this.firstDownCoin = this.maxDown
                    }
                    else
                    {
                        //未看牌
                        this.firstDownCoin = this.maxDown/2
                    }

                    this.setString("downcoin1",window["net_ctr"].getCoinStrByNum(this.firstDownCoin))
                    if(this.maxDown >= this.maxdowncoin)
                    {
                        this.getNode("downBtn2").active = false
                    }
                    else
                    {
                        this.getNode("downBtn2").active = true
                        this.setString("downcoin2",window["net_ctr"].getCoinStrByNum(this.firstDownCoin*2))
                    }

                    if(this.statu == 3)
                    {
                        //金币不足
                        if(this.firstDownCoin > window["net_ctr"].getPlayCoin())
                        {
                            console.log("金币不足，提示充值")
                            this.getNode("nocoinnode").avtie = true
                            this.waitchong1(time/1000)
                            this.getNode("downBtn1").getComponent(cc.Button).interactable = false
                            this.getNode("downBtn2").getComponent(cc.Button).interactable = false
                        }
                        else
                        {
                            this.getNode("nocoinnode").avtie = false
                            this.getNode("downBtn1").getComponent(cc.Button).interactable = true
                            this.getNode("downBtn2").getComponent(cc.Button).interactable = true
                        }
                        
                    }


                }

                

            }
            else
            {
                this.getNode("downNode").active = false
            }


            

        }

        if(this.statu == 9)
        {
            // 金币不足等待玩家充值
            this.getNode("nocointip").active = true
            this.getNode("nocoinnode").avtie = true
            let dela = new Date().getTime() - Number(data.deskInfo.turnTime) - window["net_ctr"].serverTime
            console.log("倒计时111",new Date().getTime(),Number(data.deskInfo.turnTime),window["net_ctr"].serverTime)
            let time = this.waitchongtimes - dela
            console.log("倒计时",this.waitchongtimes,time,dela)
            this.waitchong(time/1000)
            

            let userSit = this.getUserFromID(data.deskInfo.turnId)
            userSit.getComponent(tpt_User).userCheack(time/1000)
            userSit.getComponent(tpt_User).setqipao(0)

            if(data.deskInfo.turnId == window["net_ctr"].getPlayId())
            {
                this.getNode("downBtn1").getComponent(cc.Button).interactable = false
                this.getNode("downBtn2").getComponent(cc.Button).interactable = false
                this.waitchong1(time/1000)
            }

            if(this.firstDownCoin <= window["net_ctr"].getPlayCoin())
            {
                this.getNode("downBtn1").getComponent(cc.Button).interactable = true
                this.getNode("downBtn2").getComponent(cc.Button).interactable = true
                this.setString("self_coin_lb",window["net_ctr"].getCoinStr())
            }
            return
        }

        if(this.statu == 4)
        {
            this.getNode("waitnode1").active = true
        }





    }


    // 等待玩家充值
    alltime2 = 0
    public waitchong(time:number){
        if(time == 0)
        {
            this.unschedule(this.updatechongtime)
            this.getNode("nocointip").active = false
            return
        }
        this.alltime2 = Math.floor(time) + 1
        this.setString("chongtime1",String(this.alltime2))
        if(this.alltime2 <= 0)
        {
            this.getNode("nocointip").active = false
            this.unschedule(this.updatechongtime)
        }
        else
        {
            this.getNode("nocointip").active = true
            this.schedule(this.updatechongtime,1)
        }
    }

    updatechongtime(){
        this.alltime2 = this.alltime2 - 1
        this.setString("chongtime1",String(this.alltime2))
        if(this.alltime2 <= 0)
        {
            this.getNode("nocointip").active = false
            this.unschedule(this.updatechongtime)
        }
    }


    // 等待玩家选择充值
    alltime1 = 0
    public waitchong1(time:number){
        if(time == 0)
        {
            this.unschedule(this.updatechongtime1)
            this.getNode("nocoinnode").active = false
            return
        }
        
        this.alltime1 = Math.floor(time) + 1
        this.setString("chongtime",String(this.alltime1))
        if(this.alltime1 <= 0)
        {
            this.getNode("nocoinnode").active = false
            this.unschedule(this.updatechongtime1)
        }
        else
        {
            this.getNode("nocoinnode").active = true
            this.schedule(this.updatechongtime1,1)
        }
    }

    updatechongtime1(){
        this.alltime1 = this.alltime1 - 1
        this.setString("chongtime",String(this.alltime1))
        if(this.alltime1 <= 0)
        {
            this.getNode("nocoinnode").active = false
            this.unschedule(this.updatechongtime1)
        }
    }



    
    alltime = 0
    // 轮到某个玩家出牌。设置倒计时 0的时候。玩家回合结束
    public userCheack(time:number){
        
        this.alltime = Math.floor(time) + 1
        if(this.alltime > this.waitTimeNum)
        {
            this.alltime = this.waitTimeNum
        }
        this.setString("waittime",String(this.alltime))
        if(this.alltime <= 0)
        {
            this.getNode("waitnode").active = false
            this.unschedule(this.updateCircle)
        }
        else
        {
            this.getNode("waitnode").active = true
            this.schedule(this.updateCircle,1)
        }
    }

    updateCircle(){
        this.alltime = this.alltime - 1
        this.setString("waittime",String(this.alltime))
        if(this.alltime <= 0)
        {
            this.getNode("waitnode").active = false
            this.unschedule(this.updateCircle)
        }
    }


    firstDownCoin = 0 //第一个下注金额
    maxDown = 0
    statu = 0
    runTime = 0
    lun = 0
    turnuser = 0

    test = 0
    //游戏数据
    S2CChessRoomChange(data:any){
        if(!data.changeDesk)
        {
            return
        }
        
        if(data.changeDesk.deskInfo.stepNum)
        {
            this.lun = Number(data.changeDesk.deskInfo.stepNum)
            this.setString("turnlb","Turn " + data.changeDesk.deskInfo.stepNum)
        }


        //设置是否可以比牌
        if(this.lun > this.maxHuihe)
        {
            this.getNode("bishow1").active = false
            this.getNode("bishow").active = true
            
        }
        else
        {
            this.getNode("bishow1").active = true
            this.getNode("bishow").active = false
        }



        if(data.changeDesk.deskInfo.phase)
        {
            this.statu = data.changeDesk.deskInfo.phase
        }

        if(this.statu == 6)
        {
            return
        }

        if(data.changeDesk.deskInfo)
        {
            if(data.changeDesk.deskInfo.turnId)
            {
                this.turnuser = data.changeDesk.deskInfo.turnId
            }
        }

        if(this.statu == 9)
        {
            // 金币不足等待玩家充值
            this.getNode("nocointip").active = true
            // this.getNode("nocoinnode").avtie = false
            let dela = new Date().getTime() - Number(data.changeDesk.deskInfo.turnTime) - window["net_ctr"].serverTime
            console.log("倒计时111",new Date().getTime(),Number(data.changeDesk.deskInfo.turnTime),window["net_ctr"].serverTime)
            let time = this.waitchongtimes - dela
            console.log("倒计时",this.waitchongtimes,time,dela)
            this.waitchong(time/1000)

            if(this.turnuser == window["net_ctr"].getPlayId())
            {
                this.waitchong1(time/1000)
            }
            

            let userSit = this.getUserFromID(this.turnuser)
            userSit.getComponent(tpt_User).userCheack(time/1000)
            userSit.getComponent(tpt_User).setqipao(0)

            
            return
        }

        if(data.changeDesk.deskInfo.teenPattiDeskInfo)
        {
            if(data.changeDesk.deskInfo.teenPattiDeskInfo.bigBetNum)
            {
                this.maxDown = data.changeDesk.deskInfo.teenPattiDeskInfo.bigBetNum
            }

            if(data.changeDesk.deskInfo.teenPattiDeskInfo.totalBetNum && Number(data.changeDesk.deskInfo.teenPattiDeskInfo.totalBetNum) > 0)
            {
                this.setString("heguan_coin",window["net_ctr"].getCoinStrByNum(Number(data.changeDesk.deskInfo.teenPattiDeskInfo.totalBetNum)))
            }
            
        }

        if(this.statu == 8)
        {
            this.getNode("waitnode1").active = false
            this.getNode("waitnode").active = true
            let dela = new Date().getTime() - Number(data.changeDesk.deskInfo.turnTime) - window["net_ctr"].serverTime
            console.log("倒计时111",new Date().getTime(),Number(data.changeDesk.deskInfo.turnTime),window["net_ctr"].serverTime)
            let time = this.waitTimeNum - dela
            console.log("倒计时",this.waitTimeNum,time,dela)
            this.userCheack(time/1000)
        }
        else
        {
            this.getNode("waitnode").active = false
        }
        

        if(this.statu == 2)
        {
            this.onclearnUserCall()
            this.getNode("waitnode1").active = false
            this.getNode("changeBtn").active = false
            this.test = new Date().getTime()
            console.log("游戏开始",this.test)
            window["AssetsUtil"].playSound("tpt_start");
            
            
            if(data.changeDesk.deskInfo.teenPattiDeskInfo)
            {
                if(data.changeDesk.deskInfo.teenPattiDeskInfo.bigBetNum)
                {
                    this.maxDown = data.changeDesk.deskInfo.teenPattiDeskInfo.bigBetNum
                }
            }
            


            for (let index = 0; index < data.changePlayer.length; index++) {
                const element = data.changePlayer[index];
                
                let userSit = this.getUserFromID(element.playerId)
                if(userSit)
                {
                    userSit.getComponent(tpt_User).gameBegin(element)


                    userSit.getComponent(tpt_User).gameBegin(element)

                        let creatcoin = []
                        let coinNum = Number(element.playerInfo.tpPlayerInfo.totalBetNum)
                        if(element.playerId == window["net_ctr"].getPlayId())
                        {
                            this.isIntherGame = true
                            window["net_ctr"].setPlayCoin(-1*coinNum)
                            this.setString("self_coin_lb",window["net_ctr"].getCoinStr())
                        }

                        for (let index = 0; index < this.coinList.length; index++) {
                            const element1 = this.coinList[index];
                            let zheng = Math.floor(coinNum/element1)
                            if(zheng > 0)
                            {
                                for (let index1 = 0; index1 < zheng; index1++) {
                                    creatcoin.push(index)
                                    coinNum = coinNum - element1
                                }
                            }
                        }
                        
                
                        

                        //创建筹码
                        for (let index = 0; index < creatcoin.length; index++) {
                            const element = creatcoin[index];
                            let coinNode = cc.instantiate(this.getNode("chipNode"))
                            coinNode.active = true
                            coinNode.getComponent(tpt_chip).updateCoin(element)
                            this.getNode("ChipContain").addChild(coinNode)
                            var _starPos = this.nodeSpacePosToNodeSpacePos(userSit, this.getNode("chip_ac_node"));
                            coinNode.position = _starPos
                            let _endPos = this.nodeSpacePosToNodeSpacePos(this.getNode("chipNode"), this.getNode("chip_ac_node"));
                            this.playDropChip(coinNode,_starPos, _endPos);
                        }





                    //设置庄家
                    if(data.changeDesk.deskInfo.firstId == element.playerId)
                    {
                        userSit.getComponent(tpt_User).setZhuang(true)
                    }
                    else
                    {
                        userSit.getComponent(tpt_User).setZhuang(false)
                    }

                }

            }



            
            this.getNode("downNode").active = false
            this.getNode("turnlb").active = true
            
            // 游戏开始动画
            this.getNode("beginNode").active = true
            this.getNode("startNode").getComponent(sp.Skeleton).setAnimation(1,"start",false)
            this.scheduleOnce(function(){
                this.getNode("beginNode").active = false
                for (let index = 0; index < data.changePlayer.length; index++) {
                    const element = data.changePlayer[index];
                    // if(element.playerInfo.state)
                    // {

                    // }
                    let userSit = this.getUserFromID(element.playerId)
                    if(userSit)
                    {
                        
                    }

                    let pokerSit = this.getPokerFromID(element.playerId)
                    if(pokerSit)
                    {
                        // 显示牌
                        pokerSit.active = true
                        pokerSit.getComponent(tpt_CardSit).gameBegin(element)
                    }

                    if(element.playerId == window["net_ctr"].getPlayId())
                    {
                        // console.log("自己手牌",element.playerInfo.tpPlayerInfo.bigType)
                        this.getNode("seebtn").active = true
                    }

                    //设置装家
                    // data.changeDesk.deskInfo.firstId
                }
            }.bind(this),1.5)
        }
        else if(this.statu == 3)
        {   
            this.getNode("downBtn1").getComponent(cc.Button).interactable = true
            this.getNode("downBtn2").getComponent(cc.Button).interactable = true
            this.waitchong1(0)
            this.waitchong(0)
            // this.onclearnUserCall()
            let test1 = new Date().getTime()
            
            console.log("玩家出牌阶段",test1)

            console.log("时间差",test1 - this.test)
            // window["AssetsUtil"].playSound("tpt_turn");
            // 先清除所有玩家倒计时
            this.onClearnUserTime()
            // 轮到某个玩家操作
            let userSit = this.getUserFromID(data.changeDesk.deskInfo.turnId)
            let time = this.downtime - (new Date().getTime() - Number(data.changeDesk.deskInfo.turnTime) -  window["net_ctr"].serverTime)
            console.log("倒计时",this.downtime,time)
            userSit.getComponent(tpt_User).userCheack(time/1000)
            userSit.getComponent(tpt_User).setqipao(0)
            //轮到自己出牌
            if(data.changeDesk.deskInfo.turnId == window["net_ctr"].getPlayId())
            {
                this.getNode("downNode").active = true

                // 设置下注金额
                // 
                
                let pokerSit = this.getPokerFromID(data.changeDesk.deskInfo.turnId)
                if(pokerSit)
                {
                    if(pokerSit.getComponent(tpt_CardSit).isShow >= 0)
                    {
                        //已看牌
                        this.firstDownCoin = this.maxDown
                    }
                    else
                    {
                        //未看牌
                        this.firstDownCoin = this.maxDown/2
                    }

                    this.setString("downcoin1",window["net_ctr"].getCoinStrByNum(this.firstDownCoin))
                    if(this.maxDown >= this.maxdowncoin)
                    {
                        this.getNode("downBtn2").active = false
                    }
                    else
                    {
                        this.getNode("downBtn2").active = true
                        this.setString("downcoin2",window["net_ctr"].getCoinStrByNum(this.firstDownCoin*2))
                    }
                    

                }

                //金币不足
                if(this.firstDownCoin > window["net_ctr"].getPlayCoin())
                {
                    console.log("金币不足，提示充值")
                    this.getNode("nocoinnode").avtie = true
                    this.waitchong1(time/1000)
                    this.getNode("downBtn1").getComponent(cc.Button).interactable = false
                    this.getNode("downBtn2").getComponent(cc.Button).interactable = false
                }
                else
                {
                    this.getNode("nocoinnode").avtie = false
                    this.getNode("downBtn1").getComponent(cc.Button).interactable = true
                    this.getNode("downBtn2").getComponent(cc.Button).interactable = true
                }

            }
            else
            {
                this.getNode("downNode").active = false
            }

        }
        else if(this.statu == 4)
        {
            this.getNode("downBtn1").getComponent(cc.Button).interactable = true
            this.getNode("downBtn2").getComponent(cc.Button).interactable = true
            this.waitchong1(0)
            this.waitchong(0)

            this.getNode("poplimit").active = false
            this.onclearnUserCall()
            // 先清除所有玩家倒计时
            this.onClearnUserTime()
            this.getNode("downNode").active = false
            for (let index = 0; index < data.changePlayer.length; index++) {
                const element = data.changePlayer[index];
                
                if(element.playerInfo.isShow == 1)
                {
                    let pokerSit = this.getPokerFromID(element.playerId)
                    if(pokerSit)
                    {
                        pokerSit.getComponent(tpt_CardSit).showPoker()
                    }
                }

                //设置玩家失败动画
                if(element.playerInfo.state == 5)
                {
                    let userSit = this.getUserFromID(element.playerId)
                    if(userSit)
                    {
                        userSit.getComponent(tpt_User).userLoseResult()
                    }
                }


                //设置装家
                // data.changeDesk.deskInfo.firstId
            }
            
            //设置赢家
            for (let index = 0; index < data.changeDesk.deskInfo.scoreResult.length; index++) {
                const element = data.changeDesk.deskInfo.scoreResult[index];
                
                
                
                if(element.playerId == window["net_ctr"].getPlayId())
                {
                    window["net_ctr"].setPlayCoin(Number(element.totalScore))
                    this.setString("self_coin_lb",window["net_ctr"].getCoinStr())
                }
                let userSit = this.getUserFromID(element.playerId)
                if(userSit)
                {
                    // 回收筹码
                    for (let index1 = 0; index1 < this.getNode("ChipContain").children.length; index1++) {
                        const element = this.getNode("ChipContain").children[index1];
                        this.scheduleOnce(function(){
                            this.playDropChip(element,element.position,cc.v2(userSit.position.x - 5,userSit.position.y - 75),0.5,false)
                        }.bind(this),Math.random() * (0.5 - 0.1)+0.1)
                        
                        
                    }

                    userSit.getComponent(tpt_User).userWinResult(Number(element.totalScore))
                }

            }

            //游戏结算
            this.scheduleOnce(this.gameOverDelay,3.5)
        }

    }

    gameOverDelay(){
        this.onGameOverClearn()
        this.getNode("changeBtn").active = true
    }

    //清除玩家跟注气泡
    onclearnUserCall(){

        for (let index = 1; index < 6; index++) {
            let userSit = this.getNode("UserSit" + String(index))
            userSit.getComponent(tpt_User).setqipao(0)
        }

    }


    onGameOverClearn(){
        this.waitchong(0)
        this.waitchong1(0)
        this.getNode("downBtn1").getComponent(cc.Button).interactable = true
        this.getNode("downBtn2").getComponent(cc.Button).interactable = true

        this.onclearnUserCall()
        this.getNode("VSNode").active = false
        this.onClearnUserTime()
        this.setString("heguan_coin","0")
        this.getNode("ChipContain").removeAllChildren()
        this.getNode("seebtn").active = false
        for (let index = 1; index < 6; index++) {
            let pokerSit = this.getNode("pokerSit" + String(index))
            pokerSit.getComponent(tpt_CardSit).gameOver()
            pokerSit.active = false
        }

        for (let index = 1; index < 6; index++) {
            let userSit = this.getNode("UserSit" + String(index))
            userSit.getComponent(tpt_User).gameOver()
        }

        this.getNode("turnlb").active = false
        this.unschedule(this.gameOverDelay)
    }

    //清除房间数据
    gameClearn(){
        this.unschedule(this.gameOverDelay)
        this.onGameOverClearn()
        this.getNode("waitnode").active = false
        for (let index = 1; index < 6; index++) {
            let userSit = this.getNode("UserSit" + String(index))
            userSit.getComponent(tpt_User).playerInfo = null
            userSit.getComponent(tpt_User).serverSit = index
            userSit.active = false
        }

        for (let index = 1; index < 6; index++) {
            let pokerSit = this.getNode("pokerSit" + String(index))
            pokerSit.getComponent(tpt_CardSit).playerInfo = null
            pokerSit.getComponent(tpt_CardSit).serverSit = index
            pokerSit.active = false
        }
    }

    // 清除所有玩家倒计时
    onClearnUserTime()
    {
        for (let index = 1; index < 6; index++) {
            let userSit = this.getNode("UserSit" + String(index))
            userSit.getComponent(tpt_User).userCheack(0)
        }
    }
    

    //播放一个筹码投掷动作
    playDropChip(_item:any,starPos:cc.Vec2, endPos:cc.Vec2, num:number = 0.3,issui:boolean = true){
        // console.log("开始和结束坐标，",starPos,endPos)
        let _pos = cc.v2(endPos.x, endPos.y);
        _item.setPosition(starPos);
        
        if(issui)
        {
            _pos.x += window["Util"].symbolRandomNum(0, 130);
            _pos.y += window["Util"].symbolRandomNum(0, 50);
        }
        
        
        cc.tween(_item)
            .to(num, { position: _pos })  // 目标位置
            .start();  // 开始动画
    }


    //获取用户
    getUserSit(serverSit:number){
        for (let index = 1; index < 6; index++) {
            let userSit = this.getNode("UserSit" + String(index))
            if(userSit.getComponent(tpt_User).serverSit == serverSit)
            {
                return userSit
            }
            
        }

        return null
    }

    getUserClientSit(clientSit:number){
        return this.getNode("UserSit" + String(clientSit))
    }


    //获取用户
    getUserFromID(playerId:number){
        for (let index = 1; index < 6; index++) {
            let userSit = this.getNode("UserSit" + String(index))
            if(userSit.getComponent(tpt_User).playerInfo)
            {
                if(userSit.getComponent(tpt_User).playerInfo.playerIcon.playerId == playerId)
                {
                    return userSit
                }
            }
            
            
        }

        return null
    }

    //通过ID获取牌
    getPokerFromID(playerId:number){
        for (let index = 1; index < 6; index++) {
            let pokerSit = this.getNode("pokerSit" + String(index))
            if(pokerSit.getComponent(tpt_CardSit).playerInfo)
            {
                if(pokerSit.getComponent(tpt_CardSit).playerInfo.playerIcon.playerId == playerId)
                {
                    return pokerSit
                }
            }
            
            
        }

        return null
    }

    //获取用户牌
    getPokerClientSit(clientSit:number){
        let pokerSit = this.getNode("pokerSit" + String(clientSit))
        if(pokerSit)
        {
            return pokerSit
        }

        return null
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            
            case "退出":
                if(this.isIntherGame)
                {
                    window["public_ctr"].showTipWin("Currently in-game, do you want to \ncontinue or exit?", function(){
                        window["net_ctr"].askMsg(5002, {
                            playerId:0,
                        });
                    }.bind(this), null, 2);
                    return
                }
                window["net_ctr"].askMsg(5002, {
                    playerId:0,
                });
            break;
            case "金币不足点击":
                window["net_ctr"].askMsg(5005, {
                    state:3,
                });
                window["AssetsUtil"].showSecondUi("pre_shopMain");
            break;
            
            case "弃牌":
                window["net_ctr"].askMsg(5011, {
                    betNum:-1,
                });
            break;

            case "比牌":
                window["net_ctr"].askMsg(5018, {
                    type:1,
                });
            break;

            case "下注1":
                window["net_ctr"].askMsg(5011, {
                    betNum:this.firstDownCoin,
                });
                this.test = new Date().getTime()
                console.log("请求下注时间",this.test)
            break;

            case "下注2":
                window["net_ctr"].askMsg(5011, {
                    betNum:this.firstDownCoin*2,
                });
            break;
            case "看牌":
                window["net_ctr"].askMsg(5013, {
                    isShow:1,
                });
            break;

            case "规则":
                this.getNode("guizenode").active = true
                // this.setBiAngle(this.getUserClientSit(5),this.getUserClientSit(4))
            break;

            case "关闭规则":
                this.getNode("guizenode").active = false
            break;
            case "换桌":
                this.getNode("changeBtn").getComponent(cc.Button).interactable = false
                this.scheduleOnce(function(){
                    this.getNode("changeBtn").getComponent(cc.Button).interactable = true
                }.bind(this),1)
                window["net_ctr"].askMsg(5017, {
                    type:0,
                    gameType:1002,
                    playType:window["net_ctr"].getRoomId()
                });
            break;
            case "记录":
                this.getNode("pre_tpt_his").active = true
                // this.setBiAngle(this.getUserClientSit(5),this.getUserClientSit(3))
            break;
            
            
            
        }
        
    }


}
