import { SCENE_NAME } from '../Base/BaseScene';
import { i18nMgr } from '../i18n/i18nMgr';
import AppManager from '../Manager/AppManager';
import HttpRequest from '../NetWork/Http/HttpRequestfish';
import { ProtoManager } from '../NetWork/Socket/ProtoManagerfish';
import PersistRootManager from '../PersistNode/PersistRootManager';
import DownLoadTool from '../Utils/DownLoadTool';
const { ccclass, property } = cc._decorator;

@ccclass()
export class UpdateScene extends cc.Component {
    @property(cc.Label)
    version: cc.Label = null!;                 //版本号

    @property(cc.ProgressBar)
    fileProgressNode: cc.ProgressBar = null!;  //进度条
    @property(cc.Label)
    percent: cc.Label = null!;                   //百分比
    @property(cc.Node)
    mask: cc.Node = null!;

    @property(cc.Asset)
    manifestUrl: cc.Asset = null!;               //对比文件

    @property(cc.Label)
    checkTips: cc.Label = null!;                  //检测提示文字

    private _updating = false;
    private _am: jsb.AssetsManager = null;
    private _checkListener: any = null;
    private _updateListener: any = null;
    private _failCount = 0;
    private _versionCompareHandle: (versionA: string, versionB: string) => number = null!;
    private _bigVersion = false;
    private _localManifestUrl = "";
    private _storagePath = "";
    private _storagePathTemp = "";

    checkCb(event: any) {
        switch (event.getEventCode()) {
            case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
                console.log("本地manifest文件找不到")
                break;
            case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
                this.showTipsDlg(i18nMgr._getLabel("tipswin_downloadverfilefail"), () => {
                    this._am.setEventCallback(null!);
                    this._checkListener = null;
                    this._updating = false;
                    this.checkUpdate();
                })
            case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
                console.log("下载manifest文件失败, 跳过更新")
                this.showTipsDlg(i18nMgr._getLabel("tipswin_analysisverfilefail"), () => {
                    this._am.setEventCallback(null!);
                    this._checkListener = null;
                    this._updating = false;
                    this.checkUpdate();
                })
                break;
            case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
                console.log("当前已经是最新版本")
                this.gotoGame()
                break;
            case jsb.EventAssetsManager.NEW_VERSION_FOUND:
                console.log('找到新版本')
                this._am.setEventCallback(null!);
                this._checkListener = null;
                this._updating = false;
                if (!this._bigVersion) {
                    console.log('小版本更新 文件数：' + event.getTotalFiles())
                    this.tipNewVersion(event)
                } else {
                    console.log('大版本更新')
                    this.tipBigVersion()
                }
                return;
            default:
                return;
        }

        this._am.setEventCallback(null!);
        this._checkListener = null;
        this._updating = false;
    }

    updateCb(event: any) {
        var needRestart = false;
        var failed = false;
        switch (event.getEventCode()) {
            case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
                console.log('本地manifest文件找不到')
                failed = true;
                break;
            case jsb.EventAssetsManager.UPDATE_PROGRESSION:
                this.fileProgressNode.progress = event.getPercentByFile();
                this.updateProMask();
                this.percent.string = (event.getPercentByFile() * 100).toFixed(2) + "%"
                break;
            case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
            case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
                console.log('下载manifest文件失败,检查是否配置问题或者网络问题.')
                failed = true;
                break;
            case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
                console.log('当前已经是最新版本')
                failed = true;
                break;
            case jsb.EventAssetsManager.UPDATE_FINISHED:
                console.log('更新完成 ' + event.getMessage())
                this.fileProgressNode.progress = 1.0;
                this.updateProMask();
                this.percent.string = "100%"
                needRestart = true;
                break;
            case jsb.EventAssetsManager.UPDATE_FAILED:
                console.log('更新失败 ' + event.getMessage())
                this._updating = false;
                if (this._failCount > 5) {  //更新多次还是失败，尝试清空热更新目录重新更新
                    this._failCount = 0
                    jsb.fileUtils.removeDirectory(this._storagePathTemp + "/")
                    cc.game.restart()
                } else {
                    this._am.downloadFailedAssets()
                    this._failCount++
                }
                break;
            case jsb.EventAssetsManager.ERROR_UPDATING:
                console.log('资源更新失败: ' + event.getAssetId() + ', ' + event.getMessage())
                break;
            case jsb.EventAssetsManager.ERROR_DECOMPRESS:
                console.log('资源解压失败: ' + event.getMessage())
                break;
            default:
                break;
        }

        if (failed) {
            this._am.setEventCallback(null!);
            this._updateListener = null;
            this._updating = false;
        }

        if (needRestart) {
            this.reStarGame()
        }
    }

