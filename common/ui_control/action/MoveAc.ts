/**
 * 二级界面移动动作
 */

const {ccclass, property} = cc._decorator;
var Dire = cc.Enum({
    "UP":0,
    "DOWN":1,
    "LEFT":2,
    "RIGHT":3
})
@ccclass
export default class MoveAc extends cc.Component {
    @property({
        displayName:"从哪里开始移动",
        tooltip:"从哪里开始移动:\n LEFT 从左边移动进来。 \n RIGHT 从右边移动进来。 \n UP 从上面移动进来。 \n DOWN 从下面移动进来",
        type: Dire
    })
    playDire = Dire.RIGHT;
    @property({
        displayName:"移动距离",
        tooltip:"移动距离"
    })
    moveDis = 500;
    acTar:cc.Tween|null = null;
    zeroPos:cc.Vec2|null = null;
    onLoad(){
        this.zeroPos = this.node.getPosition();
    }
    onEnable() {
        
        this.showInAc();
        
    }
    onDisable() {

    }
    showInAc() {
        if (this.acTar){
            this.acTar.stop();
        }
        var _pos = cc.v2(this.zeroPos.x, this.zeroPos.y);
        // var _tarPos = cc.v2(this.zeroPos.x, this.zeroPos.y);
        var _mask = this.node.getChildByName("mask");
        if(_mask){
            _mask.opacity = 0;
        }
        switch (this.playDire){
            case Dire.UP:
                _pos.y += this.moveDis;
            break;
            case Dire.DOWN:
                _pos.y -= this.moveDis;
            break;
            case Dire.LEFT:
                _pos.x -= this.moveDis;
            break;
            case Dire.RIGHT:
                _pos.x += this.moveDis;
            break;
        }
        this.node.setPosition(_pos);
        this.acTar = cc.tween(this.node);
        this.acTar.to(0.15, { position: this.zeroPos })
            .call(() => {
                if(_mask){
                    _mask.opacity = 255;
                }
            })
            .start()
    }
    showOutAc() {

    }
    // update (dt) {}
}
