// HorizontalScrollViewTouchHandler.ts
const { ccclass, property } = cc._decorator;

@ccclass
export default class HorizontalScrollViewTouchHandler extends cc.Component {
    private _startPos: cc.Vec2 = null;
    private _directionDecided: boolean = false;
    private _isHorizontal: boolean = false;

    onLoad() {
        this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    onDestroy() {
        this.node.off(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.off(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.off(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.off(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    private onTouchStart(event: cc.Event.EventTouch) {
        this._startPos = event.getLocation();
        this._directionDecided = false;
    }

    private onTouchMove(event: cc.Event.EventTouch) {
        if (this._directionDecided) return;

        const movePos = event.getLocation();
        const dx = movePos.x - this._startPos.x;
        const dy = movePos.y - this._startPos.y;

        if (Math.abs(dx) > Math.abs(dy)) {
            // 横向滑动，阻止冒泡（让横向 scrollview 生效）
            this._isHorizontal = true;
        } else {
            // 纵向滑动，放行事件，让父节点的竖直 scrollview 响应
            event.stopPropagation();  // 关键：防止横向 scrollview 拦截
        }

        this._directionDecided = true;
    }

    private onTouchEnd(event: cc.Event.EventTouch) {
        this._directionDecided = false;
    }
}
