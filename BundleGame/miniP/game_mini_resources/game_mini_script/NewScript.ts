// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import scrollLabel from "./scrollLabel";

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {

    start () {
        this.node.getChildByName("show_lb").getComponent(scrollLabel).setStr(213457268);
        this.node.getChildByName("show_lb").getComponent(scrollLabel).setScrollStr(100);
    }

    // update (dt) {}
}
