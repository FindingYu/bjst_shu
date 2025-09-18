const { ccclass, property } = cc._decorator;

@ccclass
export default class betdx_scale_node_str extends cc.Component {

    @property(cc.Node)
    targetNode: cc.Node = null;  // 需要调整大小的节点

    @property(cc.Float)
    designWidth: number = 1600;  // 设计宽度

    @property(cc.Float)
    designHeight: number = 750; // 设计高度

    onLoad() {
        this.adaptSize();
        cc.view.setResizeCallback(this.adaptSize.bind(this));
    }

    adaptSize() {
        if (!this.targetNode) {
            cc.warn("Target node is not set");
            return;
        }

        const visibleSize = cc.view.getVisibleSize();
        const scaleX = visibleSize.width / this.designWidth;
        const scaleY = visibleSize.height / this.designHeight;
        const scale = Math.min(scaleX, scaleY);

        // 调试日志
        cc.log(`Visible Size: ${visibleSize.width}x${visibleSize.height}`);
        cc.log(`ScaleX: ${scaleX}, ScaleY: ${scaleY}, Scale: ${scale}`);

        this.targetNode.scaleX = scale;
        this.targetNode.scaleY = scale;
    }
}
