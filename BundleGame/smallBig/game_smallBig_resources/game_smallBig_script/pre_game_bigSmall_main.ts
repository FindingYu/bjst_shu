/**
 * 比大小游戏界面
 */

import lhAllShowWidget from "../../../longHu/game_longHu_resources/game_longHu_script/lhAllShowWidget";
import gameBaseComponent from "./gameBaseComponent";
import sbListView from "./list/sbListView";
import sbNodePool from "./sbNodePool";
import sbScrollViewCtr from "./sbScrollViewCtr";
import sbtimeLabel from "./sbtimeLabel";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_game_bigSmall_main extends gameBaseComponent {
    talkList = [];//
    chooseChip:cc.Node|null = null;
    chooseChipData:any = null;
    hisList = [];
    results = [];
    chooseType = null;
    dropPer = 1;
    allInFlag = false;
    onLoad(): void {
        if(window["net_ctr"].IS_H5){
            this.getNode("close_btn").active = false
            this.getNode("selfnode").active = true
            this.getNode("h5bg").active = true
        }

        var _num = this.getMaxChip();
        this.chooseChipData = _num;

        // this.scheduleOnce(this.onLoadFirst,0.1)
    }

    startDrop(){
        // 创建一个重复放大缩小的动画
        let scaleUp = cc.tween()
            .to(0.2, { scale: 1.2 }, { easing: 'sineInOut' });

        let scaleDown = cc.tween()
            .to(0.2, { scale: 1 }, { easing: 'sineInOut' });

        // 将放大和缩小动画组合在一起，并设置为重复播放
        cc.tween(this.getNode("big_coin_lb"))
            .repeatForever(
                cc.tween()
                    .then(scaleUp)
                    .then(scaleDown)
                    .delay(0.6)
            )
            .start()
            


        
        // 创建一个重复放大缩小的动画
        let scaleUp1 = cc.tween()
            .to(0.2, { scale: 1.2 }, { easing: 'sineInOut' });

        let scaleDown1 = cc.tween()
            .to(0.2, { scale: 1 }, { easing: 'sineInOut' });

        cc.tween(this.getNode("small_coin_lb"))
            .repeatForever(
                cc.tween()
                    .then(scaleUp1)
                    .then(scaleDown1)
                    .delay(0.6)
            )       
            .start()

        // this.scheduleOnce(function(){
                
        //     }.bind(this), 1);

        // 创建一个重复放大缩小的动画
        let scaleUp3 = cc.tween()
        .to(0.2, { scale: 1.2 }, { easing: 'sineInOut' });

        let scaleDown3 = cc.tween()
            .to(0.2, { scale: 1 }, { easing: 'sineInOut' });

        cc.tween(this.getNode("down_time_lb"))
            .repeatForever(
                cc.tween()
                    .then(scaleUp3)
                    .then(scaleDown3)
                    .delay(0.6)
            )
            .start()
    }
    endDrop(){
        this.getNode("down_time_lb").stopAllActions();
        this.getNode("big_coin_lb").stopAllActions();
        this.getNode("small_coin_lb").stopAllActions();
    }
    onEnable(): void {
        this.talkList = [];
        this.hisList = [];
        console.log("比大小游戏界面");
        this.registNetEvent();
        var _ctr = this.getCom("chip_list", sbScrollViewCtr)
        _ctr.dataList = [1000, 10000, 50000, 100000, 500000, 1000000, 10000000,50000000];

        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:1
        });
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("flushGameCoin", this.flushGameCoin, this);
        cc.game.on("relogin", this.relogin, this);
        cc.game.on("sbgameopen", this.gameopen, this);
        cc.game["hall_ctr"].stopMusic();
        this.recoverMusic();
        this.setActive("big_all_action", false);
        this.setActive("small_all_action", false);
        this.getCom("send_big", cc.Button).setSoundFlag(false);
        this.getCom("send_small", cc.Button).setSoundFlag(false);
        this.flushGameCoin()
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), this.getCom("my_head_img", cc.Sprite));
        if(window["net_ctr"].getPlayerVip() > 0){
            console.log("修改VIP头像框")
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang", cc.Sprite));
        }

        if(window["net_ctr"].IS_H5){
            this.setString("my_nick_lb", String(window["net_ctr"].getPlayShowId()));
        }
    }
    flushGameCoin(){
        this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
    }
    onDisable(): void {
        this.endDrop()
        cc.game.off("flushGameCoin", this.flushGameCoin, this);
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("relogin", this.relogin, this);
        cc.game.off("sbgameopen", this.gameopen, this);
        this.setActive("open_node", false);
        this.deleNetEvent();
        this.stopMusic();
        cc.game["hall_ctr"].recoverMusic();
        
    }
    //恢复游戏音乐
    recoverMusic(){
        if(window["public_ctr"].allowPlayMusicBg()){
            //
            window["AssetsUtil"].playMusicBg("sb_music");
        }else{
            
        }
    }
    //关闭游戏音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("sb_music");
    }
    relogin(){
        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:1
        });
    }
    hideDesk(){
        console.log("切换后台");
        //离开房间
        // window["net_ctr"].askMsg(3007, {});
    }
    showDesk(){
        console.log("切换前台");
        //请求进入房间
        this.setActive("open_node", false);
        
    }
    //注册网络监听
    registNetEvent(){
        cc.game.on(3001 + "", this.emterRoom, this);//进入房间
        cc.game.on(3008 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.on(2504 + "", this.flushTalkList, this);//聊天消息
        cc.game.on(2503 + "", this.flushTalkList, this);//聊天消息
        cc.game.on("relogin", this.showDesk, this);
        cc.game.on(3007 + "", this.onbackroom, this);//退出房间
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off(3001 + "", this.emterRoom, this);//进入房间
        cc.game.off(3008 + "", this.gameMsg, this);//进入房间
        cc.game.off(2504 + "", this.flushTalkList, this);//进入房间
        cc.game.off(2503 + "", this.flushTalkList, this);//进入房间
        cc.game.off("relogin", this.showDesk, this);
        cc.game.off(3007 + "", this.onbackroom, this);//退出房间
    }
    emterRoom(data:any){
        console.log("玩家进入房间 ");
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(3008, {
            type:0,
            param:""
        });
    }
    rewardArray = []
    gameMsg(data:any){
        switch(data.type){
            case 0:
                this.rewardArray = []
                this.getCom("all_in_btn", cc.Toggle).isChecked = false
                this.getNode("wan").active = false
                //获取房间信息
                this.flushRoomInfo(data.bigSmallInfo);
                this.updateSelfDown(data);
            break;
            case 1:
                //押注
                this.resJoinBigLittle(data);
                this.flushChipClickType();
            break;
            case 2:
                //获取记录

            break;
            case 3:
                this.rewardArray = []
                this.getNode("wan").active = false
                window["AssetsUtil"].playSound("begindown");
                this.startDrop()
                //推送下一期
                this.clearChipCount();
                this.setActive("star_node", true);
                this.scheduleOnce(function(){
                    this.setActive("star_node", false);
                }.bind(this), 2);
                this.flushRoomInfo(data.bigSmallInfo);
                this.flushChipClickType();
            break;
            case 4:
                this.endDrop()
                this.rewardArray = data.rewards;
                //通知中奖
                // var _rewards = data.rewards;
                // this.scheduleOnce(function(){
                //     for(let i in _rewards){
                //         let _msg = _rewards[i];
                //         if(_msg.betTypeId == 101){
                //             //大
                //             window["public_ctr"].playCoinJumpAc(this.getNode("big_win_ac"));
                //         }else{
                //             //小
                //             window["public_ctr"].playCoinJumpAc(this.getNode("small_win_ac"));
                //         }
                //     }
                //     window["AssetsUtil"].playSound("win_sd");
                // }.bind(this), 1);
                
            break;
            case 5:
                this.endDrop()
                //开奖结果
                this.resBigLittleOpen(data);
                // window["net_ctr"].askMsg(3008, {
                //     type:2,
                //     param:"0"
                // });
                this.flushChipClickType();
            break;
        }
    }
    updateSelfDown(data:any){
        var _selfBet = data.selfBet;//自己的投注信息
        //自己的投注统计
        var _selfBigCount = 0;//投大总计
        var _selfSmallCount = 0;//投小总计
        for(let i in _selfBet){
            let _selfMsg = _selfBet[i];
            if(_selfMsg.type == 101){
                //大
                _selfBigCount += (_selfMsg.value.toNumber());
            }else{
                _selfSmallCount += (_selfMsg.value.toNumber());
            }
        }
        this.setString("my_big_coin_lb", window["Util"].numToRmb(_selfBigCount)+"");//自己大的总计
        this.setString("my_small_coin_lb", window["Util"].numToRmb(_selfSmallCount)+"");//自己小的总计
    }
    flushTalkList(data:any){
        console.log("聊天消息 ", data);
        if(data.chatInfo){
            this.talkList.push(data.chatInfo);
        }
        if(data.chats){
            this.talkList = data.chats.reverse();
        }
        this.getCom("talk_scr", sbScrollViewCtr).dataList = this.talkList;
        this.scheduleOnce(function(){
            this.getCom("talk_scr", cc.ScrollView).scrollToBottom(0.1);
        }.bind(this), 0.1);
    }
    //刷新房间信息
    flushRoomInfo(bigSmallInfo:any){
        this.setString("no_lb", "#" + bigSmallInfo.period);//期数
        this.setString("cj_lb", window["Util"].numToRmb(bigSmallInfo.pool));//彩金
        //游戏开始时间
        var _OpenTime = bigSmallInfo.forbidTime;//开奖时间
        var _EndTime = bigSmallInfo.endTime;//结束时间
        
        var _curTime = new Date().getTime() + window["net_ctr"].getSystemOffsetMs();
        console.log("结束时间 ", (_EndTime - _curTime));
        this.getCom("down_time_lb2", sbtimeLabel).starDownTime(Math.abs((_EndTime - _curTime)/1000), null, 2);
        if(_curTime >= _OpenTime){
            //已经开奖
            this.setActive("sz_node", true);
            this.setActive("down_time_lb", false);
        }else{
            this.startDrop()
            //投注中
            this.setActive("big_win_ac", false);
            this.setActive("small_win_ac", false);
            this.setActive("sz_node", false);
            this.setActive("down_time_lb", true);
            this.getCom("down_time_lb", sbtimeLabel).starDownTime(Math.ceil((_OpenTime - _curTime)/1000), null, 1);
        }
        var _GameHistory = bigSmallInfo.results;//历史记录
        if(_GameHistory){
            this.results = _GameHistory.concat([]);
            cc.game.emit("flushLuzi", this.results);
            //填充数据
            var _list = _GameHistory.splice(_GameHistory.length-15, _GameHistory.length);
            this.hisList = _list;
            this.getCom("luzi_list", sbScrollViewCtr).dataList = this.hisList;
        }
        
    }

    //大小信息更新
    resNotifyBigLittle(data:any){
        console.log("大小信息更新");//////////////
        var _game = data.Game;//当前游戏信息
        var _gameId = _game.ID+"";
        this.setString("no_lb", "#" + _gameId.substring(3, 12));

        var _PlayerBigCurrencyNum = data.PlayerBigCurrencyNum.low;//玩家自身投大的金额
        var _PlayerLittleCurrencyNum = data.PlayerLittleCurrencyNum.low;//玩家自身投小的金额
        // var _bigCountNum = window["Util"].numToRmb(_PlayerBigCurrencyNum);
        // var _bigCountNum = window["Util"].numToRmb(_PlayerLittleCurrencyNum);
        var _scaleNum = 1.3;
        //大
        if((this.getCom("my_big_coin_lb", cc.Label).string != (_PlayerBigCurrencyNum+"")) && _PlayerBigCurrencyNum != 0){
            this.playScaleAc(this.getNode("my_big_coin_lb"), 1, _scaleNum, 0.2, function(){
                this.playScaleAc(this.getNode("my_big_coin_lb"), _scaleNum, 1, 0.1, null);
            }.bind(this));
        }
        if(_PlayerBigCurrencyNum-0){
            this.setString("my_big_coin_lb", window["Util"].numToRmb(_PlayerBigCurrencyNum-0));
        }
        //小
        if((this.getCom("my_small_coin_lb", cc.Label).string != (_PlayerLittleCurrencyNum+"")) && _PlayerLittleCurrencyNum != 0){
            this.playScaleAc(this.getNode("my_small_coin_lb"), 1, _scaleNum, 0.2, function(){
                this.playScaleAc(this.getNode("my_small_coin_lb"), _scaleNum, 1, 0.1, null);
            }.bind(this));
        }
        if(_PlayerLittleCurrencyNum-0){
            this.setString("my_small_coin_lb", window["Util"].numToRmb(_PlayerLittleCurrencyNum-0));
        }
        
        //游戏信息
        if(_game.BigPlayerNum){
            this.setString("big_num_lb", _game.BigPlayerNum);//投大的人数
        }
        if((this.getCom("big_coin_lb", cc.Label).string != (_game.BigCurrencyNum+"")) && _game.BigCurrencyNum != 0){
            this.playScaleAc(this.getNode("big_coin_lb"), 1, _scaleNum, 0.2, function(){
                this.playScaleAc(this.getNode("big_coin_lb"), _scaleNum, 1, 0.1, null);
            }.bind(this));
        }
        if(_game.BigCurrencyNum-0){
            this.setString("big_coin_lb", window["Util"].numToRmb(_game.BigCurrencyNum-0));//投大的金额
        }
        

        if( _game.LittlePlayerNum){
            this.setString("small_num_lb", _game.LittlePlayerNum);//投小的人数
        }
        if((this.getCom("small_coin_lb", cc.Label).string != (_game.LittleCurrencyNum+"")) && _game.LittleCurrencyNum != 0){
            this.playScaleAc(this.getNode("small_coin_lb"), 1, _scaleNum, 0.2, function(){
                this.playScaleAc(this.getNode("small_coin_lb"), _scaleNum, 1, 0.1, null);
            }.bind(this));
        }
        if(_game.LittleCurrencyNum-0){
            this.setString("small_coin_lb", window["Util"].numToRmb(_game.LittleCurrencyNum-0));//投小的金额
        }
        
        //游戏开始时间
        var _BeginTime = _game.BeginTime;//开始时间
        var _OpenTime = _game.OpenTime;//开奖时间
        var _EndTime = _game.EndTime;//结束时间
        
        var _curTime = new Date().getTime();
        console.log("开始时间 ", (_BeginTime - _curTime));
        console.log("结束时间 ", (_EndTime - _curTime));
        //开始
        if((_curTime - _BeginTime)/1000 <= 1){
            this.setActive("star_node", true);
            this.scheduleOnce(function(){
                this.setActive("star_node", false);
            }.bind(this), 1);
        }
        this.getCom("down_time_lb2", sbtimeLabel).starDownTime(Math.abs((_EndTime - _curTime)/1000), null, 2);
        if(_curTime >= _OpenTime){
            //已经开奖
            this.setActive("sz_node", true);
            this.setActive("down_time_lb", false);
        }else{
            //投注中
            this.setActive("big_win_ac", false);
            this.setActive("small_win_ac", false);
            this.setActive("sz_node", false);
            this.setActive("down_time_lb", true);
            
           
            this.getCom("down_time_lb", sbtimeLabel).starDownTime(Math.ceil((_OpenTime - _curTime)/1000), null, 1);
        }

    }
    //清空投注数值显示
    clearChipCount(){
        this.setString("big_num_lb", 0+"");//大的人数
        this.setString("small_num_lb", 0+"");//小的人数
        this.setString("big_coin_lb", 0+"");//大的总计
        this.setString("small_coin_lb", 0+"");//小的总计
        this.setString("my_big_coin_lb", 0+"");//自己大的总计
        this.setString("my_small_coin_lb", 0+"");//自己小的总计
    }
    //投掷回复
    resJoinBigLittle(data:any){
        // console.log("参与大小信息回复",data);
        var _betInfo = data.betInfo;//所有人的投注信息
        var _selfBet = data.selfBet;//自己的投注信息
        //计算总的投注数值
        var _allBigCount = 0;//投大总计
        var _allSmallCount = 0;//投小总计
        var _bigPlayNum = 0;
        var _smallPlayNum = 0;
        for(let i in _betInfo){
            let _betMsg = _betInfo[i];
            if(_betMsg.type == 101){
                //大
                _allBigCount += (_betMsg.value.toNumber());
                _bigPlayNum = _betMsg.playerNum;
            }else{
                _allSmallCount += (_betMsg.value.toNumber());
                _smallPlayNum = _betMsg.playerNum;
            }
        }
        //自己的投注统计
        var _selfBigCount = 0;//投大总计
        var _selfSmallCount = 0;//投小总计
        for(let i in _selfBet){
            let _selfMsg = _selfBet[i];
            if(_selfMsg.type == 101){
                //大
                _selfBigCount += (_selfMsg.value.toNumber());
            }else{
                _selfSmallCount += (_selfMsg.value.toNumber());
            }
        }
        this.setString("big_num_lb", window["Util"].numToRmb(_bigPlayNum)+"");//大的人数
        this.setString("small_num_lb", window["Util"].numToRmb(_smallPlayNum)+"");//小的人数
        this.setString("big_coin_lb", window["Util"].numToRmb(_allBigCount)+"");//大的总计
        this.setString("small_coin_lb", window["Util"].numToRmb(_allSmallCount)+"");//小的总计
        if(_selfBigCount){
            this.setString("my_big_coin_lb", window["Util"].numToRmb(_selfBigCount)+"");//自己大的总计
        }
        if(_selfSmallCount){
            this.setString("my_small_coin_lb", window["Util"].numToRmb(_selfSmallCount)+"");//自己小的总计
        }
        if(data.selfBet){
            if(data.selfBet.length){
                var _chipMsg = data.param.split("_");
                var _BigCurrencyNum = 0;
                var _LittleCurrencyNum = 0;
                if(_chipMsg[0] == "101"){
                    _BigCurrencyNum = _chipMsg[1] - 0;
                }else{
                    _LittleCurrencyNum = _chipMsg[1] - 0;
                }
                if(_BigCurrencyNum){
                    //大
                    if(this.chooseChip){
                        var _pos = this.nodeSpacePosToNodeSpacePos(this.chooseChip, this.getNode("chip_ac_node"));
                        if(this.allInFlag){
                            
                        }else{
                            this.playDropChip(_pos, true, _BigCurrencyNum);
                        }
                    }else{
                        console.log("没找到投掷起始点");
                    }
                    if(this.allInFlag){
                        this.allInFlag = false;
                        this.setActive("big_all_action", true);
                        this.scheduleOnce(function(){
                            this.setActive("big_all_action", false);
                        }.bind(this), 1);
                        this.setActive("small_all_action", false);
                    }
                }else{
                    //小
                    if(this.chooseChip){
                        var _pos = this.nodeSpacePosToNodeSpacePos(this.chooseChip, this.getNode("chip_ac_node"));
                        if(this.allInFlag){
                            
                        }else{
                            this.playDropChip(_pos, false, _LittleCurrencyNum);
                        }
                    }else{
                        console.log("没找到投掷起始点");
                    }
                    if(this.allInFlag){
                        this.allInFlag = false;
                        this.setActive("big_all_action", false);
                        this.setActive("small_all_action", true);
                        this.scheduleOnce(function(){
                            this.setActive("small_all_action", false);
                        }.bind(this), 1);
                    }
                }
            }
        }
        
    }
    //刷新货币
    resGetMoney(data:any){
        this.flushChipClickType();
    }

    gameopen(){
        this.isopen = true
        this.getNode("wan").active = false
        var result = this.gameopendata.curResult.split("_");
        var _gameId = this.gameopendata.bigSmallInfo.period+"";
        this.setString("no_lb", "#" + _gameId);

        
        this.setActive("down_time_lb", false);
        this.setActive("big_all_action", false);
        this.setActive("small_all_action", false);
        this.setActive("big_win_ac", false);
        this.setActive("small_win_ac", false);
        this.chooseType = null;
        
        var _num = (result[0]-0) + (result[1]-0) + (result[2]-0);
        

        

        // this.getCom("down_time_lb2", sbtimeLabel).starDownTime(12, null, 2);
        console.log("开奖 ", _num);
        if(_num <= 10){
            //小(白)
            this.playWaitAc(this.node, 0, function(){
                this.setActive("small_win_ac", true);
                this.setActive("open_node", false);
                this.setString("cj_lb", window["Util"].numToRmb(this.gameopendata.bigSmallInfo.pool));
            }.bind(this));
            
        }else{
            //大（黑）
            this.playWaitAc(this.node, 0, function(){
                this.setActive("big_win_ac", true);
                this.setActive("open_node", false);
                this.setString("cj_lb", window["Util"].numToRmb(this.gameopendata.bigSmallInfo.pool));
            }.bind(this));
        }
        console.log("开奖结果 ", result);
        this.scheduleOnce(function(){
            this.hisList.push(this.gameopendata.curResult);
            this.hisList = this.hisList.splice(this.hisList.length-15, this.hisList.length);
            this.getCom("luzi_list", sbScrollViewCtr).dataList = this.hisList;
            cc.game.emit("flushLuzi", this.gameopendata.results);
        }.bind(this), 0);


        for (let index = 0; index < this.rewardArray.length; index++) {
            let user = this.rewardArray[index];
            if(user.playerId == window["net_ctr"].getPlayId()){
                console.log("通知大厅更新金币")
                cc.game.emit("sb_addCoin", {coin:user.winMoney})
            }
        }
        // 
    }

    isopen = false
    gameopendata = null
    resBigLittleOpen(data:any){
        this.gameopendata = data
        this.setActive("down_time_lb", false);
        this.setActive("big_all_action", false);
        this.setActive("small_all_action", false);
        this.setActive("big_win_ac", false);
        this.setActive("small_win_ac", false);

        window["AssetsUtil"].playSound("enddown");
        console.log("大小开奖");
        this.setActive("sz_node", true);
        var result = data.curResult.split("_");
        this.playSzAc(result);
        
        var _OpenTime = data.bigSmallInfo.forbidTime;//开奖时间
        var _EndTime = data.bigSmallInfo.endTime;//结束时间
        
        var _curTime = new Date().getTime() + window["net_ctr"].getSystemOffsetMs();
        console.log("结束时间 ", (_EndTime - _curTime)/1000 - 3);
        this.getCom("down_time_lb2", sbtimeLabel).starDownTime(Math.abs((_EndTime - _curTime)/1000), null, 2);
        this.isopen = false
        let delay = Math.abs((_EndTime - _curTime)/1000)- 3
        this.scheduleOnce(function(){
            
            if(!this.isopen){
                this.gameopen()
            }
            
        }.bind(this),delay)


        // this.setActive("open_node", true);
        
        
        
    }
    resBigLittleJoinHistory(data:any){
        console.log("大小参与历史回复");
    }
    resBigLittleGameHistory(data:any){
        console.log("大小历史回复");
    }
    resBigLittleRank(data:any){
        console.log("大小历史回复");
    }
    resBigLittleChat(data:any){
        console.log("大小聊天回复");
        if(!data.EC){
            for(let i in data.List){
                let _msg = data.List[i];
                this.talkList.push(_msg);
            }
            if(this.talkList.length > 50){
                this.talkList = this.talkList.splice(this.talkList.length-50, this.talkList.length);
            }
            this.getCom("talk_scr", sbScrollViewCtr).dataList = this.talkList;
            this.scheduleOnce(function(){
                this.getCom("talk_scr", cc.ScrollView).scrollToBottom(0.1);
            }.bind(this), 0.1);
        }

    }
    resNotifyBigLittleChat(data:any){
        console.log("大小聊天下发");
        if(!data.EC){
            for(let i in data.List){
                let _msg = data.List[i];
                this.talkList.push(_msg);
            }
            if(this.talkList.length > 50){
                this.talkList = this.talkList.splice(this.talkList.length-50, this.talkList.length);
            }
            this.getCom("talk_scr", sbScrollViewCtr).dataList = this.talkList;
            this.scheduleOnce(function(){
                this.getCom("talk_scr", cc.ScrollView).scrollToBottom(0.1);
            }.bind(this), 0.1);
        }
    }
    //生成从minNum到maxNum的随机数
    randomNum(minNum: number, maxNum: number): number {
        return Math.round(Math.random() * (maxNum - minNum) + minNum);
    }
    //获取正负范围的随机值
    symbolRandomNum(minNum: number, maxNum: number): number {
        if (this.randomNum(0, 100) <= 50) {
            return this.randomNum(minNum, maxNum);
        } else {
            return -this.randomNum(minNum, maxNum);
        }
    }
    //播放筛子特效
    playSzAc(szList:Array<number>){
        var _sz_action_1 = this.getNode("sz_action_1");
        var _sz_action_2 = this.getNode("sz_action_2");
        var _sz_action_3 = this.getNode("sz_action_3");
        this.playSpineAc(_sz_action_1, "action" + szList[0], null, false);
        window["AssetsUtil"].playSound("playDice");
        this.playJumpAcByHeight(_sz_action_1, cc.v2(0, 0), function(){
            this.setActive("sz_stop_action", true);
            
            this.playSpineAc(this.getNode("sz_stop_action"), "action", function(){
                this.setActive("sz_stop_action", false);
            }.bind(this), false);
        }.bind(this), 0.5, 150);

        // this.scheduleOnce(function(){
        //     console.log("打开碗")
        //     this.getNode("wan").setPosition(cc.v2(0,-1));
        //     this.getNode("wan").active = true
        // }.bind(this),0.5)

        this.playSpineAc(_sz_action_2, "action" + szList[1], null, false);
        this.playJumpAcByHeight(_sz_action_2, cc.v2(0, 0), null, 0.5, 150);
        this.playSpineAc(_sz_action_3, "action" + szList[2], null, false);
        this.playJumpAcByHeight(_sz_action_3, cc.v2(0, 0), null, 0.5, 150);
    }
    //获取筹码值对应的图片id
    getChipIdByNum(num:number){
        switch(num){
            case 100:
                return 0;
            break;
            case 1000:
                return 1;
            break;
            case 10000:
                return 2;
            break;
            case 50000:
                return 3;
            break;
            case 100000:
                return 4;
            break;
            case 500000:
                return 5;
            break;
            case 1000000:
                return 6;
            break;
            case 10000000:
                return 7;
            break;
            case 50000000:
                return 8;
            break;
        }
        return 0;
    }
    //播放一个筹码投掷动作
    playDropChip(starPos:cc.Vec2, bigFlag:boolean = true, num:number = 1000){
        var _chipList = this.cliptChipList(num);
        for(let i in _chipList){
            let _chipNum = _chipList[i];
            let _item = this.getCom("chip_ac_node", sbNodePool).getItem();
            let _pos = this.nodeSpacePosToNodeSpacePos(this.getNode("big"), this.getNode("chip_ac_node"));
            if(!bigFlag){
                _pos = this.nodeSpacePosToNodeSpacePos(this.getNode("small"), this.getNode("chip_ac_node"));
            }
            _item.parent = this.getNode("chip_ac_node");
            _item.active = true;
            _item.setPosition(starPos);
            window["AssetsUtil"].loadBundleImg("game_smallBig_resources", "chip_" + this.getChipIdByNum(_chipNum), _item.getComponent(cc.Sprite));
            let _dt = 0.3;
            _pos.x += this.symbolRandomNum(0,40);
            _pos.y += this.symbolRandomNum(0,20);
            window["AssetsUtil"].playSound("dropChip");
            this.playJumpAcByHeight(_item, _pos, function(){
                this.playWaitAc(_item, 0.2, function(){
                    this.getCom("chip_ac_node", sbNodePool).recoveryItem(_item);
                }.bind(this));
            }.bind(this), _dt, 300);
        }
    }

    //刷新聊天子项
    flushTalkItem(item:cc.Node, data:any, index:number){
        item.getComponent(cc.RichText).string = "<color=#c5823b>" + data.playerIcon.name + "：</c><color=#bebebe>" + data.context + "</color>";
    }
    //刷新路子
    flushLuziItem(item:cc.Node, data:any, index:number){
        var result = data.split("_");
        var _num = (result[0]-0) + (result[1]-0) + (result[2]-0)
        if(_num <= 10){
            //小
            item.getChildByName("black").active = false;
            item.getChildByName("white").active = true;
        }else{
            //大
            item.getChildByName("black").active = true;
            item.getChildByName("white").active = false;
        }
        if(index == (this.getCom("luzi_list", sbScrollViewCtr).dataList.length-1)){
            item.getChildByName("框").active = true;
        }else{
            item.getChildByName("框").active = false;
        }
    }
    //刷新筹码
    flushChipItem(item:cc.Node, data:any, index:number){
        console.log("刷新筹码 ");
        window["AssetsUtil"].loadBundleImg("game_smallBig_resources", "chip_" + this.getChipIdByNum(data), item.getChildByName("chip_bg_img").getComponent(cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_smallBig_resources", "chip_" + this.getChipIdByNum(data), item.getChildByName("chip_mask_img").getComponent(cc.Sprite));
        var _coin = window["net_ctr"].getPlayCoin();//金币
        // if(_coin >= data){
        //     //可选中
        //     item.getComponent(cc.Toggle).interactable = true;
        // }else{
        //     item.getComponent(cc.Toggle).interactable = false;
        // }
        if(this.chooseChipData){
            if(this.chooseChipData == data){
                item.getComponent(cc.Toggle).isChecked = true;
                this.chooseChip = item;
            }
        }
    }
    //刷新筹码的可点击状态
    flushChipClickType(){
        // var _chip_list = this.getNode("chip_list");
        // var _coin = window["net_ctr"].getPlayCoin();//金币
        // for(let i in _chip_list.children){
        //     let _node = _chip_list.children[i];
        //     if(_node.active){
        //         let _data = this.getCom("chip_list", sbScrollViewCtr).getDataByUuid(_node.uuid);
        //         if(_coin >= _data){
        //             //可选中
        //             _node.getComponent(cc.Toggle).interactable = true;
        //         }else{
        //             _node.getComponent(cc.Toggle).interactable = false;
        //         }
        //     }
        // }
    }
    //收回全部筹码
    closeAllChip(openNode:cc.Node){
        let _chip_list = this.getNode("chip_list");
        for(let i in _chip_list.children){
            let _node = _chip_list.children[i];
            if(openNode.uuid != _node.uuid){
                _node.getComponent(cc.Toggle).isChecked = false;
            }
        }
    }
    //匹配最大筹码
    getMaxChip(){
        var _coin = window["net_ctr"].getPlayCoin();//金币
        var _list = [1000, 10000, 50000, 100000, 500000, 1000000, 10000000,50000000];
        let _chooseNum = 1000;
        // for(let i in _list){
        //     let _num = _list[i];
        //     if(_num <= _coin){
        //         _chooseNum = _num;
        //     }
        // }
        return _chooseNum;
    }
    //拆分筹码数组
    cliptChipList(chipNum:number){
        var _list = [1000, 10000, 50000, 100000, 500000, 1000000, 10000000,50000000];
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

    onClickChip(event:cc.Event, data:string){
        console.log("选中筹码", event["node"].getComponent(cc.Toggle).isChecked);
        if(!event["node"].getComponent(cc.Toggle).isChecked){
            var _node = event["node"];
            this.chooseChipData = null;
            this.chooseChip = null;
            this.closeAllChip(_node);
        }else{
            var _node = event["node"];
            this.closeAllChip(_node);
            this.chooseChipData = this.getCom("chip_list", sbScrollViewCtr).getDataByUuid(_node.uuid);
            this.chooseChip = _node;
            this.closeAllChip(_node);
        }

        this.getCom("all_in_btn", cc.Toggle).isChecked = false
    }

    onclickallin(event:cc.Event, data:string){
        if(this.getCom("all_in_btn", cc.Toggle).isChecked){
            this.chooseChipData = null;
            this.chooseChip = null;
            this.closeAllChip1();
        }
    }

    //收回全部筹码
    closeAllChip1(){
        let _chip_list = this.getNode("chip_list");
        for(let i in _chip_list.children){
            let _node = _chip_list.children[i];
            _node.getComponent(cc.Toggle).isChecked = false;
        }
    }

    onEditTalk(){
        var _str = this.getCom("talk_Edit", cc.EditBox).string;
        this.getCom("talk_Edit", cc.EditBox).string = _str.substring(0, 30);
    }

    onbackroom(data:any){
        //退出房间
        if(data.playerId == window["net_ctr"].getPlayId()){
            window["net_ctr"].setRoomId(-1);
            window["AssetsUtil"].hideBundleUi("pre_sb_his");
            window["AssetsUtil"].hideBundleUi("pre_sb_luzi");
            window["AssetsUtil"].hideBundleUi("pre_sb_rank");
            window["AssetsUtil"].hideBundleUi("pre_sb_rule");
            window["AssetsUtil"].hideBundleUi("pre_game_bigSmall_main");
        }
    }

    onLoadFirst(){
        window["AssetsUtil"].loadBundlePrefab("game_smallBig_resources", "pre_sb_rule",function(){
            window["AssetsUtil"].hideBundleUi("pre_sb_rule");
        }.bind(this));

        window["AssetsUtil"].loadBundlePrefab("game_smallBig_resources", "pre_sb_rank",function(){
            window["AssetsUtil"].hideBundleUi("pre_sb_rank");
        }.bind(this));

        window["AssetsUtil"].loadBundlePrefab("game_smallBig_resources", "pre_sb_his",function(){
            window["AssetsUtil"].hideBundleUi("pre_sb_his");
        }.bind(this));

        window["AssetsUtil"].loadBundlePrefab("game_smallBig_resources", "pre_sb_luzi", function(){
            window["AssetsUtil"].hideBundleUi("pre_sb_luzi");
        }.bind(this));
    }


    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_smallbig1","退出大小游戏")
                window["net_ctr"].askMsg(3007, {});
            break;
            case "帮助":
                window["DD_LOG"].addWithMsg("dd_smallbig2","打开大小规则")
                window["AssetsUtil"].loadBundlePrefab("game_smallBig_resources", "pre_sb_rule");
            break;
            case "排行":
                window["DD_LOG"].addWithMsg("dd_smallbig3","打开大小排行榜")
                window["AssetsUtil"].loadBundlePrefab("game_smallBig_resources", "pre_sb_rank");
            break;
            case "记录":
                window["DD_LOG"].addWithMsg("dd_smallbig4","打开大小押注记录")
                window["AssetsUtil"].loadBundlePrefab("game_smallBig_resources", "pre_sb_his");
            break;
            case "路子":
                window["DD_LOG"].addWithMsg("dd_smallbig5","打开大小开奖记录")
                console.log("luzi ", this.results);
                window["AssetsUtil"].loadBundlePrefab("game_smallBig_resources", "pre_sb_luzi", function(){
                    cc.game.emit("flushLuzi", this.results);
                }.bind(this));
            break;
            case "奖池":
                window["DD_LOG"].addWithMsg("dd_smallbig5","打开大小奖池")
                console.log("奖池 ");
                window["AssetsUtil"].loadBundlePrefab("game_smallBig_resources", "pre_sb_jc", function(){
                    
                }.bind(this));
            break;
            
            case "聊天":
                this.setActive("talk_bg", !this.getNode("talk_bg").active);
                this.playMoveMain(this.getNode("talk_bg").active);
            break;
            case "关闭聊天":
                this.setActive("talk_bg", false);
                //主界面向右移动
                this.playMoveMain(false);
            break;
            case "发送聊天":
                if(!this.getCom("talk_Edit", cc.EditBox).string){
                    return;
                }
                this.getCom("send_btn", cc.Button).interactable = false;
                // window["socket_ctr"].askBigLittleChat(1, this.getCom("talk_Edit", cc.EditBox).string);
                window["net_ctr"].askMsg(2504, {
                    type:-1,
                    chatType:0,
                    context:this.getCom("talk_Edit", cc.EditBox).string,
                    playerId:0
                });
                this.getCom("talk_Edit", cc.EditBox).string = "";
                this.getCom("send_lb", sbtimeLabel).starDownTime(15, function(){
                    
                }.bind(this), 1);
                this.scheduleOnce(function(){
                    this.getCom("send_lb", sbtimeLabel).closeDownTime();
                    this.setString("send_lb", window["config_ctr"].getLanguageMsg("发送"));
                    this.getCom("send_btn", cc.Button).interactable = true;
                }.bind(this), 15);
            break;
            case "投注大":
                var _coin = window["net_ctr"].getPlayCoin();//金币
                var _num = 0;
                if(this.getCom("all_in_btn", cc.Toggle).isChecked){
                    this.allInFlag = true;
                    _num = _coin;
                }else{
                    if(this.chooseChipData){
                        this.chooseType = "大";
                        this.dropPer = 1;
                        _num = this.chooseChipData;
                    }else{
                        window["public_ctr"].showFloatTip("请选择筹码");
                        return;
                    }
                }
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                window["net_ctr"].askMsg(3008, {
                    type:1,
                    param:"101_" + _num
                });
            break;
            case "投注小":
                var _coin = window["net_ctr"].getPlayCoin();//金币
                var _num = 0;
                if(this.getCom("all_in_btn", cc.Toggle).isChecked){
                    //全压
                    this.allInFlag = true;
                    _num = _coin;
                }else{
                    if(this.chooseChipData){
                        this.chooseType = "小";
                        this.dropPer = 1;
                        _num = this.chooseChipData;
                    }else{
                        window["public_ctr"].showFloatTip("请选择筹码");
                        return;
                    }
                }
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                window["net_ctr"].askMsg(3008, {
                    type:1,
                    param:"102_" + _num
                });
            break;
            
            case "重复投":
                window["DD_LOG"].addWithMsg("dd_smallbig6","大小重复投注按钮")
                var _coin = window["net_ctr"].getPlayCoin();//金币
                var _num = this.chooseChipData*this.dropPer;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                if(this.chooseType == "小"){
                    window["net_ctr"].askMsg(3008, {
                        type:1,
                        param:"102_" + _num
                    });
                }else if(this.chooseType == "大"){
                    window["net_ctr"].askMsg(3008, {
                        type:1,
                        param:"101_" + _num
                    });
                }
            break;
            case "双倍":
                window["DD_LOG"].addWithMsg("dd_smallbig7","大小双倍投注按钮")
                this.dropPer = this.dropPer*2;
                var _coin = window["net_ctr"].getPlayCoin();//金币
                var _num = this.chooseChipData*this.dropPer;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                if(this.chooseType == "小"){
                    window["net_ctr"].askMsg(3008, {
                        type:1,
                        param:"102_" + _num
                    });
                }else if(this.chooseType == "大"){
                    window["net_ctr"].askMsg(3008, {
                        type:1,
                        param:"101_" + _num
                    });
                }
            break;
        }
    }
    playMoveMain(leftFlag:boolean = true){
        if(leftFlag){
            this.playMoveToAc(this.getNode("scale_node"), cc.v2(0, 0), 1000);
        }else{
            this.playMoveToAc(this.getNode("scale_node"), cc.v2(180, 0), 1000);
        }
    }
}
