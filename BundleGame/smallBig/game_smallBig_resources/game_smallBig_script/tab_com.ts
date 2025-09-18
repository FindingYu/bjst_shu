// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class tab_com extends cc.Component {

    @property({
        displayName: "展开显示",
        tooltip: "展开显示",
        type:cc.Node,
        visible: true,
    })
    public openImg:cc.Node|null = null;
    @property({
        displayName: "关闭显示",
        tooltip: "关闭显示",
        type: cc.Node,
        visible: true,
    })
    public closeImg: cc.Node | null = null;
    @property({
        displayName: "选中状态",
        tooltip: "选中状态",
        visible: true,
    })
    public _isChecked = false;//列表容器数据
    @property({
        visible: false,
        type: Array,
    })
    get isChecked(): boolean {
        return this._isChecked;
    }
    set isChecked(check:boolean) {
        this._isChecked = check;
        this.notify(this._isChecked, check);
    }
    notify(oldData: boolean, newData: boolean) {
        if (newData){
            if (this.openImg) {
                this.openImg.active = true;
            }
            if (this.closeImg) {
                this.closeImg.active = false;
            }
        }else{
            if (this.openImg) {
                this.openImg.active = false;
            }
            if (this.closeImg) {
                this.closeImg.active = true;
            }
        }
        console.log("tabview 点击");
        this._flushCallFunc();
    }
    @property({
        displayName: "点击回调",
        tooltip: "点击回调",
        type: cc.Component.EventHandler,
    })
    public flushFunc = [];
    public _flushCallFunc() {
        var self = this;
        if (this.flushFunc.length) {
            for (let i in this.flushFunc) {
                let _event = this.flushFunc[i];
                let _tar = _event.target;
                let _script = _tar.getComponent(_event._componentName);
                // cc.log("name " + _script.name);
                let _flushFunc = _script[_event.handler].bind(_script);
                _flushFunc(_event, self.isChecked);
            }
        }
    }
    onEnable() {
        this.node.on(cc.Node.EventType.TOUCH_END, this.touchEnd, this);
    }
    onDisable() {
        this.node.off(cc.Node.EventType.TOUCH_END, this.touchEnd, this);
    }
    touchEnd() {
        this.isChecked = !this.isChecked;
    }
    onCLickClose(){
        this.isChecked = false;
        if (this.openImg) {
            this.openImg.active = false;
        }
        if (this.closeImg) {
            this.closeImg.active = true;
        }
    }

}
