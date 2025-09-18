/**
 * tabView容器控制组件
 */

const {ccclass, property} = cc._decorator;

@ccclass
export default class TabViewCtr extends cc.Component {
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
        displayName: "下拉框",
        tooltip: "下拉框",
        type: cc.Node,
        visible: true,
    })
    public downBox: cc.Node | null = null;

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
            if (this.downBox) {
                this.downBox.active = true;
            }
        }else{
            if (this.openImg) {
                this.openImg.active = false;
            }
            if (this.closeImg) {
                this.closeImg.active = true;
            }
            if (this.downBox) {
                this.downBox.active = false;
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
        if (this.downBox) {
            this.downBox.active = false;
        }
    }
}
