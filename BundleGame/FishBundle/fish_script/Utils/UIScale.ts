const { ccclass, property } = cc._decorator;

@ccclass
export default class UIScale extends cc.Component {

    @property(cc.Integer)
    SCALE: number = 1.2;

    start() {
        this.addEvents();
    }

    private addEvents(): void {
        this.node.on(cc.Node.EventType.TOUCH_START, this.touchStart, this, false);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.touchMove, this, false);
        this.node.on(cc.Node.EventType.TOUCH_END, this.touchEnd, this, false);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.touchEnd, this, false);
    }

    private removeEvents(): void {
        this.node.off(cc.Node.EventType.TOUCH_START, this.touchStart, this, false);
        this.node.off(cc.Node.EventType.TOUCH_MOVE, this.touchMove, this, false);
        this.node.off(cc.Node.EventType.TOUCH_END, this.touchEnd, this, false);
        this.node.off(cc.Node.EventType.TOUCH_CANCEL, this.touchEnd, this, false);
    }

    private touchStart(event: Event): void {
        this.node.setScale(this.SCALE, this.SCALE, 1);
    }

    private touchEnd(event: Event): void {
        this.node.setScale(1, 1, 1);
    }

    protected touchMove(event: Event): void {
        this.node.setScale(this.SCALE, this.SCALE, 1);
    }

    onDestroy() {
        this.removeEvents();
    }
}
