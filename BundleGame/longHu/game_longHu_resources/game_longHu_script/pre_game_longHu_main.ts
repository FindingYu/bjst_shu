// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import lhBaseComponent from "./lhBaseComponent";
import lhNodePool from "./lhNodePool";
import lhScrollViewCtr from "./lhScrollViewCtr";
import lhtimeLabel from "./lhtimeLabel";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_game_longHu_main extends lhBaseComponent {
    chooseChip:cc.Node|null = null;
    chooseChipData:number = 0;
    talkList = [];
    hisList = [];
    results = [];
    seatInfo = [];
    chooseType = null;
    dropPer = 1;
    noFlushFlag = false;
    onLoad(): void {
        if(window["net_ctr"].IS_H5){
            this.getNode("close_btn").active = false
        }
        
        var _num = this.getMaxChip();
        this.chooseChipData = _num;

        this.clearAllDownSelf()

        // 创建一个重复放大缩小的动画
        let scaleUp = cc.tween()
            .to(0.5, { scale: 1.3 }, { easing: 'sineInOut' });

        let scaleDown = cc.tween()
            .to(0.5, { scale: 1 }, { easing: 'sineInOut' });

        // 将放大和缩小动画组合在一起，并设置为重复播放
        cc.tween(this.getNode("down_time_lb"))
            .repeatForever(
                cc.tween()
                    .then(scaleUp)
                    .then(scaleDown)
            )
            .start();

        // 将放大和缩小动画组合在一起，并设置为重复播放
        cc.tween(this.getNode("wait_lb"))
            .repeatForever(
                cc.tween()
                    .then(scaleUp)
                    .then(scaleDown)
            )
            .start();


        // this.scheduleOnce(this.onLoadFirst,0.1)
    }
    onEnable(): void {
        
        

        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:3
        });
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("flushGameCoin", this.flushGameCoin, this);
        cc.game.on("relogin", this.relogin, this);
        this.registNetEvent();
        this.setString("my_nick_lb", window["net_ctr"].getPlayNick());
        this.noFlushFlag = false;
        this.flushGameCoin();
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), this.getCom("my_head_img", cc.Sprite));
        if(window["net_ctr"].getPlayerVip() > 0){
            console.log("修改VIP头像框")
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang", cc.Sprite));
        }
        this.closeRewardFlag();
        cc.game["hall_ctr"].stopMusic();
        this.recoverMusic();

        var _ctr = this.getCom("chip_list", lhScrollViewCtr)
        if(_ctr){
            _ctr.dataList = [2000, 5000,10000, 50000, 100000, 1000000];
        }
        else{
            setTimeout(() => {
                var _ctr = this.getCom("chip_list", lhScrollViewCtr)
                if(_ctr){
                    _ctr.dataList = [2000, 5000,10000, 50000, 100000, 1000000];
                }
            }, 500);
        }
    }
    onDisable(): void {
        this.clearnChipAn()
        cc.game.emit("backhall")
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("flushGameCoin", this.flushGameCoin, this);
        cc.game.off("relogin", this.relogin, this);
        this.deleNetEvent();
        this.stopMusic();
        cc.game["hall_ctr"].recoverMusic();
    }
    //恢复游戏音乐
    recoverMusic(){
        if(window["public_ctr"].allowPlayMusicBg()){
            //
            window["AssetsUtil"].playMusicBg("lh_bg");
        }else{
            
        }
    }
    //关闭游戏音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("lh_bg");
    }
    flushGameCoin(){
        if(this.noFlushFlag){
            console.log("延迟18秒刷新");
            this.scheduleOnce(function(){
                this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
                // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
            }.bind(this), 18);
        }else{
            console.log("直接刷新龙虎金币");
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
            playType:3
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
        cc.game.on(3010 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.on(2504 + "", this.flushTalkList, this);//聊天消息
        cc.game.on(2503 + "", this.flushTalkList, this);//聊天消息
        cc.game.on("relogin", this.showDesk, this);
        cc.game.on("flushPlayCoin", this.flushPlayCoin, this);
        cc.game.on(3007 + "", this.onbackroom, this);//退出房间
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off(3001 + "", this.emterRoom, this);//进入房间
        cc.game.off(3010 + "", this.gameMsg, this);//进入房间
        cc.game.off(2504 + "", this.flushTalkList, this);//进入房间
        cc.game.off(2503 + "", this.flushTalkList, this);//进入房间
        cc.game.off("relogin", this.showDesk, this);
        cc.game.off("flushPlayCoin", this.flushPlayCoin, this);
        cc.game.off(3007 + "", this.onbackroom, this);//退出房间
    }
    emterRoom(data:any){
        console.log("玩家进入房间 ");
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(3010, {
            type:0,
            param:""
        });
    }
    initView(){
        this.clearAllChip();
        this.clearAllDownSelf();
        this.closeRewardFlag();
        this.setActive("左边", false);
        this.setActive("右边", false);
        this.setActive("card_node1", false);
        this.setActive("card_node2", false);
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
            this.playDropChip1(_starPos, _endPos, _num-0, _playerId, _type);
        }
    }
    gameMsg(data:any){
        switch(data.type){
            case 0:
                this.clearnChipAn()
                this.iscandownsound = true
                //获取房间信息
                this.initView();
                this.flushRoomInfo(data.gameInfo);//刷新房间信息
                this.clearAllDownSelf();
                this.flushSelfBetInfo(data.selfBet);//刷新自己的投注信息
                this.flushPlayList(data.seatInfo);//玩家列表
                console.log("历史记录 ", JSON.stringify(data.gameInfo.results));
                this.setString("play_num_lb", data.playerNum);
                // this.downdetail(data.detail)

            break;
            case 1:
                //押注
                this.resJoinBigLittle(data);
                this.flushChipClickType();
                this.flushSelfBetInfo(data.selfBet);//刷新自己的投注信息
            break;
            case 2:
                //获取记录

            break;
            case 3:
                //推送下一期
                //初始化
                window["AssetsUtil"].playSound("begindown");
                this.initView();
                this.flushRoomInfo(data.gameInfo);//刷新房间信息
                this.flushSelfBetInfo(data.selfBet);//刷新自己的投注信息
                this.flushPlayList(data.seatInfo);//玩家列表
                
                this.setActive("star_ac", true);
                this.playSpineAc(this.getNode("star_ac"), "animation3", function(){
                    this.setActive("star_ac", false);
                }.bind(this));
                this.setString("play_num_lb", data.playerNum);
                this.setString("self_all_lb", "0");//自己总的投注额
                this.clearAllDownSelf();//清除自己所有投注信息
                this.setActive("star_flag", true);
                this.scheduleOnce(function(){
                    this.setActive("star_flag", false);
                }.bind(this), 2);
                this.noFlushFlag = false;
            break;
            case 4:
                //通知中奖
                this.scheduleOnce(function(){
                    this.resReward(data.rewards);
                }.bind(this), 14.2 - 4.5);
            break;
            case 5:
                //开奖结果
                this.noFlushFlag = true;
                this.resBigLittleOpen(data);
                // window["net_ctr"].askMsg(3010, {
                //     type:2,
                //     param:"0"
                // });
                this.flushChipClickType();
                // this.setActive("open_flag", true);
                // this.scheduleOnce(function(){
                //     this.setActive("open_flag", false);
                // }.bind(this), 1);
            break;
            case 7:
                //人数变化
                this.setString("play_num_lb", data.playerNum);
            break;
        }
    }

    //获取玩家id对应的节点
    isAtSit(playId:number){
        if(playId == window["net_ctr"].getPlayId()){
            return true;
        }

        //左边
        var _left_playList = this.getNode("player_list");
        for(let i in this.seatInfo){
            let _msg = this.seatInfo[i];
            if(_msg.player.playerId == playId){
                var _node = _left_playList.getChildByName("player_" + (Number(i)+1));
                if(_node){
                    return true;
                }
            }
        }
        
        return false;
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

            //下注刷新其他用户金币
            if(this.isAtSit(_playId) && _playId != window["net_ctr"].getPlayId()){
                this.updateusercoin(_money,_playId)
            }



            _playNode.getChildByName("wintouxiang").active = true;
            _playNode.getChildByName("show_coin_node").active = true;
            let _show_coin_lb = _playNode.getChildByName("show_coin_node").getChildByName("show_coin_lb");
            let mone = String(window["Util"].simpleNum2(_money))
            mone = mone.replace(".",",")
            _show_coin_lb.getComponent(cc.Label).string = "$" + mone;
            // _show_coin_lb.y = 0;
            _show_coin_lb.active = true;

            // let _show_coin_lb = _playNode.getChildByName("show_coin_node").getChildByName("show_coin_lb");
            // _show_coin_lb.getComponent(cc.Label).string = "+" + window["Util"].numToRmb(_money);
            // _show_coin_lb.y = 0;
            // _show_coin_lb.active = true;
            // this.playMoveToAc(_show_coin_lb, cc.v2(0, 50), 80, function(){
            //     this.playWaitAc(_show_coin_lb, 0.2, function(){
            //        _show_coin_lb.active = false; 
            //     }.bind(this));
            // }.bind(this));
        }
        this.noFlushFlag = false;
        this.flushGameCoin();
    }

    updateusercoin(coin:number,playId:number){
        //左边
        var _left_playList = this.getNode("player_list");
        for(let i in this.seatInfo){
            let _msg = this.seatInfo[i];
            
            if(_msg.player.playerId == playId){
                var _node = _left_playList.getChildByName("player_" + (Number(i)+1));
                if(_node){
                    _msg.gold = Number(_msg.gold) + Number(coin)
                    // console.log("玩家更新金币11111",_msg)
                    // console.log("玩家更新金币",_msg.gold,coin)
                    _node.getChildByName("gold_lb").getComponent(cc.Label).string = "$" + window["Util"].simpleNum(_msg.gold);
                    return;
                }
            }
        }
        //右边
        // var _right_playList = this.getNode("right_playList");
        // for(let i in this.biggestInfo){
        //     let _msg = this.biggestInfo[i];
        //     if(_msg.player.playerId == playId){
        //         var _node = _right_playList.getChildByName("player_" + (Number(i)+1));
        //         if(_node){
        //             _msg.gold = Number(_msg.gold) + Number(coin)
        //             console.log("玩家更新金币",_msg.gold,coin)
        //             _node.getChildByName("gold_lb").getComponent(cc.Label).string = "$" + window["Util"].simpleNum(_msg.gold);
        //             return;
        //         }
        //     }
        // }
    }
    
    //开奖
    resBigLittleOpen(data:any){
        window["AssetsUtil"].playSound("enddown");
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
            if(this.getCom("his_list", lhScrollViewCtr).dataList && this.hisList){
                this.getCom("his_list", lhScrollViewCtr).dataList = this.hisList;
            }
            
            this.results = data.gameInfo.results;
            cc.game.emit("flushLuzi", data.gameInfo.results); 
            //筹码回收
            var _betTypeId = data.result.betTypeId;//中奖的位置
            this.showRewardFlag(_betTypeId);//显示中奖区域特效
            this.scheduleOnce(function(){
                this.deleEmptyChip(_betTypeId);//回收没中奖筹码
            }.bind(this), 0.5);
            this.scheduleOnce(function(){
                this.playWinChipAc();//中奖筹码
            }.bind(this), 1.5);

        }.bind(this), 6.5);
        
        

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
            }.bind(this), 1000 + window["Util"].symbolRandomNum(20,100))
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
        window["AssetsUtil"].playSound("coinfly");
        for(let k in _acList){
            let _chipAc = _acList[k];
            this.scheduleOnce(function(){
                this.playDropChip3(_starPos, _chipAc.endPos, _chipAc.num, _chipAc.playId, _chipAc.betType); 
             }.bind(this), window["Util"].randomNum(1,10)/100);
        }
        //筹码回收到玩家身上
        this.scheduleOnce(function(){
            window["AssetsUtil"].playSound("coinfly");
            for(let j in _chip_ac_node.children){
                let _acNode = _chip_ac_node.children[j];
                let _endNode = this.getTarNodeByPlayId(_acNode["playId"]);
                _acNode.zIndex = 1;
                this.moveToNode(_endNode, _acNode, function(){
                    _acNode.zIndex = 0;
                    _chip_ac_node.getComponent(lhNodePool).recoveryItem(_acNode); 
                }.bind(this), 900 + window["Util"].symbolRandomNum(20,100))
            }
        }.bind(this), 0.8);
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
        }.bind(this), 0.8);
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
        }.bind(this), 2);
    }
    //刷新房间信息
    flushRoomInfo(gameInfo:any){
        this.setString("no_lb", "#" + gameInfo.period);//期数
        //游戏开始时间
        var _OpenTime = gameInfo.forbidTime;//开奖时间
        var _EndTime = gameInfo.endTime;//结束时间
        var _curTime = new Date().getTime() + window["net_ctr"].getSystemOffsetMs();
        console.log("结束时间 ", (_EndTime - _curTime));
        if(_curTime >= _OpenTime){
            //已经开奖
            this.setActive("wait_lb", true);
            this.setActive("down_time_lb", false);
        }else{
            //投注中
            this.setActive("wait_lb", false);
            this.setActive("down_time_lb", true);
            this.getCom("down_time_lb", lhtimeLabel).starDownTime(Math.floor((_OpenTime - _curTime)/1000), function(){
                this.noFlushFlag = true;
            }.bind(this), 1);
        }
        this.results = gameInfo.results;//历史记录
        //填充数据
        var _list = gameInfo.results.concat([]).slice(gameInfo.results.length-11, gameInfo.results.length);
        this.hisList = _list;
        console.log("刷新房间信息 ", this.hisList);
        this.getCom("his_list", lhScrollViewCtr).dataList = this.hisList;
        cc.game.emit("flushLuzi", this.results);
        
    }
    //刷新玩家列表
    flushPlayList(playerInfo:any){
        this.getNode("my_head").getChildByName("wintouxiang").active = false;
        this.getNode("my_head").getChildByName("show_coin_node").active = false;
        var _player_list = this.getNode("player_list");
        this.seatInfo = playerInfo;
        for(let i in _player_list.children){
            let _playNode = _player_list.children[i];
            let _msg = playerInfo[i];
            if(_msg){
                _playNode.active = true;
                _playNode.getChildByName("nick_lb").getComponent(cc.Label).string = _msg.player.name;
                _playNode.getChildByName("gold_lb").getComponent(cc.Label).string = "$" + window["Util"].simpleNum(_msg.gold.toNumber());
                //加载头像
                window["AssetsUtil"].setSpriteFrame("head_" + _msg.player.icon, _playNode.getChildByName("head_img").getComponent(cc.Sprite));
                _playNode.getChildByName("show_coin_node").active = false;
                _playNode.getChildByName("wintouxiang").active = false;
                if(_msg.player.vip > 0){
                    console.log("修改VIP头像框")
                    window["AssetsUtil"].setSpriteFrame("V" + String(_msg.player.vip), _playNode.getChildByName("头像框").getComponent(cc.Sprite));
                    // _playNode.getChildByName("头像框").width = 140
                    // _playNode.getChildByName("头像框").height = 140
                }
                else{
                    window["AssetsUtil"].setSpriteFrame("touxiangkuang", _playNode.getChildByName("头像框").getComponent(cc.Sprite));
                    // _playNode.getChildByName("头像框").width = 86
                    // _playNode.getChildByName("头像框").height = 86
                }
            }else{
                _playNode.active = false;
            }
        }
    }
    
    //获取玩家id对应的节点
    getTarNodeByPlayId(playId:number){
        if(playId == window["net_ctr"].getPlayId()){
            return this.getNode("my_head");
        }

        for(let i in this.seatInfo){
            let _msg = this.seatInfo[i];
            if(_msg.player.playerId == playId){
                var _node = this.getNode("player_" + (Number(i)+1));
                return _node;
            }
        }
        
        return this.getNode("other_node");
    }

    iscandownsound = true
    //投掷回复
    resJoinBigLittle(data:any){
        // console.log("参与大小信息回复");

        if(this.iscandownsound){
            window["AssetsUtil"].playSound("dans_bet");
            this.iscandownsound = false
            this.scheduleOnce(function(){
                this.iscandownsound = true
            }.bind(this),0.3)
        }


        var _playerId = data.playerId;
        var _starNode = this.getNode("other_node");
        if(_playerId == window["net_ctr"].getPlayId()){
            //自己的投注
            _starNode = this.getNode("my_head");
            window["AssetsUtil"].playSound("dans_bet");
        }else{
            //别人的投注
            _starNode = this.getTarNodeByPlayId(_playerId);
        }
        var _starPos = this.nodeSpacePosToNodeSpacePos(_starNode, this.getNode("chip_ac_node"));
        var _param = data.param.split("_");
        var _type = _param[0];
        var _num = _param[1];
        let _tarNode = this.getNode(_type);

        //下注刷新其他用户金币
        if(this.isAtSit(_playerId) && _playerId != window["net_ctr"].getPlayId()){
            this.updateusercoin(-1*_num,_playerId)
        }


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
    playDropChip3(starPos:cc.Vec2, endPos:cc.Vec2, num:number = 1000, playId:number = 0, betType:number = 0){
        var _chipList = this.cliptChipList1(num);
        if(_chipList.length > 10){
            _chipList = _chipList.splice(0, 10);
            // console.log("拆分超出上限数组 ", _chipList);
        }
        for(let i in _chipList){
            let _chipNum = _chipList[i];
            let _itemN = this.getCom("chip_ac_node", lhNodePool)
            if(!_itemN){
                continue;
            }
            let _item = _itemN.getItem();
            let _pos = cc.v2(endPos.x, endPos.y);
            _item.parent = this.getNode("chip_ac_node");
            _item.zIndex = 1;
            _item.setPosition(starPos);
            _item["playId"] = playId;
            _item["num"] = num;
            _item["betType"] = betType;
            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "lh_chip__" + this.getChipIdByNum(_chipNum), _item.getComponent(cc.Sprite));
            let _dt = 0.4 + window["Util"].symbolRandomNum(10, 20)/200;
            // _pos.x += window["Util"].symbolRandomNum(50, 50);
            if(betType == 303){
                console.log("hehehehehehehehehe")
                _pos.x += window["Util"].randomNum(-100, 100);
                _pos.y += window["Util"].randomNum(-20, 46);
            }else{
                _pos.x += window["Util"].randomNum(-100, 100);
                _pos.y += window["Util"].randomNum(-95, 95);
            }
            this.scheduleOnce(function(){
                _item.active = true;
                this.playJumpAcByHeight1(_item, _pos, function(){
                    _item.zIndex = 0;
                }.bind(this), _dt, 150);
            }.bind(this), window["Util"].symbolRandomNum(10, 20)/200);
        }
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
            let _itemN = this.getCom("chip_ac_node", lhNodePool)
            if(!_itemN){
                continue;
            }
            let _item = _itemN.getItem();
            let _pos = cc.v2(endPos.x, endPos.y);
            _item.parent = this.getNode("chip_ac_node");
            _item.zIndex = 1;
            _item.setPosition(starPos);
            _item["playId"] = playId;
            _item["num"] = num;
            _item["betType"] = betType;
            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "lh_chip__" + this.getChipIdByNum(_chipNum), _item.getComponent(cc.Sprite));
            let _dt = 0.4 + window["Util"].symbolRandomNum(10, 20)/200;
            // _pos.x += window["Util"].symbolRandomNum(50, 50);
            
            if(betType == 303){
                _pos.x += window["Util"].randomNum(-100, 100);
                _pos.y += window["Util"].randomNum(-20, 46);
            }else{
                _pos.x += window["Util"].randomNum(-100, 100);
                _pos.y += window["Util"].randomNum(-95, 95);
            }
            this.scheduleOnce(function(){
                _item.active = true;
                this.playJumpAcByHeight1(_item, _pos, function(){
                    _item.zIndex = 0;
                }.bind(this), _dt, 150);
            }.bind(this), window["Util"].symbolRandomNum(10, 20)/200);
        }
    }

    stopAllTweensInNode(node) {
        // 停止节点上的所有 tween 动画
        cc.Tween.stopAllByTarget(node);

        // 递归停止子节点上的 tween 动画
        node.children.forEach(child => {
            this.stopAllTweensInNode(child);
        });
    }

    clearnChipAn(){
        // this.winchiplist = []
        var _chip_ac_node = this.getNode("chip_ac_node");
        this.stopAllTweensInNode(_chip_ac_node)
        for(let i in _chip_ac_node.children){
            let _node = _chip_ac_node.children[i];
            _node["isshou"] = false
            this.stopAllTweensInNode(_node)
            _node.stopAllActions()
            // _node.unscheduleAllCallbacks()
            _chip_ac_node.getComponent(lhNodePool).recoveryItem(_node);
        }
    }

    //播放一个筹码投掷动作
    playDropChip1(starPos:cc.Vec2, endPos:cc.Vec2, num:number = 1000, playId:number = 0, betType:number = 0){
        var _chipList = this.cliptChipList(num);
        if(_chipList.length > 10){
            _chipList = _chipList.splice(0, 10);
            // console.log("拆分超出上限数组 ", _chipList);
        }
        for(let i in _chipList){
            let _chipNum = _chipList[i];
            let _itemN = this.getCom("chip_ac_node", lhNodePool)
            if(!_itemN){
                continue;
            }
            let _item = _itemN.getItem();
            let _pos = cc.v2(endPos.x, endPos.y);
            _item.parent = this.getNode("chip_ac_node");
            _item.zIndex = 1;
            _item.setPosition(starPos);
            _item["playId"] = playId;
            _item["num"] = num;
            _item["betType"] = betType;
            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "lh_chip__" + this.getChipIdByNum(_chipNum), _item.getComponent(cc.Sprite));
            let _dt = 0.4 + window["Util"].symbolRandomNum(10, 20)/200;
            // _pos.x += window["Util"].symbolRandomNum(50, 50);
            if(betType == 303){
                _pos.x += window["Util"].randomNum(-100, 100);
                _pos.y += window["Util"].randomNum(-20, 46);
            }else{
                _pos.x += window["Util"].randomNum(-100, 100);
                _pos.y += window["Util"].randomNum(-95, 95);
            }
            _item.active = true;
            _item.setPosition(_pos)
            _item.zIndex = 0;
            // this.playJumpAcByHeight1(_item, _pos, function(){
                
            // }.bind(this), _dt, 150);
        }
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
        var _list = [2000, 5000,10000, 50000, 100000, 1000000];
        let _chooseNum = 2000;
        // for(let i in _list){
        //     let _num = _list[i];
        //     if(_num <= _coin){
        //         _chooseNum = _num;
        //     }
        // }
        return _chooseNum;
    }

    //拆分筹码数组
    cliptChipList1(chipNum:number){
        var _list = [2000, 5000,10000, 50000, 100000, 1000000];
        _list = _list.reverse();
        var _clipList = [];
        while(chipNum >= 2000){
            for(let i in _list){
                let _num = _list[i];
                if(_num <= chipNum){

                    // let nn = Math.floor(chipNum/_num)
                    // for (let index = 0; index < nn; index++) {
                        _clipList.push(_num);
                        chipNum -= _num;
                    // }
                    
                    
                }
            }
        }
        return _clipList;
    }


    //拆分筹码数组
    cliptChipList(chipNum:number){
        var _list = [2000, 5000,10000, 50000, 100000, 1000000];
        _list = _list.reverse();
        var _clipList = [];
        while(chipNum >= 2000){
            for(let i in _list){
                let _num = _list[i];
                if(_num <= chipNum){

                    let nn = Math.floor(chipNum/_num)
                    for (let index = 0; index < nn; index++) {
                        _clipList.push(_num);
                        chipNum -= _num;
                    }
                    
                    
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
        // var _chip_list = this.getNode("chip_list");
        // var _coin = window["net_ctr"].getPlayCoin();//金币
        // for(let i in _chip_list.children){
        //     let _node = _chip_list.children[i];
        //     if(_node){
        //         // let _data = this.getCom("chip_list", lhScrollViewCtr).getDataByUuid(_node.uuid);
        //         // if(_coin >= _data){
        //         //     //可选中
        //         //     _node.getComponent(cc.Toggle).interactable = true;
        //         // }else{
        //         //     _node.getComponent(cc.Toggle).interactable = false;
        //         // }

        //         _node.setPosition(cc.v2(0,20))
        //         return
        //     }
        // }
    }

    // 清除自己所有下注
    clearAllDownSelf(){
        var downList = [];
        downList.push(301);
        downList.push(302);
        downList.push(303);
        // for (let index = 311; index < 319; index++) {
        //     downList.push(index)
        // }

        // for (let index = 321; index < 329; index++) {
        //     downList.push(index)
        // }

        for (let index = 0; index < downList.length; index++) {
            var element = downList[index];
            // this.setString("down"+element.toString(), "");
            this.getNode(element.toString()).getChildByName("downlabel").getComponent(cc.Label).string = "0";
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
            case 2000:
                return 1;
            break;
            case 5000:
                return 2;
            break;
            case 10000:
                return 3;
            break;
            case 50000:
                return 4;
            break;
            case 100000:
                return 5;
            break;
            case 1000000:
                return 6;
            break;
            case 10000000:
                return 7;
            break;
            case 5000000:
                return 8;
            break;
        }
        return 1;
    }
    //刷新筹码
    flushChipItem(item:cc.Node, data:any, index:number){
        console.log("刷新筹码 ");
        window["AssetsUtil"].loadBundleImg("game_longHu_resources", "lh_chip_" + this.getChipIdByNum(data), item.getChildByName("chip_bg_img").getComponent(cc.Sprite));
        var _coin = window["net_ctr"].getPlayCoin();//金币
        // if(_coin >= data){
        //     //可选中
        //     item.getComponent(cc.Toggle).interactable = true;
        // }else{
        //     item.getComponent(cc.Toggle).interactable = false;
        // }
        if(this.chooseChipData){
            if(this.chooseChipData == data){
                this.scheduleOnce(function(){
                    item.getComponent(cc.Toggle).isChecked = true;
                    item.setPosition(cc.v2(0,20))
                }.bind(this), 0.1);
            }
        }
    }

    //收回全部筹码
    closeAllChip(openNode:cc.Node){
        let _chip_list = this.getNode("chip_list");
        for(let i in _chip_list.children){
            let _node = _chip_list.children[i];
            if(openNode.uuid != _node.uuid){
                _node.getComponent(cc.Toggle).isChecked = false;
                _node.setPosition(cc.v2(0,0))
            }
        }
    }
    
    onClickChip(event:cc.Event, data:string){
        var _node = event["node"];
        this.chooseChipData = this.getCom("chip_list", lhScrollViewCtr).getDataByUuid(_node.uuid);
        this.closeAllChip(_node)
        _node.setPosition(cc.v2(0,20))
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
        window["net_ctr"].askMsg(3010, {
            type:1,
            param: _dropType + "_" + _num
        });
    }

    onbackroom(data:any){
        //退出房间
        if(data.playerId == window["net_ctr"].getPlayId()){
            window["net_ctr"].setRoomId(-1);
            window["AssetsUtil"].hideBundleUi("pre_game_longHu_luzi");
            window["AssetsUtil"].hideBundleUi("pre_game_longHu_rule");
            window["AssetsUtil"].hideBundleUi("pre_game_longHu_talk");
            window["AssetsUtil"].hideBundleUi("pre_game_longHu_main");
        }
    }

    onLoadFirst(){
        window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_playList",function(){
            window["AssetsUtil"].hideBundleUi("pre_game_longHu_playList");
        }.bind(this));

        window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_rule",function(){
            window["AssetsUtil"].hideBundleUi("pre_game_longHu_rule");
        }.bind(this));

        // window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_talk",function(){
        //     window["AssetsUtil"].hideBundleUi("pre_game_longHu_talk");
        // }.bind(this));

        window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_luzi",function(){
            window["AssetsUtil"].hideBundleUi("pre_game_longHu_luzi");
        }.bind(this));
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_longhu1","退出龙虎游戏")
                window["net_ctr"].askMsg(3007, {});
                // cc.director.loadScene("HallScene")
                // cc.game.emit("backhall")
            break;
            case "玩家列表":
                
                window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_playList");
            break;
            case "排行版":
                window["DD_LOG"].addWithMsg("dd_longhu2","打开龙虎排行榜")
                window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_lh_rank");
            break;
            
            case "规则":
                window["DD_LOG"].addWithMsg("dd_longhu3","打开龙虎规则")
                window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_rule");
            break;
            case "投注记录":
                window["DD_LOG"].addWithMsg("dd_longhu4","打开龙虎投注记录")
                window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_longHu_his");
            break;
            case "聊天":
                window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_talk");
            break;
            case "路子":
                window["DD_LOG"].addWithMsg("dd_longhu5","打开龙虎开奖记录")
                window["AssetsUtil"].loadBundlePrefab("game_longHu_resources", "pre_game_longHu_luzi", function(node:cc.Node){
                    node.getComponent("pre_game_longHu_luzi").initView(this.results);
                }.bind(this));
            break;
            case "重复投":
                if(!this.chooseChipData){
                    return;
                }
                window["DD_LOG"].addWithMsg("dd_longhu6","龙虎重复投按钮")
                var _coin = window["net_ctr"].getPlayCoin();
                var _num = this.chooseChipData;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                window["net_ctr"].askMsg(3010, {
                    type:1,
                    param: this.chooseType + "_" + _num
                });
            break;
            case "加倍":
                if(!this.chooseChipData){
                    return;
                }
                window["DD_LOG"].addWithMsg("dd_longhu7","龙虎加倍按钮")
                var _coin = window["net_ctr"].getPlayCoin();
                this.dropPer = this.dropPer*2;
                var _num = this.chooseChipData*2;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                window["net_ctr"].askMsg(3010, {
                    type:1,
                    param: this.chooseType + "_" + _num
                });
            break;

        }
    }
}
