// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import fishBaseComponent from "./newfishBaseComponent";
import FishsManager from "./FishsManager";
const {ccclass, property} = cc._decorator;

@ccclass
export default class FishView extends fishBaseComponent {

    // 鱼
    fish: cc.Node = null;

    //鱼资源
    @property(cc.Prefab)
    prelist:cc.Prefab[] = []

    //鱼游的数据
    public fishSwimData = {}
    public lastrotate = 0
    public swimindex = 0

    public fishID = 0

    onLoad() {
        const collisionManager = cc.director.getCollisionManager();
        collisionManager.enabled = true; // 开启碰撞检测系统
        // collisionManager.enabledDebugDraw = true; // 显示碰撞区域，方便调试（开发阶段可开启）
        // this.node.addComponent(cc.BoxCollider);
        // this.updateColliderSize()
    }

    // 动态更新碰撞大小
    updateColliderSize() {
        let collider = this.node.getComponent(cc.BoxCollider);
        if (!collider) return;

        collider.size.width = this.fish.width-30
        collider.size.height = this.fish.height-30
    }

    //设置鱼资源
    public creatFish(fishid:number){
        this.fish = cc.instantiate(this.prelist[fishid])
        this.node.addChild(this.fish)
        this.fish.getComponent(sp.Skeleton).setAnimation(0,"anim",true)

        // 测试
        this.fishID = Math.floor(Math.random() * (1000000 - 1 + 1)) + 1
    }

    
    
    onCollisionEnter(other: cc.Collider, self: cc.Collider) {
        // 当子弹与其他对象发生碰撞时触发
        // if (other.node.group === "fish") {
            // console.log("鱼被子弹击中");
    
        // }
    }
    
    // onCollisionStay(other: cc.Collider, self: cc.Collider) {
    //     // 如果需要持续检测（碰撞期间每帧调用）
    //     console.log("子弹正在碰撞中...");
    // }
    
    // onCollisionExit(other: cc.Collider, self: cc.Collider) {
    //     // 当子弹与鱼分离时触发
    //     console.log("子弹与鱼碰撞结束");
    // }
    
    

    
}
