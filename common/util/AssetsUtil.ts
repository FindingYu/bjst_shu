/**
 * 新的资源管理模块，以后再逐渐替换旧的
 * 
 */

import BaseComponent from "../baseComponent/BaseComponent";
import UiActionComponent from "../baseComponent/UiActionComponent";
import AssetsManager from "../game_main/AssetsManager";

window["AssetsUtil"] = {
    //二级界面数量限制
    ANDROID_NUM_LIMIT: 10,//安卓二级界面数量限制
    WEB_NUM_LIMIT: 20,//web二级界面数量限制
    IOS_NUM_LIMIT: 10,//ios二级界面数量限制
    //加载任务限制

    //其他
    loadingList: [],//加载中的任务列表
    secondUiCont: 0,//用于控制二级界面层级
    repeatTask: {},
    //资源路径集
    resList: [],
    allowSounds: true,//是否允许播放音效
    //音效播放
    soundDic : {},
    musicIdList :[],

    bgmusic : "",
    openname:[],

    showviewlist:{},

    //通过名字获取完整路径
    getUrlByName(name: string): string {
        if (!this.resList.length) {
            var _typeList = [
                cc.AudioClip,
                cc.JsonAsset,
                cc.Prefab,
                cc.SpriteFrame
            ]
            for (var i in _typeList) {
                var _info = cc.resources.getDirWithPath("", _typeList[i]);
                for (var j in _info) {
                    this.resList.push({
                        path: _info[j].path,
                        uuid: _info[j].uuid
                    });
                }
            }
        }
        var _url: string;
        for (var key in this.resList) {
            var value = this.resList[key];
            if (value.name) {
                if (value.name == name) {
                    _url = value.path;
                    // console.log("查找到资源 ", value.path)
                    break;
                }
            } else {
                var _list = value.path.split("/");
                value.name = _list[_list.length - 1];
                if (value.name == name) {
                    _url = value.path;
                    // console.log("查找到资源 ", value.path)
                    break;
                }
            }
        }
        return _url;
    },
    //通过名字获取uuid
    getUuidByName(name: string): string {
        if (!this.resList.length) {
            var _typeList = [
                cc.AudioClip,
                cc.JsonAsset,
                cc.Prefab,
                cc.SpriteFrame
            ]
            for (var i in _typeList) {
                var _info = cc.resources.getDirWithPath("", _typeList[i]);
                for (var j in _info) {
                    this.resList.push({
                        path: _info[j].path,
                        uuid: _info[j].uuid
                    });
                }
            }
        }
        var _uuid: string;
        for (var key in this.resList) {
            var value = this.resList[key];
            if (value.name) {
                if (value.name == name) {
                    _uuid = value.uuid;
                    // console.log("查找到资源 ", value.path)
                    break;
                }
            } else {
                var _list = value.path.split("/");
                value.name = _list[_list.length - 1];
                if (value.name == name) {
                    // console.log("查找到资源 ", value.path)
                    _uuid = value.uuid;
                    break;
                }
            }
        }
        return _uuid;
    },
    isShowUiByName(name: string, type: string = "second"){
        var _uiNode = this.getUiByName(name, type);
        if(_uiNode){
            return _uiNode.active;
        }
        return false;
    },
    //资源是否被加载
    isLoaded(name: string): boolean {
        var _uuid = this.getUuidByName(name);
        if (_uuid) {
            var _assets = cc.assetManager.assets.get(_uuid);
            if (_assets) {
                if (_assets.loaded && _assets.isValid) {
                    return true;
                }
            }
        }
        return false;
    },
    //获取资源
    getAssetsByName(name: string): any {
        var _uuid = this.getUuidByName(name);
        if (_uuid) {
            var _assets = cc.assetManager.assets.get(_uuid);
            if (_assets) {
                if (_assets.loaded && _assets.isValid) {
                    return _assets;
                } else {
                    // console.log("资源失效，删除无效资源 ", name);
                    cc.assetManager.releaseAsset(_assets);
                }
            }
        }else{
            console.log("id不存在")
        }

    },
    //删除指定资源
    releaseAssetByName(name: string) {
        this.releaseAssetByAsset(this.getAssetsByName(name));
    },
    releaseAssetByAsset(assets: any) {
        if (assets) {
            cc.assetManager.releaseAsset(assets);
            // assets.decRef();
        }
    },
    //删除没有引用到的资源
    releaseEmptyAsset() {
        // cc.assetManager.releaseUnusedAssets();
    },
    //删除所有资源
    releaseAllAsset() {
        cc.assetManager.releaseAll();
    },




    // 下载并应用图片
    loadGameIconImage(url: string,name:string,spri:cc.SpriteFrame) {
        const fileName = name;
        // const localPath = `${jsb.fileUtils.getWritablePath()}${fileName}`;

        // // 检查本地是否已经有该图片
        // if (jsb.fileUtils.isFileExist(localPath)) {
        //     return this.loadLocalImage(localPath);
        // } else {
        
            return this.downloadAndSaveImage(url, "",spri);
        // }
    },


    // 加载本地图片
    loadLocalImage(filePath: string) {
        cc.assetManager.loadRemote(filePath, (err, texture) => {
            if (err) {
                console.error("加载本地图片失败", err);
                return null;
            }
            // this.sprite.spriteFrame = new cc.SpriteFrame(texture);
            return texture
        });
    },

    // 下载远程图片并保存
    downloadAndSaveImage(url: string, savePath: string,spri:cc.SpriteFrame) {
        // if(cc.sys.isNative){
            // const xhr = new XMLHttpRequest();
            // xhr.responseType = 'arraybuffer'; // 以二进制方式接收图片数据
            // xhr.onload = () => {
            //     if (xhr.status === 200) {
            //         const arrayBuffer = xhr.response;

            //         // 保存图片到本地
            //         // jsb.fileUtils.writeDataToFile(new Uint8Array(arrayBuffer), savePath);
            //         spri = new cc.SpriteFrame(arrayBuffer)
            //         // 加载刚下载的图片
            //         // return this.loadLocalImage(savePath);
            //         return new Uint8Array(arrayBuffer)
            //     } else {
            //         console.error("下载图片失败，状态码:", xhr.status);
            //     }
            // };
            // xhr.onerror = () => {
            //     console.error("下载图片出错");
            // };
            // xhr.open('GET', url, true);
            // xhr.send();
        // }

        // url = "https://i2.hdslb.com/bfs/archive/7a71122d1af9a13cb2bd00739f7b6c3da8f2ec6e.jpg"
        cc.assetManager.loadRemote(url, { ext: '.png' }, (err, texture: cc.Texture2D) => {
            if (err) {
                console.error('Failed to load remote image:', err);
                return;
            }
            console.log("加载图片结果",spri,texture)
            // 创建一个新的 SpriteFrame 并将下载的 Texture2D 赋值给它
            spri = new cc.SpriteFrame(texture);

            // 将 SpriteFrame 赋值给目标 Sprite 组件
            // this.sprite.spriteFrame = spriteFrame;
        });
        
        // cc.loader.load(url, (err, texture: cc.Texture2D) => {
        //     if (err) {
        //         console.error('下载图片失败:', err);
        //         return;
        //     }
            
        //     spri = new cc.SpriteFrame(texture);
        // });
        
    },



    //加载资源 
    loadAsset(name: string, type: any, callFunc: Function | null = null, erroFunc: Function | null = null, noOnly: boolean = false): any {
        var _asset = this.getAssetsByName(name);
        if (_asset) {
            // console.log("在缓存里找到资源， 开始创建 ", name);
            if (callFunc) {
                callFunc(_asset);
            }
            return _asset;
        } else {
            // console.log("在缓存里找不到资源， 开始加载 ", name);
            if (!noOnly) {
                if (this.loadingList.indexOf(name) >= 0) {
                    //console.log("加载任务已存在，不在重复加载 ", name);
                    return;
                }
            } else {
                if (this.repeatTask[name]) {
                    this.repeatTask[name].push(callFunc);
                } else {
                    this.repeatTask[name] = [callFunc];
                }
            }
            this.loadingList.push(name);
            var _url = this.getUrlByName(name);
            cc.resources.load(_url, type, function (err, assert) {
                if (assert) {
                    assert.addRef();
                    if (!noOnly) {
                        if (callFunc) {
                            callFunc(assert);
                        }
                        this.loadingList.splice(this.loadingList.indexOf(name), 1);
                    } else {
                        for (var i in this.repeatTask[name]) {
                            this.repeatTask[name][i](assert);
                        }
                        delete this.repeatTask[name];
                    }
                } else {
                    if (erroFunc) {
                        erroFunc();
                    }
                }
            }.bind(this));
        }
    },
    //加载精灵
    loadSpriteFrame(name: string, callFunc: Function | null = null) {
        this.loadAsset(name, cc.SpriteFrame, callFunc, null, true);
    },
    //加载预制体
    loadPrefab(name: string, callFunc: Function | null = null, erroFunc: Function | null = null, noOnly: boolean = false) {
        this.loadAsset(name, cc.Prefab, callFunc, erroFunc, noOnly);
    },
    //创建用于放二级界面的公共父节点
    getSecondUiParent() {
        var _parent = cc.director.getScene().getChildByName("Canvas");
        if (!_parent) {
            return;
        }
        if (!_parent.isValid) {
            return;
        }
        var _secondParent = _parent.getChildByName("second_ui_node_7788");
        if (!_secondParent) {//用来放二级界面的节点。便于统一管理。加个数字后缀防止重名
            var _secondParent = new cc.Node();
            _secondParent.name = "second_ui_node_7788";
            _secondParent.parent = _parent;
            _secondParent.zIndex = 100;
            _secondParent.width = cc.winSize.width;
            _secondParent.height = cc.winSize.height;
        }
        return _secondParent;
    },
    //创建用于放二级界面的公共父节点
    getPublicUiParent() {
        var _parent = cc.director.getScene().getChildByName("Canvas");
        if (!_parent) {
            return;
        }
        if (!_parent.isValid) {
            return;
        }
        var _secondParent = _parent.getChildByName("public_ui_node_7788");
        if (!_secondParent) {//用来放二级界面的节点。便于统一管理。加个数字后缀防止重名
            var _secondParent = new cc.Node();
            _secondParent.name = "public_ui_node_7788";
            _secondParent.parent = _parent;
            _secondParent.zIndex = 1000;
        }
        return _secondParent;
    },
    //创建用于放二级界面的公共父节点
    getOrdinaryUiParent() {
        var _parent = cc.director.getScene().getChildByName("Canvas");
        if (!_parent) {
            return;
        }
        if (!_parent.isValid) {
            return;
        }
        var _secondParent = _parent.getChildByName("ordinary_ui_node_7788");
        if (!_secondParent) {//用来放二级界面的节点。便于统一管理。加个数字后缀防止重名
            var _secondParent = new cc.Node();
            _secondParent.name = "ordinary_ui_node_7788";
            _secondParent.parent = _parent;
            _secondParent.zIndex = 2000;
        }
        return _secondParent;
    },
    //获取界面的父节点
    getUiParent(trpe: string) {
        switch (trpe) {
            case "second"://二级界面
                return this.getSecondUiParent();
            case "public"://公共界面
                return this.getPublicUiParent();
            case "ordinary"://普通资源界面。比如动画之类的。不做控制
                return this.getOrdinaryUiParent();
        }
    },
    playShowAc(_node:cc.Node){

        if (_node.getComponent(UiActionComponent)) {
            _node.getComponent(UiActionComponent).showInAc(function(){
                cc.game.emit("finishShowIn", _node.uuid);
            });
        }
        var _list = ["sb", "lh", "yxx", "mini", "dans", "zhao"];
        for(let i in _list){
            let _game = _list[i];
            if (_node.getComponent(_game + "UiActionComponent")) {
                _node.getComponent(_game + "UiActionComponent").showInAc(function(){
                    
                    cc.game.emit("finishShowIn", _node.uuid);
                    
                    return
                });
            }
        }
    },
    //从已加载的节点树里找出已加载的资源
    getUiByNode(name: string, type: string = "second", callFunc: Function | null = null){
        var _parent = this.getUiParent(type);
        if(!_parent) return null;
        //从二级节点里找下
        var _index = this.secondUiCont++;
        for (var i in _parent.children) {
            var _node = _parent.children[i];
            if (_node.name == name) {
                // console.log("从二级节点里找到了资源 ", name);
                if (type == "second") {
                    _node.zIndex = _index;
                }
                // console.log("ddddddddddddddd1")
                this.playShowAc(_node);
                _node.active = true;
                if (callFunc) {
                    callFunc(_node);
                }
                return _node;
            }
        }
    },

    
    //显示界面
    showUiByName(name: string, type: string = "second", callFunc: Function | null = null, erroFunc: Function | null = null) {
        
        var _parent = this.getUiParent(type);
        //从二级节点里找下
        var _index = this.secondUiCont++;
        if(this.getUiByNode(name, type, callFunc)){
            
            return;
        }
        
        this.loadPrefab(name, function (asset: any) {
            
            if (asset) {
                if (_parent) {
                    // console.log("创建新资源 ", name);
                    var _node = cc.instantiate(asset);
                    _node.name = name;
                    if (type != "ordinary") {
                        _node.parent = _parent;
                        if (type == "second") {//二级界面控制层级
                            _node.zIndex = _index;
                        }
                    }
                    // console.log("ddddddddddddddd2")
                    this.playShowAc(_node);
                    if (callFunc) {
                        callFunc(_node);
                    }
                } else {
                    if (callFunc) {
                        var _node = cc.instantiate(asset);
                        _node.name = name;
                        callFunc(_node);
                    }
                }
            }
        }.bind(this), erroFunc);
    },
    //预加载界面
    preUiByName(name: string, type: string = "second", callFunc: Function | null = null, erroFunc: Function | null = null) {
        
        if(this.getUiByNode(name, type, callFunc)){
            
            return;
        }
        
        this.loadPrefab(name, function (asset: any) {
            console.log("预加载asset",asset)
        }.bind(this), erroFunc);
    },
    //普通资源如果自己设置了父节点、将无法找到他。
    getUiByName(name: string, type: string = "second"): cc.Node | null {
        var _parent = this.getUiParent(type);
        //从二级节点里找下
        for (var i in _parent.children) {
            var _node = _parent.children[i];
            if (_node.name == name) {
                return _node;
            }
        }
    },
    //隐藏界面
    hideUiByName(name: string, type: string = "second") {
        var _parent = this.getUiParent(type);
        //从二级节点里找下
        for (var i in _parent.children) {
            try {
                var _node = _parent.children[i];
                if (_node.name == name) {
                    // console.log("从二级节点里找到了资源 ", name);
                    this.showviewlist[name] = null
                    _node.active = false;
                    // this.outSideTest();
                    return;
                }
            } catch (error) {
                
            }
            
        }
    },
    //隐藏所有界面
    hideAllUi(type: string = "second") {
        var _parent = this.getUiParent(type);
        //从二级节点里找下
        for (var i in _parent.children) {
            var _node = _parent.children[i];
            if (_node.name != "Scene_fudi") {
                _node.active = false;
            }
        }
        // this.outSideTest();
        this.showviewlist = {}
    },
    //删除界面
    deleUiByName(name: string, type: string = "second") {
        // var _parent = this.getUiParent(type);
        // //从二级节点里找下
        // for (var i in _parent.children) {
        //     var _node = _parent.children[i];

        //     if (!_node) {
        //         console.warn("Node is null or undefined.");
        //         return;
        //     }
    
        //     if (!_node.isValid) {
        //         console.warn("Node is already destroyed.");
        //         return;
        //     }
    
        //     // 标记以防重复销毁
        //     if (_node['__isBeingDestroyed']) {
        //         console.warn("Node is already being destroyed.");
        //         return;
        //     }

        //     if (_node.name == name){
        //         _node['__isBeingDestroyed'] = true;

        //         try {
        //             console.log(`Destroying node: ${_node.name}`);
        //             _node.destroy();
        //             console.log(`Node destroyed: ${_node.name}`);
        //         } catch (err) {
        //             console.error("Error while destroying the node:", err);
        //         } finally {
        //             delete _node['__isBeingDestroyed'];
        //             this.releaseAssetByName(name);
        //         }

        //         return
        //     }
    
            

            // if(_node && _node.isValid){
            //     if (_node.name == name) {
            //         console.log("从二级节点里找到了资源 ", name);
            //         try {
            //             _node.destroy();
            //             this.releaseAssetByName(name);
            //         } catch (err) {
                        
            //         }
                    
            //         return;
            //     }
            // }
            
        // }

    },
    //资源数越界检测
    outSideTest() {
        var _limitNum = 0;
        if (cc.sys.isNative) {
            if (cc.sys.os == cc.sys.OS_ANDROID) {
                _limitNum = this.ANDROID_NUM_LIMIT;
            } else if (cc.sys.os == cc.sys.OS_IOS) {
                //苹果
                _limitNum = this.IOS_NUM_LIMIT;
            }
        } else {
            //网页
            _limitNum = this.WEB_NUM_LIMIT;
        }
        //二级界面检测
        var _secondParent = this.getSecondUiParent();
        if (_secondParent.children.length > _limitNum) {
            for (var i in _secondParent.children) {
                var _node = _secondParent.children[i];
                if (_node) {
                    if (!_node.active) {
                        //删除二级界面
                        console.log("删除二级界面 ", _node.name);
                        this.deleSecondUi(_node.name);
                        return;
                    }
                }
            }
        }
        //普通资源界面检测
        var _ordinaryParent = this.getOrdinaryUiParent();
        if (_ordinaryParent.children.length > _limitNum) {
            for (var i in _ordinaryParent.children) {
                var _node = _ordinaryParent.children[i];
                if (_node) {
                    if (!_node.active) {
                        //删除普通界面
                        // console.log("删除普通界面 ", _node.name);
                        this.deleOrdinaryUi(_node.name);
                        return;
                    }
                }
            }
        }
    },
    /**
     * 二级界面控制
     */
    //显示二级界面
    showSecondUi(name: string, callFunc: Function | null = null) {
        this.showUiByName(name, "second", callFunc);
    },
    //隐藏二级界面
    hideSecondUi(name: string) {
        this.hideUiByName(name, "second");
        cc.game.emit("flushTaskMsg");
    },
    //隐藏所有二级界面
    hideAllSecondUi() {
        this.hideAllUi("second");
    },
    //删除二级界面
    deleSecondUi(name: string) {
        this.deleUiByName(name, "second");
    },

    /**
     * 公共界面控制
     */
    //显示公共界面
    showPublicUi(name: string, callFunc: Function | null = null) {
        this.showUiByName(name, "public", callFunc);
    },
    //隐藏公共界面
    hidePublicUi(name: string) {
        this.hideUiByName(name, "public");
    },
    //删除公共界面
    delePublicUi(name: string) {
        this.deleUiByName(name, "public");
    },
    //获取公共界面
    getPublicUi(name: string): cc.Node | null {
        return this.getUiByName(name, "public");
    },
    /**
     * 普通资源控制
     */
    //显示普通资源
    showOrdinaryUi(name: string, parent: cc.Node | null = null, pos: cc.Vec2 | null = null, callFunc: Function | null = null, erroFunc: Function | null = null) {
        this.showUiByName(name, "ordinary", function (node: cc.Node) {
            try {
                if (parent) {
                    node.parent = parent;
                } else {
                    node.parent = this.getUiParent("ordinary");
                }
                if (pos) {
                    node.setPosition(pos);
                }
                if (callFunc) {
                    callFunc(node);
                }
            } catch (error) {
                
            }
            
        }.bind(this), erroFunc);
    },
    //隐藏普通资源
    hideOrdinaryUi(name: string) {
        this.hideUiByName(name, "ordinary");
    },
    //删除普通资源
    deleOrdinaryUi(name: string) {
        this.deleUiByName(name, "ordinary");
    },
    //实例化预制体
    createPrefab(name: string, parent: cc.Node | null = null, pos: cc.Vec2 | null = null, callFunc: Function | null = null, erroFunc: Function | null = null) {
        // console.log("实例化预制体 ", name);
        this.loadPrefab(name, function (asset: any) {
            if (asset) {
                if (parent) {
                    var _node = cc.instantiate(asset);
                    _node.parent = parent;
                    if(pos){
                        _node.setPosition(pos);
                    }
                    if (callFunc) {
                        callFunc(_node);
                    }
                } else {
                    if (callFunc) {
                        var _node = cc.instantiate(asset);
                        callFunc(_node);
                    }
                }
            }
        }, erroFunc, true);
    },

    /**
     * 设置精灵纹理
     */
    setSpriteFrame(frameName: string, sprite: cc.Sprite,callback:Function|null = null) {
        this.loadSpriteFrame(frameName, function (assert: any) {
            if (assert) {
                sprite.spriteFrame = assert;
                if(callback) callback();
            }
        }.bind(this));
    },
    //图片是否已加载
    isLoadImg(name: string):boolean{
        var _asset = this.getAssetsByName(name);
        if(_asset){
            return true;
        }
        return false;
    },
    //释放精灵资源
    deleSpriteFrame(frameName: string) {
        this.releaseAssetByName(frameName);
    },
    /**
     * 音效
     */
    
    //播放背景音乐
    playMusicBg(name: string){
        if(!this.allowSounds){
            return;
        }
        if(cc.audioEngine.isMusicPlaying()){
            
        }
        
        this.bgmusic = name
        this.loadAsset(name, cc.AudioClip, function (clip: any) {
            var audioID = cc.audioEngine.playMusic(clip, true);
            if(window["net_ctr"].getRoomId() > 0)
            {
                cc.audioEngine.setMusicVolume(0.7);
                console.log("进入游戏设置声音音量")
            }
            else{
                cc.audioEngine.setMusicVolume(0.7);
                console.log("返回大厅设置声音音量")
            }
            
            
        });
    },
    //关闭背景音乐
    stopMusicBg(name: string){
        cc.audioEngine.stopMusic();
    },

    //播放音效
    playSound(name: string, callFunc: Function | null = null) {
        if(!window["public_ctr"].allowPlaySound()){
            return;
        }
        this.loadAsset(name, cc.AudioClip, function (clip: any) {
            var audioID = cc.audioEngine.playEffect(clip, false);
            cc.audioEngine.setFinishCallback(audioID, function () {
                if (callFunc) {
                    callFunc();
                }
            });
        });
    },
    stopAllSound(){
        cc.audioEngine.stopAllEffects()
    },
    //播放音效（屏蔽短时间内重复播放）
    playSoundOnAllow(clipName: string){
        var _msg = this.soundDic[clipName];
        if(_msg){
            var _curTime = window["Util"].getCurTime();
            if(_curTime - this.soundDic[clipName] >= 100){
                this.soundDic[clipName] = _curTime;
                window["AssetsUtil"].playSound(clipName);
            }else{
                // console.log("屏蔽播放");
            }
        }else{
            window["AssetsUtil"].playSound(clipName);
            this.soundDic[clipName] = window["Util"].getCurTime();
        }
    },
    //删除音效

    /**
     * json
     */
    getJsonByName(name: string, callFunc: Function | null = null) {
        return this.loadAsset(name, cc.JsonAsset, callFunc);
    },//加载bundle
    loadBundle(url:string, version:string, callFunc:Function | null = null, bundleName?:string){
        let _curTime = new Date().getTime();
        // cc.assetManager.loadBundle(url, {version: version}, (err, bundle) => {
        //     let _finishTime = new Date().getTime();
        //     let _deleTime = ((_finishTime - _curTime)/100).toFixed(2);
        //     console.log("加载耗时 ", _deleTime);
        //     //切换场景
        //     // if(bundleName){
        //     //     if(bundleName == "game_longHu_resources" || bundleName == "game_yxx_resources" || bundleName == "game_dans_resources"){
        //     //         console.log("切换到游戏场景。大厅场景资源释放")
        //     //         cc.director.loadScene("GameScene");
        //     //     }
        //     // }
            
            
        //     callFunc(bundle);
        // });


        cc.assetManager.loadBundle(url, {version: version}, (err, bundle) => {
            let _finishTime = new Date().getTime();
            let _deleTime = ((_finishTime - _curTime)/100).toFixed(2);
            console.log("加载耗时 ", _deleTime);
            //切换场景
            // if(bundleName){
            //     if(bundleName == "game_longHu_resources" || bundleName == "game_yxx_resources" || bundleName == "game_dans_resources"){
            //         console.log("切换到游戏场景。大厅场景资源释放")
            //         cc.director.loadScene("GameScene");
            //     }
            // }
            
            
            callFunc(bundle);

                // bundle.loadDir("img", (completedCount,totalCount) =>{
                //     // ...
                //     const progress = completedCount / totalCount;
                //     console.log("打印进度",`Loading: ${(progress * 100).toFixed(2)}%`)
                //     if (completedCount >= totalCount) {
                //         callFunc(true,100);
                        



                //     }
                //     else{
                //         callFunc(false,progress);
                //     }
                
                // },(err,assets)=>{

                // });

            // 加载 textures 目录下的所有资源
            // this.loadAllAssetsInBundle(bundle, callFunc);
        });


        


        // // 加载 bundle 里的所有资源，并显示进度
        // this.loadAllAssetsInBundle(bundle, callFunc);

    },
    //加载bundle
    loadBundle1(url:string, version:string, callFunc:Function | null = null, bundleName?:string){
        let _curTime = new Date().getTime();
        // cc.assetManager.loadBundle(url, {version: version}, (err, bundle) => {
        //     let _finishTime = new Date().getTime();
        //     let _deleTime = ((_finishTime - _curTime)/100).toFixed(2);
        //     console.log("加载耗时 ", _deleTime);
        //     //切换场景
        //     // if(bundleName){
        //     //     if(bundleName == "game_longHu_resources" || bundleName == "game_yxx_resources" || bundleName == "game_dans_resources"){
        //     //         console.log("切换到游戏场景。大厅场景资源释放")
        //     //         cc.director.loadScene("GameScene");
        //     //     }
        //     // }
            
            
        //     callFunc(bundle);
        // });

        console.log("检查 url = ",url)
        cc.assetManager.loadBundle(url, {version: version}, (err, bundle) => {
            if(err) {
                console.error('loadBundle fail:', err);
            }
            let _finishTime = new Date().getTime();
            let _deleTime = ((_finishTime - _curTime)/100).toFixed(2);
            console.log("检查加载耗时 ", _deleTime,bundle);
            //切换场景
            // if(bundleName){
            //     if(bundleName == "game_longHu_resources" || bundleName == "game_yxx_resources" || bundleName == "game_dans_resources"){
            //         console.log("切换到游戏场景。大厅场景资源释放")
            //         cc.director.loadScene("GameScene");
            //     }
            // }
            
            
            // callFunc(bundle);


                bundle.loadDir("", (completedCount,totalCount) =>{
                    // ...
                    
                    const progress = completedCount / totalCount;
                    console.log("打印进度",`Loading: ${(progress * 100).toFixed(2)}%`)
                    if (completedCount >= totalCount) {
                        callFunc(true,100);
                    }
                    else{
                        callFunc(false,progress);
                    }
                
                },(err,assets)=>{

                });

            // 加载 textures 目录下的所有资源
            // this.loadAllAssetsInBundle(bundle, callFunc);
        });


        


        // // 加载 bundle 里的所有资源，并显示进度
        // this.loadAllAssetsInBundle(bundle, callFunc);

    },



    loadAllAssetsInBundle(bundle: cc.AssetManager.Bundle, callFunc: (isOK: boolean,loadnum:number) => void) {
        const assets = bundle.getDirWithPath('');
        const totalCount = assets.length;
        let completedCount = 0;
        console.log("加载需要总资源",totalCount)
        if (totalCount === 0) {
            callFunc(true,100);
            return;
        }

        const updateProgress = () => {
            const progress = completedCount / totalCount;
            console.log("打印进度",`Loading: ${(progress * 100).toFixed(2)}%`)
            callFunc(false,progress);
        };

        const onAssetLoaded = (err, loadedAsset) => {
            if (err) {
                console.error('Failed to load asset', err);
                return;
            }
            completedCount++;
            updateProgress();
            if (completedCount >= totalCount) {
                callFunc(true,100);
            }
        };

        assets.forEach(asset => {
            bundle.load(asset.path, onAssetLoaded);
        });

        // 初始进度更新
        updateProgress();
    },


    //删除bundle
    deleBundle(bundleName:string){
        let bundle = cc.assetManager.getBundle(bundleName);
        // 释放所有属于 Asset Bundle 的资源
        bundle.releaseAll();
        cc.assetManager.removeBundle(bundle);
    },
    //通过名字获取bundle里的资源路径
    getBundleUrlByName(bundleName:string, prefabName:string){
        console.log("cocos 检查 getBundleUrlByName bundleName = ",bundleName," prefabName = ",prefabName)

        let bundle = cc.assetManager.getBundle(bundleName);
        console.log("cocos 检查 getBundleUrlByName bundle = ",bundle)
        console.log("检查 当前已加载 Bundles:", cc.assetManager.bundles);
        cc.assetManager.bundles.forEach((value,key)=>{
            console.log("检查 bundles value:", value);
        })
        // console.log("检查 缓存管理器:", cc.assetManager.cacheManager);
        let _path = "";
        bundle["_config"].assetInfos.forEach((value , key) =>{
            if(value.path){
                var _list = value.path.split("/");
                if(prefabName == _list[_list.length-1]){
                    _path = value.path;
                    return _path;
                }
            }
        });
        return _path;
    },
    //加载bundle中的预制体
    loadBundlePrefab(bundleName:string, prefabName:string, callFunc:Function|null = null, onProgress:Function|null = null){
        var _list = prefabName.split("/");
        let _path = _list[_list.length - 1];
        //从二级节点里找下
        var _index = this.secondUiCont++;
        console.log("检查 cocos loadBundlePrefab bundleName = ",bundleName," _path = ",_path)
        var _url = window["AssetsUtil"].getBundleUrlByName(bundleName, _path);
        if(this.getUiByNode(_path, "second", callFunc)){
            return;
        }

        if(this.showviewlist[prefabName]){
            console.log("显示中或者加载中。跳过。预防多次加载")
            return
        }
        this.showviewlist[prefabName] = true
        
        try {
            let bundle = cc.assetManager.getBundle(bundleName);
            bundle.load(_url, cc.Prefab, function(finish: number, total: number, item: any){
                if(onProgress){
                    onProgress(finish, total);
                }
            }.bind(this), function (err, prefab) {
                if(err)
                {
                    console.log("prefab加载出问题")
                    console.log(err)
                    console.log(_url)
                }
                else{
                    console.log("预制体加载完成（缓存）:"+bundleName)
                    
                    if(bundleName){
                        if((bundleName == "game_longHu_resources" && prefabName == "pre_game_longHu_main") || (bundleName == "game_yxx_resources"  && prefabName == "pre_yxx_main") || (bundleName == "game_dans_resources"  && prefabName == "pre_dans_main")){
                            console.log("切换到游戏场景。大厅场景资源释放")
                            // cc.director.loadScene("GameScene");
                            // setTimeout(function(){
                            //     let _parent = window["AssetsUtil"].getSecondUiParent();
                            //     let _node = cc.instantiate(prefab);
                            //     _parent.addChild(_node);
                            //     _node["zIndex"] = _index;
                            //     console.log("ddddddddddddddd3")
                            //     // this.playShowAc(_node);
                            //     // if(callFunc){
                            //     //     callFunc(_node);
                            //     // }
                            // },50)
                            // return

                            cc.game.emit("enterroom")
                        }
                    }

                    
                    
                    let _parent = window["AssetsUtil"].getSecondUiParent();
                    let _node = cc.instantiate(prefab);
                    _parent.addChild(_node);
                    _node["zIndex"] = _index;
                    this.playShowAc(_node);
                    if(callFunc){
                        callFunc(_node);
                    }


                    
                    
                }
                
            }.bind(this));
        } catch (error) {
            console.log("加载出问题了。是否重新加载")
            console.log(error)
        }
        
    },

    preLoadBundlePrefab(bundleName: string, prefabName: string, callFunc: Function | null = null, onProgress: Function | null = null, errorCallback: Function | null = null) {
        var _list = prefabName.split("/");
        let _path = _list[_list.length - 1];
        var _url = window["AssetsUtil"].getBundleUrlByName(bundleName, _path);
        let bundle = cc.assetManager.getBundle(bundleName);
        console.log("开始加载资源");
        console.log(bundleName);
        console.log(_url);
        bundle.load(_url, cc.Prefab, (finish: number, total: number, item: any) => {
            // console.log("加载情况"+finish.toString()+"----"+total.toString())
            if(window["net_ctr"].setRoomId() > 0){
                return
            }
            if (onProgress) {
                onProgress(finish, total);
            }
        }, (err, prefab) => {
            // console.log("图片加载有问题拉")
            // console.log(_url);
            if (err) {
                console.log("资源加载出问题,重新下载");
                console.error(err);
                console.log(_url);

                this.preLoadBundlePrefab(bundleName, prefabName,function(){
                    callFunc()
                })
                // 如果加载失败，调用错误回调函数
                // if (errorCallback) {
                //     errorCallback(err);
                // }
            } else {
                console.log("该文件加载完成");
                if(window["net_ctr"].setRoomId() > 0){
                    return
                }
                let _node = cc.instantiate(prefab);
                if(!_node){
                    return
                }
                if (callFunc) {
                    callFunc(prefab);
                }
            }
        });
    },

    


    //加载bundle中的图片
    loadBundleImg(bundleName:string, imgName:string, spriteCom:cc.Sprite|null = null, callFunc:Function|null){
        var _list = imgName.split("/");
        let _path = _list[_list.length - 1];
        var _url = window["AssetsUtil"].getBundleUrlByName(bundleName, _path);
        let bundle = cc.assetManager.getBundle(bundleName);
        // console.log("下载地址"+_url)
        // console.log("下载图片"+imgName)
        bundle.load(_url, cc.SpriteFrame, function (err, spriteFrame:cc.SpriteFrame) {
            if(err)
            {
                console.log("图片加载出问题")
                console.log(_url)
                console.log(err)
                
            }
            else{
                // console.log("该图片加载完成",spriteCom)
                if(spriteCom){
                    spriteCom.spriteFrame = spriteFrame;
                    // cc.dynamicAtlasManager.insertSpriteFrame(spriteFrame);
                }
                if(callFunc){
                    callFunc(spriteFrame);
                }
            }
            
        });
    },
    //加载json资源
    loadBundleJson(bundleName:string, jsonName:string, callFunc:Function|null = null){
        var _list = jsonName.split("/");
        let _path = _list[_list.length - 1];
        var _url = window["AssetsUtil"].getBundleUrlByName(bundleName, _path);
        let bundle = cc.assetManager.getBundle(bundleName);
        bundle.load(_url, cc.JsonAsset, function (err, data:cc.JsonAsset) {
            if(err)
            {
                console.log("json加载出问题")
            }
            if(callFunc){
                if(data.json){
                    callFunc(data.json);
                }else{
                    callFunc({});
                }
                
            }
        });
    },

    clearAllGame(){
        // cc.assetManager.cacheManager.clearCache(); 
        // cc.assetManager.cacheManager.clearAll()
    },

    //加载spine资源
    loadBundleSpine(bundleName:string, spineName:string, callFunc:Function|null = null){
        var _list = spineName.split("/");
        let _path = _list[_list.length - 1];
        var _url = window["AssetsUtil"].getBundleUrlByName(bundleName, _path);
        let bundle = cc.assetManager.getBundle(bundleName);
        bundle.load(_url, sp.SkeletonData, function (err, res: sp.SkeletonData) {
            if(callFunc){
                callFunc(res);
            }
        });
    },
    loadBundleFont(bundleName:string, fontName:string, callFunc:Function|null = null){
        var _list = fontName.split("/");
        let _path = _list[_list.length - 1];
        var _url = window["AssetsUtil"].getBundleUrlByName(bundleName, _path);
        let bundle = cc.assetManager.getBundle(bundleName);
        bundle.load(_url, cc.Font, function (err, res: cc.Font) {
            if(callFunc){
                callFunc(res);
            }
        });
    },
    //加载bundle中的音频
    loadBundleSound(bundleName:string, soundName:string, callFunc:Function|null){
        var _list = soundName.split("/");
        let _path = _list[_list.length - 1];
        var _url = window["AssetsUtil"].getBundleUrlByName(bundleName, _path);
        let bundle = cc.assetManager.getBundle(bundleName);
        bundle.load(_url, cc.AudioClip, function (err, sound:cc.AudioClip) {
            if (callFunc) {
                callFunc(sound);
            }
        });
    },
    //播放bundle中的音频
    playBundleSound(bundleName:string, soundName:string, callFunc:Function|null){
        if(!window["public_ctr"].allowPlaySound()){
            return;
        }
        var _list = soundName.split("/");
        let _path = _list[_list.length - 1];
        var _url = window["AssetsUtil"].getBundleUrlByName(bundleName, _path);
        let bundle = cc.assetManager.getBundle(bundleName);
        bundle.load(_url, cc.AudioClip, function (err, sound:cc.AudioClip) {
            var audioID = cc.audioEngine.playEffect(sound, false);
            cc.audioEngine.setFinishCallback(audioID, function () {
                if (callFunc) {
                    callFunc();
                }
            });
        });
    },
    //加载bundle里的场景
    loadBundleScence(bundleName:string, scenceName:string, callFunc:Function|null){
        var _list = scenceName.split("/");
        let _path = _list[_list.length - 1];
        let bundle = cc.assetManager.getBundle(bundleName);
        bundle.loadScene(_path, function (err, scene) {
            cc.director.runScene(scene);
            if(callFunc){
                callFunc();
            }
        });
    },
    preloadScene(bundleName:string, scenceName:string, loadProgress: Function, loadCallBack:Function = null){
        var _list = scenceName.split("/");
        let _path = _list[_list.length - 1];
        let bundle = cc.assetManager.getBundle(bundleName);
        bundle.preloadScene(_path, loadProgress,(err?: Error | null) =>{
            cc.director.loadScene(_path, loadCallBack || null);
        })
    },
    showBundleUi(){

    },
    hideBundleUi(prefabName:string){
        var _node = this.getUiByNode(prefabName, "second");
        if(_node){
            this.showviewlist[_node.name] = null
            _node.active = false;
        }
    },
    deleBundleUi(prefabName:string){
        var _node = this.getUiByNode(prefabName, "second");
        if(_node){
            _node.removeFromParent();
        }
    },

    loadAssert(url,assetType,bundleName,callback){
        let bundle = cc.assetManager.getBundle(bundleName);
        bundle.load(url, assetType, function (err, data) {
            if(err)
            {
                console.log(url+ "加载出问题 loadAssert");                
            }
            else{
                if(callback && typeof callback == "function"){
                    callback(data);
                }
            }
            
        });
    },

    loadBundleAssert(url,assetType,bundleName,callback){
        let bundle = cc.assetManager.getBundle(bundleName);
        if(!bundle){
            cc.assetManager.loadBundle(bundleName,()=>{
                this.loadAssert(url,assetType,bundleName,callback);
            });
        }else{
            this.loadAssert(url,assetType,bundleName,callback);
        }        
    },
    showUiByBundleUrl(url: string, assetType: any,bundleName, callFunc: Function | null = null, erroFunc: Function | null = null) {
        const uiType = "second"
        let nameArr = url.split("/");
        let name = nameArr[nameArr.length-1];
        var _parent = this.getUiParent(uiType);
        //从二级节点里找下
        var _index = this.secondUiCont++;
        if(this.getUiByNode(name, uiType, callFunc)){  
            this.playUiAction(_parent.getChildByName(name));         
            return;
        }
        
        
        this.loadBundleAssert(url,assetType,bundleName, function (asset: any) {
            
            if (asset) {
                if (_parent) {
                    // console.log("创建新资源 ", name);
                    var _node = cc.instantiate(asset);
                    _node.name = name;
                    // if (type != "ordinary") {
                    //     _node.parent = _parent;
                    //     if (type == "second") {//二级界面控制层级
                    //         _node.zIndex = _index;
                    //     }
                    // }
                    _node.parent = _parent;
                    _node.zIndex = _index;
                    // console.log("ddddddddddddddd2")
                    this.playUiAction(_node);
                    if (callFunc) {
                        callFunc(_node);
                    }
                } else {
                    if (callFunc) {
                        var _node = cc.instantiate(asset);
                        _node.name = name;
                        callFunc(_node);
                    }
                }
            }
        }.bind(this), erroFunc); 

        // cc.resources.load(url, assetType, function (err, assert) {
        //     if (assert) {
        //         if (_parent) {
        //             // console.log("创建新资源 ", name);
        //             var _node = cc.instantiate(assert);
        //             _node.name = name;
        //             // if (type != "ordinary") {
        //             //     _node.parent = _parent;
        //             //     if (type == "second") {//二级界面控制层级
        //             //         _node.zIndex = _index;
        //             //     }
        //             // }
        //             _node.parent = _parent;
        //             _node.zIndex = _index;
        //             // console.log("ddddddddddddddd2")
        //             this.playUiAction(_node);
        //             if (callFunc) {
        //                 callFunc(_node);
        //             }
        //         } else {
        //             if (callFunc) {
        //                 var _node = cc.instantiate(assert);
        //                 _node.name = name;
        //                 callFunc(_node);
        //             }
        //         }
        //     } else {
        //         if (erroFunc) {
        //             erroFunc();
        //         }
        //     }
        // }.bind(this));
    },
    hideUiByBundleUrl(url: string,_node:cc.Node|null) {
        const uiType = "second"
        let nameArr = url.split("/");
        let name = nameArr[nameArr.length-1];

        if (_node && _node.getComponent(UiActionComponent)) {
            _node.getComponent(UiActionComponent).showOutAc(()=>{
                this.hideUiByName(name, uiType);
                cc.game.emit("flushTaskMsg");
                
            });
        }else{
            this.hideUiByName(name, uiType);
        }
        
    },
    playUiAction(_node:cc.Node){
        if (_node.getComponent(UiActionComponent)) {
            _node.getComponent(UiActionComponent).showInAc(function(){
                cc.game.emit("finishShowIn", _node.uuid);
            });
        }

        
        
    }
}


