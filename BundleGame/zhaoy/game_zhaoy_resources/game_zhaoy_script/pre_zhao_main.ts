// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import zhaoBaseComponent from "./zhaoBaseComponent";
import zhaoScrollViewCtr from "./zhaoScrollViewCtr";
import zhao_card_scroll from "./zhao_card_scroll";
import zhao_scrollLabel from "./zhao_scrollLabel";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_zhao_main extends zhaoBaseComponent {
    @property({
        type:cc.Node,
        displayName:"滚动容器"
    })
    view_list_left:cc.Node = null;

    clickTime = 0;
    continueFlag = false;
    playNum = 0;
    // 100;500;1000
    chooseCoin = 100;
    poolMsg = null;


    moveFlag = false;
    saveNodePos = null;
    saveClickPos = null;

    noFlushFlag = false;

    betList = [100, 500, 1000];
    betIndex = 0;

    //
    saveLineList = [];
    lineIndex = 0;

    xingList = {};

    playFlag = false;
    onEnable(): void {
        this.xingList = {};
        this.noFlushFlag = false;
        this.registNetEvent();
        this.setActive("zt_btn", false);
        this.clickTime = window["Util"].getCurTime() - 5000;

        this.moveFlag = false;
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("flushGameCoin", this.flushGameCoin, this);
        cc.game.on("relogin", this.relogin, this);
        this.initCardView();
        
        this.setString("nick_lb", window["net_ctr"].getPlayNick());
        this.noFlushFlag = false;
        this.flushGameCoin();
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), this.getCom("head_img", cc.Sprite));
        if(window["net_ctr"].getPlayerVip() > 0){
            console.log("修改VIP头像框")
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang", cc.Sprite));
        }
        this.getCom("win_lb", zhao_scrollLabel).setStr(0);
        this.setActive("btn_list", false);
        cc.game["hall_ctr"].stopMusic();
        this.recoverMusic();
        //
        window["net_ctr"].loadJson("BetListConf", function(json:any){
            console.log("BetListConf ", json);
            let _msg = json[5];
            let _level = _msg.level;
            let _list = _level.split(";");
            for(let i in _list){
                _list[i] -= 0;
            }
            this.betList = _list;
            //设置挡位
            this.chooseCoin = this.betList[this.betIndex];
            this.setBetNum();
            //请求进入房间
            window["net_ctr"].askMsg(3001, {
                gameType:1,
                playType:6
            });
        }.bind(this));

    }
    onDisable(): void {
        this.xingList = {};
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("flushGameCoin", this.flushGameCoin, this);
        cc.game.off("relogin", this.relogin, this);
        this.deleNetEvent();
        cc.game.emit("flushHallMoney");
        this.stopMusic();
        cc.game["hall_ctr"].recoverMusic();
        this.unscheduleAllCallbacks();
    }
    relogin(){
        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:6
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
        // window["net_ctr"].askMsg(3001, {
        //     gameType:1,
        //     playType:6
        // });
    }
    //注册网络监听
    registNetEvent(){
        cc.game.on(3001 + "", this.emterRoom, this);//进入房间
        cc.game.on(3013 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.on("relogin", this.showDesk, this);
        cc.game.on(3007 + "", this.onbackroom, this);//退出房间
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off(3001 + "", this.emterRoom, this);//进入房间
        cc.game.off(3013 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.off("relogin", this.showDesk, this);
        cc.game.off(3007 + "", this.onbackroom, this);//退出房间
    }
    //恢复游戏音乐
    recoverMusic(){
        if(window["public_ctr"].allowPlayMusicBg()){
            //
            window["AssetsUtil"].playMusicBg("zhaoy_bg");
        }else{
            
        }
    }
    //关闭游戏音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("zhaoy_bg");
    }
    emterRoom(data:any){
        console.log("玩家进入房间 ");
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(3013, {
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
                    if(this.playNum > 0){
                        this.playNum--;
                    }
                    if(this.playNum == 0){
                        this.continueFlag = false;
                        this.setString("count_lb", "0");
                        this.setActive("stop", false);
                        break;
                    }
                    if(this.playNum == -1){
                        this.setString("count_lb", "∞");
                    }else{
                        this.setString("count_lb", this.playNum + "");
                    }
                    this.scheduleOnce(this.askStar, 3);
                }
            break;
            case 2:
                //彩池变化
                this.flushPool(data);
            break;
        }
    }
    flushGameCoin(){
        if(this.noFlushFlag){
            console.log("不刷新");
            return;
        }
        this.setString("coin_lb", window["Util"].numToRmb(window["net_ctr"].getPlayCoin()));
        // this.updateNumber(this.getNode("coin_lb").getComponent(cc.Label),window["net_ctr"].getPlayCoin())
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
            switch(_pool.type){
                case this.betList[0]:
                    this.getCom("coin_lb1", zhao_scrollLabel).setScrollStr(_pool.vale.toNumber());
                break;
                case this.betList[2]:
                    this.getCom("coin_lb2", zhao_scrollLabel).setScrollStr(_pool.vale.toNumber());
                break;
                case this.betList[1]:
                    this.getCom("coin_lb3", zhao_scrollLabel).setScrollStr(_pool.vale.toNumber());            
                break;
            }
        }
    }
    //显示开奖结果
    resOpenReward(data:any){
        var _results = data.curResult;
        this.playOpenAc(_results);
        var _winMoney = data.totalMoney.toNumber();
        
        this.scheduleOnce(function(){
            
            this.getCom("win_lb", zhao_scrollLabel).setScrollStr(_winMoney);
            this.drawReward(data.winLine);
            if(_winMoney){
                this.setString("show_win_lb", _winMoney);
                this.setActive("show_win_lb", true);
                this.getNode("show_win_lb").x = -137;
                this.getNode("show_win_lb").y = 0;
                this.playMoveToAc(this.getNode("show_win_lb"), cc.v2(-137, 100), 100, function(){
                    this.playWaitAc(this.getNode("show_win_lb"), 0.5, function(){
                        this.setActive("show_win_lb", false);
                    }.bind(this));
                }.bind(this));
                window["AssetsUtil"].playSound("zhaoy_win");
                window["net_ctr"].addPlayCoin(_winMoney);
                cc.game.emit("flushHallMoney");
            }
            this.playFlag = false;
            
        }.bind(this), 2.3);
    }
    //播放开奖结果
    playOpenAc(results:any){
        var _timeList = [[0, 0.15, 0.1, 0.1, 0.15], [0.05, 0.1, 0.1, 0.15, 0.1], [0.1, 0.05, 0.1, 0.15, 0.15]];
        var _curList = _timeList[window["Util"].randomNum(0, 2)];

        let _list = results.split(";");
        let _msgList1 = [_list[0], _list[5], _list[10]];
        let _msgList2 = [_list[1], _list[6], _list[11]];
        let _msgList3 = [_list[2], _list[7], _list[12]];
        let _msgList4 = [_list[3], _list[8], _list[13]];
        let _msgList5 = [_list[4], _list[9], _list[14]];
        let _dataList = [0, _msgList1, _msgList2, _msgList3, _msgList4, _msgList5];

        
        for(let i = 1; i <= 5; i++){
            let _dt = _curList[i-1];
            // 
            this.scheduleOnce(function(){
                this.getCom("card_list_" + i, zhao_card_scroll).playScrollView(_dataList[i]);
            }.bind(this), _dt + window["Util"].randomNum(0, 20)/100);
        }
    }
    initCardView(){
        var _list1 = [1, 2, 3];
        var _list2 = [4, 5];
        for(let i in _list1){
            let _dataList = window["Util"].createArrByNum(0, 15+5*Number(i));
            for(let j in _dataList){
                _dataList[j] = window["Util"].randomNum(1, 6);
            }
            this.getCom("card_list_" + _list1[i], zhaoScrollViewCtr).dataList = _dataList;
            // this.getCom("card_list_" + _list1[i], zhaoScrollViewCtr).setChildActive()
        }

        
        for(let i in _list2){
            let _dataList = window["Util"].createArrByNum(0, 26);
            for(let j in _dataList){
                _dataList[j] = window["Util"].randomNum(7, 10);
            }
            this.getCom("card_list_" + _list2[i], zhaoScrollViewCtr).dataList = _dataList;
        }
    }
    
    flushItem(item:cc.Node, data:any, index:number){
        window["AssetsUtil"].loadBundleImg("game_zhaoy_resources", "left_" + data, item.getChildByName("icon_img").getComponent(cc.Sprite));
        // if(this.xingList["left_" + data])
        // {
        //     return
        // }
        
        if(item.getChildByName("light")){
            this.scheduleOnce(function(){
                if(index < 4 || index > 11){
                    item.getChildByName("light").active = true;
                    this.playSpineAc(item.getChildByName("light"), "action");
                }
                
                
            }.bind(this), window["Util"].randomNum(10,200)/200);
        }
    }
    askStar(){
        var _coin = window["net_ctr"].getPlayCoin();
        var _num = this.chooseCoin;
        if(_num > _coin){
            window["public_ctr"].showFloatTip("金币不足");
            this.continueFlag = false;
            this.unschedule(this.askStar);
            this.setActive("stop", false);
            return;
        }

        this.clearReward();
        this.unschedule(this.oneByoneShowLine);
        this.playFlag = true;
        window["net_ctr"].askMsg(3013, {
            type: 1,
            param: this.chooseCoin+""
        });
    }
    setBetNum(){
        this.setString("per_lb", this.chooseCoin + "");
    }
    //绘制中奖线条
    drawReward(winLine:any){
        this.clearReward();
        var _lineList = [];
        for(let i in winLine){
            let _msg = winLine[i];
            let _msgList = _msg.split(";");
            let _posList = [];
            for(let j in _msgList){
                let _pos = this.getNode(_msgList[j]).getPosition();
                _posList.push(_pos);
            }
            this.drawLineByPosList(_posList);
            _lineList.push(_posList);
        }
        // this.playAwayAddAc(this.getNode("drawNode"), 1);
        //开始逐条播放
        this.saveLineList = _lineList;
        this.lineIndex = 0;
        this.unschedule(this.oneByoneShowLine);
        this.schedule(this.oneByoneShowLine, 1);
    }
    oneByoneShowLine(){
        this.clearReward();
        var _posMsg = this.saveLineList[this.lineIndex];
        this.drawLineByPosList(_posMsg);
        // this.playAwayAddAc(this.getNode("drawNode"), 1);
        this.lineIndex++;
        if(this.lineIndex > this.saveLineList.length){
            this.unschedule(this.oneByoneShowLine);
            this.clearReward();
            console.log("绘制结束");
        }
    }
    longTouchCall(){
        this.getNode("btn_list").active = true;
        this.setActive("zt_btn", true);
    }
    //清理中奖线条
    clearReward(){
        this.getCom("drawNode", cc.Graphics).clear();
    }
    drawLineByPosList(posList:any){
        var _grap = this.getCom("drawNode", cc.Graphics);
        let _starFlag = true;
        for(let i in posList){
            let _pos = posList[i];
            //绘制折线
            if(_starFlag){
                _starFlag = false;
                _grap.moveTo(_pos.x, _pos.y);
            }else{
                _grap.lineTo(_pos.x, _pos.y);
            }
            _grap.stroke();
        }
    }

    onbackroom(data:any){
        //退出房间
        if(data.playerId == window["net_ctr"].getPlayId()){
            window["net_ctr"].setRoomId(-1);
            window["AssetsUtil"].hideBundleUi("pre_zhao_his");
            window["AssetsUtil"].hideBundleUi("pre_zhao_rank");
            window["AssetsUtil"].hideBundleUi("pre_zhao_rule");
            window["AssetsUtil"].hideBundleUi("pre_zhao_main");
        }
    }

    onLoad(): void {
        if(window["net_ctr"].IS_H5){
            this.getNode("close_btn").active = false
            this.getNode("h5bg").active = true
        }
        // this.scheduleOnce(this.onLoadFirst,0.1)
    }

    onLoadFirst(){
        window["AssetsUtil"].loadBundlePrefab("game_zhaoy_resources", "pre_zhao_rule",function(){
            window["AssetsUtil"].hideBundleUi("pre_zhao_rule");
        }.bind(this));

        window["AssetsUtil"].loadBundlePrefab("game_zhaoy_resources", "pre_zhao_his",function(){
            window["AssetsUtil"].hideBundleUi("pre_zhao_his");
        }.bind(this));

        window["AssetsUtil"].loadBundlePrefab("game_zhaoy_resources", "pre_zhao_rank",function(){
            window["AssetsUtil"].hideBundleUi("pre_zhao_rank");
        }.bind(this));

    }



    onClickBtn(event:any, data:any){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_zhaoy1","退出赵云游戏")
                window["net_ctr"].askMsg(3007, {});
            break;
            case "关闭按钮列表":
                window["DD_LOG"].addWithMsg("dd_zhaoy2","赵云关闭按钮列表")
                this.setActive("btn_list", false);
                this.setActive("zt_btn", false);
            break;
            case "规则":
                window["DD_LOG"].addWithMsg("dd_zhaoy3","打开赵云规则")
                window["AssetsUtil"].loadBundlePrefab("game_zhaoy_resources", "pre_zhao_rule");
            break;
            case "记录":
                window["DD_LOG"].addWithMsg("dd_zhaoy4","打开赵云下注记录")
                window["AssetsUtil"].loadBundlePrefab("game_zhaoy_resources", "pre_zhao_his");
            break;
            case "彩金":
                window["DD_LOG"].addWithMsg("dd_zhaoy5","打开赵云奖池")
                window["AssetsUtil"].loadBundlePrefab("game_zhaoy_resources", "pre_zhao_rank");
            break;
            case "开始抽奖":
                if(this.getNode("btn_list").active){
                    return;
                }
                
                if(this.continueFlag){
                    //连续抽奖中
                    //取消连续抽奖
                    this.continueFlag = false;
                    this.unschedule(this.askStar);
                    this.playNum = 0;
                    this.setActive("stop", false);
                }else{
                    var _time = window["Util"].getCurTime();
                    var _deleTime = _time - this.clickTime;
                    if(_deleTime <= 2500){
                        window["public_ctr"].showFloatTip("您点击太频繁了");
                        return;
                    }else{
                        this.clickTime = _time;
                    }
                    this.continueFlag = true;
                    this.askStar();
                    this.setActive("zt_btn", true);
                    this.scheduleOnce(function(){
                       this.setActive("zt_btn", false); 
                    }.bind(this), 2.5);
                    
                    // this.setActive("stop", true);
                    // this.setString("count_lb", "0")
                }

            break;
            case "减少":
                window["DD_LOG"].addWithMsg("dd_zhaoy6","赵云减少金币按钮")
                if(this.playFlag){
                    return;
                }
                this.betIndex--;
                if(this.betIndex < 0){
                    this.betIndex = 0;
                }
                this.chooseCoin = this.betList[this.betIndex];
                this.setBetNum();
            break;
            case "增加":
                window["DD_LOG"].addWithMsg("dd_zhaoy7","赵云增加金币按钮")
                if(this.playFlag){
                    return;
                }
                this.betIndex++;
                if(this.betIndex > (this.betList.length-1)){
                    this.betIndex = this.betList.length-1;
                }
                this.chooseCoin = this.betList[this.betIndex];
                this.setBetNum();
            break;
            case "最大":
                window["DD_LOG"].addWithMsg("dd_zhaoy8","赵云最大金币按钮")
                if(this.playFlag){
                    return;
                }
                this.betIndex = this.betList.length-1;
                this.chooseCoin = this.betList[this.betIndex];
                this.setBetNum();
            break;
            case "10次":
                window["DD_LOG"].addWithMsg("dd_zhaoy9","赵云10次按钮")
                if(this.continueFlag){
                    //连续抽奖中
                    //取消连续抽奖
                    this.continueFlag = false;
                    this.unschedule(this.askStar);
                    this.playNum = 0;
                    this.setActive("stop", false);
                }else{
                    var _time = window["Util"].getCurTime();
                    var _deleTime = _time - this.clickTime;
                    if(_deleTime <= 3000){
                        window["public_ctr"].showFloatTip("您点击太频繁了");
                        return;
                    }else{
                        this.clickTime = _time;
                    }
                    this.continueFlag = true;
                    this.playNum = 10;
                    this.setString("count_lb", "10");
                    this.askStar();
                    this.setActive("stop", true);
                }
                this.setActive("btn_list", false);
                this.setActive("zt_btn", false);
            break;
            case "100次":
                window["DD_LOG"].addWithMsg("dd_zhaoy10","赵云100次按钮")
                if(this.continueFlag){
                    //连续抽奖中
                    //取消连续抽奖
                    this.continueFlag = false;
                    this.unschedule(this.askStar);
                    this.playNum = 0;
                    this.setActive("stop", false);
                }else{
                    var _time = window["Util"].getCurTime();
                    var _deleTime = _time - this.clickTime;
                    if(_deleTime <= 3000){
                        window["public_ctr"].showFloatTip("您点击太频繁了");
                        return;
                    }else{
                        this.clickTime = _time;
                    }
                    this.continueFlag = true;
                    this.playNum = 100;
                    this.setString("count_lb", "100");
                    this.askStar();
                    this.setActive("stop", true);
                }
                this.setActive("btn_list", false);
                this.setActive("zt_btn", false);
            break;
            case "自动":
                window["DD_LOG"].addWithMsg("dd_zhaoy11","赵云自动按钮")
                if(this.continueFlag){
                    //连续抽奖中
                    //取消连续抽奖
                    this.continueFlag = false;
                    this.unschedule(this.askStar);
                    this.playNum = 0;
                    this.setActive("stop", false);
                }else{
                    var _time = window["Util"].getCurTime();
                    var _deleTime = _time - this.clickTime;
                    if(_deleTime <= 3000){
                        window["public_ctr"].showFloatTip("您点击太频繁了");
                        return;
                    }else{
                        this.clickTime = _time;
                    }
                    this.continueFlag = true;
                    this.playNum = -1;
                    this.askStar();
                    this.setActive("stop", true);
                    this.setString("count_lb", "∞")
                }
                this.setActive("btn_list", false);
                this.setActive("zt_btn", false);
            break;
            case "自动快":
                window["DD_LOG"].addWithMsg("dd_zhaoy12","赵云自动快按钮")
                if(this.continueFlag){
                    //连续抽奖中
                    //取消连续抽奖
                    this.continueFlag = false;
                    this.unschedule(this.askStar);
                    this.playNum = 0;
                    this.setActive("stop", false);
                }else{
                    var _time = window["Util"].getCurTime();
                    var _deleTime = _time - this.clickTime;
                    if(_deleTime <= 3000){
                        window["public_ctr"].showFloatTip("您点击太频繁了");
                        return;
                    }else{
                        this.clickTime = _time;
                    }
                    this.continueFlag = true;
                    this.playNum = -1;
                    this.askStar();
                    this.setActive("stop", true);
                    this.setString("count_lb", "∞")
                }
                this.setActive("btn_list", false);
                this.setActive("zt_btn", false);
            break;
        }
    }
}
