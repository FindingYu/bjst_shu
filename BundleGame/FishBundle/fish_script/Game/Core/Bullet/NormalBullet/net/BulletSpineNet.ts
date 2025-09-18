import GlobalCsvData from "../../../../../Data/GlobalCsvDatafish";
import PoolManager from "../../../../../Manager/PoolManager";
import MathUtil from "../../../../../Utils/MathUtils";
import GameResManager from "../../../../Resource/GameResManager";

const { ccclass, property } = cc._decorator;

@ccclass()
export default class BulletSpineNet extends cc.Component {
    //创建动画(鱼网)
    createBulletNetAni(index:number, player:any): void {
        if(player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
        let batteryId = player.getBatteryId()
        this.node.angle = MathUtil.GetRandomNum(0,360)
        cc.tween(this.node).delay(0.15*index).call(() => {
            let batteryConf = window["config_ctr"].getBatteryConfById(batteryId)
            // console.log("测试点 加载渔网 ", batteryConf.netImg);
            GameResManager.getInstance().loadNetSpineRes(batteryConf.netImg).then((netData:sp.SkeletonData)=>{
                if (cc.isValid(this.node)) {
                    this.node.getComponent(sp.Skeleton).skeletonData = netData;

                    // @ts-ignore
                    let ramdon = MathUtil.GetRandomNum(1,netData._skeletonCache.animations.length)
                    // @ts-ignore
                    let animation = netData._skeletonCache.animations[ramdon - 1]
                    this.node.getComponent(sp.Skeleton).setAnimation(0,animation.name,false);
                    // 注册动画的结束回调
                    this.node.getComponent(sp.Skeleton).setTrackCompleteListener(this.node.getComponent(sp.Skeleton).getCurrent(0),(trackEntry:any, loopCount:any) => {
                        PoolManager.getInstance().putNode(this.node);
                    });
                }
            },()=>{
                // console.error(`${batteryConf.name} 渔网spine加载失败`);
                // console.log("测试点 加载渔网失败 ", batteryConf.netImg);
                PoolManager.getInstance().putNode(this.node);
            });
        }).start();
    }
}

