/**
 * bundle包下载组件
 */

const {ccclass, property} = cc._decorator;

@ccclass
export default class bundle_load_ctr extends cc.Component {
    @property({
        tooltip: "",
        displayName: "",
        type: cc.ProgressBar
    })
    loadPro: cc.ProgressBar|null = null;
    @property({
        tooltip: "",
        displayName: "",
        type: cc.Label
    })
    loadPer: cc.Label|null = null;
    saveMsg = null;

    loadArr = {};

    protected onEnable(): void {
        cc.game.on("finishBundle", this.finishBundle, this);
        // cc.game.on("onloadagain", this.loadAgain, this);
        cc.game.on("backhall",this.loadAgain,this)
    }
    protected onDisable(): void {
        cc.game.off("finishBundle", this.finishBundle, this);
        // cc.game.off("onloadagain", this.loadAgain, this);
        cc.game.off("backhall",this.loadAgain,this)
        // this.loadArr = {}
    }

    enterroom(){
        this.node.opacity = 0
    }

    finishBundle(){
        if(window["loadBundleFlag"]){
            return;
        }
        // if(this.saveMsg){
        //    this.starLoadBundle(this.saveMsg.url, this.saveMsg.md5, this.saveMsg.bundleName, this.saveMsg.assetList, this.saveMsg.callFunc); 
        // }

        for (const key in this.loadArr) {
            if (this.loadArr[key]) {
                var gameMs = this.loadArr[key]
                this.starLoadBundle(gameMs.url, gameMs.md5, gameMs.bundleName, gameMs.assetList, gameMs.callFunc); 
            }
        }
        
    }
    //构建资源数据
    createAssetMsg(assetType: any, assetNameNameList: [string]){
        return {
            assetType: assetType,
            assetNameNameList: assetNameNameList
        }
    }
    waitLoad(){
        if(this.node.opacity == 255){
            return
        }
        this.node.opacity = 255;
        this.setLoadPro(0);
        this.loadPer?this.loadPer.string = "Wating":"";
    }
    //设置进度
    setLoadPro(pro:number){
        this.loadPro?this.loadPro.progress = pro:"";
        this.loadPer?this.loadPer.string = (pro*100).toFixed(1) + "%":"";
    }

    isCanLoad(bundleName:string)
    {
        if(window["loadBundleFlag"])
        {
            if (this.loadArr[bundleName])
            {
                return false;
            }
        }

        return true;
    }

    //返回大厅，有下载任务重新加载
    loadAgain()
    {
        for (const key in this.loadArr) {
            if (this.loadArr[key]) {
                var gameMs = this.loadArr[key]
                this.starLoadBundle(gameMs.url, gameMs.md5, gameMs.bundleName, gameMs.assetList, gameMs.callFunc); 
            }
        }
    }

