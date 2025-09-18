// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class dans_active_ctr extends cc.Component {

    @property(cc.Node)
    ctrNode: cc.Node = null;

    onEnable(): void {
        this.ctrNode.active = false;
    }
    onDisable(): void {
        this.ctrNode.active = true;
    }
}
