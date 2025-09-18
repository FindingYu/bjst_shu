/**
 * 锁定宽度的适配方案，高度足够时，原样显示。上下留白。高度过矮时。缩小界面到能容纳高度。两边留白。
 */

const {ccclass, property} = cc._decorator;

@ccclass
export default class LockWidthWidget extends cc.Component {

    @property({
        displayName: "设计分辨率",
        tooltip: "设计分辨率"
    })
    designSize: cc.Size = new cc.Size(750, 1334);

    onLoad() {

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
    start() {

    }
    resetScale() {
        var _scale: number;
        var _scaleY: number = cc.winSize.height / this.designSize.height;
        if (_scaleY < 1){
            this.node.setScale(_scaleY);
        }
    }
}