    //开始加载资源(下载资源)
    starLoadBundle(url:string, md5:string, bundleName:string, assetList:any, callFunc:Function|null = null){
        if(window["loadBundleFlag"]){
            // window["public_ctr"].showFloatTip("please wait");
            // return;
            // this.saveMsg = {
            //     url: url,
            //     md5: md5,
            //     bundleName: bundleName,
            //     assetList: assetList,
            //     callFunc: callFunc
            // }

            

            var gameMsg = {
                url: url,
                md5: md5,
                bundleName: bundleName,
                assetList: assetList,
                callFunc: callFunc
            }
            if (!this.loadArr[bundleName])
            {
                this.loadArr[bundleName] = gameMsg;
            }
            else{
                this.waitLoad();
                return;
            }
            
            this.waitLoad();
            return;
        }

        console.log(assetList)
        window["loadBundleFlag"] = true;
        //开始加载
        this.node.opacity = 255;
        this.setLoadPro(0);
        let _maxNum = 1;
        for(let i in assetList){
            let _msg = assetList[i];
            if(_msg.assetNameNameList){
                _maxNum += _msg.assetNameNameList.length;
            }
            
        }
        let _curNum = 0;
        console.log("开始加载", url);
        window["AssetsUtil"].loadBundle1(url, md5, function(isOK:boolean,loadnum:number){

            if(isOK){
                if(!this.node)
                {
                    return;
                }
                this.node.opacity = 0;
                //结束加载
                if(callFunc){
                    callFunc();
                }

                window["loadBundleFlag"] = false;
                this.saveMsg = null;
                this.loadArr[bundleName] = null;
                window["AssetsUtil"].playSound("load_finish");
                cc.game.emit("finishBundle");
            }
            else{
                console.log("开始加载进度",loadnum)
                this.setLoadPro(loadnum);
            }





            // _curNum++;
            // this.setLoadPro(_curNum/_maxNum);
            // //
            // console.log("加载完成", url);
            // console.log(md5)
            // let _index = 0;
            // let _ListIndex = 0;
            // let _loadFunc = function(){
            //     let _listMsg = assetList[_ListIndex];
            //     if(_listMsg){
            //         let _assetMsg = _listMsg.assetNameNameList[_index];
            //         _index++;
            //         console.log("加载bundle资源11111 ", _assetMsg);
            //         console.log(_curNum)
            //         console.log(_index)
            //         if(_assetMsg){
            //             console.log("加载bundle资源 ", _assetMsg);
            //             console.log(_curNum)
            //             this.loadBundleAsset(_listMsg.assetType, bundleName, _assetMsg, function(){
            //                 _curNum++;
            //                 this.setLoadPro(_curNum/_maxNum);
            //                 _loadFunc();
            //             }.bind(this));
            //         }else{
            //             console.log("资源不存在")
            //             console.log(bundleName)
            //             _ListIndex++;
            //             _index = 0;
            //             // _index++;
            //             _loadFunc();
            //         }
            //     }else{
            //         if(!this.node)
            //         {
            //             return;
            //         }
            //         this.node.opacity = 0;
            //         //结束加载
            //         if(callFunc){
            //             callFunc();
            //         }
            //         window["loadBundleFlag"] = false;
            //         this.saveMsg = null;
            //         this.loadArr[bundleName] = null;
            //         window["AssetsUtil"].playSound("load_finish");
            //         cc.game.emit("finishBundle");
            //     }
            // }.bind(this);
            // _loadFunc();
        }.bind(this),bundleName);
    }
    //开始加载资源(下载资源)
    starLoadBundle1(url:string, md5:string, bundleName:string, assetList:any, callFunc:Function|null = null){
        if(window["loadBundleFlag"]){
            // window["public_ctr"].showFloatTip("please wait");
            // return;
            // this.saveMsg = {
            //     url: url,
            //     md5: md5,
            //     bundleName: bundleName,
            //     assetList: assetList,
            //     callFunc: callFunc
            // }

            

            var gameMsg = {
                url: url,
                md5: md5,
                bundleName: bundleName,
                assetList: assetList,
                callFunc: callFunc
            }
            if (!this.loadArr[bundleName])
            {
                this.loadArr[bundleName] = gameMsg;
            }
            else{
                this.waitLoad();
                return;
            }
            
            this.waitLoad();
            return;
        }

        console.log(assetList)
        window["loadBundleFlag"] = true;
        //开始加载
        this.node.opacity = 255;
        this.setLoadPro(0);
        let _maxNum = 1;
        for(let i in assetList){
            let _msg = assetList[i];
            if(_msg.assetNameNameList){
                _maxNum += _msg.assetNameNameList.length;
            }
            
        }
        let _curNum = 0;
        console.log("开始加载", url);
        window["AssetsUtil"].loadBundle(url, md5, function(isOK:boolean,loadnum:number){





            _curNum++;
            this.setLoadPro(_curNum/_maxNum);
            //
            console.log("加载完成", url);
            console.log(md5)
            let _index = 0;
            let _ListIndex = 0;
            let _loadFunc = function(){
                let _listMsg = assetList[_ListIndex];
                if(_listMsg){
                    let _assetMsg = _listMsg.assetNameNameList[_index];
                    _index++;
                    console.log("加载bundle资源11111 ", _assetMsg);
                    console.log(_curNum)
                    console.log(_index)
                    if(_assetMsg){
                        console.log("加载bundle资源 ", _assetMsg);
                        console.log(_curNum)
                        this.loadBundleAsset(_listMsg.assetType, bundleName, _assetMsg, function(){
                            _curNum++;
                            this.setLoadPro(_curNum/_maxNum);
                            _loadFunc();
                        }.bind(this));
                    }else{
                        console.log("资源不存在")
                        console.log(bundleName)
                        _ListIndex++;
                        _index = 0;
                        // _index++;
                        _loadFunc();
                    }
                }else{
                    if(!this.node)
                    {
                        return;
                    }
                    this.node.opacity = 0;
                    //结束加载
                    if(callFunc){
                        callFunc();
                    }
                    window["loadBundleFlag"] = false;
                    this.saveMsg = null;
                    this.loadArr[bundleName] = null;
                    window["AssetsUtil"].playSound("load_finish");
                    cc.game.emit("finishBundle");
                }
            }.bind(this);
            _loadFunc();
        }.bind(this),bundleName);
    }
    downlist=[]
    isinlist(bundleName:string){
        // 检查数组中是否包含指定的值
        let index = this.downlist.indexOf(bundleName);

        if (index > -1) {
            return true
            
        }

        return false
    }
    //从缓存里加载资源
    loadPrefabByBundle(url:string, md5:string, bundleName:string, mainPrefabName:string, callFunc:Function|null = null){
        // if(this.isinlist(bundleName)){
        //     return
        // }

        // this.downlist.push(bundleName)
        //开始加载
        this.node.opacity = 255;
        this.setLoadPro(0);
        window["AssetsUtil"].loadBundle(url, md5, function(){
            window["AssetsUtil"].loadBundlePrefab(bundleName, mainPrefabName, function(){
                this.node.opacity = 0;
                    // if(bundleName){
                    //     if(bundleName == "game_longHu_resources" || bundleName == "game_yxx_resources" || bundleName == "game_dans_resources"){
                    //         console.log("切换到游戏场景。大厅场景资源释放")
                    //         cc.director.loadScene("GameScene");
                    //     }
                    // }
                    
                    

                    // 检查数组中是否包含指定的值
                    // let index = this.downlist.indexOf(bundleName);
                    // if (index > -1) {
                    //     // 如果包含该值，删除该值
                    //     this.downlist.splice(index, 1);
                    // }



                    //结束加载
                    if(callFunc){
                        callFunc();
                    }
            }.bind(this), function(finish:number, total:number){
                // console.log("设置加载进度缓存 ", finish);
                // console.log("设置加载进度缓存 ", total);
                this.setLoadPro(finish/total);
            }.bind(this));
        }.bind(this),bundleName);

    }
    preLoadPrefabByBundle(url:string, md5:string, bundleName:string, mainPrefabName:string, callFunc:Function|null = null){
        //开始加载
        this.node.opacity = 255;
        this.setLoadPro(0);
        window["AssetsUtil"].loadBundle(url, md5, function(){
            window["AssetsUtil"].preLoadBundlePrefab(bundleName, mainPrefabName, function(){
                this.node.opacity = 0;
                // if(bundleName){
                //     if(bundleName == "game_longHu_resources" || bundleName == "game_yxx_resources" || bundleName == "game_dans_resources"){
                //         console.log("切换到游戏场景。大厅场景资源释放")
                //         cc.director.loadScene("GameScene");
                //     }
                // }
                    //结束加载
                    if(callFunc){
                        callFunc();
                    }
            }.bind(this), function(finish:number, total:number){
                console.log("设置加载进度111 ", finish);
                console.log("设置加载进度222 ", total);
                this.setLoadPro(finish/total);
            }.bind(this));
        }.bind(this),bundleName);

    }
    loadBundleAsset(assetType:any, bundleName:string, url:string, callFunc:Function){
        console.log("======"+assetType)
        console.log(bundleName)
        console.log(url)
        switch(assetType){
            case "img":
                window["AssetsUtil"].loadBundleImg(bundleName, url, null, function(){
                    callFunc();
                }.bind(this));
            break;
            case "prefab":
                window["AssetsUtil"].preLoadBundlePrefab(bundleName, url, function(){
                    callFunc();
                }.bind(this));
            break;
            case "spine":
                window["AssetsUtil"].loadBundleSpine(bundleName, url, function(){
                    callFunc();
                }.bind(this));
            break;
            case "font":
                window["AssetsUtil"].loadBundleFont(bundleName, url, function(){
                    callFunc();
                }.bind(this));
            break;
            case "sound":
                window["AssetsUtil"].loadBundleSound(bundleName, url, function(){
                    callFunc();
                }.bind(this));
            break;
            case "json":
                window["AssetsUtil"].loadBundleJson(bundleName, url, function(){
                    callFunc();
                }.bind(this));
            break;
            case "httpJson":
                console.log("jsonurl"+url)
                window["config_ctr"].loadJson(url, function(){
                    callFunc();
                }.bind(this));
            break;
        }
    }
}
