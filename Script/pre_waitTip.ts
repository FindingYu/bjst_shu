/**
 * 飘字提示
 */

import BaseComponent from "../common/baseComponent/BaseComponent";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_waitTip extends BaseComponent {

    showTip(msg:string){
        this.setString("msg_lb", msg);
        this.node.y = 100;
        this.node.zIndex = 9999;
        // 
        this.playAwayAddAc(this.node, 0.5, function(){
            this.playWaitAc(this.node, 3, function(){
                this.playAwayReduceAc(this.node, 0.5, function(){
                    window["NodePoolManage"].recoveryItem(this.node.name, this.node);
                }.bind(this));
            }.bind(this));
        }.bind(this));
    }
}
