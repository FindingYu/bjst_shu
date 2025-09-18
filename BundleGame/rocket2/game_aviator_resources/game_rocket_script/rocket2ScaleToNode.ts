// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import lhUiActionComponent from "./rocket2UiActionComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class rocketScaleToNode extends lhUiActionComponent {

    acTar: cc.Tween | null = null;
    starPos: cc.Vec2 | null = null;//记录界面出现的位置
    initPos: cc.Vec2 | null = null;//记录界面的初始坐标
    onLoad() {
        this.initPos = this.node.getPosition();
    }
    onEnable() {

    }
    onDisable() {

    }
    test() {
        console.log("测试 缩放到按钮");
    }
    showInAc(callFunc: any = null) {
        var starNode = cc.game["clickNode"];
        if (!starNode) {
            console.log("未设置界面出场动作开始节点");
            starNode = this.node;
        }
        if (!starNode.isValid) {
            if (callFunc) {
                callFunc();
            }
            return;
        }
        this.stopAc();
        var _worldPos = starNode.parent.convertToWorldSpaceAR(starNode.getPosition());
        var _spacePos = this.node.parent.convertToNodeSpaceAR(_worldPos);
        this.starPos = _spacePos;
        console.log("_spacePos ", JSON.stringify(_spacePos));
        this.node.setPosition(_spacePos);
        this.node.setScale(0.1);
        var _mask = this.node.getChildByName("mask");
        if(_mask){
            // _mask.opacity = 0;
            _mask.opacity = 0;
            // this.playAwayAddAc(_mask,0.5,null,0,255);
        }
        this.acTar = cc.tween(this.node);
        this.acTar.to(0.2, { position: this.initPos, scale: 1.01 })
            .to(0.05, { scale: 1 })
            .call(() => {
                if(_mask){
                    // _mask.opacity = 255;
                    this.playAwayAddAc(_mask,0.2,null,0,255);
                }
                if (callFunc) {
                    callFunc();
                }
            })
            .start()
    }
    showOutAc(callFunc: any = null) {
        if (!this.starPos) {
            this.starPos = cc.v2(0, 0);
        }
        this.stopAc();
        this.acTar = cc.tween(this.node);
        this.acTar.to(0.2, { position: this.starPos, scale: 0.1 })
            .call(() => {
                if (callFunc) {
                    callFunc();
                }
            })
            .start()
    }
    stopAc() {
        if (this.acTar) {
            this.acTar.stop();
            this.acTar = null;
        }
    }
    //渐显动作
    playAwayAddAc(acNode: cc.Node, dt: number = 0.1, callFunc: any = null, starOpacity:number = 0, tarOpacity:number = 255) {
        acNode.opacity = starOpacity;
        cc.tween(acNode)
            .to(dt, { opacity: tarOpacity })
            .call(() => {
                if (callFunc) {
                    callFunc(acNode);
                }
            })
            .start()
    }
}
