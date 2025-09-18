// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import BulletsManager from "./BulletsManager";
import fishBaseComponent from "./newfishBaseComponent";
import FishView from "./FishView";
const {ccclass, property} = cc._decorator;

@ccclass
export default class BulletView extends fishBaseComponent {

    // 子弹
    @property(cc.Node)
    bullet: cc.Node = null;

    // 网
    @property(cc.Node)
    net: cc.Node = null;

    //子弹资源
    @property(sp.SkeletonData)
    splist:sp.SkeletonData[] = []

   //子弹资源ID
    bulletID = 0

    public iskill = false //子弹是否爆炸

    public serverID = 0//服务器子弹ID

    onLoad() {
        const collisionManager = cc.director.getCollisionManager();
        collisionManager.enabled = true; // 开启碰撞检测系统
        // collisionManager.enabledDebugDraw = true; // 显示碰撞区域，方便调试（开发阶段可开启）
        this.node.addComponent(cc.CircleCollider);
        // this.updateColliderSize()

        // 测试。赋值ID
        this.serverID = Math.floor(Math.random() * (100000 - 1 + 1)) + 1
        
    }

    

    //设置子弹资源
    public setBulletSp(id:number){
        if(id < 0){
            id = 0
            this.bulletID = id
        }

        if(id >= this.splist.length){
            id = this.splist.length - 1
            this.bulletID = id
        }
        this.bullet.getComponent(sp.Skeleton).skeletonData = this.splist[id]
        this.bullet.getComponent(sp.Skeleton).setAnimation(0, "animation", true);
        // this.updateColliderSize()
        
    }

    //子弹爆炸
    public killBullet(){
        this.bullet.active = false
        this.iskill = true

        this.net.active = true
        this.net.getComponent(sp.Skeleton).setAnimation(0,"animation",false)
        
        this.net.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
            // 子弹爆炸动画结束
            // console.log("监听子弹爆炸")
            // this.node.removeFromParent()
            BulletsManager.getInstance().killBullet(this.serverID)
        })
    }


    // 动态更新碰撞大小
    updateColliderSize() {
        let collider = this.node.getComponent(cc.BoxCollider);
        if (!collider) return;

        collider.size.width = this.bullet.width
        collider.size.height = this.bullet.height
    }
    
    onCollisionEnter(other: cc.Collider, self: cc.Collider) {
        // // 当子弹与其他对象发生碰撞时触发
        if (other.node.group === "fish") {
            let fish = other.node.parent.getComponent(FishView)
            console.log("子弹ID:"+this.serverID+" 击中了鱼ID:",fish.fishID);
            this.killBullet()
        }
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
