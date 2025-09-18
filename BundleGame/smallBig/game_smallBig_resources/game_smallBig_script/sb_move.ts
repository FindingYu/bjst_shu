const { ccclass, property } = cc._decorator;

@ccclass
export default class Draggable extends cc.Component {
    private offset: cc.Vec2 = cc.v2(0, 0);
    private dragging: boolean = false;

    onLoad() {
        console.log("Component loaded");
        // 确保节点可见且活动
        this.node.active = true;
        this.node.opacity = 255;
        
        // 添加触摸事件监听器
        this.node.on(cc.Node.EventType.TOUCH_START, this.onTouchStart, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.onTouchMove, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.onTouchEnd, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.onTouchEnd, this);
    }

    onTouchStart(event: cc.Event.EventTouch) {
        console.log('Touch Start');
        this.dragging = true;
        // 获取触摸位置并转换为节点坐标系
        const touchLoc = event.getLocation();
        const nodeLoc = this.node.convertToNodeSpaceAR(touchLoc);
        this.offset = nodeLoc;
    }

    onTouchMove(event: cc.Event.EventTouch) {
        if (this.dragging) {
            console.log('Touch Move');
            // 获取触摸位置并转换为父节点坐标系
            const touchLoc = event.getLocation();
            const parentLoc = this.node.parent.convertToNodeSpaceAR(touchLoc);
            // 设置节点位置
            this.node.setPosition(parentLoc.sub(this.offset));
        }
    }

    onTouchEnd(event: cc.Event.EventTouch) {
        console.log('Touch End');
        this.dragging = false;

        // const touchLoc = event.getLocation();
        const nodeLoc = this.node.getPosition();
        console.log(nodeLoc)
        let xx = Math.abs(nodeLoc.x)
        let yy = Math.abs(nodeLoc.y)
        if(xx >= 80 || yy >= 80){
            this.node.active = false

            cc.game.emit("sbgameopen")
        }else{
            this.node.setPosition(cc.v2(0,-1));
        }
    }
}
