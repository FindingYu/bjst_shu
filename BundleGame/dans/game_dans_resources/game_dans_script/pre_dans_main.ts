/**
 * 鱼虾蟹主界面
 */

import dansBaseComponent from "./dansBaseComponent";
import dansNodePool from "./dansNodePool";
import dansScrollViewCtr from "./dansScrollViewCtr";
import danstimeLabel from "./danstimeLabel";
import pre_dans_zld_item from "./pre_dans_zld_item";
import dans_jiangchi_scroll from "./dans_jiangchi_scroll";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_dans_main extends dansBaseComponent {
    chooseChip:cc.Node|null = null;
    chooseChipData:any = null;
    biggestInfo = [];
    seatInfo = [];
    chooseType = null;
    dropPer = 1;

    noFlushFlag = false;

    resultList = [];


    onLoad(): void {
        if(window["net_ctr"].IS_H5){
            this.getNode("close_btn").active = false
        }

        var _num = this.getMaxChip();
        this.chooseChipData = _num;

        // 创建一个重复放大缩小的动画
        let scaleUp = cc.tween()
            .to(0.5, { scale: 1.4 }, { easing: 'sineInOut' });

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

        // this.scheduleOnce(this.onLoadFirst,0.1)
    }
    onEnable(): void {
        this.setActive("star_flag", false);
        this.noFlushFlag = false;
        this.clearChipCount();
        this.registNetEvent();
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("flushGameCoin", this.flushGameCoin, this);
        cc.game.on("relogin", this.relogin, this);
        var _ctr = this.getCom("chip_list", dansScrollViewCtr)
        _ctr.dataList = [1000, 10000,50000, 100000, 1000000, 5000000];
        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:4
        });
        this.setString("my_name_lb", window["net_ctr"].getPlayNick());
        this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
        // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), this.getCom("my_head_img", cc.Sprite));
        if(window["net_ctr"].getPlayerVip() > 0){
            console.log("修改VIP头像框")
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang", cc.Sprite));
        }
        this.closeRewardFlag();
        this.getCom("all_in_btn", cc.Toggle).isChecked = false;
        cc.game["hall_ctr"].stopMusic();
        this.recoverMusic();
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

    onDisable(): void {
        this.setActive("star_flag", false);
        this.clearnAllChip()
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
            window["AssetsUtil"].playMusicBg("bgMusic1");
        }else{
            
        }
    }
    //关闭游戏音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("bgMusic1");
    }
    flushGameCoin(){
        if(this.noFlushFlag){
            console.log("不刷新");
            return;
        }
        if(this.noFlushFlag){
            this.scheduleOnce(function(){
                this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
                // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
            }.bind(this), 2.5);
        }else{
            console.log("刷新鱼虾蟹金币");
            this.setString("my_coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
            // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
        }
    }
    flushPlayCoin(playId:number, coin:number){
        let _node = this.getTarNodeByPlayId(playId);
        if(_node){
            let _gold_lb = _node.getChildByName("gold_lb");
            if(_gold_lb){
                if(this.noFlushFlag){
                    this.scheduleOnce(function(){
                        _gold_lb.getComponent(cc.Label).string =  "$" + window["Util"].simpleNum(coin);
                    }.bind(this), 2.5);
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
            playType:4
        });
    }
    hideDesk(){
        console.log("切换后台");
        this.clearnAllChip()
        this.clearChipCount();
        //离开房间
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
        cc.game.on(3011 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.on("relogin", this.showDesk, this);
        cc.game.on("flushPlayCoin", this.flushPlayCoin, this);
        cc.game.on(3007 + "", this.onbackroom, this);//退出房间
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off(3001 + "", this.emterRoom, this);//进入房间
        cc.game.off(3011 + "", this.gameMsg, this);//进入房间
        cc.game.off("relogin", this.showDesk, this);
        cc.game.off("flushPlayCoin", this.flushPlayCoin, this);
        cc.game.off(3007 + "", this.onbackroom, this);//退出房间
    }
    emterRoom(data:any){
        console.log("玩家进入房间 ");
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(3011, {
            type:0,
            param:""
        });
    }

    stopAllTweensInNode(node) {
        // 停止节点上的所有 tween 动画
        cc.Tween.stopAllByTarget(node);

        // 递归停止子节点上的 tween 动画
        node.children.forEach(child => {
            this.stopAllTweensInNode(child);
        });
    }

    clearnAllChip(){

        
        // this.node.stopAllActions()
        this.unscheduleAllCallbacks()
        this.clearnChipAn()
        this.getNode("gai_node").setPosition(cc.v2(0, 0)) 
        
    }

    clearnChipAn(){
        this.winchiplist = []
        var _chip_ac_node = this.getNode("chip_ac_node");
        this.stopAllTweensInNode(_chip_ac_node)
        for(let i in _chip_ac_node.children){
            let _node = _chip_ac_node.children[i];
            _node["isshou"] = false
            this.stopAllTweensInNode(_node)
            _node.stopAllActions()
            // _node.unscheduleAllCallbacks()
            _chip_ac_node.getComponent(dansNodePool).recoveryItem(_node);
        }
    }

    @property(cc.Node)
    luziItem:cc.Node = null
    //获取红色的数量
    getRedNum(list:any){
        var _num = 0;
        for(let i in list){
            let _msg = list[i];
            if(_msg == 1){
                _num++;
            }
        }
        return _num;
    }

    getResultTypeNum(data:any, type:number){
        var _num = 0;
        for(let i in data){
            let _msg = data[i];
            let _list = _msg.split("_");
            let _redNum = this.getRedNum(_list);
            switch(type){
                case 401://双
                    if(_redNum%2 == 0){
                        _num++;
                    }
                break;
                case 402://单
                    if(_redNum%2){
                        _num++;
                    }
                break;
                case 411://4白
                    if(_redNum == 0){
                        _num++;
                    }
                break;
                case 412://4红
                    if(_redNum == 4){
                        _num++;
                    }
                break;
                case 413://1红3白
                    if(_redNum == 1){
                        _num++;
                    }
                break;
                case 414://3红1白
                    if(_redNum == 3){
                        _num++;
                    }
                break;
            }
        }
        return _num;
    }

    createludanItem(data:any, index:number){
        let item = cc.instantiate(this.luziItem)
        item.getComponent(pre_dans_zld_item).flushItem(data, index)
        item.active = true
        this.getNode("luzilist").addChild(item)

        
    }

    
    //设置桌面路单
    setluzi(data:any){
        let _list = [401, 402];
        for(let i in _list){
            let _id = _list[i];
            
            this.setString("dsnumLabel_" + String(_id), this.getResultTypeNum(data, _id)+"");
        }

        this.getNode("luzilist").removeAllChildren()
        for (let index = data.length-24; index < data.length; index++) {
            let element = data[index];
            let list = element.split("_")

            this.createludanItem(list,index)



            
        }

        // this.getNode("luzilist").getComponent(dans_lu_kuang).updateLayout()
        
    }

    gameMsg(data:any){
        switch(data.type){
            case 0:
                this.getNode("jcnode").active = false
                this.setActive("action", false);
                        this.setActive("底盆", true);
                        this.setActive("倒计时", true);
                this.setActive("star_flag", false);
                this.iscandownsound = true
                this.clearnChipAn()
                this.winchiplist = []
                //刷新玩家列表
                this.playPlayList(data);
                //刷新房间信息
                this.flushRoomMsg(data);
                this.resultList = data.gameInfo.results;

                this.setluzi(data.gameInfo.results)
                this.getNode("jiangchi").opacity = 170
                this.getNode("jiangchi").getComponent(dans_jiangchi_scroll).setpool(Number(data.gameInfo.pool))
                // this.downDetal(data.detail)
                // if(data.gameInfo.stage == 1){
                    // 奖池滚动
                    this.getNode("jiangchi").getComponent(dans_jiangchi_scroll).startrunani()
                // }
            break;
            case 1:
                //押注
                this.resJoinBigLittle(data);
                // this.flushChipClickType();
            break;
            case 2:
                //获取记录

            break;
            case 3:
                // window["AssetsUtil"].playSound("begindown");
                //推送下一期
                this.clearnChipAn()
                this.noFlushFlag = false;
                this.setString("people_num_lb", data.playerNum);
                this.closeRewardFlag();
                this.clearChipCount();
                //刷新玩家列表
                this.playPlayList(data);
                //刷新房间信息
                this.flushRoomMsg(data);
                this.playStarAc();
                this.flushChipClickType();

                // 奖池滚动
                this.getNode("jiangchi").opacity = 170
                this.getNode("jiangchi").getComponent(dans_jiangchi_scroll).startrunani()
                this.getNode("jiangchi").getComponent(dans_jiangchi_scroll).setpool(Number(data.gameInfo.pool))
                
                
            break;
            case 4:
                //通知中奖
                var _rewards = data.rewards;
                this.scheduleOnce(function(){
                    this.playRewardAc(_rewards);
                }.bind(this), 3.4 + 2.5);
                this.getNode("jiangchi").opacity = 255
                this.getNode("winjc11").getComponent(cc.Label).string = window["Util"].numToRmb(0)
                let isjiangchi = false
                for (let index = 0; index < data.rewards.length; index++) {
                    let user = data.rewards[index];
                    
                    //总奖池
                    this.getNode("pollnumlb").getComponent(cc.Label).string = window["Util"].numToRmb(data.poolTool)
                    if(user.pool > 0){
                        isjiangchi = true
                    }
                    // this.setString(,)
                    if(user.playerId == window["net_ctr"].getPlayId()){
                        if(user.pool > 0){
                            //中奖金额
                            this.getNode("winjc11").getComponent(cc.Label).string = window["Util"].numToRmb(user.pool)
                        }
                    }

                    
                    
                }

                if(isjiangchi){
                    
                    this.getNode("pollnumlb").active = false
                    // this.playSpineAc(this.getNode("jcani"),"get",function(){
                    //     // this.getNode("jcnode").active = false
                    // }.bind(this),false)

                    this.scheduleOnce(function(){
                        this.getNode("pollnumlb").active = true
                    }.bind(this),4.5)

                    this.scheduleOnce(function(){
                        this.getNode("jcnode").active = true
                        this.getNode("winpool").getComponent(sp.Skeleton).setAnimation(0, "get", false);
                        // window["AssetsUtil"].playSound("jcwin");
                        // 设置动画完成监听器
                        this.getNode("winpool").getComponent(sp.Skeleton).setCompleteListener((entry: sp.spine.TrackEntry) => {
                            this.getNode("jcnode").active = false
                            this.getNode("jiangchi").getComponent(dans_jiangchi_scroll).setpool(Number(data.gameInfo.pool))
                        });

                        this.getNode("jiangchi").getComponent(dans_jiangchi_scroll).setpool(0)
                    }.bind(this),1.9)

                    
                }else
                {
                    this.getNode("jiangchi").getComponent(dans_jiangchi_scroll).setpool(Number(data.gameInfo.pool))
                }

                
                
            break;
            case 5:
                //开奖结果
                this.noFlushFlag = true;
                this.setActive("倒计时", false);
                this.resOpenReward(data);
                this.resultList = data.gameInfo.results;
                this.setluzi(data.gameInfo.results)
                this.getNode("jiangchi").opacity = 255
                // 奖池滚动
                this.getNode("jiangchi").getComponent(dans_jiangchi_scroll).stoprun(data.result.poolResult)
            break;
            case 7:
                //人数变化
                this.setString("people_num_lb", data.playerNum);
            break;
        }
    }

    updateusercoin(coin:number,playId:number){
        //左边
        var _left_playList = this.getNode("left_playList");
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
        var _right_playList = this.getNode("right_playList");
        for(let i in this.biggestInfo){
            let _msg = this.biggestInfo[i];
            if(_msg.player.playerId == playId){
                var _node = _right_playList.getChildByName("player_" + (Number(i)+1));
                if(_node){
                    _msg.gold = Number(_msg.gold) + Number(coin)
                    // console.log("玩家更新金币",_msg.gold,coin)
                    _node.getChildByName("gold_lb").getComponent(cc.Label).string = "$" + window["Util"].simpleNum(_msg.gold);
                    return;
                }
            }
        }
    }

    //中奖表现
    playRewardAc(rewards:any){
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
            let _playNode = this.getTarNodeByPlayId(_playId);
            if(!_playNode.getChildByName("wintouxiang")){
                _playNode.getChildByName("wintouxiang")
                continue;
            }
            if(_playId == window["net_ctr"].getPlayId()){
                window["AssetsUtil"].playSound("dans_win");
            }

            //下注刷新其他用户金币
            if(this.isAtSit(_playId) && _playId != window["net_ctr"].getPlayId()){
                this.updateusercoin(_money,_playId)
            }

            _playNode.getChildByName("wintouxiang").active = true;
            _playNode.getChildByName("show_coin_node").active = true;
            let _show_coin_lb = _playNode.getChildByName("show_coin_node").getChildByName("show_coin_lb");
            let mone = window["Util"].simpleNum2(_money)
            mone = mone.replace(".",",")
            _show_coin_lb.getComponent(cc.Label).string = "$" + mone;

            _show_coin_lb.active = true;
            // this.playMoveToAc(_show_coin_lb, cc.v2(0, 50), 80, function(){
            //     this.playWaitAc(_show_coin_lb, 0.2, function(){
            //        _show_coin_lb.active = false; 
            //     }.bind(this));
            // }.bind(this));
        }
    }
    //刷新玩家列表
    playPlayList(data:any){
        var _biggestInfo = data.biggestInfo;//三个最大玩家 (右)
        var _seatInfo = data.seatInfo;//四个最大玩家 （左）
        this.biggestInfo = _biggestInfo;
        this.seatInfo = _seatInfo;
        var _left_playList = this.getNode("left_playList");
        var _right_playList = this.getNode("right_playList");
        //左边
        for(let i in _left_playList.children){
            let _leftNode = _left_playList.children[i];
            _leftNode.getChildByName("wintouxiang").active = false;
            _leftNode.getChildByName("show_coin_node").active = false;
            let _msg = _seatInfo[i];
            if(_msg){
                _leftNode.getChildByName("nick_lb").getComponent(cc.Label).string = _msg.player.name;
                _leftNode.getChildByName("gold_lb").getComponent(cc.Label).string = "$" + window["Util"].simpleNum(_msg.gold);
                //加载头像
                window["AssetsUtil"].setSpriteFrame("head_" + _msg.player.icon, _leftNode.getChildByName("head_img").getComponent(cc.Sprite));
                // console.log("玩家VUP",_msg.player.vip)
                if(_msg.player.vip > 0){
                    console.log("修改VIP头像框")
                    window["AssetsUtil"].setSpriteFrame("V" + String(_msg.player.vip), _leftNode.getChildByName("头像框").getComponent(cc.Sprite));
                    // _leftNode.getChildByName("头像框").width = 140
                    // _leftNode.getChildByName("头像框").height = 140
                }else{
                    
                    window["AssetsUtil"].setSpriteFrame("touxiangkuang", _leftNode.getChildByName("头像框").getComponent(cc.Sprite));
                    // _leftNode.getChildByName("头像框").width = 101
                    // _leftNode.getChildByName("头像框").height = 101
                }
            }else{
                _leftNode.getChildByName("nick_lb").getComponent(cc.Label).string = "";
                _leftNode.getChildByName("gold_lb").getComponent(cc.Label).string = "";
                //加载头像
                _leftNode.getChildByName("head_img").getComponent(cc.Sprite).spriteFrame = null;
                window["AssetsUtil"].setSpriteFrame("touxiangkuang", _leftNode.getChildByName("头像框").getComponent(cc.Sprite));
                // _leftNode.getChildByName("头像框").width = 101
                // _leftNode.getChildByName("头像框").height = 101
            }
        }
        //右边
        for(let i in _right_playList.children){
            let _rightNode = _right_playList.children[i];
            _rightNode.getChildByName("wintouxiang").active = false;
            _rightNode.getChildByName("show_coin_node").active = false;
            let _msg = _biggestInfo[i];
            if(_msg){
                _rightNode.getChildByName("nick_lb").getComponent(cc.Label).string = _msg.player.name;
                _rightNode.getChildByName("gold_lb").getComponent(cc.Label).string = "$" + window["Util"].simpleNum(_msg.gold);
                //加载头像
                window["AssetsUtil"].setSpriteFrame("head_" + _msg.player.icon, _rightNode.getChildByName("head_img").getComponent(cc.Sprite));
                if(_msg.player.vip > 0){
                    console.log("修改VIP头像框")
                    window["AssetsUtil"].setSpriteFrame("V" + String(_msg.player.vip), _rightNode.getChildByName("头像框").getComponent(cc.Sprite));
                    // _rightNode.getChildByName("头像框").width = 140
                    // _rightNode.getChildByName("头像框").height = 140
                    // _rightNode.getChildByName("头像框").width = 108 
                    // _rightNode.getChildByName("头像框").height = 108
                    // _rightNode.getChildByName("头像框").setScale(0.8, 0.8, 1);
                }else{
                    // _rightNode.getChildByName("头像框").width = 101
                    // _rightNode.getChildByName("头像框").height = 101
                    window["AssetsUtil"].setSpriteFrame("touxiangkuang", _rightNode.getChildByName("头像框").getComponent(cc.Sprite));
                    // _rightNode.getChildByName("头像框").width = 101
                    // _rightNode.getChildByName("头像框").height = 101
                    // _rightNode.getChildByName("头像框").setScale(1, 1, 1);
                }
            }else{
                _rightNode.getChildByName("nick_lb").getComponent(cc.Label).string = "";
                _rightNode.getChildByName("gold_lb").getComponent(cc.Label).string = "";
                //加载头像
                _rightNode.getChildByName("head_img").getComponent(cc.Sprite).spriteFrame = null;

                window["AssetsUtil"].setSpriteFrame("touxiangkuang", _rightNode.getChildByName("头像框").getComponent(cc.Sprite));
                // _rightNode.getChildByName("头像框").width = 101
                //     _rightNode.getChildByName("头像框").height = 101
                // _rightNode.getChildByName("头像框").width = 101
                // _rightNode.getChildByName("头像框").height = 101
                // window["AssetsUtil"].setSpriteFrame("头像框", _rightNode.getChildByName("头像框").getComponent(cc.Sprite));
            }
        }
        this.getNode("my_head").getChildByName("wintouxiang").active = false;;
        this.getNode("my_head").getChildByName("show_coin_node").active = false;
    }
    //刷新房间信息
    flushRoomMsg(data:any){
        this.setString("all_coin_lb", "$" + window["Util"].numToRmb(data.gameInfo.pool));
        this.setString("game_id_lb", "#" + data.gameInfo.period);//期数
        var _detail = data.betInfo;
        this.reduceChip(_detail,data.selfBet);
        //游戏开始时间
        var _OpenTime = data.gameInfo.forbidTime;//开奖时间
        var _EndTime = data.gameInfo.endTime;//结束时间
        var _curTime = new Date().getTime() + window["net_ctr"].getSystemOffsetMs();
        console.log("结束时间 ", (_EndTime - _curTime));
        if(_curTime >= _OpenTime){
            //已经开奖
            this.setActive("倒计时", false);
        }else{
            //投注中
            if(data.type == 0){
                //投注中
                this.setActive("倒计时", true);
            }
            this.getCom("down_time_lb", danstimeLabel).starDownTime(Math.floor((_OpenTime - _curTime)/1000), function(){
                // this.setActive("wait_lb", true);
                // this.setActive("down_time_lb", false);
                this.noFlushFlag = true;
            }.bind(this), 1);
        }
    }

    downDetal(detailList:any){
        for(let i in detailList){
            let _msg = detailList[i];
            let _type = _msg.betType;
            let _num = _msg.money.toNumber();
            let _playerId = _msg.playerId;


            // let _tarNode = this.getNode(_betType);
            // let _endPos = this.nodeSpacePosToNodeSpacePos(_tarNode, this.getNode("chip_ac_node"));
            var _chipList = this.cliptChipList(_num);
            console.log("chounma  ====",_chipList)
            for(let i in _chipList){
                var _starNode = this.getNode("people_btn");
                if(_playerId == window["net_ctr"].getPlayId()){
                    //自己的投注
                    _starNode = this.getNode("my_head");
                }else{
                    //别人的投注
                    _starNode = this.getTarNodeByPlayId(_playerId);
                }
                this.playAnimationAc(_starNode, "drop_ac");
                var _starPos = this.nodeSpacePosToNodeSpacePos(_starNode, this.getNode("chip_ac_node"));
                let _tarNode = this.getNode(_type);


                let _endPos = this.nodeSpacePosToNodeSpacePos(_tarNode, this.getNode("chip_ac_node"));
                this.playDropChip1(_starPos, _endPos, _num-0, _playerId, _type);
            }
        }
    }
    //还原筹码
    reduceChip(detailList:any,selfList:any){
        var _count1 = 0;
        var _count2 = 0;
        var _count3 = 0;
        var _count4 = 0;
        var _count5 = 0;
        var _count6 = 0;

        var _playerNum1 = 0;
        var _playerNum2 = 0;
        var _playerNum3 = 0;
        var _playerNum4 = 0;
        var _playerNum5 = 0;
        var _playerNum6 = 0;

        for(let i in detailList){
            let _msg = detailList[i];
            let _betType = _msg.type;
            let _money = _msg.value.toNumber();
            let _playerNum = _msg.playerNum;
            let _playId = _msg.playerId;


            // let _tarNode = this.getNode(_betType);
            // let _endPos = this.nodeSpacePosToNodeSpacePos(_tarNode, this.getNode("chip_ac_node"));
            // var _chipList = this.cliptChipList(_money);
            // for(let i in _chipList){
            //     let _chipNum = _chipList[i];
            //     let _item = this.getCom("chip_ac_node", dansNodePool).getItem();
            //     let _pos = cc.v2(_endPos.x, _endPos.y);
            //     _pos.x += window["Util"].symbolRandomNum(0, 60);
            //     _pos.y += window["Util"].symbolRandomNum(0, 30);
            //     _item.parent = this.getNode("chip_ac_node");
            //     _item.zIndex = 1;
            //     _item.setPosition(_pos);
            //     _item["playId"] = _playId;
            //     _item["num"] = _chipNum;
            //     _item["betType"] = _betType;
            //     _item["isshou"] = false;
            //     window["AssetsUtil"].loadBundleImg("game_yxx_resources", "yxx_chip__" + this.getChipIdByNum(_chipNum), _item.getComponent(cc.Sprite));
            // }



            //
            switch(_betType){
                case 401:
                    _count1 += _money;
                    _playerNum1 += _playerNum;
                break;
                case 402:
                    _count2 += _money;
                    _playerNum2 += _playerNum;
                break;
                case 411:
                    _count3 += _money;
                    _playerNum3 += _playerNum;
                break;
                case 412:
                    _count4 += _money;
                    _playerNum4 += _playerNum;
                break;
                case 413:
                    _count5 += _money;
                    _playerNum5 += _playerNum;
                break;
                case 414:
                    _count6 += _money;
                    _playerNum6 += _playerNum;
                break;
            }
        }
        _count1?this.getNode("401").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count1):"";
        _count2?this.getNode("402").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count2):"";
        _count3?this.getNode("411").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count3):"";
        _count4?this.getNode("412").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count4):"";
        _count5?this.getNode("413").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count5):"";
        _count6?this.getNode("414").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count6):"";


        var _self_count1 = 0;
        var _self_count2 = 0;
        var _self_count3 = 0;
        var _self_count4 = 0;
        var _self_count5 = 0;
        var _self_count6 = 0;
        for(let i in selfList){
            let _msg = selfList[i];
            switch(_msg.type){
                case 401:
                    _self_count1 += _msg.value.toNumber();
                break;
                case 402:
                    _self_count2 += _msg.value.toNumber();
                break;
                case 411:
                    _self_count3 += _msg.value.toNumber();
                break;
                case 412:
                    _self_count4 += _msg.value.toNumber();
                break;
                case 413:
                    _self_count5 += _msg.value.toNumber();
                break;
                case 414:
                    _self_count6 += _msg.value.toNumber();
                break;
            }
        }


        if (_self_count1 > 0)
        {
            this.getNode("401").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_self_count1);
        }
        if (_self_count2 > 0)
        {
            this.getNode("402").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_self_count2);
        }
        if (_self_count3 > 0)
        {
            this.getNode("411").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_self_count3);
        }
        if (_self_count4 > 0)
        {
            this.getNode("412").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_self_count4);
        }
        if (_self_count5 > 0)
        {
            this.getNode("413").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_self_count5);
        }
        if (_self_count6 > 0)
        {
            this.getNode("414").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_self_count6);
        }
    }
    //获取玩家id对应的节点
    getTarNodeByPlayId(playId:number){
        if(playId == window["net_ctr"].getPlayId()){
            return this.getNode("my_head");
        }

        //左边
        var _left_playList = this.getNode("left_playList");
        for(let i in this.seatInfo){
            let _msg = this.seatInfo[i];
            if(_msg.player.playerId == playId){
                var _node = _left_playList.getChildByName("player_" + (Number(i)+1));
                if(_node){
                    return _node;
                }
            }
        }
        //右边
        var _right_playList = this.getNode("right_playList");
        for(let i in this.biggestInfo){
            let _msg = this.biggestInfo[i];
            if(_msg.player.playerId == playId){
                var _node = _right_playList.getChildByName("player_" + (Number(i)+1));
                if(_node){
                    return _node;
                }
            }
        }

        
        return this.getNode("people_btn");
    }
    //播放一个筹码投掷动作
    playDropChip(starPos:cc.Vec2, endPos:cc.Vec2, num:number = 1000, playId:number = 0, betType:number = 0){
        var _chipList = this.cliptChipList(num);
        for(let i in _chipList){
            let _chipNum = _chipList[i];
            let _item = this.getCom("chip_ac_node", dansNodePool).getItem();
            let _pos = cc.v2(endPos.x, endPos.y);
            _item.parent = this.getNode("chip_ac_node");
            _item.zIndex = 1;
            _item.setPosition(starPos);
            _item["playId"] = playId;
            _item["num"] = num;
            _item["betType"] = betType;
            _item["isshou"] = false;
            window["AssetsUtil"].loadBundleImg("game_dans_resources", "chip__" + this.getChipIdByNum(_chipNum), _item.getComponent(cc.Sprite));
            let _dt = 0.4 + window["Util"].symbolRandomNum(10, 20)/200;
            _pos.x += window["Util"].symbolRandomNum(0, 60);
            _pos.y += window["Util"].symbolRandomNum(0, 30);
            if(betType == 204 || betType == 206){
                _pos.y -= 10;
            }
            this.scheduleOnce(function(){
                _item.active = true;
                this.playJumpAcByHeight(_item, _pos, function(){
                    // this.scheduleOnce(function(){
                    //     this.getCom("chip_ac_node", dansNodePool).recoveryItem(_item);
                    // }.bind(this), 0.1);
                }.bind(this), _dt, 50);
            }.bind(this), window["Util"].symbolRandomNum(10, 20)/200);
            
        }
    }

    //播放一个筹码投掷动作
    playDropChip1(starPos:cc.Vec2, endPos:cc.Vec2, num:number = 1000, playId:number = 0, betType:number = 0){
        var _chipList = this.cliptChipList(num);
        for(let i in _chipList){
            let _chipNum = _chipList[i];
            let _item = this.getCom("chip_ac_node", dansNodePool).getItem();
            let _pos = cc.v2(endPos.x, endPos.y);
            _item.parent = this.getNode("chip_ac_node");
            _item.zIndex = 1;
            _item.setPosition(starPos);
            _item["playId"] = playId;
            _item["num"] = num;
            _item["betType"] = betType;
            _item["isshou"] = false;
            window["AssetsUtil"].loadBundleImg("game_dans_resources", "chip__" + this.getChipIdByNum(_chipNum), _item.getComponent(cc.Sprite));
            let _dt = 0.4 + window["Util"].symbolRandomNum(10, 20)/200;
            _pos.x += window["Util"].symbolRandomNum(0, 60);
            _pos.y += window["Util"].symbolRandomNum(0, 30);
            if(betType == 204 || betType == 206){
                _pos.y -= 10;
            }
            _item.active = true;
            _item.setPosition(_pos)
            // this.scheduleOnce(function(){
                
            //     this.playJumpAcByHeight(_item, _pos, function(){
            //         // this.scheduleOnce(function(){
            //         //     this.getCom("chip_ac_node", dansNodePool).recoveryItem(_item);
            //         // }.bind(this), 0.1);
            //     }.bind(this), _dt, 50);
            // }.bind(this), window["Util"].symbolRandomNum(10, 20)/200);
            
        }
    }

    clearChipCount(){
        var _chip_ac_node = this.getNode("chip_ac_node");
        while(_chip_ac_node.children.length){
            _chip_ac_node.getComponent(dansNodePool).recoveryItem(_chip_ac_node.children[0]);
            console.log("回收筹码");
        }
        this.getNode("401").getChildByName("coin_lb").getComponent(cc.Label).string = "";
        this.getNode("402").getChildByName("coin_lb").getComponent(cc.Label).string = "";
        this.getNode("411").getChildByName("coin_lb").getComponent(cc.Label).string = "";
        this.getNode("412").getChildByName("coin_lb").getComponent(cc.Label).string = "";
        this.getNode("413").getChildByName("coin_lb").getComponent(cc.Label).string = "";
        this.getNode("414").getChildByName("coin_lb").getComponent(cc.Label).string = "";

        this.getNode("401").getChildByName("num_lb").getComponent(cc.Label).string = "";
        this.getNode("402").getChildByName("num_lb").getComponent(cc.Label).string = "";
        this.getNode("411").getChildByName("num_lb").getComponent(cc.Label).string = "";
        this.getNode("412").getChildByName("num_lb").getComponent(cc.Label).string = "";
        this.getNode("413").getChildByName("num_lb").getComponent(cc.Label).string = "";
        this.getNode("414").getChildByName("num_lb").getComponent(cc.Label).string = "";
    }

    iscandownsound = true
    //投掷回复
    resJoinBigLittle(data:any){
        // console.log("投掷回复");

        if(this.iscandownsound){
            window["AssetsUtil"].playSound("dans_bet");
            this.iscandownsound = false
            this.scheduleOnce(function(){
                this.iscandownsound = true
            }.bind(this),0.3)
        }

        var _playerId = data.playerId;
        var _starNode = this.getNode("people_btn");
        if(_playerId == window["net_ctr"].getPlayId()){
            //自己的投注
            _starNode = this.getNode("my_head");
            window["AssetsUtil"].playSound("dans_bet");
        }else{
            //别人的投注
            _starNode = this.getTarNodeByPlayId(_playerId);
        }
        this.playAnimationAc(_starNode, "drop_ac");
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
        this.playDropChip(_starPos, _endPos, _num-0, _playerId, _type);
        var _betInfo = data.betInfo;
        var _count1 = 0;
        var _count2 = 0;
        var _count3 = 0;
        var _count4 = 0;
        var _count5 = 0;
        var _count6 = 0;
        //
        var _playerNum1 = 0;
        var _playerNum2 = 0;
        var _playerNum3 = 0;
        var _playerNum4 = 0;
        var _playerNum5 = 0;
        var _playerNum6 = 0;
        for(let i in _betInfo){
            let _msg = _betInfo[i];
            switch(_msg.type){
                case 401:
                    _count1 += _msg.value.toNumber();
                    // _playerNum1 += _msg.playerNum;
                break;
                case 402:
                    _count2 += _msg.value.toNumber();
                    // _playerNum2 += _msg.playerNum;
                break;
                case 411:
                    _count3 += _msg.value.toNumber();
                    // _playerNum3 += _msg.playerNum;
                break;
                case 412:
                    _count4 += _msg.value.toNumber();
                    // _playerNum4 += _msg.playerNum;
                break;
                case 413:
                    _count5 += _msg.value.toNumber();
                    // _playerNum5 += _msg.playerNum;
                break;
                case 414:
                    _count6 += _msg.value.toNumber();
                    // _playerNum6 += _msg.playerNum;
                break;
            }
        }
        this.getNode("401").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count1);
        this.getNode("402").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count2);
        this.getNode("411").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count3);
        this.getNode("412").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count4);
        this.getNode("413").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count5);
        this.getNode("414").getChildByName("coin_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_count6);


        
        // 自己下注
        var _selfInfo = data.selfBet;
        var _selfcoin1 = 0;
        var _selfcoin2 = 0;
        var _selfcoin3 = 0;
        var _selfcoin4 = 0;
        var _selfcoin5 = 0;
        var _selfcoin6 = 0;
        for(let i in _selfInfo){
            let _msg = _selfInfo[i];
            switch(_msg.type){
                case 401:
                    _selfcoin1 += _msg.value.toNumber();
                    // _playerNum1 += _msg.playerNum;
                break;
                case 402:
                    _selfcoin2 += _msg.value.toNumber();
                    // _playerNum2 += _msg.playerNum;
                break;
                case 411:
                    _selfcoin3 += _msg.value.toNumber();
                    // _playerNum3 += _msg.playerNum;
                break;
                case 412:
                    _selfcoin4 += _msg.value.toNumber();
                    // _playerNum4 += _msg.playerNum;
                break;
                case 413:
                    _selfcoin5 += _msg.value.toNumber();
                    // _playerNum5 += _msg.playerNum;
                break;
                case 414:
                    _selfcoin6 += _msg.value.toNumber();
                    // _playerNum6 += _msg.playerNum;
                break;
            }
        }

        if (_selfcoin1 > 0)
        {
            this.getNode("401").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_selfcoin1);
        }
        if (_selfcoin2 > 0)
        {
            this.getNode("402").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_selfcoin2);
        }
        if (_selfcoin3 > 0)
        {
            this.getNode("411").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_selfcoin3);
        }
        if (_selfcoin4 > 0)
        {
            this.getNode("412").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_selfcoin4);
        }
        if (_selfcoin5 > 0)
        {
            this.getNode("413").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_selfcoin5);
        }
        if (_selfcoin6 > 0)
        {
            this.getNode("414").getChildByName("num_lb").getComponent(cc.Label).string = window["Util"].simpleNum(_selfcoin6);
        }
        
        
        
        
    }
    //播放准备开始动作
    playStarAc(){
        this.playMoveToAc(this.getNode("gai_node"), cc.v2(0, 0), 400, function(){
            this.setActive("action", true);
            this.setActive("底盆", false);
            this.setActive("倒计时", false);
            window["AssetsUtil"].playSound("dans_dice");
            this.playMoveToAc(this.getNode("sz_node"), cc.v2(0, 50), 300);
            this.playSpineAc(this.getNode("action"), "animation", null, false);
            this.scheduleOnce(function(){
                this.playSpineAc(this.getNode("action"), "animation", function(){
                    this.playMoveToAc(this.getNode("sz_node"), cc.v2(0, 0), 300, function(){
                        this.setActive("action", false);
                        this.setActive("底盆", true);
                        this.setActive("倒计时", true);
                        //举手动作
                        this.playSpineAc(this.getNode("heguang"), "jushou", null, false);
                        this.setActive("star_flag", true);
                        this.scheduleOnce(function(){
                            this.setActive("star_flag", false);
                        }.bind(this), 2);
                        window["AssetsUtil"].playSound("begindown");
                        this.scheduleOnce(function(){
                            this.playSpineAc(this.getNode("heguang"), "zhayan", null, true);
                        }.bind(this), 1);
                    }.bind(this));
                    
                }.bind(this), false);
            }.bind(this), 0.5);
        }.bind(this));
        
    }
    //开奖
    resOpenReward(data:any){
        window["AssetsUtil"].playSound("enddown");
        this.winchiplist = []
        this.chooseType = null;
        //筛子点数
        var _list = data.result.curResult.split("_");
        var _num1 = _list[0]-0;
        var _num2 = _list[1]-0;
        var _num3 = _list[2]-0;
        var _num4 = _list[3]-0;
        window["AssetsUtil"].loadBundleImg("game_dans_resources", "sz_" + _num1, this.getCom("sz_1", cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_dans_resources", "sz_" + _num2, this.getCom("sz_2", cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_dans_resources", "sz_" + _num3, this.getCom("sz_3", cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_dans_resources", "sz_" + _num4, this.getCom("sz_4", cc.Sprite));
        // this.playMoveToAc(this.getNode("gai_node"), cc.v2(0, 400), 400);


        this.playMoveToAc(this.getNode("gai_node"), cc.v2(0, 70), 45,function(){
            this.scheduleOnce(function(){
                this.playMoveToAc(this.getNode("gai_node"), cc.v2(0, 500), 600);
            }.bind(this),0.2)
        }.bind(this));

        let delay = 1.2
        // window["AssetsUtil"].playSound("dans_dice");
        //筹码动作
        // var _betTypeId = data.result.betTypeId;//中奖的位置
        // this.showRewardFlag(_betTypeId);//显示中奖区域特效

        // this.scheduleOnce(function(){
        //     this.noFlushFlag = false;
        //     this.flushGameCoin();
        // }.bind(this), 2.5);


        //筹码动作
        this.scheduleOnce(function(){
            //筹码回收
            var _betTypeId = data.result.betTypeId;//中奖的位置
            this.showRewardFlag(_betTypeId);//显示中奖区域特效
            this.scheduleOnce(function(){
                this.deleEmptyChip(_betTypeId);//回收没中奖筹码
                this.playWinChipAc(data);//中奖筹码
            }.bind(this), 0.2 + delay);
            // this.scheduleOnce(function(){
                
            // }.bind(this), 0.2);
        }.bind(this), 1 + delay);

        this.scheduleOnce(function(){
            this.noFlushFlag = false;
            this.flushGameCoin();
        }.bind(this), 4.5 + delay + 0.4);


    }

    //回收没有中将的筹码
    deleEmptyChip(betTypeList:Array<number>){
        var _chip_ac_node = this.getNode("chip_ac_node");
        var _list = [];//需要回收的筹码
        /**
         * { 
         *      type:{
         *              num1:[pos1, pos2], 
         *              num2:[pos1, pos2], 
         *            } 
         * }
         */
        //
        var _posList = {};//
        for(let i in _chip_ac_node.children){
            let _node = _chip_ac_node.children[i];
            let _betType = _node["betType"]-0;
            let _num = _node["num"]-0;
            if(betTypeList.indexOf(_betType) < 0){
                _node["isshou"] = true
                //没中奖，回收
                _list.push(_node);
                if(!_posList[_betType]){
                    _posList[_betType] = {};
                }
                if(_posList[_betType][_num]){
                    var _len = _posList[_betType][_num].length;
                    var _starPosX = _posList[_betType][_num][0].pos.x;
                    var _starPosY = _posList[_betType][_num][0].pos.y;
                    var _pos = cc.v2(_starPosX, _starPosY + _len*2);
                    //
                    _posList[_betType][_num].push({node: _node, pos: _pos});
                }else{
                    _posList[_betType][_num] = [];
                    var _pos = cc.v2(_node.x, _node.y);
                    //
                    _posList[_betType][_num].push({node: _node, pos: _pos});
                }
            }
            else{
                _node["isshou"] = false
            }
        }
        //筹码叠起来    
        for(let i in _posList){
            let _msgList = _posList[i];
            for(let j in _msgList){
                let _msg = _msgList[j];
                for(let k in _msg){
                    let _pos = _msg[k].pos;
                    let _node = _msg[k].node;
                    if(Number(k) >= 20){
                        _node.active = false;
                    }else{
                        this.playMoveToAc(_node, _pos, 1000);
                        _node.zIndex = (-_msg[0].pos.y * 10000 + _msg[0].pos.x * 100) + k;
                    }
                    
                }
            }
        }
        // this.scheduleOnce(function(){
        //     //回收
        //     var _tarNode = this.getNode("heguang");
        //     while(_list.length){
        //         let _acNode = _list.shift();
        //         _acNode.zIndex = 1;
        //         if(_acNode.active){
        //             this.moveToNode(_tarNode, _acNode, function(){
        //                 _acNode.zIndex = 0;
        //                 _chip_ac_node.getComponent(yxxNodePool).recoveryItem(_acNode); 
        //             }.bind(this), 1000 + window["Util"].symbolRandomNum(20,100))
        //         }else{
        //             _acNode.active = true;
        //             _acNode.zIndex = 0;
        //             _chip_ac_node.getComponent(yxxNodePool).recoveryItem(_acNode); 
        //         }
                
        //     }
        // }.bind(this), 2.1);
        
    }

    //中奖区域 回收筹码
    playWinChipAc1(){
        var _chip_ac_node = this.getNode("chip_ac_node");
        var coindiv = {}
        var _tarNode = this.getNode("heguang");
        window["AssetsUtil"].playSound("coinfly");
        for (let j = _chip_ac_node.children.length - 1; j >= 0; j--){
            let _acNode = _chip_ac_node.children[j];
            _acNode.active = true
            let _endNode = this.getTarNodeByPlayId(_acNode["playId"]);
            let issit = this.isAtSit(_acNode["playId"])
            let userid = _acNode["playId"]
            if(coindiv[userid]){
                coindiv[userid] = coindiv[userid] + 1
                // console.log("又多一个筹码",coindiv[userid],userid)
            }
            else{
                coindiv[userid] = 1
            }
            
            if(issit){
                // if(_acNode["isshou"]){
                //     this.moveToNode(_tarNode, _acNode, function(){
                //         _acNode.zIndex = 0;
                //         _chip_ac_node.getComponent(yxxNodePool).recoveryItem(_acNode); 
                //     }.bind(this), 1000 + window["Util"].symbolRandomNum(20,100))
                // }
                // else{
                    this.scheduleOnce(function(){
                        _acNode.zIndex = coindiv[userid];
                        this.moveToNode(_endNode, _acNode, function(){
                            _acNode.zIndex = 0;
                            _chip_ac_node.getComponent(dansNodePool).recoveryItem(_acNode); 
                        }.bind(this), 600)
                        // 400 + window["Util"].symbolRandomNum(20,100)
                    }.bind(this), coindiv[userid]*0.02);
                // }
                
            }else{
                // if(_acNode["isshou"]){
                //     this.moveToNode(_tarNode, _acNode, function(){
                //         _acNode.zIndex = 0;
                //         _chip_ac_node.getComponent(yxxNodePool).recoveryItem(_acNode); 
                //     }.bind(this), 1000 + window["Util"].symbolRandomNum(20,100))
                // }else{
                    _acNode.zIndex = coindiv[userid];
                    this.moveToNode(_endNode, _acNode, function(){
                        _acNode.zIndex = 0;
                        _chip_ac_node.getComponent(dansNodePool).recoveryItem(_acNode); 
                    }.bind(this), 1000 + window["Util"].symbolRandomNum(20,100))
                // }
                
            }

            
            
            
        }
    }

    winchiplist = []
    //中奖区域 回收筹码
    playWinChipAc(data:any){
        var _chip_ac_node = this.getNode("chip_ac_node");
        
        var coindiv = {}
        window["AssetsUtil"].playSound("coinfly");
        for(let j in _chip_ac_node.children){
            let _acNode = _chip_ac_node.children[j];
            if(!_acNode["isshou"]){
                _acNode.active = true
                let _endNode = this.getTarNodeByPlayId1(_acNode["playId"],false);
                if(_endNode){
                    let userid = _acNode["playId"]
                    if(coindiv[userid]){
                        coindiv[userid] = coindiv[userid] + 1
                        // console.log("又多一个筹码",coindiv[userid],userid)
                    }
                    else{
                        coindiv[userid] = 1
                    }
                    _acNode.zIndex = coindiv[userid];
                    this.winchiplist.push(_acNode)
                    _acNode.active = true
                    this.moveToNodechip(_endNode, _acNode, function(){
                        // _acNode.zIndex = 0;
                        // _chip_ac_node.getComponent(yxxNodePool).recoveryItem(_acNode); 
                        
                    }.bind(this), 1600,coindiv[userid])
                }
            }
            
            
        }

        //荷官发放筹码
        this.scheduleOnce(function(){
            this.copeWinChip()
        }.bind(this), 0.5);
        
        // 筹码飞到身上
        this.scheduleOnce(function(){

            this.playWinChipAc1()
        }.bind(this), 2.1);
        
    }

    //获取玩家id对应的节点
    isAtSit(playId:number){
        if(playId == window["net_ctr"].getPlayId()){
            return true;
        }

        //左边
        var _left_playList = this.getNode("left_playList");
        for(let i in this.seatInfo){
            let _msg = this.seatInfo[i];
            if(_msg.player.playerId == playId){
                var _node = _left_playList.getChildByName("player_" + (Number(i)+1));
                if(_node){
                    return true;
                }
            }
        }
        //右边
        var _right_playList = this.getNode("right_playList");
        for(let i in this.biggestInfo){
            let _msg = this.biggestInfo[i];
            if(_msg.player.playerId == playId){
                var _node = _right_playList.getChildByName("player_" + (Number(i)+1));
                if(_node){
                    return true;
                }
            }
        }

        
        return false;
    }

    //移动到节点 筹码叠加
    moveToNodechip(tarNode: cc.Node, acNode: cc.Node | null = null, callFunc: any = null, speed: number = 10, index:number) {
        if (!tarNode) {
            if (callFunc) {
                callFunc();
            }
            return;
        }
        if (!tarNode.isValid) {
            if (callFunc) {
                callFunc();
            }
            return;
        }
        if(!acNode){
            if (callFunc) {
                callFunc();
            }
            return
        }

        
        var _tarWorldPos = tarNode.parent.convertToWorldSpaceAR(tarNode.getPosition());//世界坐标
        var _tarSpacePos = acNode.parent.convertToNodeSpaceAR(_tarWorldPos);//本地坐标
        _tarSpacePos.y = _tarSpacePos.y + index*3
        this.playMoveToAc(acNode, _tarSpacePos, speed, callFunc);
    }

    //复制创建荷官赔付筹码
    copeWinChip(){
        var _chip_ac_node = this.getNode("chip_ac_node");
        let newlist = []
        var coindiv = {}

        for (let index = 0; index < this.winchiplist.length; index++) {
            let coinnode = this.winchiplist[index];
            let newNode = cc.instantiate(coinnode);
            _chip_ac_node.addChild(newNode)
            
            newNode.setPosition(0,206 + index*3)

            if(index > 50){
                newNode.setPosition(0,206 + 50*3)
            }

            newNode["playId"] = coinnode["playId"]

            newlist.push(newNode)
        }

        this.scheduleOnce(function(){

            

            window["AssetsUtil"].playSound("coinfly");
            for (let index = 0; index < newlist.length; index++) {
                let newNode = newlist[index];
                let _endNode = this.getTarNodeByPlayId1(newNode["playId"],true);
                if(_endNode){

                    let userid = newNode["playId"]
                    if(coindiv[userid]){
                        coindiv[userid] = coindiv[userid] + 1
                        // console.log("又多一个筹码",coindiv[userid],userid)
                    }
                    else{
                        coindiv[userid] = 1
                    }

                    newNode.zIndex = coindiv[userid];
                    this.winchiplist.push(newNode)
                    this.moveToNodechip(_endNode, newNode, function(){
                        // newNode.zIndex = 0;
                        // _chip_ac_node.getComponent(yxxNodePool).recoveryItem(newNode); 
                    }.bind(this), 1600,coindiv[userid])
                }
            }


            //荷官赢钱
            var _tarNode = this.getNode("heguang");
            for(let j in _chip_ac_node.children){
                let _acNode = _chip_ac_node.children[j];
                if(_acNode["isshou"]){
                    this.moveToNode(_tarNode, _acNode, function(){
                        _acNode.zIndex = 0;
                        _chip_ac_node.getComponent(dansNodePool).recoveryItem(_acNode); 
                    }.bind(this), 1000 + window["Util"].symbolRandomNum(20,100))
                }
                
            }


        }.bind(this), 0.5);
    }

    //获取玩家id对应的节点
    getTarNodeByPlayId1(playId:number,isheguan?:boolean){
        let str = "winnode"
        let selfstr = "mywinnode"
        if(isheguan){
            str = "winnode1"
            selfstr = "mywinnode1"
        }

        if(playId == window["net_ctr"].getPlayId()){
            console.log("我的筹码")
            return this.getNode(selfstr);
        }

        //左边
        var _left_playList = this.getNode("left_playList");
        
        for(let i in this.seatInfo){
            let _msg = this.seatInfo[i];
            if(_msg.player.playerId == playId){
                var _node = _left_playList.getChildByName("player_" + (Number(i)+1));
                var node1 = _node.getChildByName(str)
                console.log("左边用户的筹码111111")
                if(node1){
                    console.log("左边用户的筹码")
                    return node1;
                }
            }
        }
        //右边
        var _right_playList = this.getNode("right_playList");
        for(let i in this.biggestInfo){
            let _msg = this.biggestInfo[i];
            if(_msg.player.playerId == playId){
                var _node = _right_playList.getChildByName("player_" + (Number(i)+1));
                var node1 = _node.getChildByName(str)
                console.log("右边用户的筹码222222")
                if(node1){

                    console.log("右边用户的筹码")
                    return node1;
                }
            }
        }

        
        return null;
    }

    //关闭投注区域的中奖特效
    closeRewardFlag(){
        var _send_view = this.getNode("send_view");
        for(let i in _send_view.children){
            let _node = _send_view.children[i];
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
    //获取筹码值对应的图片id
    getChipIdByNum(num:number){
        switch(num){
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
            case 5000000:
                return 8;
            break;
        }
        return 1;
    }
    //刷新筹码的可点击状态
    flushChipClickType(){
        // var _chip_list = this.getNode("chip_list");
        // var _coin = window["net_ctr"].getPlayCoin();//金币
        // for(let i in _chip_list.children){
        //     let _node = _chip_list.children[i];
        //     if(_node.active){
        //         let _data = this.getCom("chip_list", dansScrollViewCtr).getDataByUuid(_node.uuid);
        //         if(_coin >= _data){
        //             //可选中
        //             _node.getComponent(cc.Toggle).interactable = true;
        //         }else{
        //             _node.getComponent(cc.Toggle).interactable = false;
        //         }
        //     }
        // }
    }
    //刷新筹码
    flushChipItem(item:cc.Node, data:any, index:number){
        console.log("刷新筹码 ");
        window["AssetsUtil"].loadBundleImg("game_dans_resources", "chip_" + this.getChipIdByNum(data), item.getChildByName("chip_bg_img").getComponent(cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_dans_resources", "chip_" + this.getChipIdByNum(data), item.getChildByName("checkmark").getComponent(cc.Sprite));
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
        var _list = [1000, 10000,50000, 100000, 1000000, 5000000];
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
    cliptChipList1(chipNum:number){
        var _list = [1000, 10000,50000, 100000, 1000000, 5000000];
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
    //拆分筹码数组
    cliptChipList(chipNum:number){
        // var _list = [1000, 10000,50000, 100000, 1000000, 5000000];
        // _list = _list.reverse();
        // var _clipList = [];
        // while(chipNum >= 1000){
        //     for(let i in _list){
        //         let _num = _list[i];
        //         if(_num <= chipNum){
        //             _clipList.push(_num);
        //             chipNum -= _num;
        //         }
        //     }
        // }

        var _list = [1000, 10000, 50000,100000, 1000000, 5000000];
        _list = _list.reverse();
        var _clipList = [];
        while(chipNum >= 1000){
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
    onClickSend(event:cc.Event, data:string){
        if(this.noFlushFlag){
            console.log("投注时间结束");
            return;
        }
        var _num = 0;
        var _dropType = event.target.name;
        var _coin = window["net_ctr"].getPlayCoin();
        if(this.getCom("all_in_btn", cc.Toggle).isChecked){
            window["DD_LOG"].addWithMsg("dd_dans9","单双全压按钮");
            //全压
            window["net_ctr"].askMsg(3011, {
                type:1,
                param: _dropType + "_" + _coin
            });
        }else{
            if(this.chooseChipData){
                this.chooseType = _dropType;
                this.dropPer = 1;
                _num = this.chooseChipData;
            }else{
                window["public_ctr"].showFloatTip("请选择筹码");
                return;
            }
            
            if(_num > _coin){
                window["public_ctr"].showFloatTip("金币不足");
                return;
            }
            window["net_ctr"].askMsg(3011, {
                type:1,
                param: _dropType + "_" + _num
            });
        }
        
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
            this.chooseChipData = this.getCom("chip_list", dansScrollViewCtr).getDataByUuid(_node.uuid);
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

    onbackroom(data:any){
        //退出房间
        if(data.playerId == window["net_ctr"].getPlayId()){
            window["net_ctr"].setRoomId(-1);
            window["AssetsUtil"].hideBundleUi("pre_dans_his");
            window["AssetsUtil"].hideBundleUi("pre_dans_luzi");
            window["AssetsUtil"].hideBundleUi("pre_dans_rank");
            window["AssetsUtil"].hideBundleUi("pre_dans_rule");
            window["AssetsUtil"].hideBundleUi("pre_dans_main");
        }
    }

    onLoadFirst(){
        window["AssetsUtil"].loadBundlePrefab("game_dans_resources", "pre_dans_rule",function(){
            window["AssetsUtil"].hideBundleUi("pre_dans_rule");
        }.bind(this));

        window["AssetsUtil"].loadBundlePrefab("game_dans_resources", "pre_dans_his",function(){
            window["AssetsUtil"].hideBundleUi("pre_dans_his");
        }.bind(this));

        window["AssetsUtil"].loadBundlePrefab("game_dans_resources", "pre_dans_rank",function(){
            window["AssetsUtil"].hideBundleUi("pre_dans_rank");
        }.bind(this));

        window["AssetsUtil"].loadBundlePrefab("game_dans_resources", "pre_dans_luzi", function(node:cc.Node){
            node.getComponent("pre_dans_luzi").initView(this.resultList);

            window["AssetsUtil"].hideBundleUi("pre_dans_luzi");
        }.bind(this));
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_dans1","退出单双游戏")
                window["net_ctr"].askMsg(3007, {});
                // cc.director.loadScene("HallScene")
                // cc.game.emit("backhall")
            break;
            case "规则":
                window["DD_LOG"].addWithMsg("dd_dans2","打开单双规则")
                window["AssetsUtil"].loadBundlePrefab("game_dans_resources", "pre_dans_rule");
            break;
            case "记录":
                window["DD_LOG"].addWithMsg("dd_dans3","打开单双押注记录")
                window["AssetsUtil"].loadBundlePrefab("game_dans_resources", "pre_dans_his");
            break;
            case "排行":
                window["DD_LOG"].addWithMsg("dd_dans4","打开单双排行榜")
                window["AssetsUtil"].loadBundlePrefab("game_dans_resources", "pre_dans_rank");
            break;
            case "打开奖池":
                window["DD_LOG"].addWithMsg("dd_dans5","打开单双奖池")
                window["AssetsUtil"].loadBundlePrefab("game_dans_resources", "pre_dans_newjc");
            break;
            
            case "路子": 
                window["DD_LOG"].addWithMsg("dd_dans6","打开单双开奖记录")
                window["AssetsUtil"].loadBundlePrefab("game_dans_resources", "pre_dans_luzi", function(node:cc.Node){
                    node.getComponent("pre_dans_luzi").initView(this.resultList);
                }.bind(this));

            break;
            case "重复投":
                if(!this.chooseChipData){
                    return;
                }
                window["DD_LOG"].addWithMsg("dd_dans7","单双重复下注按钮")
                var _coin = window["net_ctr"].getPlayCoin();
                var _num = this.chooseChipData*this.dropPer;
                if(_num > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                window["net_ctr"].askMsg(3011, {
                    type:1,
                    param: this.chooseType + "_" + _num
                });
            break;
            case "翻倍":
                if(!this.chooseChipData){
                    return;
                }
                window["DD_LOG"].addWithMsg("dd_dans8","单双翻倍按钮")
                var _coin = window["net_ctr"].getPlayCoin();
                // this.dropPer = this.dropPer*2;
                var _num2 = this.chooseChipData*2;
                if(_num2 > _coin){
                    window["public_ctr"].showFloatTip("金币不足");
                    return;
                }
                window["net_ctr"].askMsg(3011, {
                    type:1,
                    param: this.chooseType + "_" + _num2
                });
            break;
        }
    }
}
