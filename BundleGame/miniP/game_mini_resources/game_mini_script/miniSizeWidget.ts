// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class miniSizeWidget extends cc.Component {
    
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