    reStarGame(){
        this._am.setEventCallback(null!);
        this._updateListener = null;
        // Prepend the manifest's search path
        var searchPaths = jsb.fileUtils.getSearchPaths();
        var newPaths = this._am.getLocalManifest().getSearchPaths();
        // console.log(JSON.stringify(newPaths));
        Array.prototype.unshift.apply(searchPaths, newPaths);
        // This value will be retrieved and appended to the default search path during game startup,
        // please refer to samples/js-tests/main.js for detailed usage.
        // !!! Re-add the search paths in main.js is very important, otherwise, new scripts won't take effect.
        cc.sys.localStorage.setItem('HotUpdateSearchPaths', JSON.stringify(searchPaths));
        jsb.fileUtils.setSearchPaths(searchPaths);

        this.fileProgressNode.node.active = false
        this.checkTips.string = i18nMgr._getLabel("updatescene_tips2");
        // restart game.
        setTimeout(() => {
            cc.game.restart();
        }, 500);
    }

    checkUpdate() {
        // console.log("开始检测更新")
        if (this._updating) {
            return;
        }
        if (this._am.getState() === jsb.AssetsManager.State.UNINITED) {
            // console.log(`本地mainifestUrl : ${this._localManifestUrl}`);
            this._am.loadLocalManifest(this._localManifestUrl);
        }
        if (!this._am.getLocalManifest() || !this._am.getLocalManifest().isLoaded()) {
            // console.log("加载本地manifest文件失败")
            return;
        }

        window.VersionFileUrl = this._am.getLocalManifest().getVersionFileUrl()
        // console.log("保存远程版本文件地址Url：",window.VersionFileUrl)

        this._am.setEventCallback(this.checkCb.bind(this));
        this._am.checkUpdate();
        this._updating = true;
    }

    hotUpdate() {
        // console.log("准备更新")
        if (this._am && !this._updating) {
            this.checkTips.string = ""
            this.fileProgressNode.node.active = true
            this.fileProgressNode.progress = 0;
            this.updateProMask();
            this._am.setEventCallback(this.updateCb.bind(this));

            if (this._am.getState() === jsb.AssetsManager.State.UNINITED) {
                this._am.loadLocalManifest(this._localManifestUrl);
            }

            this._failCount = 0;
            this._am.update();
            this._updating = true;
        }
    }

    // use this for initialization
    onLoad() {
        this.fileProgressNode.node.active = false
        this.version.node.active = false

        // Hot update is only available in Native build
        if (cc.sys.isNative) {
            // console.log("原生平台 检测版本更新")
            // @ts-ignore
            jsb.Device.setKeepScreenOn(true)
            this._storagePath = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'hotupdate_asset');
            this._storagePathTemp = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + 'hotupdate_asset_temp');

