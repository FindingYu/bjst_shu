const {ccclass, property} = cc._decorator;

@ccclass
export default class MiniGame extends cc.Component {

    @property(cc.Prefab)
    game_lucky:cc.Prefab = null;
    @property(cc.Prefab)
    game_time:cc.Prefab = null;
    @property(cc.Prefab)
    game_draw:cc.Prefab = null;
    @property(cc.Prefab)
    game_finger:cc.Prefab = null;

    private nodeTween:any = null
    onLoad(){
      
    }

    onDestroy(){
        this.nodeTween?.stop()
    }

    /**切换小游戏 */
    showMiniGame(miniGameName:string,callBack :Function){
        if(this[miniGameName]){
            this.node.addChild(cc.instantiate(this[miniGameName]));
        }
        this.node.position = cc.v3(cc.view.getDesignResolutionSize().width/2, 
            cc.view.getDesignResolutionSize().height + this.node.getContentSize().height)

        this.nodeTween?.stop()
        this.nodeTween = cc.tween(this.node).to(0.2,{position: cc.v3(cc.view.getDesignResolutionSize().width/2, 
            cc.view.getDesignResolutionSize().height)}).call(()=>{
                callBack && callBack()
            }).start()    
    }

    /**隐藏新切换小游戏 */
    hideMiniGame(callback:Function){
        this.nodeTween?.stop()
        this.nodeTween = cc.tween(this.node).to(0.2,{position: cc.v3(cc.view.getDesignResolutionSize().width/2, 
            cc.view.getDesignResolutionSize().height + this.node.getContentSize().height)}).call(()=>{
                this.node.destroy()
                callback && callback()
            }).start()    
    }
}
