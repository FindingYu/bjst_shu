/**
 * 掉落金币
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_coin_item extends BaseComponent {

    onEnable(): void {
        // this.playJumpByCenter();
    }
    //在指定节点附近随机出现金币，然后金币回归到顶部金币栏
    playJumpByCenter(tarNode:cc.Node|null = null){
        this.node.zIndex = 9999;
        var _x = 0;
        var _y = 0;
        if(tarNode){
            var _pos = this.nodeSpacePosToNodeSpacePos(tarNode, this.node.parent);
            this.node.x = _pos.x + window["Util"].symbolRandomNum(0, 50);
            this.node.y = _pos.y + window["Util"].symbolRandomNum(0, 20);
            _x = _pos.x + window["Util"].symbolRandomNum(0, 200);
            _y = _pos.y + window["Util"].symbolRandomNum(0, 50);
        }else{
            this.node.x = window["Util"].symbolRandomNum(0, 50);
            this.node.y = window["Util"].symbolRandomNum(0, 20);
            _x = window["Util"].symbolRandomNum(0, 200);
            _y = window["Util"].symbolRandomNum(0, 50);
        }
        
        this.playJumpAcByHeight(this.node, cc.v2(_x, _y), function(){
            this.playWaitAc(this.node, 0.3, function(){
                this.moveToNode(this.getNodeByCanvas("coin_tar"), this.node, function(){
                    window["NodePoolManage"].recoveryItem(this.node.name, this.node);
                }.bind(this), 1000);
            }.bind(this));
            
        }.bind(this), 0.4, 130);
    }
    //在屏幕中心随机出现金币，然后金币回归到顶部金币栏
    playJumpByNode(){

    }
}
