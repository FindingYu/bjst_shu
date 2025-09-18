// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class miniFillWidget extends cc.Component {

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
