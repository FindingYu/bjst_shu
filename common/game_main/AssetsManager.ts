/**
 * 资源管理器
 */

import UiActionComponent from "../baseComponent/UiActionComponent";
import BaseComponent from "../baseComponent/BaseComponent";

const { ccclass, property } = cc._decorator;
@ccclass
export default class AssetsManager extends cc.Component {
    private assetsDic: Map<string, any>//资源列表
    private secondDic: Map<string, any>//二级弹窗列表
    private showDic: Map<string, any>//记录显示的二级弹窗
    private clickBtn: cc.Node;//记录点击的按钮
    private publicUi: Map<string, any>//公用ui列表
    private zipAssetDic: Map<string, any>//压缩资源列表
    start() {

    }
    /**
     * Asset部分
     */
    //添加资源
    addAsset(url: string, asset: any, taskInfo: any) {
        if (!AssetsManager.prototype.assetsDic) {
            AssetsManager.prototype.assetsDic = new Map();
        }
        if (this.isEffective(url)) {
            console.log("资源已存在 ", url);
            return;
        }
        if (asset) {
            asset.addRef();
            asset["assetUrl"] = url;
        }
        AssetsManager.prototype.assetsDic.set(url, asset);
    }
    addZipAsset(url: string, asset: any) {
        if (!AssetsManager.prototype.zipAssetDic) {
            AssetsManager.prototype.zipAssetDic = new Map();
        }
        AssetsManager.prototype.zipAssetDic.set(url, asset);
    }
    getZipAsset(url: string): any {
        if (AssetsManager.prototype.zipAssetDic) {
            var _asset = AssetsManager.prototype.zipAssetDic.get(url);
            return _asset;
        }
        return false;
    }
    //加载zip资源里的纹理
    setZipFrame(zipUrl: string, assetName: string, sprite: cc.Sprite | null = null, callFunc: any = null) {
        // var _asset = this.getAssetByName(assetName);
        // if (!_asset){
        //     var pBuffer = this.getZipAsset(zipUrl);
        //     JSZip.loadAsync(pBuffer).then(function (zip: JSZip) {
        //         var _zipres = zip.file(assetName).async("base64");
        //         return _zipres;
        //     }).then(function (buf) {
        //         console.log("buf ", buf);
        //         let img = new Image();
        //         window["GameMain"].assetsManager.saveZipImg(zipUrl, assetName, buf);
        //         img.src = 'data:image/png;base64,' + buf;
        //         let texture = new cc.Texture2D();
        //         img.onload = () => {
        //             texture.width = img.width;
        //             texture.height = img.height;
        //             texture.initWithElement(img);
        //             texture.loaded = true;
        //             let spriteFrame = new cc.SpriteFrame();
        //             spriteFrame.setTexture(texture);
        //             if (sprite){
        //                 sprite.spriteFrame = spriteFrame;
        //             }
        //             window["GameMain"].assetsManager.addAsset(zipUrl + "/" + assetName, spriteFrame);
        //             if (callFunc){
        //                 callFunc();
        //             }
        //         }
        //     })
        // }
    }
    //
    loadImgByBuf(zipUrl: string, assetName: string, buf: string, callFunc: any = null) {
        let img = new Image();
        img.src = 'data:image/png;base64,' + buf;
        let texture = new cc.Texture2D();
        img.onload = () => {
            texture.width = img.width;
            texture.height = img.height;
            texture.initWithElement(img);
            texture.loaded = true;
            let spriteFrame = new cc.SpriteFrame();
            spriteFrame.setTexture(texture);
            window["GameMain"].assetsManager.addAsset(zipUrl + "/" + assetName, spriteFrame);
            if (callFunc) {
                callFunc();
            }
        }
    }
    //zip里的图片资源缓存到本地
    saveZipImg(zipUrl: string, assetName: string, buf: string) {
        //获取活动配置
        for (let i in window["GameData"].gamedata.allpowerful) {
            let _info = window["GameData"].gamedata.allpowerful[i];
            if (_info.activityUrl == zipUrl) {
                var _resName = _info.activeID + assetName;
                console.log("zip 保存资源到本地 ", _resName);
                cc.game["LoadManager"].saveDataToLocal(_resName, JSON.stringify({
                    buf: buf,
                    activityVer: _info.activityVer
                }));
                break;
            }
        }
    }
    getZipImg(zipUrl: string, assetName: string) {
        //获取活动配置
        for (let i in window["GameData"].gamedata.allpowerful) {
            let _info = window["GameData"].gamedata.allpowerful[i];
            if (_info.activityUrl == zipUrl) {
                var _resName = _info.activeID + assetName;
                console.log("zip 读取本地资源 ", _resName);
                var _res = cc.game["LoadManager"].getDataByLocal(_resName);
                if (_res) {
                    _res = JSON.parse(_res);
                    if (_res.activityVer == _info.activityVer) {
                        return _res.buf;
                    }
                }

            }
        }
    }
    //获取资源路径
    getAssetUrl(name: string): string {
        if (AssetsManager.prototype.assetsDic) {
            var _url: string = "";
            AssetsManager.prototype.assetsDic.forEach((value, key) => {
                var _list = key.split("/");
                if (_list[_list.length - 1] == name) {
                    _url = key;
                    return;
                }
            })
            return _url;
        }
        return "";
    }
    //获取资源
    getAsset(url: string): any {
        if (AssetsManager.prototype.assetsDic) {
            var _asset = AssetsManager.prototype.assetsDic.get(url);
            return _asset;
        }
        return false;
    }
    //通过资源名称获取资源
    getAssetByName(name: string): any {
        if (AssetsManager.prototype.assetsDic) {
            var _asset: any;
            AssetsManager.prototype.assetsDic.forEach((value, key) => {
                var _list = key.split("/");
                if (_list[_list.length - 1] == name) {
                    _asset = value;
                    return;
                }
            })
            return _asset;
        }
    }
    //释放资源（强释放，不管资源是否被引用，直接释放）
    releaseAssetS(url: string) {
        var _asset = this.getAsset(url);
        if (_asset) {
            cc.assetManager.releaseAsset(_asset);
            AssetsManager.prototype.assetsDic.delete(url);
        }
    }
    //释放资源（弱释放，资源未被引用时，释放资源）
    releaseAssetW(url: string) {
        var _asset = this.getAsset(url);
        if (_asset) {
            _asset.decRef();
            if (_asset.refCount == 0) {
                AssetsManager.prototype.assetsDic.delete(url);
            }
        }
    }
    //是否已加载
    isLoad(url: string): boolean {
        if (!AssetsManager.prototype.assetsDic) {
            return false;
        }
        var _asset = AssetsManager.prototype.assetsDic.get(url);
        if (_asset) {
            if (_asset.isLoad) {
                return true;
            }
        }
        return false;
    }
    //是否有效
    isEffective(url: string): boolean {
        if (!AssetsManager.prototype.assetsDic) {
            return false;
        }
        var _asset;
        if (this.testUrl(url)) {
            _asset = AssetsManager.prototype.assetsDic.get(url);
        } else {
            _asset = this.getAssetByName(url);
        }
        if (_asset) {
            if (_asset.isValid) {
                return true;
            }
        }
        return false;
    }
    //获取所有资源
    getAllAsset(): any {
        if (AssetsManager.prototype.assetsDic) {
            var _asset = AssetsManager.prototype.assetsDic;
            return _asset;
        }
        return false;
    }
    //获取资源长度
    getAssetLenght(): number {
        if (AssetsManager.prototype.assetsDic) {
            return AssetsManager.prototype.assetsDic.size;
        }
        return 0;
    }
    /**
     * 已显示二级界面记录
     * 只保存二级界面路径和显示时间
     */
    //增加
    addShowDic(url: string) {
        if (!AssetsManager.prototype.showDic) {
            AssetsManager.prototype.showDic = new Map();
        }
        AssetsManager.prototype.showDic.set(url, new Date().getTime());
    }
    //获取
    getShowDic(url: string): any {
        if (AssetsManager.prototype.showDic) {
            return AssetsManager.prototype.showDic.get(url);
        }
        return false;
    }
    //最新
    getLastShow(isLast: boolean = true): any {
        if (AssetsManager.prototype.showDic) {
            var lastUrl: any;
            var lastTime: any;
            var secondCDUrl: any;
            var secondCDTime: any;
            AssetsManager.prototype.showDic.forEach((value, key) => {
                // console.log(value, key);
                if (!lastUrl) {
                    lastUrl = key;
                    lastTime = value;
                    secondCDUrl = key;
                    secondCDTime = value;
                } else {
                    if (value > lastTime) {
                        secondCDUrl = lastUrl;
                        secondCDTime = lastTime;
                        lastUrl = key;
                        lastTime = value;
                    }
                }
            })
            if (lastUrl && isLast) {
                return lastUrl;
            }
            if (secondCDUrl && !isLast) {
                return secondCDUrl;
            }
        }
    }
    getAllShow(): any {
        if (AssetsManager.prototype.showDic) {
            var _list = [];
            AssetsManager.prototype.showDic.forEach((value, key) => {
                _list.push(key);
            })
            return _list;
        }
    }
    //删除
    deleShowDic(url: string) {
        if (AssetsManager.prototype.showDic) {
            AssetsManager.prototype.showDic.delete(url);
        }
    }
    /**
     * 冒泡排序
     */
    sortArr(arr: Array<number>, sortKey: string) {
        for (let i: number = 0; i < arr.length - 1; i++) {
            let flag: boolean = false;
            for (let j: number = 0; j < arr.length - i - 1; j++) {
                if (arr[j][sortKey] > arr[j + 1][sortKey]) { // 交换两个
                    let temp: number = arr[j];
                    arr[j] = arr[j + 1];
                    arr[j + 1] = temp;
                    flag = true;
                }
            }
            if (!flag) { // 数组有序后直接跳出循环
                break;
            }
        }
    }
    /*
    * UI部分
    */
    //二级界面根据显示时间戳排序
    sortSecondUi() {
        if (AssetsManager.prototype.showDic) {
            var _list = [];
            AssetsManager.prototype.showDic.forEach((value, key) => {
                _list.push({
                    showTime: value,
                    url: key
                });
            })
            this.sortArr(_list, "showTime");
            for (let i in _list) {
                let _info = _list[i];
                let _node = this.getSecondUi(_info.url);
                if (_node) {
                    _node.zIndex = Number(i) + 10;
                }
            }
        }
    }
    //把ui放进map里
    addSecondDic(url: string, ui: any) {
        if (!AssetsManager.prototype.secondDic) {
            AssetsManager.prototype.secondDic = new Map();
        }
        var _ui = AssetsManager.prototype.secondDic.get(url);
        if (_ui) {
            console.log("告警：检测到有重复加载二级界面的行为，请使用加载普通ui资源的方法。", url);
            _ui.removeFromParent();
            AssetsManager.prototype.secondDic.delete(url);
        }
        AssetsManager.prototype.secondDic.set(url, ui);
    }
    //实例化一个二级弹窗界面
    createSecondUi(url: string, parent: any = null): any {
        var _asset;
        if (this.testUrl(url)) {
            _asset = this.getAsset(url);
        } else {
            _asset = this.getAssetByName(url);
        }
        if (_asset) {
            var _node = cc.instantiate(_asset);
            // _node.active = false;
            if (parent) {
                _node.parent = parent;
            } else {
                _node.parent = cc.director.getScene().getChildByName("Canvas");
            }
            this.addSecondDic(url, _node);
            return _node;
        } else {
            console.log("未找到资源，开始动态加载 ", url);

        }
    }
    //获取二级弹窗
    getSecondUi(url: string): any {
        if (!AssetsManager.prototype.secondDic) {
            AssetsManager.prototype.secondDic = new Map();
        }
        var _node;
        if (this.testUrl(url)) {
            _node = AssetsManager.prototype.secondDic.get(url);
        } else {
            _node = this.getSecondUiByName(url);
        }
        return _node;
    }
    //通过资源名称获取二级界面
    getSecondUiByName(name: string): any {
        if (AssetsManager.prototype.secondDic) {
            var _asset: any;
            AssetsManager.prototype.secondDic.forEach((value, key) => {
                var _list = key.split("/");
                if (_list[_list.length - 1] == name) {
                    _asset = value;
                    return;
                }
            })
            return _asset;
        }
    }
    //检测是否是完整的路径
    testUrl(url: string) {
        var _list = url.split("/");
        if (_list.length > 1) {
            return true;
        }
        return false;
    }
    //显示二级弹窗，二级弹窗具有唯一性。不能实例化多个
    showSecondUi(url: string, parent: any = null, resetPos: cc.Vec2 | null = null, btnNode: cc.Node | null = null): any {
        var _node = this.getSecondUi(url);
        var _creatFlag = false;
        if (resetPos) {
            _node.setPosition(resetPos);
        }
        if (_node) {
            console.log("节点存在 ", url);
            if (_node.isValid) {
                console.log("节点有效 ", url);
                if (parent) {
                    _node.parent = parent;
                }
            } else {//已经无效
                console.log("节点无效 ", url);
                console.log("创建节点 ", url);
                _node = this.createSecondUi(url, parent);
                if (parent) {
                    _node.parent = parent;
                } else {

                }
            }
        } else {
            console.log("创建节点 ", url);
            _creatFlag = true;
            _node = this.createSecondUi(url, parent);
        }
        if (!_node) {
            return;
        }
        if (_node.active && !_creatFlag) {
            this.addShowDic(url);
            this.sortSecondUi();
            return _node;
        }
        //入场动作
        this.showUiAc(_node, btnNode);
        _node.active = true;
        this.addShowDic(url);
        this.sortSecondUi();
        return _node;
    }
    //隐藏二级界面
    hideSecondUi(url: string) {
        // console.log("隐藏二级界面 ", url);
        var _ui = this.getSecondUi(url);
        if (_ui) {
            //出场动作
            if (this.isEffective(url)) {
                this.hideUiAc(_ui);
            }
        }
        this.deleShowDic(url);
    }
    //隐藏所有二级界面
    hideAllSecondUi() {
        var _list = this.getAllSecondUiUrl();
        for (let i in _list) {
            let _url = _list[i];
            //府邸不关闭！
            if (_url == "Scene_fudi") continue
            this.hideSecondUi(_url);
        }
    }
    //删除二级界面
    deleSecondUi(url: string) {
        var _ui = this.getSecondUi(url);
        if (_ui) {
            _ui.removeFromParent();
            AssetsManager.prototype.secondDic.delete(url);
        }
        this.deleShowDic(url);
    }
    //显示普通ui资源。
    showOrdinaryUi(url: string, parent: any = null, Pos: cc.Vec2 | null = null) {
        var _asset = this.getAssetByName(url);
        if (_asset) {
            var _node = cc.instantiate(_asset);
            if (parent) {
                _node.parent = parent;
            } else {
                _node.parent = cc.director.getScene().getChildByName("Canvas")
            }
            _node.zIndex = 1000;
            if (Pos) {
                _node.setPosition(Pos);
            }
            return _node;
        } else {
            console.log("告警：资源未加载，请注意实例化时机。 ", url);
        }
    }
    //显示公用ui界面
    showPublicUi(url: string, parent: any = null, Pos: cc.Vec2 | null = null) {
        if (!AssetsManager.prototype.publicUi) {
            AssetsManager.prototype.publicUi = new Map();
        }
        var _ui = AssetsManager.prototype.publicUi.get(url);
        if (_ui) {
            if (!_ui.active) {
                _ui.active = true;
            }
            return _ui;
        }
        var _asset = this.getAssetByName(url);
        if (_asset) {
            var _node = cc.instantiate(_asset);
            if (parent) {
                _node.parent = parent;
            } else {
                // console.log("856858");
                _node.parent = cc.director.getScene().getChildByName("Canvas")
            }
            // _node.zIndex = 1000;
            if (Pos) {
                _node.setPosition(Pos);
            }
            AssetsManager.prototype.publicUi.set(url, _node);
            return _node;
        } else {
            console.log("告警：资源未加载，请注意实例化时机。 ", url);
        }
    }
    hidePublicUi(url: string) {
        var _node = this.getPublicUi(url);
        if (_node) {
            if (_node.active) {
                _node.active = false;
            }
        }
    }
    //删除公共界面
    delePublicUi(url: string) {
        var _ui = this.getPublicUi(url);
        if (_ui) {
            _ui.removeFromParent();
            AssetsManager.prototype.publicUi.delete(url);
        }
        this.deleShowDic(url);
    }
    //获取公用的ui界面
    getPublicUi(url: string) {
        if (!AssetsManager.prototype.publicUi) {
            AssetsManager.prototype.publicUi = new Map();
        }
        var _ui = AssetsManager.prototype.publicUi.get(url);
        if (_ui) {
            return _ui;
        }
    }
    //获取最新显示的二级界面
    getLastSecondUi(): any {
        var _url = this.getLastShow();
        if (_url) {
            return this.getSecondUi(_url);
        }
    }
    //获取倒数第二也就是ondisable关闭之后的界面
    getCDSecondUI(): any {
        var _url = this.getLastShow(false);
        if (_url) {
            return this.getSecondUi(_url);
        }
    }
    //获取所有显示的二级界面
    getAllSecondUi(): any {
        var _list = this.getAllShow();
        if (_list) {
            var _uiList = [];
            for (let i in _list) {
                _uiList.push(this.getSecondUi(_list[i]));
            }
            return _uiList;
        }
    }
    //获取最新显示的二级界面url
    getLastSecondUrl(): any {
        var _url = this.getLastShow();
        return _url;
    }
    //获取所有显示的二级界面url
    getAllSecondUiUrl(): any {
        var _list = this.getAllShow();
        return _list;
    }
    //是否所有二级界面都已关闭
    testNoShow(): boolean {
        var _list = this.getAllShow();
        var _noSHow = true;
        for (var i in _list) {
            if (this.isEffective(_list[i])) {
                _noSHow = false;
                return _noSHow;
            }
        }
        return _noSHow;
    }
    showUiAc(node: cc.Node, btnNode: cc.Node) {
        //入场动作
        var _acScript = node.getComponent(UiActionComponent);
        var _baseScript = node.getComponent(BaseComponent);
        if (_acScript) {
            if (!btnNode) {
                btnNode = window["GameMain"].assetsManager.clickBtn;
            }
            if (_baseScript) {
                _baseScript.starInAcCallFunc();
            }
            _acScript.showInAc(btnNode, function () {
                if (_baseScript) {
                    _baseScript.showInAcCallFunc();
                }
            });
        } else {

        }
    }
    hideUiAc(node: cc.Node | null) {
        if (!node) {
            console.log("出场动作 未找到节点");
            return;
        }
        if (!node.isValid) {
            console.log("出场动作 未找到节点");
            return;
        }
        //出场动作
        var _acScript = node.getComponent(UiActionComponent);
        var _baseScript = node.getComponent(BaseComponent);
        if (_acScript) {
            if (_baseScript) {
                _baseScript.starOutAcCallFunc();
            }
            _acScript.showOutAc(function () {
                if (_baseScript) {
                    _baseScript.showOutAcCallFunc();
                    node.active = false;
                }
            });
        } else {
            node.active = false;
        }
    }
    // update (dt) {}
}
