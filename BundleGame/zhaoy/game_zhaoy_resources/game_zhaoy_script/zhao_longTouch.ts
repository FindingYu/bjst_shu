/**
 * 长按
 */

const { ccclass, property } = cc._decorator;

@ccclass
export default class zhao_longTouch extends cc.Component {
    @property({
        displayName: "长按回调",
        tooltip: "长按回调",
        type: cc.Component.EventHandler,
    })
    public clickFunc = [];
    @property({
        displayName: "长按几秒后，开始触发长按事件。",
        tooltip: "触发时间",
    })
    public starTime = 2;
    onEnable() {
        this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStar, this, true);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this, true);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this, true);
    }
    onDestroy() {
        this.node.off(cc.Node.EventType.TOUCH_START, this.onTouchStar, this);
        this.node.off(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.off(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }
    onTouchStar() {
        this.unscheduleAllCallbacks();
        this.scheduleOnce(function () {
            this.doCallFunc();
        }.bind(this), this.starTime);
    }
    onTouchEnd() {
        this.unscheduleAllCallbacks();
    }
    doCallFunc() {
        if (this.clickFunc.length) {
            for (let i in this.clickFunc) {
                let _event = this.clickFunc[i];
                let _tar = _event.target;
                let _script = _tar.getComponent(_event._componentName);
                let _flushFunc = _script[_event.handler].bind(_script);
                _flushFunc(this.node, _event.customEventData);// 点击触发节点 点击事件参数
            }
        }
    }
}
