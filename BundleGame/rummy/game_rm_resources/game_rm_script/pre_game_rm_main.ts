// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import pdkBaseComponent from "./rmBaseComponent";
import { rm_pokerData } from "./rm_pokerData"
import rm_User from "./rm_User";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_game_rm_main extends pdkBaseComponent {

    @property(cc.Node)
    pokernode:cc.Node = null

    noFlushFlag = false;
    onLoad(): void {
        
    }

    isIntherGame = false
    // 初始化座位 传入自己的服务器作为ID
    initSit(serverSit:number){
        let lf = serverSit - 1
        this.getNode("UserSit1").getComponent(rm_User).clientSit = 1
        this.getNode("UserSit1").getComponent(rm_User).serverSit = serverSit
        this.getNode("UserSit1").getComponent(rm_User).playerInfo = false
        this.getNode("UserSit1").active = false
        this.getNode("pokerSit1").active = false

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

            
            this.getNode("UserSit" + String(index)).getComponent(rm_User).clientSit = index
            this.getNode("UserSit" + String(index)).getComponent(rm_User).serverSit = sit
            this.getNode("UserSit" + String(index)).getComponent(rm_User).playerInfo = null
            this.getNode("UserSit" + String(index)).active = false
            this.getNode("pokerSit" + String(index)).active = false

            
            console.log("旋转后座位 UserSit client-server",this.getNode("UserSit" + String(index)).getComponent(rm_User).clientSit,this.getNode("UserSit" + String(index)).getComponent(rm_User).serverSit)
        }
    }

    onEnable(): void {
        // this.onGameOverClearn()

        // //请求进入房间
        // window["net_ctr"].askMsg(5001, {
        //     gameType: 1002,
        //     playType:window["net_ctr"].getRoomId(),
        // });
        // cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        // cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        // cc.game.on("nofindroom", this.nofindroom, this);
        
        // this.registNetEvent();
        // this.isIntherGame = false
    }

    onDisable(): void {
        window["net_ctr"].askPlayInfo();
        cc.game.emit("backhall")
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("nofindroom", this.nofindroom, this);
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
            userSit.getComponent(rm_User).updateUserData(data.playerInfo)
            userSit.getComponent(rm_User).setZhuang(false)
        }
        


    }

    nofindroom(){
        window["net_ctr"].setRoomId(-1);
        window["AssetsUtil"].hideBundleUi("pre_game_rm_main");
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
                window["AssetsUtil"].hideBundleUi("pre_game_rm_main");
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
                user.getComponent(rm_User).playerInfo = null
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
    //         // if(nodeA.getComponent(rm_User).clientSit > 3)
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
            console.log("旋转角度", biNode.angle,nodeA.getComponent(rm_User).clientSit,nodeB.getComponent(rm_User).clientSit);

            if(nodeA.getComponent(rm_User).clientSit == 5 && nodeB.getComponent(rm_User).clientSit == 4)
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
    
    
    // 获取房间信息 断线
    getRoomData(data:any){
        console.log("房间数据:",data)
        this.gameClearn()
        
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
            userSit.getComponent(rm_User).updateUserData(element)
            console.log("设置座位玩家client-server",userSit.getComponent(rm_User).clientSit,element.seat)
            
        }



    }


    
    //游戏数据
    S2CChessRoomChange(data:any){
        
    }

    gameOverDelay(){
        this.onGameOverClearn()
        
    }

    //清除玩家跟注气泡
    onclearnUserCall(){

       

    }


    onGameOverClearn(){
        
        for (let index = 1; index < 6; index++) {
            let userSit = this.getNode("UserSit" + String(index))
            userSit.getComponent(rm_User).gameOver()
        }

        this.getNode("turnlb").active = false
        this.unschedule(this.gameOverDelay)
    }

    //清除房间数据
    gameClearn(){
        this.unschedule(this.gameOverDelay)
        this.onGameOverClearn()
        
        for (let index = 1; index < 6; index++) {
            let userSit = this.getNode("UserSit" + String(index))
            userSit.getComponent(rm_User).playerInfo = null
            userSit.getComponent(rm_User).serverSit = index
            userSit.active = false
        }

    }

    // 清除所有玩家倒计时
    onClearnUserTime()
    {
        for (let index = 1; index < 6; index++) {
            let userSit = this.getNode("UserSit" + String(index))
            userSit.getComponent(rm_User).userCheack(0)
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
            if(userSit.getComponent(rm_User).serverSit == serverSit)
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
            if(userSit.getComponent(rm_User).playerInfo)
            {
                if(userSit.getComponent(rm_User).playerInfo.playerIcon.playerId == playerId)
                {
                    return userSit
                }
            }
            
            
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

            case "规则":
                this.getNode("guizenode").active = true
                // this.setBiAngle(this.getUserClientSit(5),this.getUserClientSit(4))
            break;

            case "关闭规则":
                this.getNode("guizenode").active = false
            break;
            case "记录":
                this.getNode("pre_tpt_his").active = true
                // this.setBiAngle(this.getUserClientSit(5),this.getUserClientSit(3))
            break;
            
            
            
        }
        
    }


}
