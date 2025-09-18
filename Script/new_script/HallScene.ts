

import BaseComponent from '../../common/baseComponent/BaseComponent';
import ScrollViewCtr from '../../common/ui_extend/scrollView/scrollViewCtr';

import timeLabel from '../../common/ui_extend/timeLabel/timeLabel';
import { GAME_ID } from '../Config/GlobalEnum';
import activityCtr from '../hallScene/activityCtr';
import customScrollList from '../hallScene/customScrollList';
import rechargeCtr from '../hallScene/rechargeCtr';
import HttpRequest from '../NetWork/Http/HttpRequest';
import { NetManager } from '../NetWork/Socket/NetManager';

const { ccclass, property } = cc._decorator;

@ccclass()
export class HallScene extends BaseComponent {
    @property({type:[cc.SpriteFrame]})
    gameTypeSpriteFrame:cc.SpriteFrame[] = [];
    onLoad(){
        // 
        
        super.onLoad();
       
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("enterroom",this.enterroom,this)
        cc.game.on("backhall",this.backHall,this)
        cc.game.on("onBottomSelect",this.quickBottomSelect,this)
        
        window["error_load"].adderror();

        if(window["net_ctr"].IS_H5){
            this.getNode("h5_web").active = true
            return
        }

        this.quickBottomSelect("home");

        // if(window["net_ctr"].new_H5){
        //     const widget = this.getNode("game_WebView").getComponent(cc.Widget);
        //     // this.getNode("game_WebView").getComponent(cc.Widget).enabled = false
        //     this.getNode("game_WebView").getComponent(cc.Widget).right = 60
        //     // // this.getNode("game_WebView").removeComponent(widget)
        //     // console.log('New WebView Width: ', this.getNode("game_WebView").width);
        //     // this.getNode("game_WebView").width = this.getNode("game_WebView").width - 85;
        //     // console.log('New WebView Width: ', this.getNode("game_WebView").width);
        //     this.getNode("webclose").active = true
        //     // this.getNode("game_WebView").width = cc.winSize.width - 40
        //     // this.getNode("game_WebView").height = cc.winSize.height
        // }
        // else
        // {
        //     this.getNode("game_WebView").width = cc.winSize.width
        //     this.getNode("game_WebView").height = cc.winSize.height
        //     this.getNode("webclose").active = false
        // }
        

        // let fish = this.getNode("fish_btn")
        // let scro = this.getNode("game_ScrollView")
        // scro.position.x = fish.position.x + fish.width/2 + 1000

        // window["AssetsUtil"].showSecondUi("pre_shopMain",function(){
        //     window["AssetsUtil"].hideSecondUi("pre_shopMain")
        // }.bind(this));

        // window["net_ctr"].loadJson("VipConf", function(json2:any){
        // }.bind(this));

        window["net_ctr"].loadJson("ClientVersionConf", function(json:any){
            console.log("是否更新提醒",json)
            // window["AssetsUtil"].showSecondUi("pre_updateview");
            let versiondata = json[0]
            if(window["net_ctr"].version < versiondata.id){
                window["AssetsUtil"].showSecondUi("pre_updateview");
            }
        }.bind(this));

        

        // this.initConfig(function(){
        //     console.log("捕鱼配置加载完成")
        // }.bind(this))


        // this.getNode("fishroom").active = false;
    }


    onDestroy(){
        super.onDestroy();
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("enterroom",this.enterroom,this)
        cc.game.off("backhall",this.backHall,this)
        cc.game.off("onBottomSelect",this.quickBottomSelect,this)

    }
    hideDesk(){
        window["backDeskFlag"] = true;
        NetManager.getInstance().closeSocket();//
        NetManager.getInstance().closeBeat();//关闭心跳
    }
    ischonglian = false
    showDesk(){
        this.ischonglian = true
        window["backDeskFlag"] = false;
        //开启链接
        NetManager.getInstance().connect(window["net_ctr"].option, () =>{
            console.log("链接成功 ·1222");
            var _data = window["net_ctr"].getAcount();
            if(_data){
                if(_data.type == 1){
                    //游客自动登录
                    window["net_ctr"].louristLogin(_data.accout);
                }else if(_data.type == 4){
                    window["net_ctr"].phoneLogin(_data.accout, _data.psd);
                }else{
                    window["net_ctr"].countLogin(_data.accout, _data.psd);
                }
            }

            
        }) 
    }

    isloginfun = false
    loginCallFunc(data:any){
        window["net_ctr"].is_day_first_login = data.isFirst
        window["AssetsUtil"].hideSecondUi("pre_regist");
        window["AssetsUtil"].hideSecondUi("pre_login");
        // window["AssetsUtil"].hideSecondUi("pre_phone");
        window["AssetsUtil"].hideSecondUi("pre_loginRegister");
        console.log("登录成功 ", data);
        window["adjust_ctr"].sendEventIOS("96ujbt");
        window["net_ctr"].saveAcount({
            type: data.loginType,
            accout: data.account,
            psd: data.token
        });

        if(window["net_ctr"].getRoomId() <= 0)
        {
            //请求签到
            window["net_ctr"].askMsg(2201, {
                type: 0
            });

        }

        this.isloginfun = true

        

        let device = window["net_ctr"].getDeviceId()
        if(device && device.length > 0){

        }else{
            //保存设备ID
            let device_data = {
                deviceid:data.deviceId
            }
            var devicestr = JSON.stringify(device_data);
            console.log("登录成功保存账号",devicestr)
            window["Util"].saveDate("deviceid_game",devicestr);
        }

        

        window["net_ctr"].agentId = data.agentId
        
        window["net_ctr"].firstPay = Number(data.firstPayState)
        // window["net_ctr"].firstPay = 2
        /**处理登录 */
        window["gameData_ctr"].setPlayerInfo(data.playerInfo); //保持玩家信息
        window["gameData_ctr"].getPlayerInfo().telephone = data.telephone;
        let ishavebind = false
        if(window["gameData_ctr"].getPlayerInfo().telephone){
            if(window["gameData_ctr"].getPlayerInfo().telephone.length > 0)
            {
                ishavebind = true
                cc.game.emit("userbingdingphone")
            }
        }
        window["net_ctr"].firstLogin = false;
        NetManager.getInstance().heartBeat();//开启心跳
        window["net_ctr"].askPlayInfo();
        cc.game.emit("relogin");
        //检测是否有充值
        if(data.protoData.length){
            //有未处理消息
            for(let i in data.protoData){
                let _msg = data.protoData[i];
                if(_msg.protoCode == 1022){
                    console.log("充值数据 ", data.data);
                    let rspCmd = _msg.protoCode;
                    let protoObj = window["net_ctr"].geProtoClassType("S2CPlayerShop");
                    if(!protoObj){
                        console.log("找不到proto格式 ", rspCmd);
                        continue;
                    }
                    let rspData = protoObj.decode(new Uint8Array(data.buffer));
                    // window["public_ctr"].showTipWin(window["config_ctr"].getLanguageMsg("获得") + ": " + Number(rspData.reward.num) + window["config_ctr"].getLanguageMsg("金币"));
                    if(rspData.reward.num > 0){
                        window["public_ctr"].showTipWin(window["config_ctr"].getLanguageMsg("获得") + ": " + Number(rspData.reward.num) + window["config_ctr"].getLanguageMsg("金币"));
                    }
                    
                    break;
                }
            }
        }

        cc.game.emit("flushCoin");

        
        if(this.isloginfun){
            this.isloginfun = false
            this.onCheackLogin()
        }

        
        

        // if(!window["net_ctr"].isapp){
        //     if(!this.isshowdaili){
        //         if(!window["net_ctr"].isLocal)
        //         {
        //             window["AssetsUtil"].showSecondUi("pre_daili_tip");
        //             this.isshowdaili = true
        //         } 
    
        //         // 
        //     }
        // }
        console.log("重连进入房间222222211")
        if(this.ischonglian){
            this.ischonglian = false
            return
        }


        window["net_ctr"].tanArray = data.popupList
        console.log("弹窗 ",data.popupList);
        this.tanIndex = 0
        //登录弹窗
        
        // if(!ishavebind)
        // {   
            
        //     window["AssetsUtil"].showSecondUi("pre_daypay_tip");
        // }
        // else
        // {
            cc.game.emit("tanchuang")
        // }
        

        console.log("重连进入房间1111111")
        //房间短线重连
        if(data.roomInfo){
            if(data.roomInfo.gameType == 1001){
                window["net_ctr"].setRoomId(data.roomInfo.playType);
                console.log("重连进入房间")
                this.enterpdkroom()
                
            }
        }

        
        
    }

    

    playAnimation(node: cc.Node) {
        // 上下移动动作
        const upDown = cc.sequence(
            cc.moveBy(0.5, cc.v2(0, 8)).easing(cc.easeSineInOut()),
            cc.moveBy(0.5, cc.v2(0, -8)).easing(cc.easeSineInOut())
        );

        // 左右摇晃动作
        const leftRight = cc.sequence(
            cc.moveBy(0.5 * 0.6, cc.v2(-8, 0)).easing(cc.easeSineInOut()),
            cc.moveBy(0.5 * 0.6, cc.v2(8, 0)).easing(cc.easeSineInOut())
        );

        // 合并动画并循环播放
        cc.tween(node)
        .repeatForever(cc.tween().sequence(upDown, leftRight))
        .start();
    }

    backHall(){
        this.setActive("game_node",true)
        this.setActive("top",true)
        this.setActive("bottom",true)
        this.setActive("type_list",true)
        this.setActive("scale_node",true)
        // if(window["net_ctr"].getRoomId <= 0){
        //     this.recoverMusic()
        // }
        
        window["net_ctr"].setRoomId(-1);

        window["AssetsUtil"].showviewlist = {}
        // 



    }
    
    enterroom(){
        console.log("进入房间隐藏大厅")
        this.setActive("game_node",false)
        this.setActive("top",false)
        this.setActive("bottom",false)
        this.setActive("type_list",false)
        this.setActive("scale_node",false)
    }

    isshowdaili = false

    // 确认订单
    addOrderRequest(orderID:string){
        // let data = {
        //     orderId : orderID,
        // }
        // window["net_ctr"].askMsg(1052, data);
    }

    orderRespones(data:any){
        // var orderId = data.orderId
        // var money = data.payNum

        // if(this.isSameDay()){
        //     window["adjust_ctr"].sendEvent("4iyua1");//完成购物
        //     //上报ad充值
        //     window["adjust_ctr"].sendAdBuyEvent("o2mk96", Number(money));
        //     console.log("上报订单:",money)
        // }

        // window["adjust_ctr"].sendEvent("6skf5e");//完成购物
        // //上报ad充值
        // window["adjust_ctr"].sendAdBuyEvent("fdiy2q", Number(money));
    }

    isSameDay(){
        // 获取当前时间戳
        const currentTimeStamp: number = Math.floor(Date.now() / 1000); // 毫秒级时间戳转换为秒级时间戳


        // 将时间戳转换为日期对象
        const currentDate: Date = new Date(currentTimeStamp * 1000); // 将秒级时间戳转换为毫秒级
        const anotherDate: Date = window["gameData_ctr"].getPlayerInfo().createTime

        // 检查两个日期是否在同一天
        const isSameDay: boolean = currentDate.getFullYear() === anotherDate.getFullYear() &&
                                currentDate.getMonth() === anotherDate.getMonth() &&
                                currentDate.getDate() === anotherDate.getDate();

        // 输出结果
        if (isSameDay) {
            console.log("两个时间戳在同一天");
            return true
        } else {
            console.log("两个时间戳不在同一天");
            return false
        }

    }

    onEnable(): void {
        this.loadGameList(0);
        cc.game["hall_ctr"] = this
        
        cc.game.on("h5enterroom", this.h5_enterroom, this)
        cc.game.on("flushHallMoney", this.updateGoldCoin, this)
        cc.game.on("guanbigame", this.close_web_game, this)
        cc.game.on("sb_addCoin", this.sb_addCoin, this)
        cc.game.on("addCoinWithAnimation", this.addCoinWithAnimation, this)
        cc.game.on("tanchuang", this.showTan, this)
        cc.game.on("enterpdkroom", this.enterpdkroom, this)
        cc.game.on("entertptroom", this.entertptroom, this)
        
        cc.game.on("openwebkf", this.openwebkf, this)
        
        this.recoverMusic()
        this.registerListener()
        
        window["net_ctr"].isBackLogin = false
        if(window["net_ctr"].IS_H5){
            this.getNode("h5_web").active = true
            return
        }

        window["adjust_ctr"].getDeviceInfo()
        NetManager.getInstance().closeSocket();//
        NetManager.getInstance().closeBeat();//关闭心跳
        window["net_ctr"].setRoomId(-1);

        
        
        // window["net_ctr"].loadJson("ActiveRoundConf", function(json:any){
        //     console.log("ActiveRoundConf ", json);
        //     let timeda = 0
        //     let begin = 0
        //     for (let index = 0; index < json.length; index++) {
        //         const element = json[index];
        //         // let item = cc.instantiate(this.itmeNode)
        //         // item.active = true
        //         // this.pageView.content.addChild(item)
        //         let dat = element.endTime.replace("-","")
        //         dat = dat.replace("-","")
        //         timeda = Number(dat)

        //         let begin1 = element.beginTime.replace("-","")
        //         begin1 = begin1.replace("-","")
        //         begin = Number(begin1)
        //     }

        //     // 获取当前日期
        //     const now = new Date();

        //     // 获取年、月、日
        //     const year = now.getFullYear(); // 获取年份
        //     const month = (now.getMonth() + 1).toString().padStart(2, '0'); // 月 (补 0)
        //     const day = now.getDate().toString().padStart(2, '0'); // 日 (补 0)
        //     let nowstr = Number(String(year) + String(month) + String(day))
        //     if(nowstr > timeda || nowstr < begin)
        //     {
        //         this.getNode("newyearbtn").active = false
        //     }
        //     console.log("活动是否过期",nowstr,timeda,begin)
        // }.bind(this));


        //检测是否登录。设置对应页面
        this.onCheackLogin()
        // 检查配置
        this.scheduleOnce(function(){
            window["config_ctr"].isnoconfig()
        }.bind(this),this.getRandomInt(3,5))
        if(!window["net_ctr"].isBackLogin){
            //快捷登录
            if(window["net_ctr"].firstLogin){
                var _data = window["net_ctr"].getAcount();
                if(_data){
                    if(_data.type == 1){
                        //游客自动登录
                        window["net_ctr"].louristLogin(_data.accout);
                    }else if(_data.type == 2){
                        window["net_ctr"].countLogin(_data.accout, _data.psd);
                    }else if(_data.type == 4){
                        window["net_ctr"].phoneLogin(_data.accout, _data.psd);
                    }
                }
                else
                {
                    var _data = window["net_ctr"].getYouke();
                    //游客自动登录 默认第一次登录
                    window["net_ctr"].louristLogin(_data.accout);
                }
            }
            window["config_ctr"].initUpdataTimeConfig(function(){
                window["config_ctr"].initLangageRomete();
            }.bind(this));
        }

        
        






        
        
        // window["net_ctr"].loadJson("ShopConf", function(json:any){
        //     console.log("ShopConf ", json);
            
        // }.bind(this));
        // window["net_ctr"].loadJson("GamePathConf", function(json:any){
        //     console.log("GamePathConf ", json);
            
        // }.bind(this));

        

        
        // game_param
        // window["net_ctr"].loadJson("GameParamConf", function(json:any){
        //     console.log("游戏参数表");
        // }.bind(this));
        

    }

    getRandomInt(min, max) {
        return Number(Math.random() * (max - min + 1)) + min;
    }

    onIsCanClickBtn(){
        if(!window["gameData_ctr"].getPlayerInfo()){
            window["AssetsUtil"].showSecondUi("pre_login");
        }
    }

    onCheackLogin(){
        if(window["net_ctr"].IS_H5){
            return
        }
        //是否已经登录
        if(window["gameData_ctr"].getPlayerInfo()){
            // 已登录
            this.setPlayerInfo()
            if(window["net_ctr"].getRoomId() <= 0){
                window["net_ctr"].askMsg(1024, {
                    type: 0
                })
            }
            this.getNode("idLayout").active = true
            this.getNode("coinLayout").active = true

            this.getNode("zc_btn").active = false
            this.getNode("dl_btn").active = false
            this.getNode("toplgbg").active = true
            
            this.isshowdaili = true
            
        }else{
            this.isshowdaili = false
            
            // 未登录
            this.getNode("idLayout").active = false
            this.getNode("coinLayout").active = false
            this.getNode("toplgbg").active = false
            this.getNode("zc_btn").active = true
            this.getNode("dl_btn").active = true
            cc.game.emit("hidePublicMsg");
        }

        if(window["net_ctr"].isapp){
        }

        this.quickBottomSelect("home");
    }

