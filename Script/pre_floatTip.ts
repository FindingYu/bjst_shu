/**
 * 飘字提示
 */

import BaseComponent from "../common/baseComponent/BaseComponent";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_floatTip extends BaseComponent {

    showTip(msg:string){
        this.setString("msg_lb", msg);
        this.node.y = 0;
        this.node.zIndex = 9999;
        this.node.opacity = 255;
        this.playMoveByTime(this.node, cc.v2(0, 150), 1, function(){
            this.playAwayReduceAc(this.node, 0.5, function(){
                window["NodePoolManage"].recoveryItem(this.node.name, this.node);
            }.bind(this));
        }.bind(this));
    }
}
