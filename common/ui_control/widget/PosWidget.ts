/**
 * 坐标适配
 */

const {ccclass, property} = cc._decorator;
var WidgetDir = cc.Enum({
    Left: 0,
    Right: 1,
    Up: 2,
    Down: 3,
    None:4,
});
@ccclass
export default class PosWidget extends cc.Component {
    @property({
        displayName: "对谁适配",
        tooltip: "对谁适配",
        type:cc.Node,
    })
    tarNode: cc.Node | null = null;
    @property({
        displayName: "适配方向",
        tooltip: "适配方向",
        type: WidgetDir,
    })
    widgetDir = WidgetDir.None;
    starSize:cc.Size = cc.size(0,0);
    horizontalDis: number = 0;
    verticalDis: number = 0;
    onLoad() {
        this.horizontalDis = this.tarNode.x - this.node.x;
        this.verticalDis = this.tarNode.y - this.node.y;
        this.starSize = this.tarNode.getContentSize();
    }
    onEnable() {
        this.tarNode.on("size-changed", this.changeSize, this);
    }
    onDisable() {
        this.tarNode.off("size-changed", this.changeSize, this);
    }
    changeSize(){
        var _changeWidth = this.tarNode.width - this.starSize.width;
        var _changeHeight = this.tarNode.height - this.starSize.height;
        var _leftChange = -_changeWidth * this.tarNode.anchorX;
        var _rightChange = _changeWidth * (1 - this.tarNode.anchorX);
        if (this.tarNode.scaleX < 0){
            _leftChange = -_changeWidth * (1 - this.tarNode.anchorX);
            _rightChange = _changeWidth * this.tarNode.anchorX;
        }
        var _downChange = -_changeHeight * this.tarNode.anchorY;
        var _upChange = _changeHeight * (1 - this.tarNode.anchorY);
        if (this.tarNode.anchorY < 0) {
            _downChange = -_changeHeight * (1 - this.tarNode.anchorY);
            _upChange = _changeHeight * this.tarNode.anchorY;
        }
        switch (this.widgetDir){
            case WidgetDir.Left:
                this.node.x = this.tarNode.x - this.horizontalDis + _leftChange;
                break;
            case WidgetDir.Right:
                this.node.x = this.tarNode.x - this.horizontalDis + _rightChange;
                break;
            case WidgetDir.Up:
                this.node.y = this.tarNode.y - this.verticalDis + _upChange;
                break;
            case WidgetDir.Down:
                this.node.y = this.tarNode.y - this.verticalDis + _downChange;
                break;
        }
    }
}