    onDisable(): void {
        cc.game.off("sb_addCoin", this.sb_addCoin, this)
        cc.game.off("h5enterroom", this.h5_enterroom, this)
        cc.game.off("flushHallMoney", this.updateGoldCoin, this),
        cc.game.off("guanbigame", this.close_web_game, this)
        cc.game.off("addCoinWithAnimation", this.addCoinWithAnimation, this)
        this.unRegisterListener()
        cc.game.off("tanchuang", this.showTan, this)
        cc.game.off("enterpdkroom", this.enterpdkroom, this)
        cc.game.off("entertptroom", this.entertptroom, this)
        cc.game.off("openwebkf", this.openwebkf, this)
        // window["loadBundleFlag"] = false
    }

    
    openwebkf(data: any) {
        
        this.setActive("game_view", true);
        
        if(window["net_ctr"].new_H5){
            const widget = this.getNode("game_WebView").getComponent(cc.Widget);
            // this.getNode("game_WebView").getComponent(cc.Widget).enabled = false
            this.getNode("game_WebView").getComponent(cc.Widget).right = 40
            this.getNode("game_WebView").getComponent(cc.Widget).bottom = 0
            // // this.getNode("game_WebView").removeComponent(widget)
            // console.log('New WebView Width: ', this.getNode("game_WebView").width);
            // this.getNode("game_WebView").width = this.getNode("game_WebView").width - 85;
            // console.log('New WebView Width: ', this.getNode("game_WebView").width);
            this.getNode("webclose").active = true
            this.getNode("webclose").width = 40
            this.getNode("webclose").height = 40
            this.getNode("webclose").setPosition(cc.v2(cc.winSize.width/2 - 20,cc.winSize.height/2 - 20))
            // this.getNode("game_WebView").width = cc.winSize.width - 40
            // this.getNode("game_WebView").height = cc.winSize.height
        }
        else
        {
            this.getNode("game_WebView").width = cc.winSize.width
            this.getNode("game_WebView").height = cc.winSize.height
            this.getNode("webclose").active = false
        }
        this.getCom("game_WebView", cc.WebView).url = data["url"]
    }
    
    tanIndex = 0
    //弹窗顺序
    showTan(){
        // if(window["net_ctr"].isLocal)
        // {
        //     return
        // }

        let num = 0

        if(window["net_ctr"].tanArray.length <= this.tanIndex){
            return
        }
        num = window["net_ctr"].tanArray[this.tanIndex];
        console.log("登录弹窗:",this.tanIndex,num)
        if(num == 1){
            window["AssetsUtil"].showSecondUi("pre_daili_tip")
        }
        else if(num == 2){
            window["AssetsUtil"].showSecondUi("pre_firstpay_tip")
        }
        else if(num == 3){
            window["AssetsUtil"].showSecondUi("pre_daypay_tip")
        }
        else if(num == 4){
            

        }
        else if(num == 5){
            window["AssetsUtil"].showSecondUi("pre_daili",function(daili:any){
                daili.getComponent("pre_daili").opengonggao()
            }.bind(this));
        }
        else if(num == 6){
            // window["AssetsUtil"].showSecondUi("pre_daili",function(daili:any){
            //     daili.getComponent("pre_daili").setViewActive(3)
            // }.bind(this));
            window["AssetsUtil"].showSecondUi("pre_sign_tip")
        }
        else if(num == 9){
            //宝箱 转盘
            window["AssetsUtil"].showSecondUi("pre_luckyWheel_tip");   
        }

        this.tanIndex = this.tanIndex + 1
    }

    

    showPayViewfunction(data: any) {
        this.getCom("pay_WebView", cc.WebView).url = data,
        this.setActive("pay_WebView", true)
    }
    registerListener(){
        console.log("大厅 registerListener");
        cc.game.on("1005", this.resPlaIcon, this);//修改头像回调
        cc.game.on("2201", this.resSigh, this);//签到
        cc.game.on("1040", this.playerInvite, this);//全民代理
        cc.game.on("1032", this.vipaward, this);//VIP
        cc.game.on("2001", this.hallRecivedMsg, this);//玩家属性变化
        cc.game.on("2202", this.resTimeGift, this);//在线礼包
        cc.game.on("1022", this.resShop, this),
        cc.game.on("1024", this.resEmail, this),
        cc.game.on("1048", this.resUpdataConfig, this),
        cc.game.on("1001", this.resHearBet, this),
        cc.game.on("1007", this.resPlayMsg, this),
        cc.game.on("1003", this.loginCallFunc, this);//登录
        cc.game.on("PlayerInfo", this.setPlayerInfo, this);//刷新玩家信息
        cc.game.on("flushCoin", this.updateGoldCoin, this);//刷新玩家信息
        cc.game.on("1021", this.resBindPhone, this);
        cc.game.on("1051", this.resLoginGame, this);
        cc.game.on("1052", this.orderRespones, this);
        cc.game.on("1004", this.UserRepeatedLogin, this);
        cc.game.on("onchangeAccount",this.onCheackLogin,this);
        cc.game.on("2203",this.firstpayres,this);//首充
        cc.game.on("rotationselectgame",this.rotationselectgame,this);//旋转选择按钮
        
    }
    unRegisterListener(){
        cc.game.off("rotationselectgame",this.rotationselectgame,this);//旋转选择按钮
        cc.game.off("1005", this.resPlaIcon, this);
        cc.game.off("2201", this.resSigh, this);
        cc.game.off("1040", this.playerInvite, this);//签到
        cc.game.off("2001", this.hallRecivedMsg, this);
        cc.game.off("2202", this.resTimeGift, this);
        cc.game.off("1022", this.resShop, this);
        cc.game.off("1024", this.resEmail, this);
        cc.game.off("1048", this.resUpdataConfig, this);
        cc.game.off("1001", this.resHearBet, this);
        cc.game.off("1007", this.resPlayMsg, this);
        cc.game.off("1003", this.loginCallFunc, this);//登录
        cc.game.off("PlayerInfo", this.setPlayerInfo, this);
        cc.game.off("flushCoin", this.updateGoldCoin, this);
        cc.game.off("1021", this.resBindPhone, this);
        cc.game.off("1051", this.resLoginGame, this);
        cc.game.off("1052", this.orderRespones, this);
        cc.game.off("1004", this.UserRepeatedLogin, this);
        cc.game.off("onchangeAccount",this.onCheackLogin,this);
        cc.game.off("1032", this.vipaward, this);//VIP
        cc.game.off("2203",this.firstpayres,this);
    }
    //顶号,账号在其他地方登录
    UserRepeatedLogin(){
        console.log("账号在其他地方登录")
        window["gameData_ctr"].setPlayerInfo(null)
        this.onCheackLogin()

        NetManager.getInstance().closeSocket();//
        NetManager.getInstance().closeBeat();//关闭心跳
        window["public_ctr"].showTipWin("账号在其他地方登录", function(){
            window["net_ctr"].isBackLogin = true
                window["gameData_ctr"].setPlayerInfo(null)
                cc.director.loadScene("HallScene");
        }.bind(this), null, 1);
    }
    resBindPhone(data:any){
        console.log("绑定手机回调 ", data);
        window["gameData_ctr"].getPlayerInfo().telephone = data.account;
        //手机是否绑定
        var _reward = data.reward;
        window["gameData_ctr"].getPlayerInfo().gold -= 0;
        for(let i in _reward){
            let _msg = _reward[i];
            window["gameData_ctr"].getPlayerInfo().gold += _msg.num.toNumber();
        }
        cc.game.emit("flushCoin");
        if(_reward > 0){
            window["public_ctr"].playCoinJumpAc(null, 6);
        }
        
    }
    resPlayMsg(data:any){
        console.log("更新金币:" + data.playerInfo.gold)
        
        window["gameData_ctr"].getPlayerInfo().gold = data.playerInfo.gold;
        // cc.game.emit("flushCoin");
        this.updateGoldCoin1()
    }
    resHearBet(data:any){
        window["gameData_ctr"].setSystemOffsetMs(Number(data.serverTime) - new Date().getTime());
    }
    //商城购买结果
    resShop(data:any){
        var _reward = data.reward;
        if (_reward && _reward.length > 0) {
            
            window["gameData_ctr"].getPlayerInfo().gold -= 0;
            let _num = 0;
            for(let i in _reward){
                let _msg = _reward[i];
                _num += _msg.num.toNumber();
                window["gameData_ctr"].getPlayerInfo().gold += _num;
            }
            cc.game.emit("flushCoin");
            window["public_ctr"].showFloatTip("充值成功");
            cc.game.emit("hidePayView");
            // window["public_ctr"].playCoinJumpAc();

            this.addOrderRequest(data.orderId)
        }
    }
    
