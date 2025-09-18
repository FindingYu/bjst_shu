

const { ccclass, property } = cc._decorator;
import UpdatePanel from './UpdatePanel';
@ccclass
export default class HotUpdate extends cc.Component {
    @property({
        type: UpdatePanel,
        displayName: "热更新ui脚本所在的界面",
        tooltip: "热更新ui脚本所在的界面",
    })
    panel: UpdatePanel = <any>null;
    @property({
        type: cc.Asset,
        displayName: "热更新project.manifest文件",
        tooltip: "热更新project.manifest文件",
    })
    manifestUrl: cc.Asset = <any>null;
    @property({
        type: cc.Node,
        displayName: "热更新ui界面",
        tooltip: "热更新ui界面",
    })
    updateUI: cc.Node = <any>null;
    @property({
        displayName: "游戏名",
        tooltip: "游戏名，英文",
    })
    gameName = "";
    @property({
        displayName: "是否自动检测",
        tooltip: "是否自动检测热更新",
    })
    autoCheck = true;
    @property({
        displayName: "是否自动更新",
        tooltip: "检测可更新，是否自动更新",
    })
    autoHotUpdata = true;

    private _updating = false;
    private _canRetry = false;
    private _storagePath = '';
    private _am = <any>null;
    private _checkListener = null;
    private _updateListener = null;
    private _failCount = 0;
    private versionCompareHandle = <any>null;

    checkCb(event): any {
        console.log('热更新 Code: ' + event.getEventCode());
        switch (event.getEventCode()) {
            case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
            case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
            case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
            case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
                this.updateUI.active = false;
                console.log("热更新 检测完毕，进入游戏111");
                cc.game.emit("hotFinish");
                // cc.director.loadScene("start");
                break;
            case jsb.EventAssetsManager.NEW_VERSION_FOUND:
                this.panel.info.string = 'New version found, please try to update.';
                this.panel.checkBtn.active = false;
                this.updateUI.active = true;
                // this.panel.fileProgress.progress = 0;
                this.panel.byteProgress.progress = 0;
                if (this.autoHotUpdata) {
                    this.autoUpdata();
                }
                break;
            default:
                return;
        }

        this._am.setEventCallback(null);
        this._checkListener = null;
        this._updating = false;
    }
    autoUpdata() {
        var self = this;
        this.unscheduleAllCallbacks();
        this.scheduleOnce(function () {
            console.log("热更新 自动更新");
            self.hotUpdate();
        }, 1)
    }
    updateCb(event) {
        var needRestart = false;
        var failed = false;
        switch (event.getEventCode()) {
            case jsb.EventAssetsManager.ERROR_NO_LOCAL_MANIFEST:
                this.panel.info.string = 'No local manifest file found, hot update skipped.';
                failed = true;
                break;
            case jsb.EventAssetsManager.UPDATE_PROGRESSION:
                this.panel.byteProgress.progress = event.getPercent();
                // this.panel.fileProgress.progress = event.getPercentByFile();

                // this.panel.fileLabel.string = event.getDownloadedFiles() + ' / ' + event.getTotalFiles();

                // 更新进度条显示为百分比
                // this.panel.byteLabel.string = `${Math.floor(event.getDownloadedBytes()/event.getTotalBytes())}%`; // 百分比形式显示进度

                const downloadedBytes = event.getDownloadedBytes();
                const totalBytes = event.getTotalBytes();
                const percent = downloadedBytes / totalBytes * 100;
                this.panel.byteLabel.string = `${percent.toFixed(2)}%`
                // this.panel.byteLabel.string = event.getDownloadedBytes() + ' / ' + event.getTotalBytes();

                var msg = event.getMessage();
                if (msg) {
                    this.panel.info.string = 'Updated file: ' + msg;
                    // cc.log(event.getPercent()/100 + '% : ' + msg);
                }
                break;
            case jsb.EventAssetsManager.ERROR_DOWNLOAD_MANIFEST:
            case jsb.EventAssetsManager.ERROR_PARSE_MANIFEST:
                this.panel.info.string = 'Fail to download manifest file, hot update skipped.';
                failed = true;
                break;
            case jsb.EventAssetsManager.ALREADY_UP_TO_DATE:
                this.panel.info.string = 'Already up to date with the latest remote version.';
                failed = true;
                break;
            case jsb.EventAssetsManager.UPDATE_FINISHED:
                this.panel.info.string = 'Update finished. ' + event.getMessage();
                needRestart = true;
                break;
            case jsb.EventAssetsManager.UPDATE_FAILED:
                this.panel.info.string = 'Update failed. ' + event.getMessage();
                this.panel.retryBtn.active = true;
                this._updating = false;
                this._canRetry = true;
                break;
            case jsb.EventAssetsManager.ERROR_UPDATING:
                this.panel.info.string = 'Asset update error: ' + event.getAssetId() + ', ' + event.getMessage();
                break;
            case jsb.EventAssetsManager.ERROR_DECOMPRESS:
                this.panel.info.string = event.getMessage();
                break;
            default:
                break;
        }

        if (failed) {
            this._am.setEventCallback(null);
            this._updateListener = null;
            this._updating = false;
        }

        if (needRestart) {
            this._am.setEventCallback(null);
            this._updateListener = null;
            // Prepend the manifest's search path
            var searchPaths = jsb.fileUtils.getSearchPaths();
            var newPaths = this._am.getLocalManifest().getSearchPaths();
            console.log(JSON.stringify(newPaths));
            Array.prototype.unshift.apply(searchPaths, newPaths);
            // This value will be retrieved and appended to the default search path during game startup,
            // please refer to samples/js-tests/main.js for detailed usage.
            // !!! Re-add the search paths in main.js is very important, otherwise, new scripts won't take effect.
            cc.sys.localStorage.setItem('HotUpdateSearchPaths', JSON.stringify(searchPaths));
            jsb.fileUtils.setSearchPaths(searchPaths);

            cc.audioEngine.stopAll();
            this.updateUI.active = false;
            cc.game.restart();
            console.log("热更新结束222");
        }
    }

