/**
 * 缩放适配
 */

const {ccclass, property} = cc._decorator;
@ccclass
export default class ScaleWidget extends cc.Component {
    @property({
        displayName:"设计分辨率",
        tooltip:"设计分辨率"
    })
    designSize: cc.Size = new cc.Size(750, 1334);

    onLoad () {

    }   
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
    start () {

    }
    resetScale() {
        var _scale: number;
        var _scaleX: number = cc.winSize.width / this.designSize.width;
        var _scaleY: number = cc.winSize.height / this.designSize.height;
        //找出变化最大的是宽还是高。
        if (Math.abs(_scaleX - 1) > Math.abs(_scaleY - 1)) {
            _scale = _scaleX;
        } else {
            _scale = _scaleY;
        }
        var _scaleWidth = this.node.width * _scale;//缩放后的宽
        var _scaleHeight = this.node.height * _scale;//缩放后的高
        //检测越界
        if (_scaleWidth > cc.winSize.width){
            _scale = _scale * cc.winSize.width / _scaleWidth;
        }
        if (_scaleHeight > cc.winSize.height) {
            _scale = _scale * cc.winSize.height / _scaleHeight;
        }
        this.node.setScale(_scale);

    }
    // update (dt) {}
}
