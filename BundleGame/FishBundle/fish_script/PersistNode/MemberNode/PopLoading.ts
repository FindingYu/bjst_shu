const { ccclass, property } = cc._decorator;

@ccclass()
export class PopLoading extends cc.Component {

    @property(cc.Node)
    loadNode:cc.Node = null;

    @property(cc.Node)
    mask:cc.Node = null;

    private _showLoadingTimer: any = null;        // 菊花定时器

    onLoad(){
        this.loadNode.active = false
    }

    show(fullScreen:boolean = false,delay:number = 1000){
        this.node.active = true
        if (fullScreen) {
            this.mask.height = cc.view.getDesignResolutionSize().height
        }else{
            this.mask.height = cc.view.getDesignResolutionSize().height/3
        }
        if(!this._showLoadingTimer){
            this._showLoadingTimer = setTimeout(() => {
                this.loadNode.active = true
                clearTimeout(this._showLoadingTimer);
                this._showLoadingTimer = null
            }, delay);
        }
    }

    hide(){
        this.node.active = false
        this.loadNode.active = false
        if (this._showLoadingTimer) {
            clearTimeout(this._showLoadingTimer);
            this._showLoadingTimer = null
        }
    }
}