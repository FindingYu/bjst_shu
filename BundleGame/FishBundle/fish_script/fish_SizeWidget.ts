/**
 * 尺寸适配
 */

const {ccclass, property} = cc._decorator;

@ccclass
export default class fish_SizeWidget extends cc.Component {

    onEnable() {
        this.node.parent.on("size-changed", this.changeSize, this);
        this.changeSize();
    }
    onDisable() {
        if (this.node.parent){
            this.node.parent.off("size-changed", this.changeSize, this);
        }
        
    }
    changeSize() {
        this.node.width = cc.winSize.width;
        this.node.height = cc.winSize.height;
    }
}
