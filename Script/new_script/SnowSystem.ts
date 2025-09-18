// SnowSystem.ts
const { ccclass, property } = cc._decorator;

@ccclass
export default class SnowSystem extends cc.Component {

    @property(cc.Node)
    snowPrefab: cc.Node = null!; // 雪花预制体资源

    // @property(cc.Node)
    // snowNode: cc.Node = null!; // 下雪的节点，用于作为父节点添加雪花

    onLoad() {
        // 初始化定时器来定时生成雪花
        this.schedule(this.spawnSnow, 2.5); // 每0.5秒生成一个雪花
    }

    spawnSnow() {
        // 创建雪花节点
        const snow = cc.instantiate(this.snowPrefab);
        const winSize = cc.winSize;
        let wi = Math.random() * winSize.width
        let wi1 = Math.random() * winSize.height/4
        // 设置随机位置
        snow.setPosition(new cc.Vec2(wi, -wi1));
        snow.active = true
        // 添加到父节点
        this.node.addChild(snow);
        snow.getComponent(sp.Skeleton).setAnimation(0,"animation",false)
        snow.getComponent(sp.Skeleton).setCompleteListener(function(){
            // console.log("删除烟花")
            snow.removeFromParent()
        })
        
    }

}