            if (cc.sys.platform === cc.sys.IPHONE || cc.sys.platform === cc.sys.IPAD) { //ios审核版不检查热更新
                // @ts-ignore
                let appVersionName = jsb.reflection.callStaticMethod("JsObjectCBridge", "getAppVersionName");
                console.log("appVersionName:",appVersionName)
                if(appVersionName == window.config.iosRxamineVer){ //审核中
                    this.gotoGame()
                }else{
                    if(window.config.forbidUpdate){
                        this.gotoGame()
                    }else{
                        this.checkSilentDownload()
                    }
                }
            } else {
                console.log("forbidUpdate:",window.config.forbidUpdate)
                if(window.config.forbidUpdate){
                    this.gotoGame()
                }else{
                    this.checkSilentDownload()
                }
            }
        }
        else {
            // console.log("非原生平台 跳过检测版本更新")
            this.gotoGame()
        }

        PersistRootManager.getInstance().removeNoticeBar();
    }

    checkSilentDownload(){
        if (cc.sys.platform === cc.sys.ANDROID) {
            let ApiClass = "org/cocos2dx/javascript/extension/ExtensionApi";
            let versionName = jsb.reflection.callStaticMethod(ApiClass, "getAppVersionName", "()Ljava/lang/String;")
            // console.log("检测安卓游戏名和版本名",versionName)
            if(window.config.versionName && window.config.versionName != versionName){
                if(window.config.forceInstall){
                    this.tipBigVersion()
                }else{
                    let externalFilesDir = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/utils/PhoneTool", "getExternalFilesDir", "()Ljava/lang/String;")
                    let pos = window.config.apkUrl.lastIndexOf("/") + 1
                    let fileName = window.config.apkUrl.substring(pos,window.config.apkUrl.length)
                    let fullPath = externalFilesDir + fileName
                    if(jsb.fileUtils.isFileExist(fullPath)){
                        this.showTipsDlg(i18nMgr._getLabel("tipswin_tipinstall"), () => {
                            jsb.fileUtils.removeDirectory(this._storagePath + "/")
                            jsb.fileUtils.removeDirectory(this._storagePathTemp + "/")
                            cc.sys.localStorage.removeItem('appHotUpdateUrl');
                            jsb.reflection.callStaticMethod("org/cocos2dx/javascript/utils/PhoneTool", "installApk", "(Ljava/lang/String;)V", fullPath)
                        },()=>{
                            this.checkInstall()
                        })
                    }else{
                        DownLoadTool.getInstance().downLoadFile(window.config.apkUrl,externalFilesDir)
                        this.checkInstall()
                    }
                }
            }else{
                this.checkInstall()
            }
        }else{
            this.checkInstall()
        } 
    }

    checkInstall(){
        let installLanguage = cc.js.formatStr(this._storagePath + `/%s.json`,i18nMgr.getLanguage()) 
        let installSign = this._storagePath + `/installSign.json`

        /** 新用户 语言包 资源包都没下载 */
        if(!jsb.fileUtils.isFileExist(installLanguage) && 
            !jsb.fileUtils.isFileExist(installSign) && jsb.CurlDown){
            this.fileProgressNode.node.active = true
            this.fileProgressNode.progress = 0;
            this.updateProMask();
            
            // console.log("不存在 installLanguage",cc.js.formatStr(window.config.LanguageUrl,i18nMgr.getLanguage()))
            DownLoadTool.getInstance().downLoadFile(cc.js.formatStr(window.config.LanguageUrl,i18nMgr.getLanguage()),this._storagePath + "/assets"
                ,(totalBytesReceived:number,totalBytesExpected:number,speed: string)=>{
                    this.checkTips.string = i18nMgr._getLabel("updatescene_tips6");
                    this.fileProgressNode.progress = 0.1*totalBytesReceived/totalBytesExpected
                    this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                    this.updateProMask();
                },(resultCode: number, filePath:string)=>{
                    // console.log("LanguageUrl下载结果回调",resultCode,filePath)
                    DownLoadTool.getInstance().compressZip(filePath,(compressSize:number,totalCompressSize:number)=>{
                        this.checkTips.string =i18nMgr._getLabel("updatescene_tips7");
                        this.fileProgressNode.progress = 0.1 + 0.1*compressSize/totalCompressSize
                        this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                        this.updateProMask();
                    },(code:number)=>{
                        // console.log("LanguageUrl解压结果回调",code)
                        jsb.fileUtils.writeStringToFile("{}", installLanguage);
                        
                        DownLoadTool.getInstance().downLoadFile(window.config.zipUrl,this._storagePath
                            ,(totalBytesReceived:number,totalBytesExpected:number,speed: string)=>{
                                this.checkTips.string = i18nMgr._getLabel("updatescene_tips4");
                                this.fileProgressNode.progress = 0.2 + 0.6*totalBytesReceived/totalBytesExpected
                                this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                                this.updateProMask();
                            },(resultCode: number, filePath:string)=>{
                                // console.log("zipUrl下载结果回调",resultCode,filePath)
                                DownLoadTool.getInstance().compressZip(filePath,(compressSize:number,totalCompressSize:number)=>{
                                    this.checkTips.string =i18nMgr._getLabel("updatescene_tips3");
                                    this.fileProgressNode.progress = 0.8 + 0.1*compressSize/totalCompressSize
                                    this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                                    this.updateProMask();
                                },(code:number)=>{
                                    // console.log("zipUrl解压结果回调",code)
                                    DownLoadTool.getInstance().downLoadFile(window.config.srcUrl,this._storagePath
                                        ,(totalBytesReceived:number,totalBytesExpected:number,speed: string)=>{
                                            // console.log("正在下载srcUrl更新资源",totalBytesReceived/totalBytesExpected)
                                            this.fileProgressNode.progress = 0.9 + 0.05*totalBytesReceived/totalBytesExpected
                                            this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                                            this.updateProMask();
                                        },(resultCode: number, filePath:string)=>{
                                            // console.log("srcUrl下载结果回调",resultCode,filePath)
                                            DownLoadTool.getInstance().compressZip(filePath,(compressSize:number,totalCompressSize:number)=>{
                                                // console.log("正在解压srcUrl更新资源",compressSize/totalCompressSize)
                                                this.fileProgressNode.progress = 0.95 + 0.05*compressSize/totalCompressSize
                                                this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                                                this.updateProMask();
                                            },(code:number)=>{
                                                // console.log("srcUrl解压结果回调",code)
                                                jsb.fileUtils.writeStringToFile("{}", installSign);

                                                var searchPaths = new Array<string>();
                                                searchPaths.push(this._storagePath)
                                                cc.sys.localStorage.setItem('HotUpdateSearchPaths', JSON.stringify(searchPaths));
                                                jsb.fileUtils.setSearchPaths(searchPaths);
                                                this.fileProgressNode.node.active = false
                    
                                                this.checkTips.string = i18nMgr._getLabel("updatescene_tips2");
                                                // restart game.
                                                setTimeout(() => {
                                                    cc.game.restart();
                                                }, 500);
                                            })
                                        })
                                })
                            })
                    })
                })
        }else if(!jsb.fileUtils.isFileExist(installSign) && jsb.CurlDown){
            this.fileProgressNode.node.active = true
            this.fileProgressNode.progress = 0;
            this.updateProMask();
            
            DownLoadTool.getInstance().downLoadFile(window.config.zipUrl,this._storagePath
                ,(totalBytesReceived:number,totalBytesExpected:number,speed: string)=>{
                    this.checkTips.string = i18nMgr._getLabel("updatescene_tips4");
                    this.fileProgressNode.progress = 0.8*totalBytesReceived/totalBytesExpected
                    this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                    this.updateProMask();
                },(resultCode: number, filePath:string)=>{
                    // console.log("zipUrl下载结果回调",resultCode,filePath)
                    DownLoadTool.getInstance().compressZip(filePath,(compressSize:number,totalCompressSize:number)=>{
                        this.checkTips.string =i18nMgr._getLabel("updatescene_tips3");
                        this.fileProgressNode.progress = 0.8 + 0.1*compressSize/totalCompressSize
                        this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                        this.updateProMask();
                    },(code:number)=>{
                        // console.log("zipUrl解压结果回调",code)
                        DownLoadTool.getInstance().downLoadFile(window.config.srcUrl,this._storagePath
                            ,(totalBytesReceived:number,totalBytesExpected:number,speed: string)=>{
                                // console.log("正在下载srcUrl更新资源",totalBytesReceived/totalBytesExpected)
                                this.fileProgressNode.progress = 0.9 + 0.05*totalBytesReceived/totalBytesExpected
                                this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                                this.updateProMask();
                            },(resultCode: number, filePath:string)=>{
                                // console.log("srcUrl下载结果回调",resultCode,filePath)
                                DownLoadTool.getInstance().compressZip(filePath,(compressSize:number,totalCompressSize:number)=>{
                                    // console.log("正在解压srcUrl更新资源",compressSize/totalCompressSize)
                                    this.fileProgressNode.progress = 0.95 + 0.05*compressSize/totalCompressSize
                                    this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                                    this.updateProMask();
                                },(code:number)=>{
                                    // console.log("srcUrl解压结果回调",code)
                                    jsb.fileUtils.writeStringToFile("{}", installSign);

                                    var searchPaths = new Array<string>();
                                    searchPaths.push(this._storagePath)
                                    cc.sys.localStorage.setItem('HotUpdateSearchPaths', JSON.stringify(searchPaths));
                                    jsb.fileUtils.setSearchPaths(searchPaths);
                                    this.fileProgressNode.node.active = false
        
                                    this.checkTips.string = i18nMgr._getLabel("updatescene_tips2");
                                    // restart game.
                                    setTimeout(() => {
                                        cc.game.restart();
                                    }, 500);
                                })
                            })
                    })
                })
        }else if(!jsb.fileUtils.isFileExist(installLanguage) && jsb.CurlDown){ /**老用户切换系统语言 */
            this.fileProgressNode.node.active = true
            this.fileProgressNode.progress = 0;
            this.updateProMask();
            
            // console.log("不存在 installLanguage",cc.js.formatStr(window.config.LanguageUrl,i18nMgr.getLanguage()))
            DownLoadTool.getInstance().downLoadFile(cc.js.formatStr(window.config.LanguageUrl,i18nMgr.getLanguage()),this._storagePath + "/assets"
                ,(totalBytesReceived:number,totalBytesExpected:number,speed: string)=>{
                    this.checkTips.string = i18nMgr._getLabel("updatescene_tips6");
                    this.fileProgressNode.progress = 0.8*totalBytesReceived/totalBytesExpected
                    this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                    this.updateProMask();
                },(resultCode: number, filePath:string)=>{
                    // console.log("LanguageUrl下载结果回调",resultCode,filePath)
                    DownLoadTool.getInstance().compressZip(filePath,(compressSize:number,totalCompressSize:number)=>{
                        this.checkTips.string =i18nMgr._getLabel("updatescene_tips7");
                        this.fileProgressNode.progress = 0.8 + 0.2*compressSize/totalCompressSize
                        this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                        this.updateProMask();
                    },(code:number)=>{
                        // console.log("LanguageUrl解压结果回调",code)
                        jsb.fileUtils.writeStringToFile("{}", installLanguage);

                        this.checkUpdateUrlModify()
                    })
                })
        }else{
            this.checkUpdateUrlModify()
        }
    }

    checkUpdateUrlModify(){
        /**更新白名单检测 正式运营线上发布版本有用 */
        let checkUpdateUrl = ()=>{
            // console.log("没配置设备白名单 或者 我的设备在白名单 允许热更")
            if (window.config.newAppHotUpdateUrl && window.config.newAppHotUpdateUrl != "") {
                // console.log("有配置热更目录 检测是否一致")
                this.checkNeedModifyManifest(window.config.newAppHotUpdateUrl,this.manifestUrl.nativeUrl,(manifestPath:any)=>{
                    this._localManifestUrl = manifestPath
                    this.checkVersion()
                })
            }else{
                // console.log("没有配置热更目录 按本地目录更新")
                this._localManifestUrl = this.manifestUrl.nativeUrl
                this.checkVersion()
            }
        }

        // console.log("白名单url",window.config.whiteDeviceUrl)
        if(window.config.whiteDeviceUrl){
            HttpRequest.HttpGet(window.config.whiteDeviceUrl).then((response:any) => { 
                let config = JSON.parse(response)
                let deviceId = AppManager.getInstance().platform.getDeviceId()
                let playId = cc.sys.localStorage.getItem("whitePlayId")
                if (!config.openTest || !config.whiteDeviceList || ((deviceId || playId) && config.whiteDeviceList.split("|").findIndex((item: any) => (item == deviceId || item == playId)) != -1)) {
                    checkUpdateUrl()
                }else{
                    // console.log("配置设备白名单 并且不在里面 直接进游戏")
                    let data = jsb.fileUtils.getStringFromFile(this.manifestUrl.nativeUrl)  //获取包里面的版本号
                    let dataJson = JSON.parse(data);
                    window.VersionFileUrl = dataJson.remoteVersionUrl
                    window.Ver = dataJson.version
                    this.gotoGame()
                }
            })
        }else{
            // console.log("没配置设备白名单url")
            checkUpdateUrl()
        }
    }

    checkVersion() {
        this.checkTips.string = i18nMgr._getLabel("updatescene_tips5");
        // console.log('热更资源保存目录 : ' + this._storagePath);

        // Setup your own version compare handler, versionA and B is versions in string
        // if the return value greater than 0, versionA is greater than B,
        // if the return value equals 0, versionA equals to B,
        // if the return value smaller than 0, versionA is smaller than B.
        this._versionCompareHandle = (versionA: string, versionB: string) => {
            console.log("JS Custom Version Compare: local version A is " + versionA + ',remote version B is ' + versionB);
            var vA = versionA.split('.');
            var vB = versionB.split('.');
            window.Ver = versionA
            this.version.string = "Ver:" + versionA

            if (parseInt(vB[0]) > parseInt(vA[0])) {
                cc.sys.localStorage.setItem('updateWelfare', "1");
                this._bigVersion = true
                return -1;
            }

            for (var i = 0; i < vA.length; ++i) {
                var a = parseInt(vA[i]);
                var b = parseInt(vB[i] || '0');
                if (a === b) {
                    continue;
                }else {
                    if(i == 1){
                        cc.sys.localStorage.setItem('updateWelfare', "2");
                    }
                    return a - b;
                }
            }
            if (vB.length > vA.length) {
                return -1;
            }
            else {
                return 0;
            }
        };

        // Init with empty manifest url for testing custom manifest
        this._am = new jsb.AssetsManager('', this._storagePath, this._versionCompareHandle);

        // var panel = this.fileLDescabel;
        // Setup the verification callback, but we don't have md5 check function yet, so only print some message
        // Return true if the verification passed, otherwise return false
        this._am.setVerifyCallback(function (path: string, asset: any) {
            // When asset is compressed, we don't need to check its md5, because zip file have been deleted.
            var compressed = asset.compressed;
            // Retrieve the correct md5 value.
            var expectedMD5 = asset.md5;
            // asset.path is relative path and path is absolute.
            var relativePath = asset.path;
            // The size of asset file, but this value could be absent.
            var size = asset.size;
            if (compressed) {
                // panel.getComponent(Label).string = "Verification passed : " + relativePath;
                return true;
            }
            else {
                // panel.getComponent(Label).string = "Verification passed : " + relativePath + ' (' + expectedMD5 + ')';
                return true;
            }
        });

        this.checkUpdate()
    }

    gotoGame() {
        if (cc.sys.isNative) {
            if (cc.sys.platform === cc.sys.ANDROID) {
                let externalFilesDir = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/utils/PhoneTool", "getExternalFilesDir", "()Ljava/lang/String;")
                let pos = window.config.apkUrl.lastIndexOf("/") + 1
                let fileName = window.config.apkUrl.substring(pos,window.config.apkUrl.length)
                let fullPath = externalFilesDir + fileName
                if(jsb.fileUtils.isFileExist(fullPath)){
                    // console.log("进入登录界面 删除安装包")
                    jsb.fileUtils.removeFile(fullPath)
                }
            }
        }

        //加载pb协议
        ProtoManager.getInstance().loadProto(() => {
            // console.log("加载pb文件成功，进入登录界面")
            cc.director.loadScene(SCENE_NAME.LOGIN_SCENE)
        });
    }

    /**提示框 */
    async showTipsDlg(contents: any, okCallBack?: Function,cancleCallBack?: Function) {
        let popupWinNode = await PersistRootManager.getInstance().showPopWinUI();
        popupWinNode.showTipsDlg(contents,okCallBack,cancleCallBack)
    }

    tipBigVersion(){
        this.showTipsDlg(i18nMgr._getLabel("tipswin_checkinstall"), () => {
            if (cc.sys.platform === cc.sys.ANDROID && window.config.downLoadApk) {
                this.downLoadApk()
            } else {
                cc.sys.openURL(window.config.officialWebsiteUrl);
            }
        })
    }

    tipNewVersion(event:any){
        if (event.getTotalFiles() == 0) {
            this.reStarGame()
        }else{
            this.hotUpdate()
        }
    }

    //下载apk
    downLoadApk() {
        let externalFilesDir = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/utils/PhoneTool", "getExternalFilesDir", "()Ljava/lang/String;")
        let pos = window.config.apkUrl.lastIndexOf("/") + 1
        let fileName = window.config.apkUrl.substring(pos,window.config.apkUrl.length)
        let fullPath = externalFilesDir + fileName

        DownLoadTool.getInstance().downLoadFile(window.config.apkUrl,externalFilesDir
            ,(totalBytesReceived:number,totalBytesExpected:number,speed: string)=>{
                this.checkTips.string = i18nMgr._getLabel("updatescene_tips1");
                this.fileProgressNode.node.active = true
                this.fileProgressNode.progress = totalBytesReceived/totalBytesExpected
                this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                this.updateProMask();
            },()=>{
                // console.log("下载成功 准备安装")
                this.fileProgressNode.progress = 1.0;
                this.percent.string = (this.fileProgressNode.progress * 100).toFixed(2) + "%"
                this.updateProMask();
                jsb.fileUtils.removeDirectory(this._storagePath + "/")
                jsb.fileUtils.removeDirectory(this._storagePathTemp + "/")
                cc.sys.localStorage.removeItem('appHotUpdateUrl');
                jsb.reflection.callStaticMethod("org/cocos2dx/javascript/utils/PhoneTool", "installApk", "(Ljava/lang/String;)V", fullPath)
            })
    }

    updateProMask(){
        this.mask.width = this.fileProgressNode.progress/1 * this.mask.children[0].width;
    }

    onDestroy() {
        if (this._updateListener) {
            this._am.setEventCallback(null!);
            this._updateListener = null;
        }
    }

 /**-------------------------------------------------------------------
  * 防止由于某种不可抗力因素需要修改热更文件地址，不想让玩家重新卸载重装
 /**-------------------------------------------------------------------
    /**
    * 检测是否需要修改.manifest文件 
    * @param {新的升级包地址} newAppHotUpdateUrl 
    * @param {本地project.manifest文件地址} localManifestPath 
    * @param {修改manifest文件后回调} resultCallback  
    */
    checkNeedModifyManifest(newAppHotUpdateUrl:any, localManifestPath:any, resultCallback:Function) {
        if (!cc.sys.isNative) return;  

        let tempUpdateUrl = cc.sys.localStorage.getItem('appHotUpdateUrl');
        //第一次安装并启动的时候，本地没有存储“appHotUpdateUrl”,所以需要将App内的原始升级包地址存放在下面
        if (!tempUpdateUrl) {
            if (jsb.fileUtils.isFileExist(this._storagePath + '/project.manifest')) {
                localManifestPath = this._storagePath + '/project.manifest'
            }

            let originManifest = jsb.fileUtils.getStringFromFile(localManifestPath);
            let originManifestObject = JSON.parse(originManifest);
            cc.sys.localStorage.setItem("appHotUpdateUrl", originManifestObject.packageUrl);

            tempUpdateUrl = originManifestObject.packageUrl;
        }

        // console.log("tempUpdateUrl : ", tempUpdateUrl);
        // console.log("newAppHotUpdateUrl : ", newAppHotUpdateUrl);

        //如果本地存储的升级包地址和服务器返回的升级包地址相同，则不需要修改.manifest文件。
        if (tempUpdateUrl == newAppHotUpdateUrl){
            // console.log("目录地址没有修改 按本地目录更新");
            resultCallback(localManifestPath)
        }else{
            // console.log("目录地址有修改 修改manifest文件下载地址");
            this.modifyAppLoadUrlForManifestFile(newAppHotUpdateUrl, localManifestPath, function(manifestPath:any) {
                resultCallback(manifestPath);
            });
        }
    }

     /**
     * 修改.manifest文件
     * @param {新的升级包地址} newAppHotUpdateUrl 
     * @param {本地project.manifest文件地址} localManifestPath 
     * @param {修改manifest文件后回调} resultCallback 
     */
      modifyAppLoadUrlForManifestFile(newAppHotUpdateUrl:any, localManifestPath:any, resultCallback:Function) {
        try {
            let loadManifest = ""
            let storageManifest = this._storagePath + '/project.manifest'
            if (jsb.fileUtils.isFileExist(storageManifest)) {
                /**
                 * 执行到这里说明App之前有进行过热更。
                 */
                loadManifest = jsb.fileUtils.getStringFromFile(storageManifest);
            } else {
                /**
                 * 执行到这里说明App之前没有进行过热更，所以不存在热更的remoteAssets文件夹。
                 */
                /**
                 * remoteAssets文件夹不存在的时候，我们就主动创建“remoteAssets”文件夹，并将打包时候的project.manifest文件中升级包地址修改后，存放到“remoteAssets”文件夹下面。
                 */
                if (!jsb.fileUtils.isDirectoryExist(this._storagePath)) jsb.fileUtils.createDirectory(this._storagePath);
                //修改原始manifest文件
                loadManifest = jsb.fileUtils.getStringFromFile(localManifestPath);
            }

            let manifestObject = JSON.parse(loadManifest);
            manifestObject.packageUrl = newAppHotUpdateUrl;
            manifestObject.remoteManifestUrl = newAppHotUpdateUrl + 'project.manifest';
            manifestObject.remoteVersionUrl = newAppHotUpdateUrl + 'version.manifest';
            let isWritten = jsb.fileUtils.writeStringToFile(JSON.stringify(manifestObject), storageManifest);
            //更新数据库中的新请求地址，下次如果检测到不一致就重新修改 manifest 文件
            if (isWritten) {
                cc.sys.localStorage.setItem("appHotUpdateUrl", newAppHotUpdateUrl);
                resultCallback(storageManifest);
            }else{
                this.tipBigVersion()
            }
        } catch (error) {
            // console.log("读写manifest文件错误!!!(请看错误详情-->) ", error);
            this.tipBigVersion()
        }
    }
}