
import PoolManager from "../../../../Manager/PoolManager";
import MathUtil from "../../../../Utils/MathUtils";

const { ccclass, property } = cc._decorator;

@ccclass()
export default class BulletPao extends cc.Component {
    //创建动画(鱼网)
    createBulletBubbleAni(player:any): void {
        if(player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
        let spineData: any = this.node.getComponent(sp.Skeleton).skeletonData;
        let ramdon = MathUtil.GetRandomNum(1,spineData._skeletonCache.animations.length)
        let animation = spineData._skeletonCache.animations[ramdon - 1]
        this.node.getComponent(sp.Skeleton).setAnimation(0,animation.name,false);
        // 注册动画的结束回调
        this.node.getComponent(sp.Skeleton).setTrackCompleteListener(this.node.getComponent(sp.Skeleton).getCurrent(0),(trackEntry:any, loopCount:any) => {
            PoolManager.getInstance().putNode(this.node);
        });
    }
}