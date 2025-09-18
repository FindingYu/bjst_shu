/**
 * 二级界面缩放动作
 */


const {ccclass, property} = cc._decorator;

@ccclass
export default class ScaleAc extends cc.Component {
    // @property({
    //     displayName: "是否自动播放",
    //     tooltip: "是否自动播放"
    // })
    // autoPlay = true;

    acTar: cc.Tween | null = null;
    onEnable() {
        this.showInAc();
    }
    onDisable() {

    }
    test() {
        console.log("测试 中心缩放");
    }
    showInAc() {
        if (this.acTar) {
            this.acTar.stop();
        }
        this.node.setScale(0.5);
        var _mask = this.node.getChildByName("mask");
        if(_mask){
            _mask.opacity = 0;
        }
        this.acTar = cc.tween(this.node);
        this.acTar.to(0.15, { scale: 1.01 })
            .to(0.05, { scale: 1 })
            .call(() => {
                if(_mask){
                    // _mask.opacity = 255;
                    this.playAwayAddAc(_mask,0.2,null,0,255);
                }
            })
            .start()
    }
    showOutAc() {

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
