/*****************************************
 * @file     MrbyShakeScene.ts
 * @brief    场景抖动工具类
 * @author
 * @date     2019-04-15
 *****************************************/

const { ccclass, property } = cc._decorator;

@ccclass
export default class ShakeAction extends cc.Component {
    //场景抖动的节点
    @property({
        type: cc.Node,
        tooltip: "需要抖动的节点"
    })
    private shakeNode: cc.Node = null;
    
    private actionNode: cc.Node = null;
    private originPos: cc.Vec3 = null!;

    private nodeTween:cc.Tween = null;
    
    onDestroy() {
        this.nodeTween?.stop()
    }

    onLoad() {
        this.actionNode = this.shakeNode ? this.shakeNode : this.node;
        this.originPos = this.actionNode.position;
    }

    clearnShake(){
        console.log("清除抖动",this.nodeTween)
        this.nodeTween?.stop()
        this.actionNode.position = this.originPos;
        this.actionNode.scale = 1.0;
        if (this.node && this.node.isValid) {
            cc.Tween.stopAllByTarget(this.node); // 停止节点上的所有动画
        }
    }

    /**
     * 抖动场景1
     * @param forever 抖动次数 <=0 重复抖动，其他为播放次数
     * @returns 
     */
    startShake1(forever:number = 1):cc.Tween {
        console.log("抖动场景1")
        this.nodeTween?.stop()
        this.actionNode.position = this.originPos;
        this.actionNode.scale = 1.0;
        this.nodeTween = cc.tween().to(0.032, { scale: 1.015, position: new cc.Vec3(this.originPos.x - 5, this.originPos.y + 5) })
                              .to(0.032, { scale: 1.03, position: new cc.Vec3(this.originPos.x, this.originPos.y + 5) })
                              .to(0.032, { scale: 1.02, position: new cc.Vec3(this.originPos.x + 5, this.originPos.y + 5) })
                              .to(0.032, { scale: 1.01, position: new cc.Vec3(this.originPos.x + 5, this.originPos.y)})
                              .to(0.032, { scale: 1.015, position: new cc.Vec3(this.originPos.x + 5, this.originPos.y - 5 )})
                              .to(0.032, { scale: 1.02, position: new cc.Vec3(this.originPos.x, this.originPos.y - 5 )})
                              .to(0.032, { scale: 1.01, position: new cc.Vec3(this.originPos.x - 5, this.originPos.y - 5 )})
                              .to(0.032, { scale: 1.0, position: new cc.Vec3(this.originPos.x - 5, this.originPos.y )})
                              .to(0.032, { scale: 1.0, position: new cc.Vec3(this.originPos.x, this.originPos.y )})
        if(forever <= 0){
            return cc.tween(this.actionNode).repeatForever(this.nodeTween).start();
        }else{
            return cc.tween(this.actionNode).repeat(forever,this.nodeTween).start();
        }
    }

    /**
     * 抖动场景2
     * @param forever 抖动次数 <=0 重复抖动，其他为播放次数
     * @returns 
     */
    startShake2(forever:number = 1):cc.Tween {
        console.log("抖动场景2")
        this.nodeTween?.stop()
        this.actionNode.position = this.originPos;
        this.actionNode.scale = 1.0;
        this.nodeTween = cc.tween().to(0.032, { scale: 1.013, position: new cc.Vec3(this.originPos.x - 5, this.originPos.y + 5) })
                              .to(0.032, { scale: 1.026, position: new cc.Vec3(this.originPos.x, this.originPos.y + 5) })
                              .to(0.032, { scale: 1.04, position: new cc.Vec3(this.originPos.x + 5, this.originPos.y + 5) })
                              .to(0.032, { scale: 1.026, position: new cc.Vec3(this.originPos.x + 5, this.originPos.y)})
                              .to(0.032, { scale: 1.013, position: new cc.Vec3(this.originPos.x + 5, this.originPos.y - 5 )})
                              .to(0.032, { scale: 1.0, position: new cc.Vec3(this.originPos.x, this.originPos.y - 5 )})
                              .to(0.032, { scale: 1.01, position: new cc.Vec3(this.originPos.x - 5, this.originPos.y - 5 )})
                              .to(0.032, { scale: 1.02, position: new cc.Vec3(this.originPos.x - 5, this.originPos.y )})
                              .to(0.032, { scale: 1.03, position: new cc.Vec3(this.originPos.x - 5, this.originPos.y + 5 )})
                              .to(0.032, { scale: 1.02, position: new cc.Vec3(this.originPos.x, this.originPos.y + 5 )})
                              .to(0.032, { scale: 1.01, position: new cc.Vec3(this.originPos.x + 5, this.originPos.y + 5 )})
                              .to(0.032, { scale: 1.0, position: new cc.Vec3(this.originPos.x + 5, this.originPos.y )})
                              .to(0.032, { scale: 1.005, position: new cc.Vec3(this.originPos.x + 5, this.originPos.y - 5 )})
                              .to(0.032, { scale: 1.01, position: new cc.Vec3(this.originPos.x, this.originPos.y - 5 )})
                              .to(0.032, { scale: 1.005, position: new cc.Vec3(this.originPos.x - 5, this.originPos.y - 5 )})
                              .to(0.032, { scale: 1.0, position: new cc.Vec3(this.originPos.x, this.originPos.y )})
        
        if(forever <= 0){
            return cc.tween(this.actionNode).repeatForever(this.nodeTween).start();
        }else{
            return cc.tween(this.actionNode).repeat(forever,this.nodeTween).start();
        }
    }

    /**
     * 抖动场景3
     * @param forever 抖动次数 <=0 重复抖动，其他为播放次数
     * @returns 
     */
    startShake3(forever:number = 1):cc.Tween {
        console.log("抖动场景3")
        this.nodeTween?.stop()
        this.actionNode.position = this.originPos;
        this.actionNode.scale = 1.0;
        this.nodeTween = cc.tween().to(0.128, { scale: 1.1, position: new cc.Vec3(this.originPos.x, this.originPos.y) })
                              .to(0.128, { scale: 1.0, position: new cc.Vec3(this.originPos.x - 10, this.originPos.y) })
                              .to(0.096, { scale: 1.06, position: new cc.Vec3(this.originPos.x - 10, this.originPos.y + 10) })
                              .to(0.096, { scale: 1.0, position: new cc.Vec3(this.originPos.x, this.originPos.y + 10)})
                              .to(0.064, { scale: 1.04, position: new cc.Vec3(this.originPos.x + 10, this.originPos.y + 10 )})
                              .to(0.064, { scale: 1.0, position: new cc.Vec3(this.originPos.x + 10, this.originPos.y )})
                              .to(0.032, { scale: 1.02, position: new cc.Vec3(this.originPos.x + 10, this.originPos.y - 10 )})
                              .to(0.032, { scale: 1.01, position: new cc.Vec3(this.originPos.x, this.originPos.y - 10)})
                              .to(0.032, { scale: 1.0, position: new cc.Vec3(this.originPos.x, this.originPos.y )})

        if(forever <= 0){
            return cc.tween(this.actionNode).repeatForever(this.nodeTween).start();
        }else{
            return cc.tween(this.actionNode).repeat(forever,this.nodeTween).start();
        }
    }
}