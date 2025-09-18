// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import BulletView from "./BulletView";
import fishBaseComponent from "./newfishBaseComponent";
import PaoView from "./PaoView";
import UserManager from "./UserManager";


const {ccclass, property} = cc._decorator;

@ccclass
export default class BulletsManager extends fishBaseComponent {

    private static _instance: BulletsManager | null = null;

    /**
     * 获取单例实例
     * @returns {BulletsManager}
     */
    public static getInstance(): BulletsManager {
        if (!this._instance) {
            this._instance = new BulletsManager();
        }
        return this._instance;
    }


    //子弹容器
    bulletContainer:cc.Node = null
    //子弹模型
    bullet:cc.Prefab = null
    /**
     * 初始化方法（可选）
     */
    public init() {
    }

    onEnable(): void {
        
        // this.paoContainer.on(cc.Node.EventType.TOUCH_END, this.onTouch, this);
    }

    


    onDisable(): void {
        
    }

    public initBullet(bulletFather:cc.Node,bulletItem:cc.Prefab){
        // 初始化子弹
        this.bulletContainer = bulletFather
        this.bullet = bulletItem
    }

    private bullets: cc.Node[] = []; // 存储子弹及其方向
    private bulletSpeed: number = 1200; // 子弹飞行速度（单位：像素/秒）

    // 创建并发射子弹
    public createBullet(clientSitID:number,angle:number) {
        if (!this.bullet  || !this.bulletContainer) {
            console.error('请确保 bulletPrefab, paonode 和 bulletContainer 都已正确赋值！');
            return;
        }
        // console.log("创建子弹")
        let pao = UserManager.getInstance().UserNode[clientSitID]
        pao.getComponent(PaoView).openFile()
        // 创建子弹
        let bullet = cc.instantiate(this.bullet);
        this.bulletContainer.addChild(bullet)
        bullet.active = true
        bullet.getComponent(BulletView).setBulletSp(1)
        bullet.setPosition(this.nodeSpacePosToNodeSpacePos(pao.getChildByName("paonode").getChildByName("paokou"),this.bulletContainer)); // 设置子弹的初始位置
        bullet.angle = angle

        // // 将子弹及其方向存储起来
        this.bullets.push(bullet);
    }

    //消除某个子弹
    public killBullet(bulletID:number){
        for (let index = 0; index < this.bullets.length; index++) {
            let element = this.bullets[index];

            if(element.getComponent(BulletView).serverID == bulletID){
                element.removeFromParent()
                element = null
                this.bullets.splice(index,1)
            }
            
        }
    }


    // // 判断子弹是否飞出屏幕
    isOutOfScreen(bullet: cc.Node) {

        if(bullet.position.x >= this.bulletContainer.width/2 || bullet.position.x <= -1*this.bulletContainer.width/2
        ){
            bullet.angle = -1*bullet.angle
        }

        if(bullet.position.y <= -1*this.bulletContainer.height/2 || bullet.position.y >= this.bulletContainer.height/2){
            bullet.angle = 180-bullet.angle
        }
    }

    


    // 每帧更新子弹位置
    update(deltaTime: number) {
        for (let i = this.bullets.length - 1; i >= 0; i--) {
            let bullet = this.bullets[i];
            if(bullet.getComponent(BulletView).iskill){
                continue
            }

            // 获取子弹角度并修正方向
            const angleInRadians = (bullet.angle + 90) * Math.PI / 180; // 将角度从以正Y轴为基准修正到以正X轴为基准
            const direction = cc.v2(Math.cos(angleInRadians), Math.sin(angleInRadians)); // 计算方向向量

            // 计算子弹的移动距离
            const movement = direction.multiplyScalar(this.bulletSpeed * deltaTime);

            // 更新子弹位置
            const newPos = bullet.position.add(new cc.Vec3(movement.x, movement.y, 0));
            bullet.setPosition(newPos);

            //检查子弹是否超出屏幕。旋转角度
            this.isOutOfScreen(bullet)
        }
    }


    
    
}
