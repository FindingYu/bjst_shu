/**
 * 填充适配，填充满屏幕，可以超出去 ，不能缺一块。
 */
const {ccclass, property} = cc._decorator;

@ccclass
export default class betFillWidget extends cc.Component {

    onEnable() {
        this.node.parent.on("size-changed", this.changeSize, this);
        this.resetScale();
    }
    onDisable() {
        this.node.parent.off("size-changed", this.changeSize, this);
    }
    changeSize() {
        this.resetScale();
    }
    start() {

    }
    resetScale() {
        var _nodeWidth = this.node.width;
        var _nodeHeight = this.node.height;

        var _scaleX: number = cc.winSize.width / _nodeWidth;
        var _scaleY: number = cc.winSize.height / _nodeHeight;
        if (_scaleX > _scaleY){
            this.node.setScale(_scaleX);
        }else{
            this.node.setScale(_scaleY);
        }
    }
}
