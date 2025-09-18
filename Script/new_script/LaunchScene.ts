/**
 * 登陆首页
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import HttpRequest from "../NetWork/Http/HttpRequest";
import { ProtoManager } from "../NetWork/Socket/ProtoManager";

const {ccclass, property} = cc._decorator;
//重写打印函数 带上时间日志
// console.log = ((oriLogFunc)=>{
//     return function(str:any,...optionalParams: any[])
//     {
//         return
//     }
// })(console.log);
cc.assetManager.downloader.maxConcurrency = 10;
cc.assetManager.downloader.maxRequestsPerFrame = 10;
@ccclass
export default class LaunchScene extends BaseComponent {

    loadNum = 0;
    
    onLoad() {
        
        if(window["net_ctr"].IS_H5){
            window["net_ctr"].WEB_SOCKET_CONFIG.protocol = "wss"
        }

        if(window["net_ctr"].new_H5){
            window["net_ctr"].WEB_SOCKET_CONFIG.protocol = "wss"
        }
        
        if(window["net_ctr"].WEB_SOCKET_CONFIG.platform == "uat" || window["net_ctr"].WEB_SOCKET_CONFIG.platform == "dev")
        {
            window["net_ctr"].isOpenGM = true
        } 

        // if (typeof window.jsb === 'object') {
        //     var hotUpdateSearchPaths = localStorage.getItem('HotUpdateSearchPaths');
        //     if (hotUpdateSearchPaths) {
        //         var paths = JSON.parse(hotUpdateSearchPaths);
        //         jsb.fileUtils.setSearchPaths(paths);
    
        //         var fileList = [];
        //         var storagePath = paths[0] || '';
        //         var tempPath = storagePath + '_temp/';
        //         var baseOffset = tempPath.length;
    
        //         if (jsb.fileUtils.isDirectoryExist(tempPath) && !jsb.fileUtils.isFileExist(tempPath + 'project.manifest.temp')) {
        //             jsb.fileUtils.listFilesRecursively(tempPath, fileList);
        //             fileList.forEach(srcPath => {
        //                 var relativePath = srcPath.substr(baseOffset);
        //                 var dstPath = storagePath + relativePath;
    
        //                 if (srcPath[srcPath.length] === '/') {
        //                     jsb.fileUtils.createDirectory(dstPath);
        //                 } else {
        //                     if (jsb.fileUtils.isFileExist(dstPath)) {
        //                         jsb.fileUtils.removeFile(dstPath);
        //                     }
        //                     jsb.fileUtils.renameFile(srcPath, dstPath);
        //                 }
        //             });
        //             jsb.fileUtils.removeDirectory(tempPath);
        //         }
        //     }
        // }

        // if (typeof window.jsb === 'object') {
        //     const hotUpdateSearchPaths = localStorage.getItem('HotUpdateSearchPaths');
        //     if (hotUpdateSearchPaths) {
        //         const paths: string[] = JSON.parse(hotUpdateSearchPaths);
        //         jsb.fileUtils.setSearchPaths(paths);
        
        //         const fileList: string[] = [];
        //         const storagePath: string = paths[0] || '';
        //         const tempPath: string = storagePath + '_temp/';
        //         const baseOffset: number = tempPath.length;
        
        //         if (jsb.fileUtils.isDirectoryExist(tempPath) && !jsb.fileUtils.isFileExist(tempPath + 'project.manifest.temp')) {
        //             jsb.fileUtils.listFilesRecursively(tempPath, fileList);
        //             fileList.forEach(srcPath => {
        //                 const relativePath: string = srcPath.substr(baseOffset);
        //                 const dstPath: string = storagePath + relativePath;
        
        //                 if (srcPath[srcPath.length - 1] === '/') {
        //                     jsb.fileUtils.createDirectory(dstPath);
        //                 } else {
        //                     if (jsb.fileUtils.isFileExist(dstPath)) {
        //                         jsb.fileUtils.removeFile(dstPath);
        //                     }
        //                     // 读取原文件内容
        //                     const fileData = jsb.fileUtils.getStringFromFile(srcPath);
        //                     // 将内容写入新文件
        //                     jsb.fileUtils.writeStringToFile(fileData, dstPath);
        //                     // 删除原文件
        //                     jsb.fileUtils.removeFile(srcPath);
        //                 }
        //             });
        //             jsb.fileUtils.removeDirectory(tempPath);
        //         }
        //     }
        // }


        // cc.macro.CLEANUP_IMAGE_CACHE = false;
        // cc.dynamicAtlasManager.enabled = true;
        // // 开启调试
        // cc.dynamicAtlasManager.showDebug(true);

        // cc.assetManager.cacheManager?.clearCache();
        window["adjust_ctr"].sendEvent("bahaok");//应用启动
        cc.director.getCollisionManager().enabled = true;
        cc.director.getPhysicsManager().enabled = true;
        
        window["NodePoolManage"].createPool("pre_floatTip", "pre_floatTip", 5),
        window["NodePoolManage"].createPool("pre_waitTip", "pre_waitTip", 5),
        window["NodePoolManage"].createPool("pre_coin_item", "pre_coin_item", 15);
        cc.game.on("hotFinish", this.hotFinish, this);
        window["error_load"].adderror();
        window["error_load"].uploaderr();
        this.setString("versionLabel","ver: " + window["net_ctr"].version)


        window["AssetsUtil"].preUiByName("pre_shopMain");
        window["AssetsUtil"].preUiByName("pre_daili");
        window["AssetsUtil"].preUiByName("pre_vip");
        

    }

    cheackconfig()
    {
        console.log("检查配置是否更新")
        if(!window["config"])
        {
            this.achieveRemoteConfig();
        }
    }

    hotFinish(){
        this.achieveRemoteConfig();
    }

    cheackDomain(index)
    {
        // console.log("打印域名")
        var domainArr = window["net_ctr"].gameDomain;
        
        // console.log(domainArr)
        if(index)
        {
            if(domainArr.length > index)
            {
                return index;
            }
        }
        index = 0;
        return index;

    }

    isValidJSON(str) {
        if (typeof str !== 'string') {
            return false;
        }
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    }
    
    containsCharacter(str, char) {
        return str.includes(char);
    }
    
    achieveRemoteConfig(){
        
        var index = 0;
        var doData = window["Util"].getDate("gameDomain");
        

        if (doData && this.containsCharacter(doData, '{') && this.containsCharacter(doData, '}')) {
            if (this.isValidJSON(doData)) {
                try {

                    doData = JSON.parse(doData);
                    console.log(doData)
                    index = doData.index;
                    console.log("已经访问过域名"+index)
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    window["Util"].saveDate("gameDomain", "");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                window["Util"].saveDate("gameDomain", "");
            }

        } else {
            window["Util"].saveDate("gameDomain", "");
        }



        // if(doData)
        // {
        //     doData = JSON.parse(doData);
        //     console.log(doData)
        //     index = doData.index;
        //     console.log("已经访问过域名"+index)
        // }
        
        index = this.cheackDomain(index)
        this.getGameConfig(index);
    }

    loginconfigtimer = null
    getGameConfig(index){
        if(this.loginconfigtimer){
            this.unschedule(this.loginconfigtimer)
            this.loginconfigtimer = null
        }
        console.log("开始获取app.json");
        var domainArr = window["net_ctr"].gameDomain;
        let urlconf = domainArr[index]
        //默认配置地址
        // let remoteConfig = "https://s3.ap-southeast-1.amazonaws.com/server.vn888.tv/" + window["net_ctr"].WEB_SOCKET_CONFIG.platform + "/app.json";
        let remoteConfig = "https://" + urlconf + "/" + window["net_ctr"].WEB_SOCKET_CONFIG.platform + "/app.json";
        console.log("测试点 拉取地址配置 ", remoteConfig);
        // this.loginconfigtimer = this.scheduleOnce(function(){
        //     index++;
        //     console.log("再次重新拉取"+index);
        //     index = this.cheackDomain(index)
        //     this.getGameConfig(index);
        // }.bind(this),3)
        HttpRequest.HttpGet(remoteConfig + "?ver=" + (new Date).getTime()).then(async (response:any) => {
            // if(this.loginconfigtimer){
            //     this.unschedule(this.loginconfigtimer)
            //     this.loginconfigtimer = null
            // }


            let config = JSON.parse(response);
            console.log("测试点 拉取地址配置 成功 ", config);
            console.log("拉取地址配置成功 ", index);
            window["remoteConfig"] = remoteConfig;
            window["config"] = config;
            //保存域名索引
            var doData = {
                index:index
            }
            var do_json = JSON.stringify(doData);
            window["Util"].saveDate("gameDomain",do_json)
            this.initIpcfg(function() {
                this.achieveRemoteSuc();
            }.bind(this))
        }, (reason:any)=>{
            if(this.loginconfigtimer){
                this.unschedule(this.loginconfigtimer)
                this.loginconfigtimer = null
            }


            console.log("拉取地址配置表失败");
            this.loadNum++;
            if(this.loadNum <= 200){
                // this.achieveRemoteConfig();
                index++;
                console.log("再次重新拉取"+index);
                index = this.cheackDomain(index)
                this.getGameConfig(index);

            }else{
                //拉取失败，弹窗提示
                window["public_ctr"].showTipWin("拉取配置失败，请重启游戏。");
            }
        });
    }

    initIpcfg(callFunc:Function|null = null){
        var ipCache = []
        var _path = cc.js.formatStr(window["config"].ipConfigUrl + "?ver=" + (new Date).getTime(), window["net_ctr"].WEB_SOCKET_CONFIG.platform);
        console.log("测试点 获取远程ip配置文件 ", _path);
        
        HttpRequest.HttpGet(_path).then(function(response:any) {
            let ipConfig = JSON.parse(response)
            
            console.log("获取远程ip配置文件成功 ", ipConfig)
            for (let key in ipConfig.ecsIpMap) {
                let ips = ipConfig.ecsIpMap[key];
                for (let index = 0; index < ips.length; index++) {
                    ipCache.push(ips[index])
                }
            }
            window["net_ctr"].alloption = ipCache
            var _url = "";
            if(window["config"].https){
                if(cc.sys.isNative){
                    window["net_ctr"].WEB_SOCKET_CONFIG.host = ipCache[window["Util"].randomNum(0, ipCache.length - 1)];
                    _url = window["net_ctr"].WEB_SOCKET_CONFIG.protocol + "://" + window["net_ctr"].WEB_SOCKET_CONFIG.host + ":" + window["net_ctr"].WEB_SOCKET_CONFIG.port + window["net_ctr"].WEB_SOCKET_CONFIG.suffix;
                }else{
                    _url = window["config"].https;
                    window["net_ctr"].WEB_SOCKET_CONFIG.host = ipCache[window["Util"].randomNum(0, ipCache.length - 1)];
                }
            }else{
                window["net_ctr"].WEB_SOCKET_CONFIG.host = ipCache[window["Util"].randomNum(0, ipCache.length - 1)];
                _url = window["net_ctr"].WEB_SOCKET_CONFIG.protocol + "://" + window["net_ctr"].WEB_SOCKET_CONFIG.host + ":" + window["net_ctr"].WEB_SOCKET_CONFIG.port + window["net_ctr"].WEB_SOCKET_CONFIG.suffix;
            }
            window["net_ctr"].option = {
                url: _url
            },
            callFunc(window["net_ctr"].option)
        }, function() {})
    }
    achieveRemoteSuc = function() {
        this.enterSuccess()
    }
    enterSuccess = function() {
        this.gotoGame()
    }
    gotoGame() {
        // this.initConfig(function(){
        //     console.log("捕鱼配置加载完成")
            
        // }.bind(this))

        //加载pb协议
        ProtoManager.getInstance().loadProto(() => {
            console.log("加载pb文件成功，进入登录界面")
            window["AssetsUtil"].showSecondUi("pre_loadRes")
        });
        
        // //加载pb协议
        // ProtoManager.getInstance().loadProto(() => {
        //     console.log("加载pb文件成功，进入登录界面")
        //     window["AssetsUtil"].showSecondUi("pre_loadRes")
        // });
    }
    // initConfig(callFunc:Function = null){
    //     var _list = ["FishLineRouteConf", "FishRoomConf", "FishSettingConf", "FishBatteryConf", "FishWingConf", "FishSkillConf", "FishMapConf", "SkillConf"];
    //     var _index = 0;
    //     var _loadFunc = function(){
    //         var _url = _list[_index];
    //         _index++;
    //         if(_url){
    //             window["config_ctr"].loadJson(_url, function(){
    //                 _loadFunc();
    //             }.bind(this));
    //         }else{
    //             if(callFunc){
    //                 callFunc();
    //             }
    //         }
    //     };
    //     _loadFunc();
    // }
}
