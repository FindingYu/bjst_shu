// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import card_scroll from "./card_scroll";
import miniBaseComponent from "./miniBaseComponent";
import miniNodePool from "./miniNodePool";
import miniScrollViewCtr from "./miniScrollViewCtr";
import scrollLabel from "./scrollLabel";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_mini_main extends miniBaseComponent {
    clickTime = 0;
    continueFlag = false;

    chooseCoin = 1000;
    choosePer = 1;
    poolMsg = null;


    moveFlag = false;
    saveNodePos = null;
    saveClickPos = null;

    noFlushFlag = false;

    onLoad(): void {
        if(window["net_ctr"].IS_H5){
            this.getNode("close_btn").active = false
            this.getNode("selfnode").active = true
            this.getNode("h5bg").active = true
        }
    }
    onEnable(): void {
        this.noFlushFlag = false;
        this.registNetEvent();

        this.moveFlag = false;
        this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStar, this, true);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this, true);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this, true);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this, true);
        cc.game.on("flushGameCoin", this.flushGameCoin, this);
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("relogin", this.relogin, this);
        this.initCardView();
        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:5
        });
        cc.game["hall_ctr"].stopMusic();
        this.recoverMusic();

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
        // this.updateNumber(this.getNode("my_coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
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
        
        this.node.off(cc.Node.EventType.TOUCH_START, this.onTouchStar, this);
        this.node.off(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.off(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.off(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
        cc.game.off("flushGameCoin", this.flushGameCoin, this);
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("relogin", this.relogin, this);
        this.deleNetEvent();
        cc.game.emit("flushHallMoney");
        this.stopMusic();
        cc.game["hall_ctr"].recoverMusic();
    }
    relogin(){
        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:5
        });
    }
    hideDesk(){
        console.log("切换后台");
        //离开房间
        // window["net_ctr"].askMsg(3007, {});
    }
    showDesk(){
        console.log("切换前台");
        
    }
    //注册网络监听
    registNetEvent(){
        cc.game.on(3001 + "", this.emterRoom, this);//进入房间
        cc.game.on(3012 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.on("relogin", this.showDesk, this);
        cc.game.on(3007 + "", this.onbackroom, this);//退出房间
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off(3001 + "", this.emterRoom, this);//进入房间
        cc.game.off(3012 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.off("relogin", this.showDesk, this);
        cc.game.off(3007 + "", this.onbackroom, this);//退出房间
    }
    //恢复游戏音乐
    recoverMusic(){
        if(window["public_ctr"].allowPlayMusicBg()){
            //
            window["AssetsUtil"].playMusicBg("mini_bg");
        }else{
            
        }
    }
    //关闭游戏音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("mini_bg");
    }
    emterRoom(data:any){
        console.log("玩家进入房间 ");
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(3012, {
            type:0,
            param:""
        });
    }
    gameMsg(data:any){
        switch(data.type){
            case 0:
                //初始化房间
                this.flushPool(data);
            break;
            case 1:
                //押注
                //开奖结果
                this.resOpenReward(data);
                if(this.continueFlag){//连续抽奖
                    console.log("自动请求");
                    this.scheduleOnce(this.askStar, this.ifQuick()?1.2:1.5);
                }
            break;
            case 2:
                //彩池变化
                this.flushPool(data);
            break;
        }
    }
    //刷新彩池
    flushPool(data:any = null){
        if(data){
            this.poolMsg = data
        }
        if(!this.poolMsg){
            return;
        }
        var _poolInfo = this.poolMsg.poolInfo;
        for(let i in _poolInfo){
            let _pool = _poolInfo[i];
            if(_pool.type == this.chooseCoin){
                this.getCom("cj_lb1", scrollLabel).setScrollStr(_pool.vale.toNumber());
                this.getCom("cj_lb3", scrollLabel).setScrollStr(_pool.vale.toNumber());
                this.getCom("cj_lb5", scrollLabel).setScrollStr(_pool.vale.toNumber());
                break;
            }
        }
    }

    //显示开奖结果
    resOpenReward(data:any){
        var _results = data.results;
        this.playOpenAc(_results.length, _results);
        var _winMoney = data.totalMoney.toNumber();
        window["net_ctr"].addPlayCoin(_winMoney);
        this.scheduleOnce(function(){
            cc.game.emit("flushHallMoney");
        }.bind(this), 0.6);
    }
    //播放开奖结果
    playOpenAc(type:number, results:any){
        var _showView = this.getNode(type + "p_view");
        var _timeList = [[0, 0, 0.1, 0.15, 0.1], [0.1, 0, 0.1, 0.15, 0.1], [0.1, 0.05, 0.1, 0.1, 0.12]];
        var _curList = _timeList[window["Util"].randomNum(0, 2)];
        for(let i in results){
            let _msg = results[i];
            let _card_view = _showView.getChildByName("card_view_" + (Number(i)+1));
            let _curResult = _msg.curResult;
            let _list = _curResult.split("_");
            
            //卡牌转动
            for(let j in _list){
                let _result = _list[j];
                let _dt = _curList[j];
                this.scheduleOnce(function(){
                    this.scrollCardView(_card_view, (Number(j)+1), _result);
                }.bind(this), _dt + window["Util"].randomNum(0, 10)/100);
            }
            //播放卡牌类型 / 获得金币 特效
            this.scheduleOnce(function(){
                if(_msg.winMoney){
                    this.playCardTypeAc(_card_view, _msg.betTypeId[0]);
                    this.playGetCoinAc(_card_view, _msg.winMoney.toNumber());
                    if(_msg.betTypeId[0] >= 506){
                        this.playBigReward();
                    }
                    window["AssetsUtil"].playSound("mini_win");
                }else{
                    // this.playCardTypeAc(_card_view, 0); 
                }
            }.bind(this), this.ifQuick()?1:1.4);
        }
    }
    //
    playBigReward(){
        this.setActive("big_reward_ac1", false);
        this.setActive("big_reward_ac3", false);
        this.setActive("big_reward_ac5", false);
        this.setActive("big_reward_ac", true);
        this.playSpineAc(this.getNode("big_reward_ac" + this.choosePer), "animation1", function(){
            this.playSpineAc(this.getNode("big_reward_ac" + this.choosePer), "animation2", function(){
                this.setActive("big_reward_ac" + this.choosePer, false);
            }.bind(this), false);
        }.bind(this), false);
    }
    //播放卡牌类型特效
    playCardTypeAc(tarNode:cc.Node, type:number){
        var _card_type_ac = this.getNode("card_type_ac");
        var _item = _card_type_ac.getComponent(miniNodePool).getItem();
        _item.parent = _card_type_ac;
        var _pos = this.nodeSpacePosToNodeSpacePos(tarNode, _card_type_ac);
        _item.setPosition(_pos);
        _item.getChildByName("card_type_lb").getComponent(cc.Label).string = this.getTypeName(type);
        this.playAnimationAc(_item, "card_type_ac", function(){
            _card_type_ac.getComponent(miniNodePool).recoveryItem(_item);
        }.bind(this));
    }
    //播放获得金币特效
    playGetCoinAc(tarNode:cc.Node, num:number){
        var _win_node_ac = this.getNode("win_node_ac");
        var _item = _win_node_ac.getComponent(miniNodePool).getItem();
        _item.parent = _win_node_ac;
        var _pos = this.nodeSpacePosToNodeSpacePos(tarNode, _win_node_ac);
        _pos.y += 30;
        _item.setPosition(_pos);
        _item.getChildByName("win_lb").getComponent(cc.Label).string = window["Util"].numToRmb(num);
        this.playAnimationAc(_item.getChildByName("win_lb"), "win_ac", function(){
            _win_node_ac.getComponent(miniNodePool).recoveryItem(_item);
        }.bind(this));
    }
    // 1*5 扑克赋值
    initCardView(){
        
        var _perList = [1,3,5];
        var _maxCard = 5;
        for(let k in _perList){
            let _per = _perList[k];
            let _showView = this.getNode(_per + "p_view");
            for(let t = 1; t <= _per; t++){
                //随机获取卡牌数据
                let _list = [];
                for(let i = 1; i <= 13; i++){
                    for(let j = 1; j <= 4; j++){
                        _list.push(i+";"+j);
                    }
                }
                _list = _list.sort(function(x, y){
                    return Math.random()-0.5;
                });
                //初始化卡牌列表
                let _card_item = _showView.getChildByName("card_view_" + t);
                console.log("数组最大值 ", _list.length);
                for(let x = 1; x <= 5; x++){
                    let _starIndex = _maxCard*(x-1);
                    let _endIndex = _maxCard*x + 2*x;
                    console.log("开始 ", _starIndex);
                    console.log("结束 ", _endIndex);
                    _card_item.getChildByName("card_list_" + x).getComponent(miniScrollViewCtr).dataList = _list.slice(_starIndex, _endIndex);
                }
            }
        }
    }
    flushCardItem(item:cc.Node, data:any, index:number){
        var _list = data.split(";");
        var _num = _list[0];
        var _index = _list[1];
        if(_num == 14){
            _num = 1;
        }
        if(_index > 2){
            window["AssetsUtil"].loadBundleImg("game_mini_resources", "poker_num_" + _num + "01", item.getChildByName("card_num_img").getComponent(cc.Sprite));
        }else{
            window["AssetsUtil"].loadBundleImg("game_mini_resources", "poker_num_" + _num + "02", item.getChildByName("card_num_img").getComponent(cc.Sprite));
        }
        window["AssetsUtil"].loadBundleImg("game_mini_resources", "poker_index_b" + _index, item.getChildByName("card_index_img").getComponent(cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_mini_resources", "poker_index_s" + _index, item.getChildByName("scard_index_img").getComponent(cc.Sprite));
    }
    //
    showPerView(per:number){
        var _perList = [1,3,5];
        for(let k in _perList){
            let _per = _perList[k];
            let _showView = this.getNode(_per + "p_view");
            if(_per == per){
                _showView.active = true;
                this.showChipIndex(_showView.getChildByName("chip_node"));
            }else{
                _showView.active = false;
            }
        }
    }
    showChipIndex(chip_node:cc.Node){
        for(let i in chip_node.children){
            let _node = chip_node.children[i];
            if(Number(_node.name) == this.chooseCoin){
                _node.getComponent(cc.Toggle).isChecked = true;
            }
        }
    }
    //是否有加速
    ifQuick(){
        return this.getCom("continue_to" + this.choosePer, cc.Toggle).isChecked;
    }
    //滚动卡牌
    scrollCardView(card_view:cc.Node, index:number, data:any){
        card_view.getChildByName("card_list_" + index).getComponent(card_scroll).playScrollView(data, null, this.ifQuick());
    }
    getTypeName(type:number):string{
        var _typeName = "Không hợp lệ";
        switch(type){
            case 501:
                _typeName = "对子"
            break;
            case 502:
                _typeName = "两对"
            break;
            case 503:
                _typeName = "三条"
            break;
            case 504:
                _typeName = "顺子"
            break;
            case 505:
                _typeName = "同花"
            break;
            case 506:
                _typeName = "葫芦"
            break;
            case 507:
                _typeName = "四条"
            break;
            case 508:
                _typeName = "同花顺"
            break;
            case 509:
                _typeName = "皇家同花顺"
            break;
        }
        return window["config_ctr"].getLanguageMsg(_typeName);
    }
    onClickCoin(event:cc.Event, data:string){
        this.chooseCoin = Number(event.target.name);
        this.flushPool();
        this.stopAllContinue();
    }
    onClickPer(event:cc.Event, data:string){
        this.choosePer = Number(event.target.name);
        this.showPerView(this.choosePer);
        this.stopAllContinue();
    }
    //
    getContinueType(){
        return this.getCom("continue_to" + this.choosePer, cc.Toggle).isChecked;
    }
    askStar(){
        var _coin = window["net_ctr"].getPlayCoin();
        var _num = this.choosePer*this.chooseCoin;
        if(_num > _coin){
            window["public_ctr"].showFloatTip("金币不足");
            this.continueFlag = false;
            this.unschedule(this.askStar);
            this.hideAllContinue();
            return;
        }

        window["net_ctr"].askMsg(3012, {
            type: 1,
            param: this.choosePer + "_" + this.chooseCoin
        });
    }
    //取消所有界面的连续点击
    stopAllContinue(){
        this.continueFlag = false;
        this.unschedule(this.askStar);
        this.getNode("play_btn1").getChildByName("continue_img").active = false;
        this.getNode("play_btn3").getChildByName("continue_img").active = false;
        this.getNode("play_btn5").getChildByName("continue_img").active = false;
    }
    hideAllContinue(){
        this.getNode("play_btn1").getChildByName("continue_img").active = false;
        this.getNode("play_btn3").getChildByName("continue_img").active = false;
        this.getNode("play_btn5").getChildByName("continue_img").active = false;
    }

    onbackroom(data:any){
        //退出房间
        if(data.playerId == window["net_ctr"].getPlayId()){
            this.continueFlag = false;
            this.unschedule(this.askStar);
            this.hideAllContinue();
            
            window["net_ctr"].setRoomId(-1);
            window["AssetsUtil"].hideBundleUi("pre_mini_his");
            window["AssetsUtil"].hideBundleUi("pre_mini_rank");
            window["AssetsUtil"].hideBundleUi("pre_mini_rule");
            window["AssetsUtil"].hideBundleUi("pre_mini_main");
        }
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_mini1","退出minipoker")
                window["net_ctr"].askMsg(3007, {});
                
            break;
            case "记录":
                window["DD_LOG"].addWithMsg("dd_mini2","打开minipoker记录")
                window["AssetsUtil"].loadBundlePrefab("game_mini_resources", "pre_mini_his");
            break;
            case "排行":
                window["DD_LOG"].addWithMsg("dd_mini3","打开minipoker排行榜")
                window["AssetsUtil"].loadBundlePrefab("game_mini_resources", "pre_mini_rank");
            break;
            case "开始抽奖":
                if(this.continueFlag){
                    //连续抽奖中
                    //取消连续抽奖
                    this.continueFlag = false;
                    this.unschedule(this.askStar);
                    event.target.getChildByName("continue_img").active = false;
                }else{
                    var _time = window["Util"].getCurTime();
                    var _deleTime = _time - this.clickTime;
                    if(_deleTime <= 600){
                        window["public_ctr"].showFloatTip("您点击太频繁了");
                        return;
                    }else{
                        this.clickTime = _time;
                    }
                    // if(this.getContinueType()){
                        event.target.getChildByName("continue_img").active = true;
                        this.continueFlag = true;
                    // }
                    this.askStar();
                }
            break;
            case "规则":
                window["DD_LOG"].addWithMsg("dd_mini2","打开minipoker规则")
                window["AssetsUtil"].loadBundlePrefab("game_mini_resources", "pre_mini_rule");
            break;
        }
    }

    //
    onTouchStar(touch, event) {
        var _pos = touch.getLocation();
        if(window["Util"].testPointInNode(_pos, this.getNode("move_test"))){
            //点中
            this.saveNodePos = this.getNode("pos_node").getPosition();
            this.saveClickPos = _pos
            this.moveFlag = true;
        }
        //点击事件继续传递
        touch.currentTarget._touchListener.setSwallowTouches(false);
    }
    onTouchMove(touch, event) {
        var _pos = touch.getLocation();
        if(this.moveFlag){
            var _deleX = _pos.x - this.saveClickPos.x;
            var _deleY = _pos.y - this.saveClickPos.y;
            this.getNode("pos_node").position = cc.v2(this.saveNodePos.x + _deleX, this.saveNodePos.y + _deleY);
        }
        //点击事件继续传递
        touch.currentTarget._touchListener.setSwallowTouches(false);
    }
    onTouchEnd(touch, event) {
        var _pos = touch.getLocation();
        this.moveFlag = false;
        //点击事件继续传递
        touch.currentTarget._touchListener.setSwallowTouches(false);
    }
    
}
