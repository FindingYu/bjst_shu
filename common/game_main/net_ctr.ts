/**
 * 网络控制
 * 暴露出来，给子游戏分包使用大厅的网络模块
 */

import { NetManager } from "../../Script/NetWork/Socket/NetManager";

// (function () {

    // if (window.jsb) {
    //     var tempVersion = '1.0.0';
    //     var ver = localStorage.getItem('packageversion');
    //     console.log("ver  &&  tempVersion ====>",ver , tempVersion)
    //     if (ver == null || ver != tempVersion) {
    //         jsb.fileUtils.removeDirectory(jsb.fileUtils.getWritablePath() + 'patches');
    
    //         let hotUpdatePath = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'hotupdata-remote-asset');
    
    //         if (jsb.fileUtils.isDirectoryExist(hotUpdatePath)) {
    //             console.log("Hot update directory exists: " + hotUpdatePath);
    //             // 删除热更新目录及其内容
    //             jsb.fileUtils.removeDirectory(hotUpdatePath);
    //             console.log("Hot update directory cleared: " + hotUpdatePath);
    //         } else {
    //             console.log("Hot update directory does not exist: " + hotUpdatePath);
    //         }
    
    
    //         localStorage.setItem('packageversion', tempVersion);
    //         localStorage.removeItem('HotUpdateSearchPaths');
    //     }
    //  }

//     if (typeof window.jsb === 'object') {
//         var hotUpdateSearchPaths = localStorage.getItem('HotUpdateSearchPaths');
//         if (hotUpdateSearchPaths) {
//             var paths = JSON.parse(hotUpdateSearchPaths);
//             jsb.fileUtils.setSearchPaths(paths);

//             var fileList = [];
//             var storagePath = paths[0] || '';
//             var tempPath = storagePath + '_temp/';
//             var baseOffset = tempPath.length;

//             if (jsb.fileUtils.isDirectoryExist(tempPath) && !jsb.fileUtils.isFileExist(tempPath + 'project.manifest.temp')) {
//                 jsb.fileUtils.listFilesRecursively(tempPath, fileList);
//                 fileList.forEach(srcPath => {
//                     var relativePath = srcPath.substr(baseOffset);
//                     var dstPath = storagePath + relativePath;

