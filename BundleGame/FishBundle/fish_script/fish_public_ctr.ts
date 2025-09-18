
/**
 * 捕鱼公共模块
 */

window["fish_public_ctr"] = {
    /**显示资源加载界面 */
    ui_parent : null,
    zIndexLoading : 1,
    setUiParent(node:cc.Node){
        this.ui_parent = node;
    },
    getUiParent(){
        return this.ui_parent;
    },
    loadLoadingUI(callFunc:Function|null = null){
        if(cc.isValid(this.LoadingNode)){
            if(callFunc){
                callFunc(this.LoadingNode.getComponent("LoadingResource"));
            }
        }else{
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", "LoadingResource", function(asset: cc.Prefab){
                this.LoadingNode = cc.instantiate(asset);
                this.LoadingNode.zIndex = this.zIndexLoading + 1
                this.LoadingNode.position = cc.v3(0,0)
                this.getUiParent().addChild(this.LoadingNode);
                if(callFunc){
                    callFunc(this.LoadingNode.getComponent("LoadingResource"));
                }
            }.bind(this));
        }
    },
    showLoadingUI():Promise<any>{
        return new Promise<any>((resolve)=>{
            if(cc.isValid(this.LoadingNode)){
                resolve(this.LoadingNode.getComponent("LoadingResource"));
            }else{
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", "LoadingResource", function(asset: cc.Prefab){
                    this.LoadingNode = cc.instantiate(asset);
                    this.LoadingNode.zIndex = this.zIndexLoading + 1
                    this.LoadingNode.position = cc.v3(0,0)
                    this.getUiParent().addChild(this.LoadingNode);
                    resolve(this.LoadingNode.getComponent("LoadingResource"));
                }.bind(this));
            }
        })
    },

     /**弹窗界面资源加载 */
    showPopLoadingUI():Promise<any>{
        return new Promise<any>((resolve)=>{
            if(cc.isValid(this.PopLoadingNode)){
                resolve(this.PopLoadingNode.getComponent("PopLoading"));
            }
            else{
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", "PopLoadingNode", function(asset: cc.Prefab){
                    this.PopLoadingNode = cc.instantiate(asset);
                    this.PopLoadingNode.zIndex = this.zIndexLoading + 2
                    this.getUiParent().addChild(this.PopLoadingNode);
                    resolve(this.PopLoadingNode.getComponent("PopLoading"));
                }.bind(this));
            }
        })
    },

    /**显示公用弹窗 */
    showPopWinUI(){
        return new Promise<any>((resolve)=>{
            if(cc.isValid(this.popupWinNode)){
                resolve(this.popupWinNode.getComponent("PopupWindow"));
            }else{
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", "PopupWindowUI", function(asset: cc.Prefab){
                    this.popupWinNode = cc.instantiate(asset);
                    this.popupWinNode.zIndex = this.zIndexLoading + 3
                    this.getUiParent().addChild(this.popupWinNode);
                    resolve(this.popupWinNode.getComponent("PopupWindow"));
                }.bind(this));
            }
        })
    },
    //
    showTips(msg: string){
        window["public_ctr"].showFloatTip(msg);
    },
    /**加载网络提示 */    
    initNetWorkTipsNode(){
        return new Promise((resolve, rejcet) => {
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", "NetWorkTipsNode", function(asset: cc.Prefab){
                this.netWorkTips = cc.instantiate(asset);
                this.netWorkTips.zIndex = this.zIndexLoading + 4
                this.getUiParent().addChild(this.netWorkTips);
                resolve(true)
            }.bind(this));
        })
    },
}