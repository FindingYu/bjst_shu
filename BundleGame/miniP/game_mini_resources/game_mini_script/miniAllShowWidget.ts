// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class miniAllShowWidget extends cc.Component {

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

        var _scaleX: number = _nodeWidth/cc.winSize.width;
        var _scaleY: number = _nodeHeight/cc.winSize.height;
        //是否有宽高任何一部分超出去了
        if(_scaleX > 1 || _scaleY > 1){
            if (_scaleX > _scaleY){
                this.node.setScale(1/_scaleX);
            }else{
                this.node.setScale(1/_scaleY);
            }
        }
        
    }
}
