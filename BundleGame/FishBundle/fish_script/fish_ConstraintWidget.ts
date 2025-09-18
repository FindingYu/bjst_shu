// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class fish_ConstraintWidget extends cc.Component {

    @property({
        displayName: "约束尺寸",
        tooltip: "约束尺寸"
    })
    designSize: cc.Size = new cc.Size(750, 1334);

    onLoad() {

    }
    onEnable() {
        this.node.on("size-changed", this.changeSize, this);
        this.resetScale();
    }
    onDisable() {
        this.node.off("size-changed", this.changeSize, this);
    }
    changeSize() {
        // console.log("约束适配 ");
        this.resetScale();
    }
    start() {

    }
    resetScale() {
        var _scale: number;
        var _scaleX: number = this.designSize.width / this.node.width;
        var _scaleY: number = this.designSize.height / this.node.height;
        // console.log("约束适配0 ", _scaleX);
        // console.log("约束适配1 ", _scaleY);
        //找出变化最大的是宽还是高。
        if (Math.abs(_scaleX - 1) > Math.abs(_scaleY - 1)) {
            _scale = _scaleX;
        } else {
            _scale = _scaleY;
        }
        // console.log("约束适配2 ", _scale);
        var _scaleWidth = this.node.width * _scale;//缩放后的宽
        var _scaleHeight = this.node.height * _scale;//缩放后的高
        // console.log("约束适配3 ", _scaleWidth);
        // console.log("约束适配4 ", _scaleHeight);
        //检测越界
        if (_scaleWidth > this.designSize.width) {
            _scale = _scale * this.designSize.width / _scaleWidth;
        }
        if (_scaleHeight > this.designSize.height) {
            _scale = _scale * this.designSize.height / _scaleHeight;
        }
        // console.log("约束适配5 ", _scale);
        this.node.setScale(_scale);

    }
}