    clearHotUpdateCache() {
        if (cc.sys.isNative) {
            // let writablePath = jsb.fileUtils.getWritablePath();
            let hotUpdatePath = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + this.gameName + '-remote-asset');

            if (jsb.fileUtils.isDirectoryExist(hotUpdatePath)) {
                console.log("Hot update directory exists: " + hotUpdatePath);
                window["public_ctr"].showFloatTip("清除热更");
                // 删除热更新目录及其内容
                jsb.fileUtils.removeDirectory(hotUpdatePath);
                console.log("Hot update directory cleared: " + hotUpdatePath);
            } else {
                console.log("Hot update directory does not exist: " + hotUpdatePath);
            }
        } else {
            console.log("Hot update is only available on native platforms.");
        }
    }

    loadCustomManifest() {
        // if (this._am.getState() === jsb.AssetsManager.State.UNINITED) {
        //     var manifest = new jsb.Manifest(customManifestStr, this._storagePath);
        //     this._am.loadLocalManifest(manifest, this._storagePath);
        //     this.panel.info.string = 'Using custom manifest';
        // }
    }

    retry() {
        if (!this._updating && this._canRetry) {
            this.panel.retryBtn.active = false;
            this._canRetry = false;

            this.panel.info.string = 'Retry failed Assets...';
            this._am.downloadFailedAssets();
        }
    }

    checkUpdate() {      

        console.log("热更新 自动检测");
        if (this._updating) {
            this.panel.info.string = 'Checking or updating ...';
            return;
        }
        if (this._am.getState() === jsb.AssetsManager.State.UNINITED) {
            var url = this.manifestUrl.nativeUrl;
            console.log("准备热更",url)
            if (cc.loader.md5Pipe) {
                url = cc.loader.md5Pipe.transformURL(url);
            }
            console.log("准备热更1111111 ",url)
            this._am.loadLocalManifest(url);
        }
        if (!this._am.getLocalManifest() || !this._am.getLocalManifest().isLoaded()) {
            this.panel.info.string = 'Failed to load local manifest ...';
            return;
        }
        this._am.setEventCallback(this.checkCb.bind(this));
        this._am.checkUpdate();
        this._updating = true;
        console.log("开始热更。。。。。。。")
    }

    hotUpdate() {
        if (this._am && !this._updating) {
            console.log("可以启动热更",this._am.getState())
            this._am.setEventCallback(this.updateCb.bind(this));

            if (this._am.getState() === jsb.AssetsManager.State.UNINITED) {
                console.log("可以启动热更111111")
                // Resolve md5 url
                var url = this.manifestUrl.nativeUrl;
                if (cc.loader.md5Pipe) {
                    
                    url = cc.loader.md5Pipe.transformURL(url);
                    console.log("可以启动热更222222  ",url)
                }
                this._am.loadLocalManifest(url);
            }

            this._failCount = 0;
            this._am.update();
            this.panel.updateBtn.active = false;
            this._updating = true;
        }
    }

    show() {
        // if (this.updateUI.active === false) {
        //     this.updateUI.active = true;
        // }
    }

    onLoad() {
        //暂时去掉热更新
        // return;
        if (!cc.sys.isNative) {
            return;
        }
        this._storagePath = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + this.gameName + '-remote-asset');
        console.log("本地热更文件路径",this._storagePath)
        //热更版本对比
        this.versionCompareHandle = function (versionA, versionB) {
            var vA = versionA.split('.');
            var vB = versionB.split('.');
            for (var i = 0; i < vA.length; ++i) {
                var a = parseInt(vA[i]);
                var b = parseInt(vB[i] || 0);
                if (a === b) {
                    continue;
                }
                else {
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
        //热更新管理器
        this._am = new jsb.AssetsManager('', this._storagePath, this.versionCompareHandle);
        
        var panel = this.panel;
        this._am.setVerifyCallback(function (path, asset) {
            var compressed = asset.compressed;
            var expectedMD5 = asset.md5;
            var relativePath = asset.path;
            var size = asset.size;
            if (compressed) {
                panel.info.string = "Verification passed : " + relativePath;
                return true;
            }
            else {
                panel.info.string = "Verification passed : " + relativePath + ' (' + expectedMD5 + ')';
                return true;
            }
        });
        this.panel.info.string = 'Hot update is ready, please check or directly update.';
        // if (cc.sys.os === cc.sys.OS_ANDROID) {
        //     this._am.setMaxConcurrentTask(2);
        // }
        this._am.setMaxConcurrentTask(2);
        this.panel.byteProgress.progress = 0;

    }
    onEnable() {
        //  https://web.vn888.tv/hotRes
        // console.log("热更新 检测完毕，进入游戏222");
        // cc.game.emit("hotFinish");
        // cc.director.loadScene("start");
        // return;
        // if (cc.sys.isNative && cc.sys.os == cc.sys.OS_ANDROID) {
        if (cc.sys.isNative && window["net_ctr"].WEB_SOCKET_CONFIG.platform == "prod") {
            if (this.autoCheck) {//自动检测热更新
                this.checkUpdate();
            } else {
                
            }
        }else{
            this.updateUI.active = false;
            console.log("热更新 检测完毕，进入游戏222");
            cc.game.emit("hotFinish");
            // cc.director.loadScene("start");
        }
        
    }
    onDestroy() {
        if (this._updateListener) {
            this._am.setEventCallback(null);
            this._updateListener = null;
        }
    }

    // update (dt) {}
}