    //邮件更新
    resEmail(data: any){
        console.log("邮件更新 ", data);
        let istierror = false
        var _email = data.email;
        if(!_email){
            _email = [];
        }
        let isHaveerr = false
        var _red_flag = false;
        for(let i in _email){
            let _msg = _email[i];
            if(_msg.state == 0){
                _red_flag = true;
            }
            if(_msg.reward.length && _msg.state < 2){
                _red_flag = true;
            }

            if(_msg.emailId == 802 && _msg.state == 0){
                isHaveerr = true
                // this.getNode("tikuanTip").active = true
            }
        }
        if(_red_flag){
            this.setActive("red_flag", true);
        }else{
            this.setActive("red_flag", false);
        }
        if(data.type == 2 && data.reward.length){
            window["public_ctr"].playCoinJumpAc();
        }

        if(_email.length == 0){
            // this.getNode("tikuanTip").active = false
        }
        
    }
    //配置表强制更新
    resUpdataConfig(){
        window["config_ctr"].initUpdataTimeConfig(function() {
            window["config_ctr"].initLangageRomete();
        }.bind(this));
    }
    //玩家属性变化
    hallRecivedMsg(data:any){
        // console.log("大厅通知金币变化",data)
        for (let obj of data.change) {
            let itemData = {
                changeIndex : obj.changeIndex,
                changeValue : obj.changeValue,
                playerId : data.playerId
            }
            if(itemData.changeIndex == 200001){
                // console.log("刷新金币11111111111111111:",_value)
                if(itemData.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
                    var _value = obj.value-0;
                    console.log("刷新金币2001 ", _value);
                    window["gameData_ctr"].getPlayerInfo().gold = _value;
                    cc.game.emit("flushCoin");

                    cc.game.emit("update_game_Coin");
                }else{
                    //
                    // console.log("刷新别人金币");
                    cc.game.emit("flushPlayCoin2001", itemData.playerId, (obj.value-0));
                }
                
            }
            if(itemData.changeIndex == 200002){
                if(itemData.playerId == window["gameData_ctr"].getPlayerInfo().playerId){
                    window["gameData_ctr"].getPlayerInfo().gold -= 0;
                    var _changeValue = obj.changeValue;
                    var _list = _changeValue.split("-");
                    if(_list.length > 1){
                        var _value = _list[1]-0;
                        window["gameData_ctr"].getPlayerInfo().gold += _value;
                    }else{
                        var _value = _changeValue-0;
                        window["gameData_ctr"].getPlayerInfo().gold -= _value;
                    }
                    cc.game.emit("flushCoin");

                    cc.game.emit("update_game_Coin");
                }
                
            }
        }
    }
    //获取最近可领取礼包剩余时间
    getDeleGitTime():number{
        var _time = new Date();
        var _hour = _time.getHours();
        var _min = _time.getMinutes();
        var _sec = _time.getSeconds();
        for(let i = 0; i < 3; i++){
            //不可领取
            let _deleHour = [12,18,20][i] - _hour;
            let _allSec = _deleHour*60*60 - _min*60 - _sec;
            if(_allSec <= 0){
                continue;
            }
            return _allSec;
        }
        return 0;
    }
    resTimeGift(data:any){
        // let ishave = false
        // for (let index = 0; index < data.data.length; index++) {
        //     let element = data.data[index];
        //     if(element.state == 1){
        //         ishave = true
        //     }
        // }
        // this.getNode("diandian3").active = ishave

        // var _reward = data.reward;
        // if(_reward){
        //     //获得奖励的金币
        //     window["gameData_ctr"].getPlayerInfo().gold -= 0;
        //     for(let i in _reward){
        //         let _msg = _reward[i];
        //         window["gameData_ctr"].getPlayerInfo().gold += _msg.num.toNumber();
        //     }
        //     cc.game.emit("flushCoin");
        // }
        // if(data.type == 0){
        //     var _rewardFlag = false;
        //     var _showFlag = false;
        //     var _index = -1;
        //     for(let i = 0; i < 3; i++){
        //         let _msg = data.data[i];
        //         //处于领奖时间内
        //         switch(_msg.state){
        //             case 0:
        //                 //  未开始  
        //                 if(_index < 0){
        //                     _index = i;
        //                     _showFlag = true;
        //                 }
        //             break;
        //             case 1:// 已完成
        //                 //显示领奖按钮
        //                 _rewardFlag = true;
        //                 _showFlag = true;
        //             break;
        //         }
        //     }
        //     if(_rewardFlag){
        //         // this.getNode("gift_btn").active = true
        //         this.setActive("gift_sp", true),
        //         this.setActive("gift_img", false),
        //         this.getCom("time_lb", cc.Label).string = "00:00",
        //         // this.getCom("time_lbklq", cc.Label).string = window["config_ctr"].getLanguageMsg("可领"),
        //         this.setActive("time_lb", true)
        //     }else{
        //         // this.getNode("gift_btn").active = false
        //         this.setActive("gift_sp", false);
        //         this.setActive("gift_img", true);
        //         // this.getCom("time_lbklq", cc.Label).string = window["config_ctr"].getLanguageMsg("可领");
        //         this.setActive("time_lb", true),
        //         this.getCom("time_lb", timeLabel).starDownTime(this.getDeleGitTime(),function(){
        //             this.setActive("gift_sp", true);
        //             this.setActive("gift_img", false);
        //         }.bind(this),2);

        //         if(_showFlag){
        //             this.setActive("gift_sp", false);
        //             this.setActive("gift_img", true);
        //             // this.getCom("time_lbklq", cc.Label).string = window["config_ctr"].getLanguageMsg("可领");
        //             this.setActive("time_lb", true);
        //             this.getCom("time_lb", timeLabel).starDownTime(this.getDeleGitTime(), function() {
        //                 this.setActive("gift_sp", true);
        //                 this.setActive("gift_img", false);
        //             }.bind(this), 2);
        //         }else{
        //             this.setActive("gift_sp", false);
        //             this.setActive("gift_img", true);
        //             this.setActive("time_lb", false);
        //             // this.getCom("time_lbklq", cc.Label).string = "";
        //         }
        //     }
        // }else{
        //     window["net_ctr"].askMsg(2202, {
        //         type: 0
        //     }); 
        // }
    }
    //恢复大厅音乐
    recoverMusic(){
        if(window["public_ctr"].allowPlayMusicBg()){
            //
            window["AssetsUtil"].playMusicBg("hall_bg");
        }else{
            
        }
    }
    //关闭大厅音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("hall_bg");
    }
    resSigh(data:any){
        if(data.type == 0){
            
            if(data.sign == 0){
                this.getNode("diandian2").active = true
            }
            else{
                this.getNode("diandian2").active = false
            }
        }

        
        if(data.type != 1){
            
            // if(data.sign == 0){
            //     this.getNode("sign_btn").active = true
            // }
            // else{
            //     this.getNode("sign_btn").active = false
            // }
            return;
        }
        this.getNode("diandian2").active = false
        // this.getNode("sign_btn").active = false
        console.log("签到奖励");
        var _reward = data.reward;
        window["gameData_ctr"].getPlayerInfo().gold -= 0;
        for(let i in _reward){
            let _msg = _reward[i];
            window["gameData_ctr"].getPlayerInfo().gold += _msg.num.toNumber();
        }
        cc.game.emit("flushCoin");
        window["public_ctr"].playCoinJumpAc();
    }
    //vip奖励金币
    vipaward(data:any){
        if(data.type == 4){
            //vip变化
            let configArray = data.param.split("_");
            window["gameData_ctr"].getPlayerInfo().vipExperience = Number(configArray[0])
            window["gameData_ctr"].getPlayerInfo().vip = Number(configArray[1])
            return
        }

        
        if(data.type != 1 && data.type != 5){
            return;
        }
        // this.getNode("sign_btn").active = false
        console.log("领取vip奖金");
        var _reward = data.reward;
        window["gameData_ctr"].getPlayerInfo().gold -= 0;
        for(let i in _reward){
            let _msg = _reward[i];
            window["gameData_ctr"].getPlayerInfo().gold += _msg.num.toNumber();
        }
        if(_reward.length > 0){
            window["public_ctr"].playCoinJumpAc();
        }
        
        cc.game.emit("flushCoin");
    }



    //大厅加钱动画
    sb_addCoin(data:any){

        // this.getNode("sign_btn").active = false
        console.log("大小结算");
        var _reward = data.coin;
        window["gameData_ctr"].getPlayerInfo().gold -= 0;
        if(_reward > 0){
            window["gameData_ctr"].getPlayerInfo().gold += Number(_reward);
            window["public_ctr"].playCoinJumpAc();
        }
        
        cc.game.emit("flushCoin");
    }

    //大厅加钱动画
    addCoinWithAnimation(data:any){

        // this.getNode("sign_btn").active = false
        var _reward = data.coin;
        window["gameData_ctr"].getPlayerInfo().gold -= 0;
        if(_reward > 0){
            window["gameData_ctr"].getPlayerInfo().gold += Number(_reward);
            window["public_ctr"].playCoinJumpAc();
        }
        
        cc.game.emit("flushCoin");
    }

    //首充奖励金币
    firstpayres(data:any){
        // if(data.type == 1){
        //     console.log("领取首充奖金");
        //     var _reward = data.reward;
        //     window["gameData_ctr"].getPlayerInfo().gold -= 0;
        //     for(let i in _reward){
        //         let _msg = _reward[i];
        //         window["gameData_ctr"].getPlayerInfo().gold += _msg.num.toNumber();
        //     }
        //     if(_reward.length > 0){
        //         window["public_ctr"].playCoinJumpAc();
        //     }
            
        //     cc.game.emit("flushCoin");
        // }
        // else{
        //     let ishaveaward = false
        //     for (let index = 0; index < data.payInfo.length; index++) {
        //         let element = data.payInfo[index];
        //         if(element.state == 1){
        //             ishaveaward = true
        //         }
                
        //     }

        //     this.getNode("diandian").active = ishaveaward
        // }
        // // this.getNode("sign_btn").active = false
        
    }
    //领取佣金
    playerInvite(data:any){
        
        if(data.type != 1){
            return;
        }
        // this.getNode("sign_btn").active = false
        console.log("领取全民代理佣金");
        var _reward = data.reward;
        window["gameData_ctr"].getPlayerInfo().gold -= 0;
        for(let i in _reward){
            let _msg = _reward[i];
            window["gameData_ctr"].getPlayerInfo().gold += _msg.num.toNumber();
        }
        if(_reward.length > 0){
            window["public_ctr"].playCoinJumpAc();
        }
        
        cc.game.emit("flushCoin");
    }

    curSelectGameType = 0;
    gameScrollPosY = [300,700,1200,1700,2300,2800,3300,3800,4053];
    //游戏筛选按钮
    selectTypeGame(event:cc.Toggle, data:string){
        let index = Number(data);
        if(this.curSelectGameType == Number(data)) return;
        // this.loadGameList(Number(data));
        // this.curSelectGameType = Number(data);
        let scrollView = cc.find("home/game_ScrollView_allTest",this.node);
        // let content = event.node.parent.parent;
        // let vct = cc.v2(0,0);
        // if(index == 1){
        //     vct = cc.v2(0,1);
        // }else if(index >= 9){
        //     vct = cc.v2(0,0);
        // }else{
        //     let y = (9-index)*503-index*10;
        //     vct = cc.v2(0,(y)/(scrollView.getComponent(cc.ScrollView).content.height-1063));
            
        // }
        // scrollView.getComponent(cc.ScrollView).scrollTo(vct,1);
        // cc.tween(scrollView.getComponent(customScrollList).content)
        // .to(0.5,{y:this.gameScrollPosY[index-1]})
        // .start();

        scrollView.getComponent(customScrollList).setContentDistance(this.gameScrollPosY[index-1])
        // scrollView.getComponent(customScrollList).content.y = this.gameScrollPosY[index-1];
    }

    rotationselectgame(data:any){
        // this.loadGameList(Number(data))
    }

    select_scroll = 0
    all_game_type = {};//游戏类型
    all_type = [];//总类型
    platform_type = [];//厂商平台类型
    all_platform_type = [];//厂商平台类型
    name2type = {all:10,};
    newTypeObj = {bet:"Bet",fish:"Fish",jackpot:"JACKPOT",live:"LIVE",mini:"MINIGAME",poker:"Brand",slots:"SLOT",sports:"Sports"};
    newOrderObj = {bet:5,fish:6,jackpot:9,live:8,mini:7,poker:4,slots:3,sports:2};
    typeSfNum = {HOT:1,Bet:6,Fish:5,JACKPOT:2,LIVE:3,MINIGAME:4,Brand:7,SLOT:8,Sports:9};

    allGameList = {};
    //加载游戏列表
    loadGameList(type:number = 0){
        console.log("loadGameList type == ",type)
        if(window["net_ctr"].IS_H5){
            const gameConfig = window["config_ctr"].game_config;
            let list = [];
            for(let i in gameConfig){
                gameConfig[i]["playType"] = i;
                const info = gameConfig[i];
                list.push(info);
            }
            
            console.log("loadGameList list = ",list);
            this.getCom("game_ScrollView", ScrollViewCtr).dataList = list;
            return;
        }
        let gamelist = []
        window["net_ctr"].loadJson("GameList2Conf", function(gamejson:any){
            console.log("游戏列表gamejson",gamejson);
            gamejson.forEach(info => {
                let platform = info.platform;   
                const allType = info.gameType.split("|");
                if(allType.indexOf("platform") == -1){

                    this.allGameList[info.gameId] = info;

                    info.typeName = "ALL";
                    const obj = Object.assign({}, info);
                    // this.all_game_type["ALL"].push(obj);
                    this.all_type.push(obj)

                    if(!this.all_platform_type["ALL"]){
                        this.all_platform_type["ALL"] = [];
                    }
                    const objAll = Object.assign({}, info);
                    objAll.type = "ALL";
                    this.all_platform_type["ALL"].push(objAll);
                    // if(platform == "9WICKETS"){
                    //     platform = "WICKETS"
                    // }
                    if(platform != "vn888"){
                        if(!this.all_platform_type[platform]){
                            this.all_platform_type[platform] = [];
                        }
                        const objOther = Object.assign({}, info);
                        objOther.type = platform;
                        this.all_platform_type[platform].push(objOther);
                    }

                }
                
                if(!this.all_game_type["HOT"]){
                    this.all_game_type["HOT"] = {};                    
                }
                if(!this.all_game_type["HOT"]["dataList"]){
                    this.all_game_type["HOT"]["dataList"] = [];                    
                }
                if(Number(info.hot) > 0){
                    info.typeName = "HOT";
                    this.all_game_type["HOT"].itemType = 2;
                    this.all_game_type["HOT"].order = 98;
                    const obj1 = Object.assign({}, info);
                    this.all_game_type["HOT"]["dataList"].push(obj1);
                }                

                allType.forEach(type => {
                    if(type == "platform"){
                        this.platform_type.push(info);
                    }else{
                        const newType = this.newTypeObj[type];      
                        const newOrder = this.newOrderObj[type];              
                        if(!this.all_game_type[newType]){
                            this.all_game_type[newType] = {};
                        }
                        if(!this.all_game_type[newType]["dataList"]){
                            this.all_game_type[newType]["dataList"] = [];
                        }
                        info.typeName = newType;
                        this.all_game_type[newType].itemType = 2;
                        this.all_game_type[newType].order = newOrder;
                        const obj = Object.assign({}, info);
                        this.all_game_type[newType]["dataList"].push(obj);
                    }
                    
                });
            });
            window["config_ctr"]["allGameInfo"] = this.allGameInfo;
            console.log("游戏列表gamejson this.all_game_type = ",this.all_game_type);
            // this.all_game_type.sort((a,b)=>{
            //     a.order-b.order;
            // })
            // const arr = Object.entries(this.all_game_type);
            const sortedEntries = Object.entries(this.all_game_type).sort((a, b) => b[1]["order"] - a[1]["order"]);
            let arr = [];
            sortedEntries.forEach((info)=>{
                arr.push(info[1]);
            })

            cc.find("home/game_ScrollView_allTest",this.node).getComponent(customScrollList).dataList = arr;            

            
            // for (let index = 0; index < gamejson.length; index++) {
            //     let gameitem = gamejson[index];
            //     let newItem = {
            //         gameIcon:gameitem.iconApp,
            //         id:gameitem.id,
            //         gameName:gameitem.desc,
            //         gameId:gameitem.gameId,
            //         type: Number(gameitem.type),
            //         gameType:gameitem.gameType,
            //         order:gameitem.order,
            //         state:gameitem.state,
            //         platform:gameitem.platform,
            //         hot:gameitem.hot,
            //         bigpic:gameitem.bigpic,
            //         vertical:0
            //     }
            //     //gameitem.vertical
            //     if(gameitem.gameId != 200 && gameitem.stateApp == 1 && Number(gameitem.gameId) != 1002){
            //         gamelist.push(newItem)
            //     }
                
            // }


            // this.getNode("fish_btn").active = false
            // this.getNode("game_ScrollView2").active = false
            
            // this.getNode("game_ScrollView").zIndex = 0;  // 顶部 ScrollView 的层级低
            // this.getNode("game_ScrollView1").zIndex = 1;  // 底部 ScrollView 的层级高
            // let newList = []
            // // newList = gamelist
            // if(type == 0){
                
            //     this.select_scroll = 0
            //     //热门
            //     for (let index = 0; index < gamelist.length; index++) {
            //         let element = gamelist[index];
            //         if (element.hot == 1) {
            //             newList.push(element)
            //         }
            //     }

            //     console.log("热门")
            //     this.getNode("game_ScrollView").active = true
            //     this.getNode("game_ScrollView1").active = false
            //     // this.getNode("fish_btn").active = true
            //     newList.sort((a, b) => a.order - b.order);
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView", ScrollViewCtr).dataList = newList
            //     this.getNode("game_ScrollView1").zIndex = 0;  // 顶部 ScrollView 的层级低
            //     this.getNode("game_ScrollView").zIndex = 1;  // 底部 ScrollView 的层级高
            // }
            // else if(type == 9){
            //     // console.log("最近玩过")
            //     let playlist = window["Util"].getLocalDate("playgamelistnow1")
            
            //     console.log("最近玩过:",playlist)
            //     if(playlist){
            //         let ishavefish = false
            //         for (let index = 0; index < playlist.game.length; index++) {
            //             let gameid = Number(playlist.game[index]);
            //             if(gameid == 1){
            //                 ishavefish = true
            //             }
            //         }
                    

            //         if(ishavefish){
            //             // 有捕鱼
            //             console.log("有捕鱼")
            //             this.select_scroll = 0
                        
            //             for (let index = 0; index < playlist.game.length; index++) {
            //                 let gameid = Number(playlist.game[index]);
            //                 for (let index1 = 0; index1 < gamelist.length; index1++) {
            //                     let element = gamelist[index1];
            //                     if (element.id == gameid && element.id != 1) {
            //                         newList.push(element)
            //                     }
            //                 }
            //             }

            //             // console.log("热门")
            //             this.getNode("game_ScrollView").active = true
            //             this.getNode("game_ScrollView1").active = false
            //             // this.getNode("fish_btn").active = true
            //             this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //             this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //             this.getCom("game_ScrollView", ScrollViewCtr).dataList = newList
            //             this.getNode("game_ScrollView1").zIndex = 0;  // 顶部 ScrollView 的层级低
            //             this.getNode("game_ScrollView").zIndex = 1;  // 底部 ScrollView 的层级高


            //         }
            //         else{
                        
            //             //没有捕鱼
            //             this.select_scroll = 1
            //             for (let index = 0; index < playlist.game.length; index++) {
            //                 let gameid = Number(playlist.game[index]);
            //                 for (let index1 = 0; index1 < gamelist.length; index1++) {
            //                     let element = gamelist[index1];
            //                     if (element.id == gameid) {
            //                         newList.push(element)
            //                     }
            //                 }
            //             }
            //             console.log("没有捕鱼",newList)
            //             this.getNode("game_ScrollView").active = false
            //             this.getNode("game_ScrollView1").active = true
            //             this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //             this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //             this.getCom("game_ScrollView1", ScrollViewCtr).dataList = newList
            //         }


            //     }
            //     else{
            //         this.select_scroll = 1
            //         newList = []

            //         this.getNode("game_ScrollView").active = false
            //         this.getNode("game_ScrollView1").active = true
            //         this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //         this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //         this.getCom("game_ScrollView1", ScrollViewCtr).dataList = newList
            //     }

            // }
            // else if(type == 1){
            //     this.select_scroll = 1
            //     //百人
            //     for (let index = 0; index < gamelist.length; index++) {
            //         let element = gamelist[index];
            //         if (element.gameType.includes("bet")) {
            //             newList.push(element)
            //         }
            //     }

            //     this.getNode("game_ScrollView").active = false
            //     this.getNode("game_ScrollView1").active = true
            //     newList.sort((a, b) => a.order - b.order);
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = newList
            // }
            // else if(type == 2){
            //     this.select_scroll = 1
            //     //捕鱼
            //     for (let index = 0; index < gamelist.length; index++) {
            //         let element = gamelist[index];
            //         if (element.gameType.includes("fish")) {
            //             newList.push(element)
            //         }
            //     }
            //     // this.getNode("fish_btn").active = true
            //     // this.getNode("game_ScrollView").active = true
            //     // this.getNode("game_ScrollView1").active = false
            //     // newList.sort((a, b) => a.order - b.order);
            //     // this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //     // this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //     // this.getCom("game_ScrollView", ScrollViewCtr).dataList = newList
            //     // this.getNode("game_ScrollView1").zIndex = 0;  // 顶部 ScrollView 的层级低
            //     // this.getNode("game_ScrollView").zIndex = 1;  // 底部 ScrollView 的层级高


            //     this.getNode("game_ScrollView").active = false
            //     this.getNode("game_ScrollView1").active = true
            //     newList.sort((a, b) => a.order - b.order);
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = newList
            // }
            // else if(type == 3){
            //     this.select_scroll = 1
            //     //slots
            //     for (let index = 0; index < gamelist.length; index++) {
            //         let element = gamelist[index];
            //         if (element.gameType.includes("slots")) {
            //             newList.push(element)
            //         }
            //     }

            //     this.getNode("game_ScrollView").active = false
            //     this.getNode("game_ScrollView1").active = true
            //     newList.sort((a, b) => a.order - b.order);
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = newList
            // }
            // else if(type == 4){
            //     this.select_scroll = 1
            //     //jackpot
            //     for (let index = 0; index < gamelist.length; index++) {
            //         let element = gamelist[index];
            //         if (element.gameType.includes("jackpot")) {
            //             newList.push(element)
            //         }
            //     }


            //     this.getNode("game_ScrollView").active = false
            //     this.getNode("game_ScrollView1").active = true
            //     newList.sort((a, b) => a.order - b.order);
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = newList


                
            // }
            // else if(type == 5){
            //     this.select_scroll = 1
            //     //live
            //     for (let index = 0; index < gamelist.length; index++) {
            //         let element = gamelist[index];
            //         if (element.gameType.includes("live")) {
            //             newList.push(element)
            //         }
            //     }


            //     this.getNode("game_ScrollView").active = false
            //     this.getNode("game_ScrollView1").active = true
            //     newList.sort((a, b) => a.order - b.order);
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = newList


            // }
            // else if(type == 6){
            //     this.select_scroll = 2
            //     //厂商
            //     for (let index = 0; index < gamelist.length; index++) {
            //         let element = gamelist[index];
            //         if (element.gameType == "platform") {
            //             newList.push(element)
            //             console.log(element.gameIcon)
            //         }
            //     }

            //     this.getNode("game_ScrollView").active = false
            //     this.getNode("game_ScrollView1").active = false
            //     this.getNode("game_ScrollView2").active = true
            //     newList.sort((a, b) => a.order - b.order);
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView2", ScrollViewCtr).dataList = newList


            // }
            // else if(type == 7){
            //     this.select_scroll = 1
            //     //mini
            //     for (let index = 0; index < gamelist.length; index++) {
            //         let element = gamelist[index];
            //         if (element.gameType.includes("mini")) {
            //             newList.push(element)
            //         }
            //     }


            //     this.getNode("game_ScrollView").active = false
            //     this.getNode("game_ScrollView1").active = true
            //     newList.sort((a, b) => a.order - b.order);
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = newList


            // }
            // else if(type == 8){
            //     this.select_scroll = 1
            //     //体育
            //     for (let index = 0; index < gamelist.length; index++) {
            //         let element = gamelist[index];
            //         if (element.gameType.includes("sports")) {
            //             newList.push(element)
            //         }
            //     }


            //     this.getNode("game_ScrollView").active = false
            //     this.getNode("game_ScrollView1").active = true
            //     newList.sort((a, b) => a.order - b.order);
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
            //     this.getCom("game_ScrollView1", ScrollViewCtr).dataList = newList


            // }
        }.bind(this));
        


        
       
    }

    getGameInfoByGameId(key:string){
        if(!this.allGameList || Object.keys(this.allGameList).length <= 0) return [];
        return this.allGameList[key]
    }

    getAllPlatform(){
        return this.all_platform_type;
    }

    flushAllTypeNum = 0;
    flushGameType(item: cc.Node, data: any, index: number) {
        console.log(data);
        
        if(data.itemType == 1){
            // this.updateGoldCoin();
        }else{
            this.flushAllTypeNum++;
            const type = data["dataList"][0]["typeName"];
            item.attr({gameType:type});
            item.getChildByName("gameIcon").getComponent(cc.Sprite).spriteFrame = this.gameTypeSpriteFrame[this.typeSfNum[data["dataList"][0]["typeName"]]]
            // item.getChildByName("gameTitle").getComponent(cc.Label).string = type+"";           

            const newScrollView = cc.find("game_ScrollView_single",item);
            const content = cc.find("view/game_list",newScrollView);
            newScrollView.getComponent(customScrollList).dataList = data["dataList"];
            if(this.flushAllTypeNum >= Object.keys(this.typeSfNum).length){
                // this.flushScrollViewShow(cc.find("home/game_ScrollView_all",this.node).getComponent(cc.ScrollView))
                this.flushAllTypeNum = 0;
            }

            cc.find("bg/all",item).on(cc.Node.EventType.TOUCH_END,this.goSearchAllGame,this)
            cc.find("bg/leftNode",item).on(cc.Node.EventType.TOUCH_END,this.leftClick.bind(this,item.getChildByName("game_ScrollView_single")),this)
            cc.find("bg/rightNode",item).on(cc.Node.EventType.TOUCH_END,this.rightClick.bind(this,item.getChildByName("game_ScrollView_single")),this)
        }
        
    }

    rightClick(scrollView){
        let ts = scrollView.getComponent(customScrollList);
        if(ts.content.width <= ts.limitDistance) return;
        let tarX = ts.content.x-ts.limitDistance;
        if(tarX > 0) tarX= 0;
        if(tarX < -(ts.content.width-ts.limitDistance)) tarX = -(ts.content.width-ts.limitDistance);
        for(let i = 0;i <= ts.content.children.length-1;i++){
            ts.content.children[i].getChildByName("img_game_node").active = true;
            ts.content.children[i].getChildByName("bundle_load").active = true;
            ts.content.children[i].getChildByName("kuang").active = true;
        }
        
    
        cc.tween(ts.content)
        .to(0.5,{x:tarX})
        .delay(0.5)
        .call(()=>{  
            let page = Math.floor(ts.content.x/ts.limitDistance);
            this.flushItemShow(ts.content,Math.abs(page),ts.num,ts.pageNum,ts.limitDistance,"game_ScrollView_single");
             
        })
        .start();
    }

    leftClick(scrollView){
        let ts = scrollView.getComponent(customScrollList);
        if(ts.content.width <= ts.limitDistance) return;
        let tarX = ts.content.x+ts.limitDistance;
        if(tarX > 0) tarX= 0;
        if(tarX < -(ts.content.width-ts.limitDistance)) tarX = -(ts.content.width-ts.limitDistance);
        for(let i = 0;i <= ts.content.children.length-1;i++){
            ts.content.children[i].getChildByName("img_game_node").active = true;
            ts.content.children[i].getChildByName("bundle_load").active = true;
            ts.content.children[i].getChildByName("kuang").active = true;
        }
        cc.tween(ts.content)
        .to(0.5,{x:tarX})
        .call(()=>{
            let page = Math.floor(ts.content.x/ts.limitDistance);
            this.flushItemShow(ts.content,Math.abs(page),ts.num,ts.pageNum,ts.limitDistance,"game_ScrollView_single")
        })
        .start();
    }



    goSearchAllGame(){
        this.showUIByBundleUrl("prefab/pre_searchAllGame",(node)=>{
            node.getComponent("pre_searchAllGame").init(this.all_platform_type);
        });
    }


    gameItem = {}
    // //刷新游戏子项
    // flushGameItem(item:cc.Node, data:any, index:number){
    //     // 
    //     if(data.platform != "vn888"){
            

    //         let tex = this.imgList[data.gameIcon.substring(data.gameIcon.lastIndexOf('/') + 1)]
    //         if(tex){
    //             console.log("缓存有图片了")
    //             item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(tex);
                
    //         }else{
    //             console.log("缓存没有图片")
    //             cc.assetManager.loadRemote(data.gameIcon, { ext: '.png' }, (err, texture: cc.Texture2D) => {
    //                 if (err) {
    //                     console.error('Failed to load remote image:', err);
    //                     return;
    //                 }
    //                 // console.log("加载图片结果",spri,texture)
    //                 // 创建一个新的 SpriteFrame 并将下载的 Texture2D 赋值给它
    //                 if(item){
    //                     item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(texture);
                        
    //                 }
    //                 this.imgList[data.gameIcon.substring(data.gameIcon.lastIndexOf('/') + 1)] = texture
    //             });
    //         }
    //         // item.scale = 2

    //     }else{
    //         // console.log("创建游戏",data.gameId,data.type)
    //         window["AssetsUtil"].createPrefab(data.gameId + "_item", item.getChildByName("game_img"));
    //     }

    //     this.gameItem[data.gameName] = item
        
    // }

    // 刷新游戏子项
    async flushGameItem(item: cc.Node, data: any, index: number) {
        const iconStr = data.gameIcon || data.icon;
        // 检查平台
        // if (data.platform !== "vn888") {
            
            let tex = this.imgList[iconStr.substring(iconStr.lastIndexOf('/') + 1)];
            if(item.getChildByName("kuang"))
            {
                item.getChildByName("kuang").active = true
            }
            item.attr({data:data});
            
            if (tex) {
                console.log("缓存有图片了");
                if(item.getChildByName("img_game_node"))
                {
                    item.getChildByName("img_game_node").getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(tex);
                }
                else
                {
                    item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(tex);
                }
                
            } else {
                console.log("缓存没有图片");

                try {
                    // 使用异步函数加载图片
                    const texture = await this.loadImageAsync(iconStr);

                    // 确保节点没有被销毁
                    if (item) {
                        if(item.getChildByName("img_game_node"))
                        {
                            item.getChildByName("img_game_node").getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(texture);
                        }
                        else
                        {
                            item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(texture);
                        }
                        
                    }

                    // 将加载的纹理保存到缓存
                    this.imgList[iconStr.substring(iconStr.lastIndexOf('/') + 1)] = texture;
                } catch (err) {
                    console.error('Failed to load remote image:', err);
                }
            }
        // } else {
        //     if(item.getChildByName("kuang"))
        //         {
        //             item.getChildByName("kuang").active = false
        //         }

        //     // item.getChildByName("kuang").active = false
        //     if(item.getChildByName("img_game_node"))
        //     {
        //         // 使用 prefab 创建
        //         window["AssetsUtil"].createPrefab(data.gameId + "_item", item.getChildByName("img_game_node").getChildByName("game_img"));
        //     }
        //     else
        //     {
        //         // 使用 prefab 创建
        //         window["AssetsUtil"].createPrefab(data.gameId + "_item", item.getChildByName("game_img"));
        //     }
            
        // }

        item.on(cc.Node.EventType.TOUCH_START,this.onClickGameStart,this);
        item.on(cc.Node.EventType.TOUCH_END,this.onClickGame.bind(this,data),this);
        // 存储 item
        this.gameItem[data.gameName] = item;
    }



    imgList = {}
    // //刷新厂商子项
    // flushGameItem1(item:cc.Node, data:any, index:number){
    //     let tex = this.imgList[data.gameIcon.substring(data.gameIcon.lastIndexOf('/') + 1)]
    //     if(tex){
    //         console.log("缓存有图片了")
    //         item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(tex);
    //     }else{

    //         console.log("缓存没有图片")
    //         cc.assetManager.loadRemote(data.gameIcon, { ext: '.png' }, (err, texture: cc.Texture2D) => {
    //             if (err) {
    //                 console.error('Failed to load remote image:', err);
    //                 return;
    //             }
    //             // console.log("加载图片结果",spri,texture)
    //             // 创建一个新的 SpriteFrame 并将下载的 Texture2D 赋值给它
    //             item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(texture);
    //             this.imgList[data.gameIcon.substring(data.gameIcon.lastIndexOf('/') + 1)] = texture
    //             // 将 SpriteFrame 赋值给目标 Sprite 组件
    //             // this.sprite.spriteFrame = spriteFrame;
    //         });
    //     }
        

    // }



    // 刷新厂商子项
    async flushGameItem1(item: cc.Node, data: any, index: number) {
        let tex = this.imgList[data.gameIcon.substring(data.gameIcon.lastIndexOf('/') + 1)];

        if (tex) {
            console.log("缓存有图片了");
            item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(tex);
            
        } else {
            console.log("缓存没有图片");

            try {
                // 使用异步函数加载图片
                const texture = await this.loadImageAsync(data.gameIcon);
                // 将加载的纹理赋值给 Sprite
                item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(texture);
                
                
                // 将纹理存入缓存
                this.imgList[data.gameIcon.substring(data.gameIcon.lastIndexOf('/') + 1)] = texture;
            } catch (err) {
                console.error('Failed to load remote image:', err);
            }
        }
    }

    // 异步加载图片
    async loadImageAsync(url: string): Promise<cc.Texture2D> {
        return new Promise((resolve, reject) => {
            cc.assetManager.loadRemote(url, { ext: '.png' }, (err, texture: cc.Texture2D) => {
                if (err) {
                    reject(err); // 失败时调用 reject
                } else {
                    resolve(texture); // 成功时调用 resolve
                }
            });
        });
    }

    // loadAndCacheRemote(url: string, callback: (texture) => void) {
    //     const filePath = jsb.fileUtils.getWritablePath() + 'remote_assets/' + url.substring(url.lastIndexOf('/') + 1);
    
    //     if (jsb.fileUtils.isFileExist(filePath)) {
    //         // 如果文件已经存在，直接加载本地文件
    //         cc.assetManager.loadRemote(filePath, { ext: '.png' }, (err, texture:cc.Texture2D) => {
    //             if (err) {
    //                 console.error('Failed to load local asset:', err);
    //                 return
    //             }
    //             callback(texture);
    //         });
    //     } else {
    //         // 文件不存在，从远程加载并保存到本地
    //         cc.assetManager.loadRemote(url, (err, texture:cc.Texture2D) => {
    //             if (err) {
    //                 console.error('Failed to load remote asset:', err);
                   
    //                 return;
    //             }
    //             // 保存到本地文件
    //             jsb.fileUtils.writeDataToFile(texture, filePath);
    //             callback(texture);
    //         });
    //     }
    // }

    

    //点击厂商
    onchangshang(event:cc.Event, data:string){
        this.select_scroll = 1
        var _data = this.getCom("game_ScrollView2", ScrollViewCtr).getDataByUuid(event.target.uuid);

        // this.getNode("bck").active = true
        
        let gamelist = []
        window["net_ctr"].loadJson("GameList2Conf", function(gamejson:any){
            console.log("gamejson",gamejson)
            for (let index = 0; index < gamejson.length; index++) {
                let gameitem = gamejson[index];
                let newItem = {
                    gameIcon:gameitem.iconApp,
                    id:gameitem.id,
                    gameName:gameitem.desc,
                    gameId:gameitem.gameId,
                    type: Number(gameitem.type),
                    gameType:gameitem.gameType,
                    order:gameitem.order,
                    state:gameitem.state,
                    platform:gameitem.platform,
                    hot:gameitem.hot,
                    vertical:gameitem.vertical
                }
                
                if(gameitem.gameId != 200 && gameitem.stateApp == 1){
                    gamelist.push(newItem)
                }
                
            }
        }.bind(this));
        this.getNode("fish_btn").active = false
        let newList = []
        for (let index = 0; index < gamelist.length; index++) {
            let element = gamelist[index];
            if (element.gameType != "platform" && element.platform == _data.platform) {
                newList.push(element)
            }
        }

        console.log("厂商游戏:",newList)

        this.getNode("game_ScrollView").active = false
        this.getNode("game_ScrollView1").active = true
        this.getNode("game_ScrollView2").active = false
        newList.sort((a, b) => a.order - b.order);
        this.getCom("game_ScrollView", ScrollViewCtr).dataList = []
        this.getCom("game_ScrollView1", ScrollViewCtr).dataList = newList
    }


    //修改头像回调
    resPlaIcon(data:any){
        // console.log("修改头像回调 ", data);
        // window["gameData_ctr"].getPlayerInfo().icon = data.icon;
        // window["gameData_ctr"].getPlayerInfo().nickName = data.nickName;
        // this.setString("vipinfo","VIP" + String(window["net_ctr"].getPlayerVip()))
        // window["AssetsUtil"].setSpriteFrame("head_" + data.icon, this.getCom("head_img", cc.Sprite));
        // if(window["net_ctr"].getPlayerVip() > 0){
        //     console.log("修改VIP头像框")
        //     this.getNode("vipkuang").active = true
        //     // this.getNode("userkuang").active = false
        //     window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("vipkuang", cc.Sprite));
        // }else{
        //     this.getNode("vipkuang").active = false
        //     // this.getNode("userkuang").active = true
        // }
        
        
        // this.setString("player_name_lb", window["gameData_ctr"].getPlayerInfo().nickName);
    }
    initConfig(callFunc:Function = null){
        var _list = ["FishLineRouteConf", "FishRoomConf", "FishSettingConf", "FishBatteryConf", "FishWingConf", "FishSkillConf", "FishMapConf", "SkillConf"];
        var _index = 0;
        var _loadFunc = function(){
            var _url = _list[_index];
            _index++;
            if(_url){
                window["config_ctr"].loadJson(_url, function(){
                    _loadFunc();
                }.bind(this));
            }else{
                if(callFunc){
                    callFunc();
                }
            }
        };
        _loadFunc();
    }
    getBundleUrl(roteFalg:string = "A"){
        switch(roteFalg){
            case "A":
                return window["config"].bundle;
            break;
            case "B":
                return window["config"].bundle_b;
            break;
        }
    }
    // 捕鱼
    enterFishRoom(tarNode: cc.Node){
        if(window["net_ctr"].new_H5 && this.isclickgamenow){
            return
        }

        if(window["net_ctr"].new_H5){
            this.isclickgamenow = true
        }

        // this.initConfig(function(){
        //     // console.log("捕鱼配置加载完成")
        // }.bind(this))
        // let _bundleName = "FishBundleNew";
        let _bundleName = "FishBundle";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[6];
            let _md5 = window["Util"].getDate(_bundleName);
            // _msg.position = "A"
            console.log("路径 ", _msg.position);
            
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;


            // let _url = "http://47.122.41.229:8080/wjc/game_bundle/fish/FishBundle";   飞机跳转
            // let _url = "http://localhost:8080/wjc/FishBundle";
            // let _url = "https://web.vn888.tv/test_bundle/FishBundle";
            // let _url = "https://web.vn888.tv/game_bundle_b/fish/FishBundle";
            // _msg.md5 = "1520c";
            // if(window["net_ctr"].WEB_SOCKET_CONFIG.platform == "uat"){
            //     _url = "https://web.vn888.tv/test_bundle/FishBundle";
            //     _msg.md5 = "8868e";
            // }
            // if(window["net_ctr"].isLocal){
            //     // 本地测试
            //     _msg.md5 = ""
            //     _url = _bundleName
            //     _md5 = _msg.md5
            // }



            // window["AssetsUtil"].showSecondUi("pre_choose_fishRoom", function() {
            //     window["gameData_ctr"].setRoomId(-1);
            // }.bind(this))


            // return

            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }


            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){
                this.initConfig(function(){
                        
                    //已经加载过
                    _loadScript.preLoadPrefabByBundle(_url, _msg.md5, _bundleName, "pre_fish_main", function(){
                        window["Util"].saveDate(_bundleName, _msg.md5);
                        console.log("加载预制体完成");
                        
                        this.isclickgamenow = false
                        window["AssetsUtil"].showSecondUi("pre_choose_fishRoom", function() {
                            window["gameData_ctr"].setRoomId(-1);
                            
                        }.bind(this));
                        
                        
                    }.bind(this));

                }.bind(this))
                
                
                
            }else{
                //从远端拉取
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                
                //远端json资源
                var _jsonList = ["FishLineRouteConf", "FishRoomConf", "FishSettingConf", "FishBatteryConf", "FishWingConf", "FishSkillConf", "FishMapConf", "SkillConf"];
                //spine资源
                let _spineList = [];
                for(let i = 1; i <= 18; i++){
                    if(i < 10){
                        _spineList.push("fish_10000" + i);
                    }else{
                        _spineList.push("fish_1000" + i);
                    }
                }
                for(let i = 1; i <= 8; i++){
                    _spineList.push("fish_10010" + i);
                }
                for(let i = 1; i <= 16; i++){
                    if(i < 10){
                        _spineList.push("fish_10020" + i);
                    }else{
                        _spineList.push("fish_1002" + i);
                    }
                }
                for(let i = 1; i <= 5; i++){
                    _spineList.push("fish_10030" + i);
                }
                for(let i = 1; i <= 6; i++){
                    _spineList.push("fish_10032" + i);
                }
                for(let i = 1; i <= 5; i++){
                    _spineList.push("fish_10034" + i);
                }
                for(let i = 1; i <= 2; i++){
                    _spineList.push("fish_10040" + i);
                }
                //预制体资源   
                let _preList = ["LoadingResource","pre_fish_main", "BatteryInfoNode", "CommonBattery", "ChangeRoom", "GameRuleUI", "LockSelectUI"];
                // let _preList = ["LoadingResource","BatteryInfoNode", "CommonBattery", "ChangeRoom", "GameRuleUI", "LockSelectUI"];
                let _assetList = [_loadScript.createAssetMsg("spine", _spineList), _loadScript.createAssetMsg("httpJson", _jsonList), _loadScript.createAssetMsg("prefab", _preList)];
                
                let _curTime = window["Util"].getCurTime();
                _loadScript.starLoadBundle1(_url, _msg.md5, _bundleName, _assetList, function(){
                    let _endTime = window["Util"].getCurTime();
                    let _deleTime = _endTime - _curTime;
                    console.log("捕鱼加载时间 ", (_deleTime/1000).toFixed(2));
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                        
                    //     _loadScript.preLoadPrefabByBundle(_url, _msg.md5, _bundleName, "pre_fish_main", function(){
                    //         console.log("加载预制体完成");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //         window["AssetsUtil"].showSecondUi("pre_choose_fishRoom", function() {
                    //             window["gameData_ctr"].setRoomId(-1);
                    //         }.bind(this))
                    //     }.bind(this));
                    // }
                }.bind(this));
            }
        }.bind(this));
    }



    // 捕鱼
    enterFishRoom_new(tarNode: cc.Node){
        // this.initConfig(function(){
        //     // console.log("捕鱼配置加载完成")
        // }.bind(this))
        // let _bundleName = "FishBundleNew";
        let _bundleName = "game_fish_resources";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[6];
            let _md5 = window["Util"].getDate(_bundleName);
            // _msg.position = "A"
            console.log("路径 ", _msg.position);
            
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;


            // let _url = "http://47.122.41.229:8080/wjc/game_bundle/fish/FishBundle";   飞机跳转
            // let _url = "http://localhost:8080/wjc/FishBundle";
            // let _url = "https://web.vn888.tv/test_bundle/FishBundle";
            // let _url = "https://web.vn888.tv/game_bundle_b/fish/FishBundle";
            // _msg.md5 = "1520c";
            // if(window["net_ctr"].WEB_SOCKET_CONFIG.platform == "uat"){
            //     _url = "https://web.vn888.tv/test_bundle/FishBundle";
            //     _msg.md5 = "8868e";
            // }
            // if(window["net_ctr"].isLocal){
            //     // 本地测试
            //     _msg.md5 = ""
            //     _url = _bundleName
            //     _md5 = _msg.md5
            // }



            // window["AssetsUtil"].showSecondUi("pre_choose_fishRoom", function() {
            //     window["gameData_ctr"].setRoomId(-1);
            // }.bind(this))


            // return

            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }


            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){
                this.initConfig(function(){
                        
                    //已经加载过
                    _loadScript.preLoadPrefabByBundle(_url, _msg.md5, _bundleName, "pre_newfish_main", function(){
                        window["Util"].saveDate(_bundleName, _msg.md5);
                        console.log("加载预制体完成");
                        this.isclickgamenow = false
                        // window["AssetsUtil"].showSecondUi("pre_choose_newfishRoom", function() {
                        //     window["gameData_ctr"].setRoomId(-1);
                            
                        // }.bind(this));
                        
                        
                    }.bind(this));

                }.bind(this))
                
                
                
            }else{
                //从远端拉取
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                
                //远端json资源
                var _jsonList = ["FishLineRouteConf", "FishRoomConf", "FishSettingConf", "FishBatteryConf", "FishWingConf", "FishSkillConf", "FishMapConf", "SkillConf"];
                //spine资源
                let _spineList = [];
                for(let i = 1; i <= 18; i++){
                    if(i < 10){
                        _spineList.push("fish_10000" + i);
                    }else{
                        _spineList.push("fish_1000" + i);
                    }
                }
                for(let i = 1; i <= 8; i++){
                    _spineList.push("fish_10010" + i);
                }
                for(let i = 1; i <= 16; i++){
                    if(i < 10){
                        _spineList.push("fish_10020" + i);
                    }else{
                        _spineList.push("fish_1002" + i);
                    }
                }
                for(let i = 1; i <= 5; i++){
                    _spineList.push("fish_10030" + i);
                }
                for(let i = 1; i <= 6; i++){
                    _spineList.push("fish_10032" + i);
                }
                for(let i = 1; i <= 5; i++){
                    _spineList.push("fish_10034" + i);
                }
                for(let i = 1; i <= 2; i++){
                    _spineList.push("fish_10040" + i);
                }
                //预制体资源   
                let _preList = ["pre_newfish_main"];
                let _assetList = [_loadScript.createAssetMsg("spine", _spineList), _loadScript.createAssetMsg("httpJson", _jsonList), _loadScript.createAssetMsg("prefab", _preList)];
                
                let _curTime = window["Util"].getCurTime();
                _loadScript.starLoadBundle1(_url, _msg.md5, _bundleName, _assetList, function(){
                    let _endTime = window["Util"].getCurTime();
                    let _deleTime = _endTime - _curTime;
                    console.log("捕鱼加载时间 ", (_deleTime/1000).toFixed(2));
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                        
                    //     _loadScript.preLoadPrefabByBundle(_url, _msg.md5, _bundleName, "pre_fish_main", function(){
                    //         console.log("加载预制体完成");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //         window["AssetsUtil"].showSecondUi("pre_choose_fishRoom", function() {
                    //             window["gameData_ctr"].setRoomId(-1);
                    //         }.bind(this))
                    //     }.bind(this));
                    // }
                }.bind(this));
            }
        }.bind(this));
    }

    onClickBtn1(event:cc.Event, data:string){
        switch(data){
            case "注册":
                // window["AssetsUtil"].showSecondUi("pre_regist");
                // window["DD_LOG"].add("dd_a1")
                // window["Util"].saveDate("saveGuest", JSON.stringify(data));

                // var _data = window["net_ctr"].getYouke();
                // console.log("游客登录",_data)
                // if(_data){
                //     if(_data.type == 1){
                //         //游客自动登录
                //         window["net_ctr"].louristLogin(_data.accout);
                //     }else{
                //         window["net_ctr"].louristLogin();
                //     }
                // }else{
                //     window["net_ctr"].louristLogin();
                // }

                this.showLoginRegistUI((node)=>{
                    node.getComponent("pre_loginRegist").onTopToggle(true);
                });


            break;
            case "登录":
                // window["AssetsUtil"].showSecondUi("pre_login");
                // window["AssetsUtil"].showSecondUi("pre_phone");
                this.showLoginRegistUI((node)=>{
                    node.getComponent("pre_loginRegist").onTopToggle(false);
                });
                window["DD_LOG"].add("dd_a2")
            break;
        }
        
    }

    onClickBtn(event:cc.Event, data:string){
        
        if(data == "返回游戏选择"){
            this.loadGameList(6)
            return
        }  

        if(data == "活动中心"){
            window["AssetsUtil"].showSecondUi("pre_daili",function(daili:any){
                daili.getComponent("pre_daili").setActiveView()
            }.bind(this));
            window["DD_LOG"].add("dd_a9")
            return
        }  
        
        if(data != "联系客服"){
            
            if(!window["gameData_ctr"].getPlayerInfo()){
                // window["AssetsUtil"].showSecondUi("pre_phone");
                this.showLoginRegistUI((node)=>{
                    node.getComponent("pre_loginRegist").onTopToggle(true);
                });
                
                return
            }
        }
        

        switch(data){
            case "Deposit":
                this.node.getChildByName("recharge").getComponent(rechargeCtr).quickEnter(data);
                break;
            case "Withdraw":
                this.node.getChildByName("recharge").getComponent(rechargeCtr).quickEnter(data);
                break;
                
            case "Customer":
                this.showUIByBundleUrl("prefab/pre_customer")
                break;            
            
            case "emailMail":
                this.showUIByBundleUrl("prefab/pre_emailMain")
                
            break
            case "头像":
                console.log("头像")
                window["AssetsUtil"].showSecondUi("pre_user");
                window["DD_LOG"].add("dd_a4")
            break;
            case "拼多多":
                window["DD_LOG"].addWithMsg("ping_open","打开拼多多");
                window["AssetsUtil"].showSecondUi("pre_ping");
            break;
            case "限时礼包":
                // window["net_ctr"].loadJson("GameParamConf", function(json2:any){
                //     window["AssetsUtil"].showSecondUi("pre_timeGift", function(node:cc.Node){
                //         node.getComponent("pre_timeGift").setJsonMsg("GameParamConf", json2);
                //     }.bind(this));
                // }.bind(this));
                // window["DD_LOG"].add("dd_a6")
            break;
            case "签到":
                window["net_ctr"].loadJson("LoginConf", function(json1:any){
                    window["net_ctr"].loadJson("GameParamConf", function(json2:any){
                        window["AssetsUtil"].showSecondUi("pre_sign", function(node:cc.Node){
                            node.getComponent("pre_sign").setJsonMsg("LoginConf", json1);
                            node.getComponent("pre_sign").setJsonMsg("GameParamConf", json2);
                        }.bind(this));
                    }.bind(this));
                }.bind(this));
                window["DD_LOG"].add("dd_a7")
            break;
            case "代理":
                // this.getNode("dian2").active = false
                window["AssetsUtil"].showSecondUi("pre_dailiShare");
                window["DD_LOG"].add("dd_a8")
                
            break;
            case "活动中心":
                // this.getNode("dian3").active = false
                // window["AssetsUtil"].showSecondUi("pre_daili");
                window["AssetsUtil"].showSecondUi("pre_daili",function(daili:any){
                    daili.getComponent("pre_daili").setActiveView()
                }.bind(this));
                window["DD_LOG"].add("dd_a9")

                
            break;
            case "vip":
                window["AssetsUtil"].showSecondUi("pre_vip");
                window["DD_LOG"].add("dd_a10")
            break;
            case "复制":
                // window["adjust_ctr"].sendAdBuyEvent("fdiy2q", 100);
                window["Util"].copyStr(this.getCom("id_lb", cc.Label).string);

            break;
            case "新年转盘":
                window["AssetsUtil"].showSecondUi("pre_newyear");
            break;
            
            case "联系客服":
                window["AssetsUtil"].showSecondUi("pre_lxkf");
                window["DD_LOG"].add("dd_a3")

                // HttpRequest.HttpPost("http://8.210.196.122/buy",null).then(function(response:any) {
                    
                //     }.bind(this), function() {
                    
                //     }.bind(this))
                // HttpRequest.HttpPost("http://8.209.207.213/buy",null).then(function(response:any) {
                
                // }.bind(this), function() {
                
                // }.bind(this))
                // HttpRequest.HttpPost("http://8.211.128.147/buy",null).then(function(response:any) {
                
                // }.bind(this), function() {
                
                // }.bind(this))
                
            break;
            case "记录":
                // window["AssetsUtil"].showSecondUi("pre_gameHis");
                // window["DD_LOG"].add("dd_a11")

                // HttpRequest.HttpPost("http://8.210.196.122/short",null).then(function(response:any) {
                    
                // }.bind(this), function() {
                
                // }.bind(this))
                // HttpRequest.HttpPost("http://8.209.207.213/short",null).then(function(response:any) {
                
                // }.bind(this), function() {
                
                // }.bind(this))
                // HttpRequest.HttpPost("http://8.211.128.147/short",null).then(function(response:any) {
                
                // }.bind(this), function() {
                
                // }.bind(this))
            break;
            case "转账":
                // window["AssetsUtil"].showSecondUi("pre_bank");
                window["AssetsUtil"].showSecondUi("pre_shopMain",function(node:any){
                    node.getComponent("pre_shopMain").saveBox("tixian")
                }.bind(this));
                window["DD_LOG"].add("dd_a12")
                // cc.game.emit("opensavebox","zhuanzhang")
                
            break;
            case "余额宝":
                // window["AssetsUtil"].showSecondUi("pre_yeb");
                // window["DD_LOG"].add("dd_a13")
            break;
            case "排行榜":
                window["AssetsUtil"].showSecondUi("pre_rank");
                // 
                // 
            break;
            case "邮件":
                window["AssetsUtil"].showSecondUi("pre_email");
                window["DD_LOG"].add("dd_a14")
            break;
            case "邮件提示":
                window["AssetsUtil"].showSecondUi("pre_email");
                // this.getNode("tikuanTip").active = false
                // this.scheduleOnce(function(){
                //     this.getNode("tikuanTip").active = false
                // }.bind(this),1)
                window["DD_LOG"].add("dd_a14")
            break;
            case "设置":
                window["AssetsUtil"].showSecondUi("pre_set");
                window["DD_LOG"].add("dd_a15")
            break;
            case "捕鱼":
                let gamelist = window["Util"].getLocalDate("playgamelistnow1")
                if(gamelist){
                    // 检测数组中是否存在该值
                    let index = gamelist.game.indexOf(1);
                    if (index !== -1) {
                        // 如果存在，删除该值
                        gamelist.game.splice(index, 1);
                    }
                    // 不管是否存在，都将新的值插入到第一位
                    gamelist.game.unshift(1);
                    if (gamelist.game.length > 20) {
                        gamelist.game.splice(20); // 保留前20个元素，移除其他
                    }
                }else{
                    gamelist = {game:[1]}
                }
                console.log("保存玩过的游戏:",JSON.stringify(gamelist))
                window["Util"].saveDate("playgamelistnow1",JSON.stringify(gamelist))

                this.enterFishRoom(event.target);
                //测试
                // this.enterFishRoom_new(event.target);
                
                window["DD_LOG"].add("dd_a17")
            break;
            case "炸金花":
                window["AssetsUtil"].showSecondUi("pre_tptRoom");
            break;
            
            case "商城":
                window["AssetsUtil"].showSecondUi("pre_shopMain");
                cc.game.emit("opensavebox","shop")
                window["DD_LOG"].add("dd_a16")
            break;
            case "获取id":
                console.log("获取id");
                window["adjust_ctr"].getAdAdid();
            break;
            case "获取渠道":
                console.log("获取渠道");
                window["adjust_ctr"].getAdNetwork();
            break;
            case "绑定手机":
                if(window["gameData_ctr"].getPlayerInfo().telephone){
                    window["AssetsUtil"].showSecondUi("pre_user");
                }else{
                    window["net_ctr"].loadJson("GameParamConf", function(json2:any){
                        window["AssetsUtil"].showSecondUi("pre_bindPhone", function(node:cc.Node){
                            node.getComponent("pre_bindPhone").setJsonMsg("GameParamConf", json2);
                            node.getComponent("pre_bindPhone").initView();
                        }.bind(this));
                    }.bind(this));
                }
                
            break;
            case "关闭游戏":
                this.close_web_game()
            break;
            case "searchAllGame":
                this.showUIByBundleUrl("prefab/pre_searchAllGame",(node)=>{
                    node.getComponent("pre_searchAllGame").init(this.all_platform_type);
                });
            break;
        }
    }

    lastSelNode = null;
    //底部选择
    onSelectClick(event,customEventData){
        console.log("onselectClick customEventData = ",customEventData);
        if(this.lastSelNode && this.lastSelNode == event.node) return;
        
        switch (customEventData) {
            case "home":
                //主页
                this.node.getChildByName("home").active = true;
                this.node.getChildByName("activity").active = false;
                this.node.getChildByName("recharge").active = false;
                this.node.getChildByName("acting").active = false;
                this.node.getChildByName("personal").active = false;
                break;
            case "activity":   
                //活动             
                this.node.getChildByName("home").active = false;
                this.node.getChildByName("activity").active = true;
                this.node.getChildByName("recharge").active = false;
                this.node.getChildByName("acting").active = false;
                this.node.getChildByName("personal").active = false;
                cc.find("activity",this.node).getComponent(activityCtr).initActivityUI();
                break;
            case "Recharge":
                if(!this.checkLogin()){
                    this.lastSelNode.getComponent(cc.Toggle).isChecked = true;
                    return;
                }
                //充值
                this.onRecharge();
                // this.node.getChildByName("home").active = false;
                // this.node.getChildByName("activity").active = false;
                // this.node.getChildByName("recharge").active = true;
                // this.node.getChildByName("acting").active = false;
                // this.node.getChildByName("personal").active = false;
                
                break;
            case "acting":
                if(!this.checkLogin()){
                    this.lastSelNode.getComponent(cc.Toggle).isChecked = true;
                    return;
                }
                //代理
                this.node.getChildByName("home").active = false;
                this.node.getChildByName("activity").active = false;
                this.node.getChildByName("recharge").active = false;
                this.node.getChildByName("acting").active = true;
                this.node.getChildByName("personal").active = false;
                break;
            case "personal":
                if(!this.checkLogin()){
                    this.lastSelNode.getComponent(cc.Toggle).isChecked = true;
                    return;
                }
                //个人
                this.node.getChildByName("home").active = false;
                this.node.getChildByName("activity").active = false;
                this.node.getChildByName("recharge").active = false;
                this.node.getChildByName("acting").active = false;
                this.node.getChildByName("personal").active = true;
                break;
        
            default:
                break;
        }
        //隐藏
        window["AssetsUtil"].hideUiByBundleUrl("pre_pingDD");
        if(this.lastSelNode){
            this.lastSelNode.getChildByName("checkmark").active = false;
            this.lastSelNode.getChildByName("Background").active = true;
        }
        event.node.getChildByName("Background").active = false;
        event.node.getChildByName("checkmark").active = true;
        this.lastSelNode = event.node;        
    }

    checkLogin(){
        let isLogin = this.getPlayerInfo();
        if(!isLogin){
            this.showLoginRegistUI((node)=>{
                node.getComponent("pre_loginRegist").onTopToggle(false);
            });
        }
        return isLogin;
    }

    //充值点击
    onRecharge(data="Deposit"){
        if(this.lastSelNode){
            this.lastSelNode.getChildByName("checkmark").active = false;
            this.lastSelNode.getChildByName("Background").active = true;
        }
        
        if(!this.checkLogin()){
            return;
        }
        this.node.getChildByName("recharge").getComponent(rechargeCtr).quickEnter(data);
    }

    close_web_game(){
        window["AssetsUtil"].hidePublicUi("pre_loadMask");
        
        this.setActive("game_view", false);
        this.getCom("game_WebView", cc.WebView).url = "";
        this.recoverMusic()
        window["net_ctr"].askPlayInfo();

        // if(window["net_ctr"].new_H5){
        //     // this.node.rotation=0
        //     cc.view.setOrientation(cc.macro.ORIENTATION_PORTRAIT);
        // }
    }

    setPlayerInfo(){
        this.setString("player_name_lb", window["gameData_ctr"].getPlayerInfo().nickName);//昵称
        this.setString("id_lb", window["gameData_ctr"].getPlayerInfo().showId+"");//id
        //加载头像
        // window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img", cc.Sprite));
        // if(window["net_ctr"].getPlayerVip() > 0){
        //     console.log("修改VIP头像框")
        //     this.getNode("vipkuang").active = true
        //     // this.getNode("userkuang").active = false
        //     window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("vipkuang", cc.Sprite));
        // }else{
        //     this.getNode("vipkuang").active = false
        //     // this.getNode("userkuang").active = true
        // }

        // this.setString("vipinfo","VIP" + String(window["net_ctr"].getPlayerVip()))
        this.updateGoldCoin();

        
    }
    updateGoldCoin(){
        if(!window["gameData_ctr"].getPlayerInfo() || !window["gameData_ctr"].getPlayerInfo().gold) return;
        let node = this.getNode("coin_lb")
        console.log("玩家金币 ", window["gameData_ctr"].getPlayerInfo().gold);
        this.setString("coin_lb", window["Util"].numToRmb(window["gameData_ctr"].getPlayerInfo().gold));
        let odlstr = this.getNode("coin_lb").getComponent(cc.Label).string
        let oldcoin = Number(odlstr.replace(/,/g,""))
        console.log("旧的金币",oldcoin)
        // this.updateNumber2(this.getNode("coin_lb").getComponent(cc.Label),oldcoin,window["gameData_ctr"].getPlayerInfo().gold)
        this.scheduleOnce(function() {
            cc.game.emit("flushGameCoin")
        }.bind(this), 0.1);
        cc.game.emit("flushHallMoney1");
    }


    updateGoldCoin1(){
        if(!window["gameData_ctr"].getPlayerInfo() || !window["gameData_ctr"].getPlayerInfo().gold) return;
        console.log("玩家金币 ", window["gameData_ctr"].getPlayerInfo().gold);
        this.setString("coin_lb", window["Util"].numToRmb(window["gameData_ctr"].getPlayerInfo().gold));
        this.scheduleOnce(function() {
            cc.game.emit("flushGameCoin")
        }.bind(this), 0.1);
        cc.game.emit("flushHallMoney1");
    }

    updateNumber2(coinLabel: cc.Label, begincoin:number,tocoin:number): void {
        let duration = 0.5;
        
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

    //h5进入游戏
    h5_enterroom(data:any){
        // this.getNode("h5_web").active = false
        console.log("H5进入某个游戏: ",data)
        
        let customEventData = "exampleData";
        switch(Number(data.playType)){
            case 1:
                customEventData = "大小"
            break;
            case 2:
                customEventData = "鱼虾蟹"
            break;
            case 3:
                customEventData = "龙虎"
            break;
            case 4:
                customEventData = "单双"
            break;
            case 5:
                customEventData = "迷你扑克"
            break;
            case 6:
                customEventData = "赵云"
            break;
            case 7:
                customEventData = "比大小"                
            case 8:
                customEventData = "火箭"
            break;
            case 9:
                customEventData = "火箭2"
            break;
            break;
        } 
        console.log(this.gameItem)
        let event = this.gameItem[customEventData]
        console.log("H5进入某个游戏: ",customEventData)
        
        // 打印确认
        console.log('点击事件已模拟触发');
        
        switch(customEventData){
            case "大小":
                console.log("大小");
                this.loadSbGame(event);
            break;
            case "火箭":
                console.log("火箭");
                this.loadRocket(event);
            break;
            case "龙虎":
                console.log("龙虎");
                this.loadLhGame(event);
            break;
            case "鱼虾蟹":
                this.loadYxxGame(event);
            break;
            case "迷你扑克":
                this.loadMiniGame(event);
            break;
            case "单双":
                this.loadDansGame(event);
            break;
            case "赵云":
                this.loadZhaoyGame(event);
            break;
            case "比大小":
                this.loadBetdx(event);
            break;
            case "火箭2":
                console.log("火箭2");
                this.loadRocket2(event);
            break;
        }



        // 模拟调用 onClickGame 方法
        // this.onClickGame(event, customEventData);
    }

    
    //进入炸金花
    entertptroom(){
        console.log("this.gameItem",this.gameItem)
        
        this.loadTPTGame(this.getNode("fish_btn"));
    }

    //进入跑得快
    enterpdkroom(){
        console.log("this.gameItem",this.gameItem)
        
        this.loadPDKGame(this.gameItem["越南跑得快"]);
    }

    _lastPos = null;
    onClickGameStart(event){
        this._lastPos = event.getLocation();
    }

    isclickgamenow = false
    //点击游戏
    onClickGame( _data,event){
        // console.log("onClickGame ---- ",event,"data = ",data)
        let curPos = event.getLocation();
        if(this._lastPos && (Math.abs(this._lastPos.x-curPos.x)> 5 ||Math.abs(this._lastPos.y-curPos.y) > 5 )){

            return;
        }
        if(!this.getPlayerInfo()){
            this.showLoginRegistUI((node)=>{
                node.getComponent("pre_loginRegist").onTopToggle(false);
            });
        }

        if(window["net_ctr"].getRoomId() > 0)
        {
            console.log("room id 大于 0 ,点击了游戏");
            // return;
        }
        
        //  var _data = null
        // if(this.select_scroll == 0){
        //     _data = this.getCom("game_ScrollView", ScrollViewCtr).getDataByUuid(event.target.uuid);
        // }else{
        //     _data = this.getCom("game_ScrollView1", ScrollViewCtr).getDataByUuid(event.target.uuid);
        // }

        let platform = _data["platform"]; //自己的游戏:vn888 
        //最近玩的游戏
        let gamelist = window["Util"].getLocalDate("playgamelistnow1")
        if(gamelist){
            // 检测数组中是否存在该值
            let index = gamelist.game.indexOf(Number(_data.id));
            if (index !== -1) {
                // 如果存在，删除该值
                gamelist.game.splice(index, 1);
            }
            // 不管是否存在，都将新的值插入到第一位
            gamelist.game.unshift(Number(_data.id));
            if (gamelist.game.length > 20) {
                gamelist.game.splice(20); // 保留前20个元素，移除其他
            }
        }else{
            gamelist = {game:[Number(_data.id)]}
        }
        console.log("保存玩过的游戏:",JSON.stringify(gamelist))
        window["Util"].saveDate("playgamelistnow1",JSON.stringify(gamelist))
        
        if(window["net_ctr"].new_H5 && this.isclickgamenow){
            return
        }

        if(window["net_ctr"].new_H5){
            this.isclickgamenow = true
        }
        // this.stopMusic();
        console.log("onClickGame _data = ",_data);
        if(platform == "vn888"){
            this.loadGameByGameId(event.target,_data.gameId);
        }else{
            this.isclickgamenow = false
            window["AssetsUtil"].showPublicUi("pre_loadMask");
            window["DD_LOG"].addWithMsg(_data.gameId + _data.type + "game",_data.gameName)
            // });
            window["AssetsUtil"].stopMusicBg("hall_bg");
            window["net_ctr"].askMsg(1051, {
                // gameId:Number(_data.vertical),
                gameId:Number(1),
                gameListId:Number(_data.id)
            });
        }
    }

    loadGameByGameId(tarNode: cc.Node,gameId){
        console.log("loadGameByGameId gameId = ",gameId);
        if(gameId == GAME_ID.FISH_GAME){
            this.enterFishRoom(tarNode);
            return;
        }
        let config = window["config_ctr"]["game_config"][gameId]
        let _bundleName = config._bundleName;
        let _mainPrefabName = config._mainPrefabName;
        window["config_ctr"]["gameBundleName"] = _bundleName;
        if(config._DD_LOG && config._DD_LOG != ""){
            window["DD_LOG"].add(config._DD_LOG);
        }
        let _msg
        if(window['config_ctr']['gamePathConf'] && window['config_ctr']['gamePathConf'][gameId]){
            _msg = window['config_ctr']['gamePathConf'][gameId];
            console.log("loadGameByGameId gamepath _msg = ",_msg);
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let isOK = false
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            

            if(_md5 == _msg.md5){

                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            // cc.view.setOrientation(cc.macro.ORIENTATION_LANDSCAPE);
                            
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                            if(config.isEnterRoom){
                                cc.game.emit("enterroom")
                            }                            
                        }.bind(this));
                    }.bind(this),0.2);
                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }
            }else{
                isOK = true
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                // let _preList = config._preList;
                let _preList = [];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];

                let _curTime = window["Util"].getCurTime();
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    // cc.view.setOrientation(cc.macro.ORIENTATION_LANDSCAPE);

                    console.log("加载预制体完成");
                    let _endTime = window["Util"].getCurTime();
                    // let _deleTime = _endTime - _curTime;
                    // console.log("火箭加载时间 ", (_deleTime/1000).toFixed(2));
                    window["Util"].saveDate(_bundleName, _msg.md5);

                }.bind(this));
            }

        }else{
            console.error("gamePathConf is not define",gameId);
            this.loadGamePathConf(()=>{
                this.loadGameByGameId(tarNode,gameId);
            });
        }

    }

    loadGamePathConf(cb?){
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("GamePathConf ", json);
            window["config_ctr"].gameArray = json;
            let obj = {};
            json.forEach((element,index) => {
                obj[element.playType] = json[index];
            });
            window["config_ctr"].gamePathConf = obj;
            if(cb && typeof cb == "function"){
                cb.call(this);
            }
        }.bind(this));
    }

    // decodeBase64(base64Str: string): string {
    //     if (cc.sys.isNative) {
    //         return jsb.atob(base64Str);
    //     } else {
    //         return atob(base64Str);
    //     }
    // }

    //加载外接游戏
    resLoginGame(data:any){
        window["AssetsUtil"].hidePublicUi("pre_loadMask");
        var _json = JSON.parse(data.result);
        console.log("resLoginGame data",_json.Data)
        // if(_json.Data && _json.Data.includes(".html")){
        //     this.setActive("game_view", true);
        //     // let html = this.decodeBase64(_json.Html)
        //     // console.log(html)
        //     const dataUrl = `data:text/html;base64,${_json.Data}`;
        //     this.getCom("game_WebView", cc.WebView).url = dataUrl;
        //     return
        // }
        if(_json.Data && _json.Data.length < 1){
            return
        }
        this.setActive("game_view", true);
        // cc.view.setOrientation(cc.macro.ORIENTATION_PORTRAIT);
        // cc.view.setOrientation(cc.macro.ORIENTATION_AUTO);

        // this.node.width = cc.winSize.height
        // this.node.height = cc.winSize.width
        // this.getNode("game_view").node.width = this.node.width
        // this.getNode("game_view").node.height = this.node.height

        // this.getCom("game_WebView", cc.WebView).node.width = this.node.width
        // this.getCom("game_WebView", cc.WebView).node.height = this.node.height

        // if(window["net_ctr"].new_H5){
        //     if(Number(data.gameId) == 1){
        //         this.node.rotation=90
        //         cc.view.setOrientation(cc.macro.ORIENTATION_PORTRAIT);
        //         const widget = this.getNode("game_WebView").getComponent(cc.Widget);
        //         this.getNode("game_WebView").getComponent(cc.Widget).bottom = 25
        //         this.getNode("game_WebView").getComponent(cc.Widget).right = 0
        //         this.getNode("webclose").active = true
        //         // this.getNode("webclose").getComponent(cc.Widget).enable = false
        //         this.getNode("webclose").width = 25
        //         this.getNode("webclose").height = 25
        //         this.getNode("webclose").setPosition(cc.v2(cc.winSize.width/2 - 15,-cc.winSize.height/2 + 15))
        //     }
        //     else{
                // this.node.rotation=0
                // cc.view.setOrientation(cc.macro.ORIENTATION_PORTRAIT);
        //         const widget = this.getNode("game_WebView").getComponent(cc.Widget);
        //         this.getNode("game_WebView").getComponent(cc.Widget).right = 40
        //         this.getNode("game_WebView").getComponent(cc.Widget).bottom = 0
        //         this.getNode("webclose").active = true
        //         this.getNode("webclose").width = 40
        //         this.getNode("webclose").height = 40
        //         this.getNode("webclose").setPosition(cc.v2(cc.winSize.width/2 - 20,cc.winSize.height/2 - 20))
        //     }
            
        //     // const widget = this.getCom("game_WebView", cc.WebView).getComponent(cc.Widget);
        //     // if (widget) {
        //     //     widget.enabled = false; // 禁用 Widget
        //     // }
        // }
        // else
        // {
            this.getNode("game_WebView").width = cc.winSize.width
            this.getNode("game_WebView").height = cc.winSize.height
            // this.getNode("webclose").active = false
        // }
        

        // this.getCom("game_WebView", cc.WebView).node.width = cc.winSize.width; // 竖屏时的宽度
        // this.getCom("game_WebView", cc.WebView).node.height = cc.winSize.height; // 竖屏时的高度
        // cc.view.setOrientation(cc.macro.ORIENTATION_PORTRAIT);
        // this.node.width = cc.winSize.height
        // this.node.height = cc.winSize.width


        if(cc.sys.isNative){
            if(cc.sys.os == cc.sys.OS_IOS){
                this.setActive("game_view", false);
            }else{
                this.setActive("game_view", true);
                this.getCom("game_WebView", cc.WebView).url = _json.Data;
            }
        }else{
            //网页
            this.setActive("game_view", true);
            this.getCom("game_WebView", cc.WebView).url = _json.Data;
            
        }
        

        

        if(!window["net_ctr"].new_H5){
            window["adjust_ctr"].showwebbutton(Number(data.gameId),_json.Data)
        }
        // cc.view.setOrientation(cc.macro.ORIENTATION_PORTRAIT);
    }

    iscanenterRoom = true

    //加载teenpati游戏
    loadTPTGame(tarNode: cc.Node){
        // window["adjust_ctr"].sendEvent("rpkbg1");//大小
        let _bundleName = "game_tpt_resources";
        let _mainPrefabName = "pre_game_tpt_main";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[10];
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl() + _msg.downUrl + "/" + _msg.packages;
            // let _url = "https://web.vn888.tv/test_bundle/game_smallBig_resources";
            // _msg.md5 = "9e82a";

            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            console.log("_url ", _url);
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){
                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            // window["DD_LOG"].addWithMsg("dd_entergame1","加载完大小游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                        }.bind(this));
                    }.bind(this),0.2)
                    
                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }
                
            }else{
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                let _imgList = [];
                for(let i = 1; i <= 8; i++){
                    _imgList.push("chip_" + i);
                }
                //  , "pre_sb_his", "pre_sb_luzi", "pre_sb_rank", "pre_sb_rule"  _loadScript.createAssetMsg("img", _imgList), 
                let _preList = ["pre_game_tpt_main"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("加载预制体完成");
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                        
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载预制体完成");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }
                }.bind(this));
            }
        }.bind(this));
    }


    //加载大小游戏
    loadSbGame(tarNode: cc.Node){
        window["adjust_ctr"].sendEvent("rpkbg1");//大小
        let _bundleName = "game_smallBig_resources";
        let _mainPrefabName = "pre_game_bigSmall_main";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[0];
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            // let _url = "https://web.vn888.tv/test_bundle/game_smallBig_resources";
            // _msg.md5 = "9e82a";

            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            console.log("_url ", _url);
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){
                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergame1","加载完大小游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                        }.bind(this));
                    }.bind(this),0.2)
                    
                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }
                
            }else{
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                let _imgList = [];
                for(let i = 1; i <= 8; i++){
                    _imgList.push("chip_" + i);
                }
                //  , "pre_sb_his", "pre_sb_luzi", "pre_sb_rank", "pre_sb_rule"  _loadScript.createAssetMsg("img", _imgList), 
                let _preList = ["pre_game_bigSmall_main"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("加载预制体完成");
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                        
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载预制体完成");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }
                }.bind(this));
            }
        }.bind(this));
    }
    //加载跑得快游戏
    loadPDKGame(tarNode: cc.Node){
        
        let _bundleName = "game_pdk_resources";
        let _mainPrefabName = "pre_game_pdk_main";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[9];
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            console.log("地址",_url)
            // let _url = "https://web.vn888.tv/test_bundle/game_longHu_resources";
            // _msg.md5 = "8e380";
            // let _url = "http://localhost:8080/wjc/game_longHu_resources";
            // _msg.md5 = "ee63a";
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){
                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergamepdk","加载完跑得快游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                            cc.game.emit("enterroom")
                        }.bind(this));
                    }.bind(this),0.2)


                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.7)
                }
                else{
                    console.log("已经打开过游戏")
                }
                
                
            }else{
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                
                //从远端拉取
                // , "pre_game_longHu_luzi", "pre_game_longHu_playList", "pre_game_longHu_rule", "pre_game_longHu_talk"  _loadScript.createAssetMsg("img", _imgList),
                let _preList = ["pre_game_pdk_main"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];

                let _curTime = window["Util"].getCurTime();
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("远程加载预制体完成");
                    let _endTime = window["Util"].getCurTime();
                    let _deleTime = _endTime - _curTime;
                    console.log("跑得快加载时间 ", (_deleTime/1000).toFixed(2));
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    console.log(window["net_ctr"].getRoomId)

                    //下载完成直接进入房间
                    if(window["net_ctr"].getRoomId() > 0){
                        console.log("游戏下载成功直接进入房间")
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            console.log("加载资源成功进入房间");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                        }.bind(this));
                    }

                }.bind(this));
            }
        }.bind(this));
    }
    //加载龙虎游戏
    loadLhGame(tarNode: cc.Node){
        
        window["adjust_ctr"].sendEvent("fsii46");//龙虎
        let _bundleName = "game_longHu_resources";
        let _mainPrefabName = "pre_game_longHu_main";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[1];
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            // let _url = "https://web.vn888.tv/test_bundle/game_longHu_resources";
            // _msg.md5 = "8e380";
            // let _url = "http://localhost:8080/wjc/game_longHu_resources";
            // _msg.md5 = "ee63a";
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){
                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergame2","加载完龙虎游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                            cc.game.emit("enterroom")
                        }.bind(this));
                    }.bind(this),0.2)


                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.7)
                }
                else{
                    console.log("已经打开过游戏")
                }
                
                
            }else{
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                // , "pre_game_longHu_luzi", "pre_game_longHu_playList", "pre_game_longHu_rule", "pre_game_longHu_talk"  _loadScript.createAssetMsg("img", _imgList),
                let _preList = ["pre_game_longHu_main"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];

                let _curTime = window["Util"].getCurTime();
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("远程加载预制体完成");
                    let _endTime = window["Util"].getCurTime();
                    let _deleTime = _endTime - _curTime;
                    console.log("龙虎加载时间 ", (_deleTime/1000).toFixed(2));
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    console.log(window["net_ctr"].getRoomId)
                    //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                    //     console.log("游戏下载成功直接进入房间")
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载资源成功进入房间");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }

                }.bind(this));
            }
        }.bind(this));
    }



    // //加载龙虎游戏
    // loadLhGame(tarNode: cc.Node){
        
    //     window["adjust_ctr"].sendEvent("fsii46");//龙虎
    //     let _bundleName = "game_longHu_resources";
    //     let _mainPrefabName = "pre_game_longHu_main";
    //     window["net_ctr"].loadJson("GamePathConf", function(json:any){
    //         console.log("json ", json);
    //         let _msg = json[1];
    //         let _md5 = window["Util"].getDate(_bundleName);
    //         let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
    //         // let _url = "https://web.vn888.tv/test_bundle/game_longHu_resources";
    //         // _msg.md5 = "8e380";
    //         // let _url = "http://localhost:8080/wjc/game_longHu_resources";
    //         // _msg.md5 = "ee63a";
    //         if(window["net_ctr"].isLocal){
    //             // 本地测试
    //             _msg.md5 = ""
    //             _url = _bundleName
    //             _md5 = _msg.md5
    //         }
    //         let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
    //         // if(_md5 == _msg.md5){
    //         //     if(this.iscanenterRoom){
    //         //         this.iscanenterRoom = false
                    
    //         //         //已经加载过
    //         //         _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                        
    //                     // console.log("加载预制体完成");
    //                     // window["Util"].saveDate(_bundleName, _msg.md5);
    //                     // cc.game.emit("enterroom")
    //         //         }.bind(this));


    //         //         this.scheduleOnce(function(){
    //         //             this.iscanenterRoom = true
    //         //         }.bind(this),0.7)
    //         //     }
    //         //     else{
    //         //         console.log("已经打开过游戏")
    //         //     }
                
                
    //         // }else{
    //             if (!_loadScript.isCanLoad(_bundleName))
    //             {
    //                 return
    //             }
    //             //从远端拉取
    //             let _preList = ["pre_game_longHu_main"];
    //             let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];

    //             let _curTime = window["Util"].getCurTime();
    //             _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
    //                 console.log("加载预制体完成");
    //                 let _endTime = window["Util"].getCurTime();
    //                 let _deleTime = _endTime - _curTime;
    //                 console.log("龙虎加载时间 ", (_deleTime/1000).toFixed(2));
    //                 window["Util"].saveDate(_bundleName, _msg.md5);


    //                 // console.log("加载预制体完成");
    //                 //     window["Util"].saveDate(_bundleName, _msg.md5);
    //                     // cc.game.emit("enterroom")



    //                 // console.log(window["net_ctr"].getRoomId)
    //                 // //下载完成直接进入房间
    //                 // if(window["net_ctr"].getRoomId() <= 0){
    //                 //     console.log("游戏下载成功直接进入房间")
    //                 //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
    //                 //         console.log("加载资源成功进入房间");
    //                 //         window["Util"].saveDate(_bundleName, _msg.md5);
    //                 //     }.bind(this));
    //                 // }

    //             }.bind(this));
    //         // }
    //     }.bind(this));
    // }





    //加载火箭游戏
    loadRocket(tarNode: cc.Node){
        
        // window["adjust_ctr"].sendEvent("fsii46");//龙虎
        let _bundleName = "game_rocket_resources";
        let _mainPrefabName = "pre_rocket_game";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[7];
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            // let _url = "https://web.vn888.tv/test_bundle/game_rocket_resources";



            // let _url = "http://localhost:8080/wjc/game_rocket_resources";
            // _msg.md5 = "b408a";
            // _msg = ""
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let isOK = false
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){

                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergame3","加载完火箭游戏")
                            console.log("加载预制体完成1");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                            cc.game.emit("enterroom")
                        }.bind(this));
                    }.bind(this),0.2)
                    


                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }
                



            // if(isOK){
                //已经加载过
                
            }else{
                isOK = true
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                // let _imgList = [];
                // for(let i = 1; i <= 13; i++){
                //     _imgList.push("poker_num_" + i + "01");
                //     _imgList.push("poker_num_" + i + "02");
                // }
                // , "pre_game_longHu_luzi", "pre_game_longHu_playList", "pre_game_longHu_rule", "pre_game_longHu_talk"  _loadScript.createAssetMsg("img", _imgList),
                let _preList = ["pre_rocket_game","RuleDescriptionUI","pre_rocket_chat","PoolView"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];

                let _curTime = window["Util"].getCurTime();
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("加载预制体完成");
                    let _endTime = window["Util"].getCurTime();
                    let _deleTime = _endTime - _curTime;
                    console.log("火箭加载时间 ", (_deleTime/1000).toFixed(2));
                    window["Util"].saveDate(_bundleName, _msg.md5);//存储到本地md5

                    // console.log(window["net_ctr"].getRoomId)
                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                    //     console.log("游戏下载成功直接进入房间")
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载资源成功进入房间");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }

                }.bind(this));
            }
        }.bind(this));
    }

    //加载火箭2游戏
    loadRocket2(tarNode: cc.Node){
        
        let _bundleName = "game_aviator_resources";
        let _mainPrefabName = "pre_rocket2_main";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[7];
            for(let i = 0;i < json.length;i++){
                let info = json[i];
                if(info.playType == 9){
                    _msg = info;
                }
            }
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            // let _url = "https://web.vn888.tv/test_bundle/game_rocket_resources";
            // let _url = "http://localhost:8080/wjc/game_rocket_resources";
            // _msg.md5 = "b408a";
            // _msg = ""
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let isOK = false
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){
                console.log("检查 md5相同")
                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergame3","加载完火箭游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                            cc.game.emit("enterroom")
                        }.bind(this));
                    }.bind(this),0.2)
                    


                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }
                
            // if(isOK){
                //已经加载过
                
            }else{
                isOK = true
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                // let _imgList = [];
                // for(let i = 1; i <= 13; i++){
                //     _imgList.push("poker_num_" + i + "01");
                //     _imgList.push("poker_num_" + i + "02");
                // }
                // , "pre_game_longHu_luzi", "pre_game_longHu_playList", "pre_game_longHu_rule", "pre_game_longHu_talk"  _loadScript.createAssetMsg("img", _imgList),
                let _preList = ["pre_rocket2_main","pre_rocket2_his","rocket2Rule"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];

                let _curTime = window["Util"].getCurTime();
                console.log("检查 _url = ",_url," md5 =  ",_msg.md5,_bundleName,);

                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("加载预制体完成");
                    let _endTime = window["Util"].getCurTime();
                    let _deleTime = _endTime - _curTime;
                    console.log("火箭加载时间 ", (_deleTime/1000).toFixed(2));
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // console.log(window["net_ctr"].getRoomId)
                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                    //     console.log("游戏下载成功直接进入房间")
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载资源成功进入房间");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }

                }.bind(this));
            }
        }.bind(this));
    }

    loadRocket3(tarNode: cc.Node){
        
        let _bundleName = "test_resources";
        let _mainPrefabName = "flyPanel";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[7];
            for(let i = 0;i < json.length;i++){
                let info = json[i];
                if(info.playType == 9){
                    _msg = info;
                }
            }
            
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            // let _url = "https://web.vn888.tv/test_bundle/game_rocket_resources";
            // let _url = "http://localhost:8080/wjc/game_rocket_resources";
            // _msg.md5 = "b408a";
            // _msg = ""
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let isOK = false
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){

                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergame3","加载完火箭游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                            cc.game.emit("enterroom")
                        }.bind(this));
                    }.bind(this),0.2)
                    


                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }
                
            // if(isOK){
                //已经加载过
                
            }else{
                isOK = true
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                // let _imgList = [];
                // for(let i = 1; i <= 13; i++){
                //     _imgList.push("poker_num_" + i + "01");
                //     _imgList.push("poker_num_" + i + "02");
                // }
                // , "pre_game_longHu_luzi", "pre_game_longHu_playList", "pre_game_longHu_rule", "pre_game_longHu_talk"  _loadScript.createAssetMsg("img", _imgList),
                let _preList = ["flyPanel"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];

                let _curTime = window["Util"].getCurTime();
                console.log("检查 _url = ",_url," md5 =  ",_msg.md5,_bundleName,);

                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("加载预制体完成");
                    let _endTime = window["Util"].getCurTime();
                    let _deleTime = _endTime - _curTime;
                    console.log("火箭加载时间 ", (_deleTime/1000).toFixed(2));
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // console.log(window["net_ctr"].getRoomId)
                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                    //     console.log("游戏下载成功直接进入房间")
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载资源成功进入房间");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }

                }.bind(this));
            }
        }.bind(this));
    }

    getGameType(jsonArr:any,type:number){
        jsonArr.forEach(element => {
            if(Number(element.playType) == type){
                return element
            }
        });
    }
    //比大小
    loadBetdx(tarNode: cc.Node){
        
        // window["adjust_ctr"].sendEvent("fsii46");//龙虎
        let _bundleName = "game_betdx_resources";
        let _mainPrefabName = "pre_betdx_game";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            
            // let _msg = this.getGameType(json,7);
            let _msg = json[8]
            console.log("gamejson ", _msg);
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            // let _url = "https://web.vn888.tv/test_bundle/game_rocket_resources";



            // let _url = "http://localhost:8080/wjc/game_rocket_resources";
            // _msg.md5 = "b408a";
            // _msg = ""
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let isOK = false
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){

                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergame4","加载完水浒游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                            cc.game.emit("enterroom")
                        }.bind(this));
                    }.bind(this),0.2)
                    


                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }
                



            // if(isOK){
                //已经加载过
                
            }else{
                isOK = true
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                // let _imgList = [];
                // for(let i = 1; i <= 13; i++){
                //     _imgList.push("poker_num_" + i + "01");
                //     _imgList.push("poker_num_" + i + "02");
                // }
                // , "pre_game_longHu_luzi", "pre_game_longHu_playList", "pre_game_longHu_rule", "pre_game_longHu_talk"  _loadScript.createAssetMsg("img", _imgList),
                let _preList = ["pre_betdx_game"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];

                let _curTime = window["Util"].getCurTime();
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("加载预制体完成");
                    let _endTime = window["Util"].getCurTime();
                    let _deleTime = _endTime - _curTime;
                    console.log("比大小加载时间 ", (_deleTime/1000).toFixed(2));
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // console.log(window["net_ctr"].getRoomId)
                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                    //     console.log("游戏下载成功直接进入房间")
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载资源成功进入房间");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }

                }.bind(this));
            }
        }.bind(this));
    }
    //加载鱼虾蟹
    loadYxxGame(tarNode: cc.Node){
        window["adjust_ctr"].sendEvent("dnf5n0");//鱼虾蟹
        let _bundleName = "game_yxx_resources";
        let _mainPrefabName = "pre_yxx_main";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            // if(window["net_ctr"].isLocal){
            //     window["AssetsUtil"].showSecondUi("./yxx/game_yxx_resources/pre_yxx_main");
            //     return
            // }
            let _msg = json[2];
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages; // af616
            // let _url = "https://web.vn888.tv/test_bundle/game_yxx_resources";
            // let _url = "http://localhost:8080/wjc/game_yxx_resources";
            // _msg.md5 = "e4030";
            // _msg.md5 = ""
            // _url = _bundleName
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){

                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergame5","加载完鱼虾蟹游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                            cc.game.emit("enterroom")
                        }.bind(this));
    
                    }.bind(this),0.2)
                    

                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }


            // if(true){
                //已经加载过
                
            }else{
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                
                let _preList = ["pre_yxx_main"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("加载预制体完成");
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                    //     console.log("加载完成直接进去游戏")
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载预制体完成");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }

                }.bind(this));
            }
        }.bind(this));
    }
    //加载迷你扑克
    loadMiniGame(tarNode: cc.Node){
        window["adjust_ctr"].sendEvent("nv9oxl");//迷你扑克
        let _bundleName = "game_mini_resources";
        let _mainPrefabName = "pre_mini_main";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[3];
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            // let _url = "https://web.vn888.tv/test_bundle/game_mini_resources";
            // _msg.md5 = "36d33";
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){

                
                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergame6","加载完迷你扑克游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                        }.bind(this));
    
                    }.bind(this),0.2)
                    


                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }

                
            }else{
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                
                let _imgList = [];
                for(let i = 1; i <= 13; i++){
                    _imgList.push("poker_num_" + i + "01");
                    _imgList.push("poker_num_" + i + "02");
                }
                // , "pre_mini_his", "pre_mini_rank", "pre_mini_rule"  _loadScript.createAssetMsg("img", _imgList), 
                let _preList = ["pre_mini_main"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("加载预制体完成");
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                        
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载预制体完成");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }

                }.bind(this));
            }
        }.bind(this));
    }
     //加载单双
    loadDansGame(tarNode: cc.Node){
        window["adjust_ctr"].sendEvent("82r5mm");//单双
        let _bundleName = "game_dans_resources";
        let _mainPrefabName = "pre_dans_main";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[4];
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            // let _url = "https://web.vn888.tv/test_bundle/game_dans_resources";
            // _msg.md5 = "97875";
            // let _url = "http://localhost:8080/wjc/game_dans_resources";
            // _msg.md5 = "ff368";
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){

                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergame7","加载完单双游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                            cc.game.emit("enterroom")
                        }.bind(this));
    
                    }.bind(this),0.2)
                    


                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }
                
            }else{
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                
                let _imgList = [];
                for(let i = 1; i <= 8; i++){
                    _imgList.push("chip_" + i);
                }
                // , "pre_dans_his", "pre_dans_luzi", "pre_dans_rank", "pre_dans_rule"  _loadScript.createAssetMsg("img", _imgList), 
                let _preList = ["pre_dans_main"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("加载预制体完成");
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                        
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载预制体完成");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }

                }.bind(this));
            }
        }.bind(this));
    }
    //加载赵云
    loadZhaoyGame(tarNode: cc.Node){
        window["adjust_ctr"].sendEvent("fm43ru");//赵云
        let _bundleName = "game_zhaoy_resources";
        let _mainPrefabName = "pre_zhao_main";
        window["net_ctr"].loadJson("GamePathConf", function(json:any){
            console.log("json ", json);
            let _msg = json[5];
            let _md5 = window["Util"].getDate(_bundleName);
            let _url = this.getBundleUrl(_msg.position) + _msg.downUrl + "/" + _msg.packages;
            // let _url = "https://web.vn888.tv/test_bundle/game_zhaoy_resources";
            // let _url = "http://localhost:8080/wjc/game_zhaoy_resources";
            // _msg.md5 = "51436";
            if(window["net_ctr"].isLocal){
                // 本地测试
                _msg.md5 = ""
                _url = _bundleName
                _md5 = _msg.md5
            }
            let _loadScript = tarNode.getChildByName("bundle_load").getComponent("bundle_load_ctr");
            if(_md5 == _msg.md5){

                if(this.iscanenterRoom){
                    this.iscanenterRoom = false
                    
                    //已经加载过
                    this.scheduleOnce(function(){
                        _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                            window["DD_LOG"].addWithMsg("dd_entergame8","加载完赵云游戏")
                            console.log("加载预制体完成");
                            this.isclickgamenow = false
                            window["Util"].saveDate(_bundleName, _msg.md5);
                        }.bind(this));
    
                    }.bind(this),0.2)
                    


                    this.scheduleOnce(function(){
                        this.iscanenterRoom = true
                    }.bind(this),0.6)
                }


                
            }else{
                if (!_loadScript.isCanLoad(_bundleName))
                {
                    return
                }
                //从远端拉取
                
                let _imgList = [];
                for(let i = 1; i <= 10; i++){
                    _imgList.push("left_" + i);
                }
                // , "pre_zhao_his", "pre_zhao_rank", "pre_zhao_rule"  _loadScript.createAssetMsg("img", _imgList), 
                let _preList = ["pre_zhao_main"];
                let _assetList = [_loadScript.createAssetMsg("prefab", _preList)];
                _loadScript.starLoadBundle(_url, _msg.md5, _bundleName, _assetList, function(){
                    console.log("加载预制体完成");
                    window["Util"].saveDate(_bundleName, _msg.md5);

                    // //下载完成直接进入房间
                    // if(window["net_ctr"].getRoomId() <= 0){
                        
                    //     _loadScript.loadPrefabByBundle(_url, _msg.md5, _bundleName, _mainPrefabName, function(){
                    //         console.log("加载预制体完成");
                    //         window["Util"].saveDate(_bundleName, _msg.md5);
                    //     }.bind(this));
                    // }

                }.bind(this));
            }
        }.bind(this));
    }

    flushItemShow(content,pageIndex,numPer,pageNum,limitDistance,customEventData){
        // console.log("flushItemShow page = ",pageIndex,customEventData);
        // console.log("flushItemShow x = ",content.x,customEventData);
        // console.log("flushItemShow y = ",content.y,customEventData);
        switch (customEventData) {
            case "game_ScrollView_allTest":
                // console.log("flushItemShow y = ",content.y);
                let showCenterY = content.y+limitDistance/2;

                for(let i = 1;i<= content.children.length-1;i++){
                    let node:cc.Node = content.children[i];//10
                    // console.log("node.y = ",node.getPosition().y)
                    if(Math.abs(showCenterY - Math.abs(node.y)) >= 1006){
                        node.getChildByName("game_ScrollView_single").active = false;
                        node.getChildByName("bg").active = false;
                        node.getChildByName("gameIcon").active = false;
                    }else{
                        node.getChildByName("game_ScrollView_single").active = true;
                        node.getChildByName("bg").active = true;
                        node.getChildByName("gameIcon").active = true;
                    }
                   
                }
                let contentY = content.y;        

                let moveX = 0;
                let tog = null;
                let topItem = cc.find("home/game_ScrollView_allTest/view/game_list/topItem",this.node);
                let newSelectNode = cc.find("home/newSelectNode",this.node);
                let newSelectItemContent = cc.find("view/content",newSelectNode);
                if(contentY < 514){
                    tog = cc.find("New ToggleContainer/tog1",newSelectItemContent).getComponent(cc.Toggle);
                    // cc.find("New ToggleContainer/tog1",content).getComponent(cc.Toggle).isChecked = true;
                    cc.find("selectType/view/content/New ToggleContainer/tog1",topItem).getComponent(cc.Toggle).isChecked = true;
                    cc.find("selectType/view/content",topItem).x = 0;
                    moveX = 0;
                }else if(contentY < 972){
                    tog = cc.find("New ToggleContainer/tog2",newSelectItemContent).getComponent(cc.Toggle);
                    // cc.find("New ToggleContainer/tog2",content).getComponent(cc.Toggle).isChecked = true;
                    // cc.find("selectType/view/content/New ToggleContainer/tog2",topItem).getComponent(cc.Toggle).isChecked = true;
                    moveX = 0;
                }else if(contentY < 1484){
                    tog = cc.find("New ToggleContainer/tog3",newSelectItemContent).getComponent(cc.Toggle);
                    // cc.find("New ToggleContainer/tog3",content).getComponent(cc.Toggle).isChecked = true;
                    moveX = -100;
                }else if(contentY < 1992){//minigame
                    tog = cc.find("New ToggleContainer/tog4",newSelectItemContent).getComponent(cc.Toggle);
                    // cc.find("New ToggleContainer/tog4",content).getComponent(cc.Toggle).isChecked = true;
                    moveX = -382;
                }else if(contentY < 2500){
                    tog = cc.find("New ToggleContainer/tog5",newSelectItemContent).getComponent(cc.Toggle);
                    // cc.find("New ToggleContainer/tog5",content).getComponent(cc.Toggle).isChecked = true;
                    moveX = -482;
                }else if(contentY < 3000){
                    tog = cc.find("New ToggleContainer/tog6",newSelectItemContent).getComponent(cc.Toggle);
                    // cc.find("New ToggleContainer/tog6",content).getComponent(cc.Toggle).isChecked = true;
                    moveX = -768;
                }else if(contentY < 3550){
                    tog = cc.find("New ToggleContainer/tog7",newSelectItemContent).getComponent(cc.Toggle);
                    // cc.find("New ToggleContainer/tog7",content).getComponent(cc.Toggle).isChecked = true;
                    moveX = -1010;

                }else if(contentY < 4000){
                    tog = cc.find("New ToggleContainer/tog8",newSelectItemContent).getComponent(cc.Toggle);
                    // cc.find("New ToggleContainer/tog8",content).getComponent(cc.Toggle).isChecked = true;
                    moveX = -1010;

                }else{
                    tog = cc.find("New ToggleContainer/tog9",newSelectItemContent).getComponent(cc.Toggle);
                    // cc.find("New ToggleContainer/tog9",content).getComponent(cc.Toggle).isChecked = true;
                    moveX = -1010;

                }

                cc.tween(newSelectItemContent)
                .to(0.1,{x:moveX})
                .call(()=>{
                    
                })
                .start();
                // newSelectNode.active = contentY >= 437.76;
                tog.isChecked = true;
                if(contentY >= 437.76){
                    newSelectNode.active = true;
                    cc.find("home/game_ScrollView_allTest/view/game_list/topItem/selectType",this.node).active = false;
                    cc.find("home/game_ScrollView_allTest/view/game_list/topItem/bannerPageView",this.node).active = false;
                    cc.find("home/game_ScrollView_allTest/view/game_list/topItem/public_msg_node",this.node).active = false;
                    cc.find("home/game_ScrollView_allTest/view/game_list/topItem/coin_node",this.node).active = false;
                }else{                    
                    newSelectNode.active = false;
                    cc.find("home/game_ScrollView_allTest/view/game_list/topItem/selectType",this.node).active = true;
                    cc.find("home/game_ScrollView_allTest/view/game_list/topItem/bannerPageView",this.node).active = true;
                    cc.find("home/game_ScrollView_allTest/view/game_list/topItem/public_msg_node",this.node).active = true;
                    cc.find("home/game_ScrollView_allTest/view/game_list/topItem/coin_node",this.node).active = true;
                }
                break;
            case "game_ScrollView_single":
                if(pageIndex <= 1){
                    for(let i = 0;i <= content.children.length-1;i++){
                        if(i >= (pageIndex+2)*numPer*pageNum){
                            content.children[i].getChildByName("img_game_node").active = false;
                            content.children[i].getChildByName("bundle_load").active = false;
                            content.children[i].getChildByName("kuang").active = false;
                        }else{
                            content.children[i].getChildByName("img_game_node").active = true;
                            content.children[i].getChildByName("bundle_load").active = true;
                            content.children[i].getChildByName("kuang").active = true;
                        }
                        
                    }
                }else{
                    for(let i = 0;i <= content.children.length-1;i++){
                        if(i < (pageIndex-1)*numPer*pageNum){
                            content.children[i].getChildByName("img_game_node").active = false;
                            content.children[i].getChildByName("bundle_load").active = false;
                            content.children[i].getChildByName("kuang").active = false;
                        }else if(i < (pageIndex+2)*numPer*pageNum){
                            content.children[i].getChildByName("img_game_node").active = true;
                            content.children[i].getChildByName("bundle_load").active = true;
                            content.children[i].getChildByName("kuang").active = true;
                        }else{
                            
                            content.children[i].getChildByName("img_game_node").active = false;
                            content.children[i].getChildByName("bundle_load").active = false;
                            content.children[i].getChildByName("kuang").active = false;
                        }
                        
                    }
                }
            break
            default:

                break;
        }
        // let showNum = numPer*(pageNum+4);
        
        
    }

    // flushScrollViewShow(event:cc.ScrollView){
    //     let scrollView = cc.find("home/game_ScrollView_all",this.node).getComponent(cc.ScrollView);
    //     let tipH = 499;
    //     let allH = 1063;
    //     let itemH = 503;
    //     // let num = Object.keys(this.typeSfNum).length;
    //     let num = 0;
    //     let index = 0;
    //     const contentY = event.content.y;
    //     if(contentY < tipH){
    //         num = 3;
    //     }else {
    //         num = Math.ceil((contentY-tipH)/itemH);
    //         num+=3;
    //     }

    //     for(let i = 1;i<= event.content.children.length-1;i++){
    //         let node = event.content.children[i];
    //         if(i>num){
    //             node.getChildByName("game_ScrollView_single").active = false;
    //         }else if(num-3 >= 0 && i < num-3){
    //             node.getChildByName("game_ScrollView_single").active = false;
    //         }else{
    //             node.getChildByName("game_ScrollView_single").active = true;
    //         }
    //     }
    //     console.log("flushScrollViewShow ",contentY);
    //     let content = cc.find("home/newSelectNode/view/content",this.node);
    //     let topItem = event.content.children[0];
    //     let moveX = 0;
    //     let tog = null;
    //     if(contentY < 458){
    //         tog = cc.find("New ToggleContainer/tog1",content).getComponent(cc.Toggle);
    //         // cc.find("New ToggleContainer/tog1",content).getComponent(cc.Toggle).isChecked = true;
    //         cc.find("selectType/view/content/New ToggleContainer/tog1",topItem).getComponent(cc.Toggle).isChecked = true;
    //         moveX = 0;
    //     }else if(contentY < 972){
    //         tog = cc.find("New ToggleContainer/tog2",content).getComponent(cc.Toggle);
    //         // cc.find("New ToggleContainer/tog2",content).getComponent(cc.Toggle).isChecked = true;
    //         cc.find("selectType/view/content/New ToggleContainer/tog2",topItem).getComponent(cc.Toggle).isChecked = true;
    //         moveX = 0;
    //     }else if(contentY < 1484){
    //         tog = cc.find("New ToggleContainer/tog3",content).getComponent(cc.Toggle);
    //         // cc.find("New ToggleContainer/tog3",content).getComponent(cc.Toggle).isChecked = true;
    //         moveX = -100;
    //     }else if(contentY < 1992){//minigame
    //         tog = cc.find("New ToggleContainer/tog4",content).getComponent(cc.Toggle);
    //         // cc.find("New ToggleContainer/tog4",content).getComponent(cc.Toggle).isChecked = true;
    //         moveX = -382;
    //     }else if(contentY < 2500){
    //         tog = cc.find("New ToggleContainer/tog5",content).getComponent(cc.Toggle);
    //         // cc.find("New ToggleContainer/tog5",content).getComponent(cc.Toggle).isChecked = true;
    //         moveX = -482;
    //     }else if(contentY < 3000){
    //         tog = cc.find("New ToggleContainer/tog6",content).getComponent(cc.Toggle);
    //         // cc.find("New ToggleContainer/tog6",content).getComponent(cc.Toggle).isChecked = true;
    //         moveX = -768;
    //     }else if(contentY < 3550){
    //         tog = cc.find("New ToggleContainer/tog7",content).getComponent(cc.Toggle);
    //         // cc.find("New ToggleContainer/tog7",content).getComponent(cc.Toggle).isChecked = true;
    //         moveX = -1010;

    //     }else if(contentY < 4000){
    //         tog = cc.find("New ToggleContainer/tog8",content).getComponent(cc.Toggle);
    //         // cc.find("New ToggleContainer/tog8",content).getComponent(cc.Toggle).isChecked = true;
    //         moveX = -1010;

    //     }else if(contentY < 4053){
    //         tog = cc.find("New ToggleContainer/tog9",content).getComponent(cc.Toggle);
    //         // cc.find("New ToggleContainer/tog9",content).getComponent(cc.Toggle).isChecked = true;
    //         moveX = -1010;

    //     }

    //     cc.tween(content)
    //     .to(0.1,{x:moveX})
    //     .call(()=>{
            
    //     })
    //     .start();
    //     tog.isChecked = true;
    //     cc.find("home/newSelectNode",this.node).active = contentY >= 437.76;

    // }

    quickBottomSelect(typeStr){
        this.onSelectClick({node:cc.find("bottom/ToggleContainer/"+typeStr,this.node)},typeStr);

    }
}