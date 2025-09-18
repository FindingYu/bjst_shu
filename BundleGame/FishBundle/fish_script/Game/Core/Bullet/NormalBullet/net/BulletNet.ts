
import PoolManager from "../../../../../Manager/PoolManager";
import MathUtil from "../../../../../Utils/MathUtils";
import GameResManager from "../../../../Resource/GameResManager";

const { ccclass, property } = cc._decorator;

@ccclass()
export default class BulletNet extends cc.Component {
    @property(cc.Node)
    net:cc.Node = null;
    //创建动画(鱼网)
    createBulletNetAni(index:number, player:any): void {
        let batteryId = player.getBatteryId()
        if(player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
        this.node.angle = MathUtil.GetRandomNum(0,360)

        let batteryConf = window["config_ctr"].getBatteryConfById(batteryId)
        GameResManager.getInstance().loadNetRes(batteryConf.netImg).then((netImg:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                this.net.getComponent(cc.Sprite).spriteFrame = netImg;
            }
        },()=>{
            // console.error(`${batteryConf.name} 渔网图片加载失败`);
        });

        cc.tween(this.node).delay(0.15*index).call(() => {
            let animation = this.net.getComponent(cc.Animation);
            animation.play("WangAnim");
            animation.on('finished',this.playFinished,this);
        }).start();
    }

    playFinished(){
        let animation = this.net.getComponent(cc.Animation);
        animation.off('finished',this.playFinished,this);
        PoolManager.getInstance().putNode(this.node);
    }
}