//                     if (srcPath[srcPath.length] === '/') {
//                         jsb.fileUtils.createDirectory(dstPath);
//                     } else {
//                         if (jsb.fileUtils.isFileExist(dstPath)) {
//                             jsb.fileUtils.removeFile(dstPath);
//                         }
//                         jsb.fileUtils.renameFile(srcPath, dstPath);
//                     }
//                 });
//                 jsb.fileUtils.removeDirectory(tempPath);
//             }
//         }
//     }
// })();
window["net_ctr"] = {
    firstLogin: true,
    roomId: -1,
    roomType: 0,
    isapp: false, //是否审核
    version: "1.0.0",
    isLocal: false, //打包时候注意,main.js记得修改
    IS_H5: false, //是否H5包 竖版子游戏
    new_H5:false,//是否H5游戏。马甲包
    isOpenGM: false,//捕鱼开关
    isBackLogin: false,
    web_game_data: null, //H5控制游戏参数
    tanArray:[],//登录弹窗顺序
    firstPay: 0,
    serverTime:0,//服务器时间差
    huilv:100,//汇率差
    language:"英语",
    gameDomain: ["india888server.oss-accelerate.aliyuncs.com","app.49346ts.pro","app.49346rs.pro","app.49346bs.pro","app.493466s.pro","app.493465s.pro"],
    /**ip端口配置 */
    WEB_SOCKET_CONFIG: {
        platform: "uat",         // dev 本地环境 uat 远程 prod 正式
        host: "",                //ip
        port: 8111,              //端口号
        protocol: "ws",          //前缀 wss
        suffix: "/websocket",    //协议前缀
        autoReconnect: 3         //-1 永久重连，0不自动重连，其他正整数为自动重试次数
    },
    bankMsg: {
        bankName: "",
        cardNo: "",
        name: ""
    },
    option: null,
    alloption:[], //所有ip
    agentId: 0,
    is_day_first_login:0,//是否每日第一次登录。0不是。1是
    pdk_coin:0,
    getNewOption(){
        var _url = "";
        if(window["config"].https){
            if(cc.sys.isNative){
                this.WEB_SOCKET_CONFIG.host = this.alloption[window["Util"].randomNum(0, this.alloption.length - 1)];
                _url = this.WEB_SOCKET_CONFIG.protocol + "://" + this.WEB_SOCKET_CONFIG.host + ":" + this.WEB_SOCKET_CONFIG.port + this.WEB_SOCKET_CONFIG.suffix;
            }else{
                _url = window["config"].https;
                this.WEB_SOCKET_CONFIG.host = this.alloption[window["Util"].randomNum(0, this.alloption.length - 1)];
            }
        }else{
            this.WEB_SOCKET_CONFIG.host = this.alloption[window["Util"].randomNum(0, this.alloption.length - 1)];
            _url = this.WEB_SOCKET_CONFIG.protocol + "://" + this.WEB_SOCKET_CONFIG.host + ":" + this.WEB_SOCKET_CONFIG.port + this.WEB_SOCKET_CONFIG.suffix;
        }
        this.option = {
            url: _url
        }

        return this.option
    },
    //获取链接内容
    getUrlLocation() {
        let url = window.location.href; // 获取当前浏览器的 URL
        console.log('当前 URL:', url);

        let params = this.getUrlParams(url); // 解析 URL 中的参数
        console.log('URL 参数:', params);
        return params
    },
    getUrlParams(url: string): { [key: string]: string } {
        const params: { [key: string]: string } = {};
        const parser = document.createElement('a');
        parser.href = url;

        const query = parser.search.substring(1);
        const vars = query.split('&');

        vars.forEach((v) => {
            const pair = v.split('=');
            if (pair.length === 2) {
                params[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1]);
            }
        });

        return params;
    },
    loadJson(jsonName: string, callFunc: Function) {
        window["config_ctr"].loadJson(jsonName, callFunc);
    },
    getPlayerInfo() {
        if (!window["gameData_ctr"].getPlayerInfo()) {
            return ""
        }
        return window["gameData_ctr"].getPlayerInfo();
    },
    getCoinStrByNum(number:number){
        let coin = number/this.huilv
        return coin.toFixed(2);
    },
    getCoinStr(){
        let coin = window["gameData_ctr"].getPlayerInfo().gold/this.huilv
        return coin.toFixed(2);
    },
    //获取金币
    getPlayCoin() {
        if (!window["gameData_ctr"].getPlayerInfo()) {
            return 0
        }
        return window["gameData_ctr"].getPlayerInfo().gold;
    },
    addPlayCoin(num: number) {
        console.log("增加金币 ", num);
        window["gameData_ctr"].getPlayerInfo().gold -= 0;
        window["gameData_ctr"].getPlayerInfo().gold += num;
    },
    setPlayCoin(num: number) {
        console.log("更新金币 ", num);
        window["gameData_ctr"].getPlayerInfo().gold -= 0;
        window["gameData_ctr"].getPlayerInfo().gold += num;
    },
    //获取玩家昵称
    getPlayNick() {
        if (!window["gameData_ctr"].getPlayerInfo()) {
            return ""
        }
        return window["gameData_ctr"].getPlayerInfo().nickName;
    },
    //获取玩家头像
    getPlayIcon() {
        if (!window["gameData_ctr"].getPlayerInfo()) {
            return ""
        }
        return window["gameData_ctr"].getPlayerInfo().icon;
    },
    //获取玩家id
    getPlayId() {
        if (!window["gameData_ctr"].getPlayerInfo()) {
            return ""
        }
        return window["gameData_ctr"].getPlayerInfo().playerId;
    },
    //获取玩家vip
    getPlayerVip() {
        if (!window["gameData_ctr"].getPlayerInfo()) {
            return ""
        }
        return window["gameData_ctr"].getPlayerInfo().vip;
    },//获取玩家vip头像
    getPlayerVipt() {
        if (!window["gameData_ctr"].getPlayerInfo()) {
            return ""
        }
        return window["gameData_ctr"].getPlayerInfo().vipt;
    },
    //获取玩家id
    getPlayShowId() {
        if (!window["gameData_ctr"].getPlayerInfo()) {
            return ""
        }
        return window["gameData_ctr"].getPlayerInfo().showId;
    },
    //获取服务器时间差值
    getSystemOffsetMs() {
        return window["gameData_ctr"].getSystemOffsetMs();
    },
    setRoomId(id: number) {
        if (id) {
            // console.log("设置房间ID:"+id)
            this.roomId = id;
        }

    },
    setPDKCoin(coin: number) {
        if (coin) {
            // console.log("设置房间ID:"+id)
            this.pdk_coin = coin;
        }

    },
    getPDKCoin() {
        return this.pdk_coin;
    },
    getRoomId() {
        return this.roomId;
    },
    setRoomType(id: number) {
        this.roomType = id;
    },
    getRoomType() {
        return this.roomType;
    },
    //发送消息
    askMsg(cmd: number, data: any) {
        if (this.roomId) {
            if (this.isNetworkConnected()) { //socket连上 直接登录
                NetManager.getInstance().request(cmd, data, null, false, this.roomId);
            } else {
                NetManager.getInstance().connect(this.getNewOption(), () => {
                    NetManager.getInstance().request(cmd, data, null, false, this.roomId);
                })
            }
        } else {
            if (this.isNetworkConnected()) { //socket连上 直接登录
                NetManager.getInstance().request(cmd, data);
            } else {
                NetManager.getInstance().connect(this.getNewOption(), () => {
                    NetManager.getInstance().request(cmd, data);
                })
            }
        }
    },
    geProtoClassType() {
        return NetManager.getInstance().geProtoClassType("msgName");
    },
    isNetworkConnected() {
        return NetManager.getInstance().isNetworkConnected();
    },
    //获取设别id
    getDeviceId() {

        var deviceData = window["Util"].getDate("deviceid_game");
        var deviceid = ""

        if (deviceData && this.containsCharacter(deviceData, '{') && this.containsCharacter(deviceData, '}')) {
            if (this.isValidJSON(deviceData)) {
                try {

                    return JSON.parse(deviceData).deviceid;
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    window["Util"].saveDate("deviceid_game", "");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                window["Util"].saveDate("deviceid_game", "");
            }

        } else {
            window["Util"].saveDate("deviceid_game", "");
        }




        if (cc.sys.isNative) {
            if (cc.sys.os == cc.sys.OS_IOS) {

            } else {
                console.log("js获取设备id")
                deviceid = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getDeviceId", "()Ljava/lang/String;");
                // var _id = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getDeviceId", "(Ljava/lang/String;)V", str);
                console.log("设备id ", deviceid);
                return deviceid;
            }
        } else {
            //网页

        }

        return deviceid;
    },
    //获取设别id
    getDeviceId1() {

        var deviceData = window["Util"].getDate("deviceid_game");
        var deviceid = ""

        if (deviceData && this.containsCharacter(deviceData, '{') && this.containsCharacter(deviceData, '}')) {
            if (this.isValidJSON(deviceData)) {
                try {

                    return JSON.parse(deviceData).deviceid;
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    window["Util"].saveDate("deviceid_game", "");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                window["Util"].saveDate("deviceid_game", "");
            }

        } else {
            window["Util"].saveDate("deviceid_game", "");
        }




        if (cc.sys.isNative) {
            if (cc.sys.os == cc.sys.OS_IOS) {

            } else {
                console.log("js获取设备id")
                deviceid = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getDeviceId", "()Ljava/lang/String;");
                // var _id = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getDeviceId", "(Ljava/lang/String;)V", str);
                console.log("设备id ", deviceid);
                return deviceid;
            }
        } else {
            //网页

        }

        return deviceid;
    },
    createAccount() { 
        if (cc.sys.isNative) { 
            if (cc.sys.os == cc.sys.OS_IOS) { 
                var _id = jsb.reflection.callStaticMethod("CocosApi", "creatUUID",null); 
                console.log("UUID") 
                return _id; 
            } else { 
                console.log("js获取设备id") 
                var _id = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getDeviceId", "()Ljava/lang/String;"); 
                // var _id = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getDeviceId", "(Ljava/lang/String;)V", str); 
                console.log("设备id ", _id); 
                return _id; 
            } 
        } else { 
            //网页 
            return new Date().getTime().toString(); 
        } 
    },
    //获取玩家环境
    getDevice() {
        if (cc.sys.isNative) {
            if (cc.sys.os == cc.sys.OS_IOS) {
                return "ios_app";
            } else {
                return "Android_app";
            }
        } else {
            //网页
            if (cc.sys.os == cc.sys.OS_IOS) {
                return "ios_h5";
            } else if (cc.sys.os == cc.sys.OS_ANDROID) {
                return "Android_h5";
            } else {
                return "windows_h5";
            }
        }
    },
    //游客登陆
    louristLogin(account: string = "") {
        NetManager.getInstance().closeSocket();//
        NetManager.getInstance().closeBeat();//关闭心跳
        window["adjust_ctr"].sendEvent("idnwpq");//游客登陆
        if (!account) {
            account = this.createAccount();
        }
        this.loginToken = window["Util"].getDate("GAME_LOGIN_TOKEN");

        if (!this.loginToken) {
            this.loginToken = "";
        }

        let agentId = window["adjust_ctr"].getbanString()
        if (agentId) {
            if (agentId.length > 20) {
                agentId = ""
            }
        }
        let device = window["adjust_ctr"].getDeviceInfo()
        let data = {
            account: account,
            loginType: 1,
            deviceType: this.getDevice(),
            deviceId: this.getDeviceId(),
            token: this.loginToken,
            attrUid: window["adjust_ctr"].getAdAdid(),
            attribute: window["adjust_ctr"].getAdNetwork(),
            // attrAdId:window["adjust_ctr"].getAdAdid1(),

            deviceNetwork: device.network,
            deviceVer: device.version,
            lastVer: window["net_ctr"].version,
            deviceDetail: device.model,
            agentId: agentId
        }

        if (this.isNetworkConnected()) { //socket连上 直接登录
            this.askMsg(1003, data);
        } else {
            NetManager.getInstance().connect(this.getNewOption(), () => {
                this.askMsg(1003, data);
            })
        }
    },
    //账号登陆
    countLogin(acount: string, psd: string) {
        NetManager.getInstance().closeSocket();//
        NetManager.getInstance().closeBeat();//关闭心跳
        window["adjust_ctr"].sendEvent("4tp19a");//登陆

        this.loginToken = window["Util"].getDate("GAME_LOGIN_TOKEN");
        let device = window["adjust_ctr"].getDeviceInfo()

        let agentId = window["adjust_ctr"].getbanString()
        if (agentId) {
            if (agentId.length > 20) {
                agentId = ""
            }
        }

        let tp = 2
        if (this.IS_H5) {
            tp = 64
        }

        let data = {
            account: acount,
            loginType: tp,
            deviceType: this.getDevice(),
            deviceId: this.getDeviceId(),
            token: psd,
            attrUid: window["adjust_ctr"].getAdAdid(),
            attribute: window["adjust_ctr"].getAdNetwork(),
            // attrAdId:window["adjust_ctr"].getAdAdid1(),

            deviceNetwork: device.network,
            deviceVer: device.version,
            lastVer: window["net_ctr"].version,
            deviceDetail: device.model,
            agentId: agentId
        }
        if (this.isNetworkConnected()) { //socket连上 直接登录
            this.askMsg(1003, data);
        } else {
            NetManager.getInstance().connect(this.getNewOption(), () => {
                this.askMsg(1003, data);
            })
        }

    },
    //账号登陆
    H5Login(acount: string, psd: string) {
        NetManager.getInstance().closeSocket();//
        NetManager.getInstance().closeBeat();//关闭心跳


        let data = {
            account: acount,
            loginType: 64,
            deviceType: this.getDevice(),
            deviceId: this.getDeviceId(),
            token: psd,
            attrUid: window["adjust_ctr"].getAdAdid(),
            attribute: window["adjust_ctr"].getAdNetwork(),
            // attrAdId:window["adjust_ctr"].getAdAdid1(),

            deviceNetwork: "",
            deviceVer: "",
            lastVer: window["net_ctr"].version,
            deviceDetail: "",
            agentId: ""
        }
        if (this.isNetworkConnected()) { //socket连上 直接登录
            this.askMsg(1003, data);
        } else {
            NetManager.getInstance().connect(this.getNewOption(), () => {
                this.askMsg(1003, data);
            })
        }

    },
    //手机登陆
    phoneLogin(acount: string, token: string) {
        NetManager.getInstance().closeSocket();//
        NetManager.getInstance().closeBeat();//关闭心跳
        window["adjust_ctr"].sendEvent("4tp19a");//登陆
        this.loginToken = window["Util"].getDate("GAME_LOGIN_TOKEN");
        let device = window["adjust_ctr"].getDeviceInfo()
        let agentId = window["adjust_ctr"].getbanString()
        if (agentId) {
            if (agentId.length > 20) {
                agentId = ""
            }
        }
        let data = {
            account: acount,
            loginType: 4,
            deviceType: this.getDevice(),
            deviceId: this.getDeviceId(),
            token: token,
            attrUid: window["adjust_ctr"].getAdAdid(),
            attribute: window["adjust_ctr"].getAdNetwork(),
            // attrAdId:window["adjust_ctr"].getAdAdid1(),

            deviceNetwork: device.network,
            deviceVer: device.version,
            lastVer: window["net_ctr"].version,
            deviceDetail: device.model,
            agentId: agentId
        }
        if (this.isNetworkConnected()) { //socket连上 直接登录
            this.askMsg(1003, data);
        } else {
            NetManager.getInstance().connect(this.getNewOption(), () => {
                this.askMsg(1003, data);
            })
        }

    },
    //注册账号
    askRegist(acount: string="", psd: string="",phone:string="") {
        NetManager.getInstance().closeSocket();//
        NetManager.getInstance().closeBeat();//关闭心跳
        window["adjust_ctr"].sendEvent("51uwzl");//注册账号
        window["adjust_ctr"].sendEventIOS("8ydc68");
        this.loginToken = window["Util"].getDate("GAME_LOGIN_TOKEN");
        let device = window["adjust_ctr"].getDeviceInfo()
        let agentId = window["adjust_ctr"].getbanString()
        if (agentId) {
            if (agentId.length > 20) {
                agentId = ""
            }
        }
        let data = {
            account: acount,
            loginType: 2,
            deviceType: this.getDevice(),
            deviceId: this.getDeviceId(),
            token: psd,
            type: 2,
            attrUid: window["adjust_ctr"].getAdAdid(),
            attribute: window["adjust_ctr"].getAdNetwork(),
            // attrAdId:window["adjust_ctr"].getAdAdid1(),

            deviceNetwork: device.network,
            deviceVer: device.version,
            lastVer: window["net_ctr"].version,
            deviceDetail: device.model,
            agentId: agentId,
            telephone:phone
        }
        if (this.isNetworkConnected()) { //socket连上 直接登录
            this.askMsg(1003, data);
        } else {
            NetManager.getInstance().connect(this.getNewOption(), () => {
                this.askMsg(1003, data);
            })
        }
    },
    //保存账号    
    saveAcount(data: any) {
        window["Util"].saveDate("saveAcount", JSON.stringify(data));
        window["gameData_ctr"].setAccountInfo(data.accout);
        if (data.accout && data.psd && data.type == 2) {
            this.saveToAcountList(data);
        }

        if (data.accout && data.psd && data.type == 1) {
            window["Util"].saveDate("saveGuest", JSON.stringify(data));
        }

    }, isValidJSON(str) {
        if (typeof str !== 'string') {
            return false;
        }
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    }, containsCharacter(str, char) {
        return str.includes(char);
    },
    getYouke() {
        // window["Util"].saveDate("deviceid_game","");
        var data = window["Util"].getDate("saveGuest");
        console.log("获取账号")
        console.log(data)
        if (data && this.containsCharacter(data, '{') && this.containsCharacter(data, '}')) {
            if (this.isValidJSON(data)) {
                try {

                    return JSON.parse(data);
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    window["Util"].saveDate("saveGuest", "");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                window["Util"].saveDate("saveGuest", "");
            }

            // try {
            //     // JSON.parse(str);
            //     return JSON.parse(data);
            // } catch (e) {
            //     console.log("设备号有问题")
            //     window["Util"].saveDate("deviceid_game","");
            // }

            // if(data.split("{").length && data.split("}").length){
            //     return 
            // }
        } else {
            window["Util"].saveDate("saveGuest", "");
        }
        return ""
    },
    getAcount() {
        // window["Util"].saveDate("deviceid_game","");
        var data = window["Util"].getDate("saveAcount");
        // console.log("获取账号")
        console.log("获取账号 ",data)
        if (data && this.containsCharacter(data, '{') && this.containsCharacter(data, '}')) {
            if (this.isValidJSON(data)) {
                try {

                    return JSON.parse(data);
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    window["Util"].saveDate("saveAcount", "");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                window["Util"].saveDate("saveAcount", "");
            }

            // try {
            //     // JSON.parse(str);
            //     return JSON.parse(data);
            // } catch (e) {
            //     console.log("设备号有问题")
            //     window["Util"].saveDate("deviceid_game","");
            // }

            // if(data.split("{").length && data.split("}").length){
            //     return 
            // }
        } else {
            window["Util"].saveDate("saveAcount", "");
        }
        return ""
    },
    //保存到账号列表
    saveToAcountList(data: any) {
        var _acountList = window["Util"].getDate("saveAcountList");
        if (_acountList && this.containsCharacter(_acountList, '{') && this.containsCharacter(_acountList, '}')) {
            if (this.isValidJSON(_acountList)) {
                try {

                    _acountList = JSON.parse(_acountList);
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    window["Util"].saveDate("saveAcountList", "");
                    _acountList = [];
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                window["Util"].saveDate("saveAcountList", "");
                _acountList = [];
            }
        } else {
            window["Util"].saveDate("saveAcountList", "");
            _acountList = [];
        }
        for (let i in _acountList) {
            let _msg = _acountList[i];
            if (_msg.accout == data.accout) {
                _acountList[i] = data;
                window["Util"].saveDate("saveAcountList", JSON.stringify(_acountList));
                return;
            }
        }
        _acountList.push(data);
        window["Util"].saveDate("saveAcountList", JSON.stringify(_acountList));
    },
    cheackAcountList() {
        // window["Util"].saveDate("saveAcountList","")
        var _acountList = window["Util"].getDate("saveAcountList");
        console.log("list========_", _acountList)

        if (_acountList && this.containsCharacter(_acountList, '{') && this.containsCharacter(_acountList, '}')) {
            if (this.isValidJSON(_acountList)) {
                try {

                    if (_acountList.split("{").length) {
                        _acountList = JSON.parse(_acountList);
                    }
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    _acountList = [];
                    window["Util"].saveDate("saveAcountList", "");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                _acountList = [];
                window["Util"].saveDate("saveAcountList", "");
            }

            // try {
            //     // JSON.parse(str);
            //     return JSON.parse(data);
            // } catch (e) {
            //     console.log("设备号有问题")
            //     window["Util"].saveDate("deviceid_game","");
            // }

            // if(data.split("{").length && data.split("}").length){
            //     return 
            // }
        } else {
            _acountList = [];
            window["Util"].saveDate("saveAcountList", "");
        }

        for (let i in _acountList) {
            let _msg = _acountList[i];
            if (_msg.type != 2) {
                this.deleFromAcountList(_msg.accout)
                return;
            }
        }

    },
    deleFromAcountList(acount: string) {
        var _acountList = window["Util"].getDate("saveAcountList");
        if (!_acountList) {
            _acountList = [];
        } else {
            _acountList = JSON.parse(_acountList);
        }
        for (let i in _acountList) {
            let _msg = _acountList[i];
            if (_msg.accout == acount) {
                _acountList.splice(i, 1);
                window["Util"].saveDate("saveAcountList", JSON.stringify(_acountList));
                return;
            }
        }
    },
    //获取账号列表
    getAcountList() {
        var _acountList = window["Util"].getDate("saveAcountList");

        if (_acountList && this.containsCharacter(_acountList, '{') && this.containsCharacter(_acountList, '}')) {
            if (this.isValidJSON(_acountList)) {
                try {

                    if (_acountList.split("{").length) {
                        _acountList = JSON.parse(_acountList);
                    }
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    _acountList = [];
                    window["Util"].saveDate("saveAcountList", "");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                _acountList = [];
                window["Util"].saveDate("saveAcountList", "");
            }

            // try {
            //     // JSON.parse(str);
            //     return JSON.parse(data);
            // } catch (e) {
            //     console.log("设备号有问题")
            //     window["Util"].saveDate("deviceid_game","");
            // }

            // if(data.split("{").length && data.split("}").length){
            //     return 
            // }
        } else {
            _acountList = [];
            window["Util"].saveDate("saveAcountList", "");
        }

        return _acountList;
    },
    //刷新玩家信息
    askPlayInfo() {
        if (this.getPlayId()) {
            this.askMsg(1007, {
                playerId: this.getPlayId()
            });
        }

    },
    testShow() {
        console.log("测试方法");
    },
}