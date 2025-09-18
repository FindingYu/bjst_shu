import BitBullet from "./SkillBullet/BitBullet";
import BulletCom from "./NormalBullet/BulletCom";
import LaserBullet from "./SkillBullet/LaserBullet";
import GameDefine from "../../Define/GameDefine";
import PoolManager from "../../../Manager/PoolManager";
import Player from "../Player/Player";
import { RES_PATH } from "../../../Data/GlobalDefine";
import SweepEndBullet from "./SkillBullet/SweepEndBullet";
import BulletPao from "./NormalBullet/BulletPao";
import MathUtil from "../../../Utils/MathUtils";
import BulletNet from "./NormalBullet/net/BulletNet";
import BulletSpineNet from "./NormalBullet/net/BulletSpineNet";
import GameResManager from "../../Resource/GameResManager";
import { NormalFishManager } from "../Fish/NormalFishManager";
import { GameScene } from "../../GameScene";

const { ccclass, property } = cc._decorator;

@ccclass()
export default class BulletManager extends cc.Component {
    ////////////////////////////////////
    //普通子弹 分散为了降低drawCall
    ////////////////////////////////////
    //子弹 预置节点
    @property(cc.Prefab)
    bulletPrefab: cc.Prefab = null;
    //气泡 预置节点
    bulletPaoPrefab: cc.Prefab = null;
    //网 预置节点
    bulletNetPrefab: cc.Prefab = null;
    //网spine 预置节点
    bulletSpineNetPrefab: cc.Prefab = null;
    //子弹 预置节点
    sweepEndBulletPrefab: cc.Prefab = null;

    //发射的子弹数组
    private commonBulletArray: BulletCom[] = [];

    /**发射的钻头子弹 */
    private bitBulletArray : BitBullet[] = [];

    /**发射的激光弹 */
    private laserBulletArray : LaserBullet[] = [];

    /**发射的横扫末日 */
    private sweepEndBulletArray : SweepEndBullet[] = [];
    
    /**子弹气泡父节点 */
    private bulletPaoParent: cc.Node = null;
    /**子弹父节点 */
    private bulletParent: cc.Node = null;
    /**子弹撒网父节点 */
    private bulletNetParent: cc.Node = null;
    /**子弹spine撒网父节点 */
    private bulletSpineNetParent: cc.Node = null;
    /**横扫末日父节点 */
    private sweepEndBulletParent: cc.Node = null;

    private bulletBubbleZIndex:number = -1;

    private static instance: BulletManager = null!;
    public static getInstance(): BulletManager {
        return BulletManager.instance;
    }

    onLoad() {
        BulletManager.instance = this;

        this.bulletPaoParent = new cc.Node();
        this.node.addChild(this.bulletPaoParent,this.bulletBubbleZIndex)

        this.bulletNetParent = new cc.Node();
        this.node.addChild(this.bulletNetParent,this.bulletBubbleZIndex + 1)

        this.bulletSpineNetParent = new cc.Node()
        this.node.addChild(this.bulletSpineNetParent,this.bulletBubbleZIndex + 1)

        this.bulletParent = new cc.Node();
        this.node.addChild(this.bulletParent,this.bulletBubbleZIndex + 1)

        this.sweepEndBulletParent = new cc.Node();
        this.node.addChild(this.sweepEndBulletParent,this.bulletBubbleZIndex + 2)
    }

    onDestroy() {
        this.bulletPrefab && PoolManager.getInstance().clearPool(this.bulletPrefab.name);
        this.bulletPaoPrefab && PoolManager.getInstance().clearPool(this.bulletPaoPrefab.name);
        this.bulletNetPrefab && PoolManager.getInstance().clearPool(this.bulletNetPrefab.name);
        this.bulletSpineNetPrefab && PoolManager.getInstance().clearPool(this.bulletSpineNetPrefab.name);
        this.sweepEndBulletPrefab && PoolManager.getInstance().clearPool(this.sweepEndBulletPrefab.name);
    }

    async creatBullet(type:number = GameDefine.EBulletType.COMMOM){
        return new Promise<any>(async (resolve) => {
            let bulletComp = null;
            switch (type) {
                case GameDefine.EBulletType.COMMOM:
                    // console.log("测试点 创建普通子弹");
                    let bullet = PoolManager.getInstance().getNode(this.bulletPrefab,BulletCom);
                    // console.log("测试点 ---------------");
                    this.bulletParent.addChild(bullet);
                    bulletComp = bullet.getComponent(BulletCom);
                    bulletComp.init();
                    this.commonBulletArray.push(bulletComp);
                    break
                case GameDefine.EBulletType.SWEEPEND:
                    // console.log("测试点 创建钻头");
                    this.sweepEndBulletPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.sweepEndBulletPrefab,RES_PATH.SWEPEP_BULLET_NODE_PREFEB)
                    if (cc.isValid(this.sweepEndBulletParent)) {
                        let sweepEndBullet = PoolManager.getInstance().getNode(this.sweepEndBulletPrefab)
                        this.sweepEndBulletParent.addChild(sweepEndBullet);
                        bulletComp = sweepEndBullet.getComponent(SweepEndBullet);
                        this.sweepEndBulletArray.push(bulletComp);
                    }
                    break;
            }
            resolve(bulletComp)
        })
    }

    //创建渔网 气泡
    async creatBulletNetAndPao(wordPos:any,player:Player){
        let batteryId = player.getBatteryId()
        let batteryConf = window["config_ctr"].getBatteryConfById(batteryId)
        let netMaxCount = 2
        if (batteryConf.gunImg == batteryConf.gunImgPackage) { //普通炮台
            netMaxCount = 3
        }
        for (let index = 0; index < MathUtil.GetRandomNum(1,netMaxCount); index++) {
            if (index != 0) {
                wordPos = cc.v3(wordPos.x + MathUtil.GetRandomNum(-batteryConf.netRadius,batteryConf.netRadius),
                    wordPos.y + MathUtil.GetRandomNum(-batteryConf.netRadius,batteryConf.netRadius))
            }

            if (batteryConf.gunImg == batteryConf.gunImgPackage) { //普通炮台
                this.bulletNetPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.bulletNetPrefab,RES_PATH.BULLET_NET_NODE_PREFEB)
                if (cc.isValid(this.bulletNetParent)) {
                    let bulletNet = PoolManager.getInstance().getNode(this.bulletNetPrefab);
                    this.bulletNetParent.addChild(bulletNet)

                    bulletNet.position = this.bulletNetParent.convertToNodeSpaceAR(wordPos)
                    let bulletNetComp = bulletNet.getComponent(BulletNet);
                    bulletNetComp.createBulletNetAni(index,player)
                }

                this.bulletPaoPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.bulletPaoPrefab,RES_PATH.BULLET_PAO_NODE_PREFEB)
                if (cc.isValid(this.bulletPaoParent)) {
                    let bulletPao = PoolManager.getInstance().getNode(this.bulletPaoPrefab);
                    this.bulletPaoParent.addChild(bulletPao);

                    bulletPao.position = this.bulletPaoParent.convertToNodeSpaceAR(wordPos);
                    let bulletPaoComp = bulletPao.getComponent(BulletPao);
                    bulletPaoComp.createBulletBubbleAni(player)
                }
            }else{
                this.bulletSpineNetPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.bulletSpineNetPrefab,RES_PATH.BULLET_SPINENET_NODE_PREFEB)
                if (this.bulletSpineNetParent) {
                    let bulletSpineNet = PoolManager.getInstance().getNode(this.bulletSpineNetPrefab);
                    this.bulletSpineNetParent.addChild(bulletSpineNet)

                    bulletSpineNet.position = this.bulletSpineNetParent.convertToNodeSpaceAR(wordPos)
                    let bulletNetComp = bulletSpineNet.getComponent(BulletSpineNet);
                    bulletNetComp.createBulletNetAni(index,player)
                }
            }
        }
    }
    
    createSKillBullet(player:Player,path:string,id:number,pos?:cc.Vec2):Promise<any>{
        return new Promise<any>((resolve) => {
            let type = player.getBatteryType();
            let posId = player.getBatteryPosId();
            let buttle = null;
            if(type == GameDefine.EBatteryType.BIT){
                buttle = this.bitBulletArray[posId] || undefined;
            }else{
                buttle = this.laserBulletArray[posId] || undefined;
            }
            if(buttle){
                if(buttle.testLife()){
                    buttle.resetBitBullet();
                    if(buttle.node.parent != this.node){
                        buttle.node.removeFromParent();
                        this.node.addChild(buttle.node);
                    }
                    buttle.node.setPosition(pos ? pos : new cc.Vec2(0,0));
                    if( posId > 1 ){
                        buttle.node.angle = -180;
                    }
                    buttle.node.active = true;
                    buttle.attackNum = GameDefine.ESkillButtleState.STANDBY;
                    buttle.setOrdinalId(id);
                    resolve(buttle);
                    return;
                }
            }
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", path, function(res:cc.Prefab){
                if (cc.isValid(this.node)) {
                    let node = cc.instantiate(res);
                    this.node.addChild(node);
                    // node.active = pos ? true : false;
                    node.setPosition(pos ? pos : new cc.Vec2(0,0));
                    if(type == GameDefine.EBatteryType.BIT){
                        buttle =  node.getComponent(BitBullet);
                        this.bitBulletArray[posId] = buttle;
                    }else{
                        buttle = node.getComponent(LaserBullet);
                        this.laserBulletArray[posId] = buttle;
                    }
                    buttle.attackNum = GameDefine.ESkillButtleState.STANDBY;
                    buttle.setOrdinalId(id);
                    
                    if( posId > 1 ){
                        node.angle = -180;
                    }
                    resolve(buttle);
                }
            }.bind(this));
        })
    }

    //子弹更新函数
    updateBullet(dt?: number): void {
        /**普通子弹碰撞 */
        for (let i = 0; i < this.commonBulletArray.length; i++) {
            let bullet:any = this.commonBulletArray[i];
            bullet.updateFrame(dt);
            if (bullet.updateLockAngle()) {
               i--; 
            }else{
                let fish: any = NormalFishManager.getInstance().getFishByOrdinal(bullet.getLockFishId());
                if (!fish || !fish.getFishIsLive()) { //锁定鱼不见了或者死了
                    bullet.setLockFishId(0);
                }
                
                if (bullet.getLockFishId() == 0) { //普通碰撞
                    if(this.traverseFishByOther(bullet)){
                        i--;
                    } 
                } else {
                    //因为锁定状态下，鱼和子弹相交始终都是锁定一点，不需要考虑 身体其他部位进行碰撞效果
                    let fishPos = fish.getLockPos();
                    if (fishPos) {
                        let bulletPos = bullet.node.getPosition();
                        let circleLen = MathUtil.dist(fishPos, bulletPos);
                        if (circleLen <= bullet.getFLightLine().speed) {
                            bullet.onCollisionEnter(fish, bullet);
                            i--;
                        }
                    }
                }
            }
        }

        /**横扫末日子弹碰撞 */
        for (let i = 0; i < this.sweepEndBulletArray.length; i++) {
            let sweepEndBullt = this.sweepEndBulletArray[i];
            sweepEndBullt.updateFrame(dt);
            if (sweepEndBullt.getBulletIsLive()) {
                if (this.traverseFishByOther(sweepEndBullt)) {
                    i--;
                }

                sweepEndBullt.onCollisionFight();
            }
        }

        /**钻头子弹碰撞 */
        for (let i = 0; i < this.bitBulletArray.length; i++) {
            let bitBullet = this.bitBulletArray[i]
            if (bitBullet) {
                if(bitBullet.isRun){
                    bitBullet.updateFrame(dt);
                }
    
                if(bitBullet.isCollision){
                    this.traverseFishByOther(bitBullet);

                    bitBullet.onCollisionFight();
                }
            }
        }
    }


     //其他浏览器可以支持 for of
     private traverseFishByOther(bullet: any) {
        if(!bullet.getFLightLine()){
            return false;
        }
        let bulletPos = bullet.node.getPosition(); //子弹实时位置
        let fishMap = NormalFishManager.getInstance().getFishMap();
        for (var key in fishMap) { // 遍历Map
            let fish = fishMap[key];
            if (fish.getFishIsLive() && fish.getSpineIsLoaded()) {

                /**鱼水平节点碰撞 */
                let worldHboneColliderPos = fish.getWorldHBoneColliderPos();
                /**鱼垂直节点碰撞 */
                let worldVBoneColliderPos = fish.getWorldVBoneColliderPos();
                if (worldHboneColliderPos.length > 1 || worldVBoneColliderPos.length > 1) { //至少两个点才能画线
                    if (worldHboneColliderPos.length > 1) {
                        let startPos = worldHboneColliderPos[0];
                        let endPos = worldHboneColliderPos[0];
        
                        for (let index = 1; index < worldHboneColliderPos.length; index++) {
                            endPos = worldHboneColliderPos[index];
                            /**子弹鱼线距离小于子弹帧速度 */
                            if (cc.Intersection.pointLineDistance(bulletPos, startPos,endPos,true) <= bullet.getFLightLine().speed) { 
                                bullet.onCollisionEnter(fish, bullet);
                                return true;
                            }else{
                                startPos = worldHboneColliderPos[index];
                            }
                        } 
                    }
                    
                    if (worldVBoneColliderPos.length > 1) {
                        let startPos = worldVBoneColliderPos[0];
                        let endPos = worldVBoneColliderPos[0];
    
                        for (let index = 1; index < worldVBoneColliderPos.length; index++) {
                            endPos = worldVBoneColliderPos[index];
                            
                            /**子弹鱼线距离小于子弹帧速度 */
                            if (cc.Intersection.pointLineDistance(bulletPos, startPos,endPos,true) <= bullet.getFLightLine().speed) { 
                                bullet.onCollisionEnter(fish, bullet);
                                return true;
                            } 
                            else{
                                startPos = worldVBoneColliderPos[index];
                            }
                        } 
                    }
                }else{
                    /**鱼配置表碰撞 */
                    let worldColliderPos = fish.getWorldColliderPos();
                    let radius = fish.getFishRadius();
                    for (let index = 0; index < worldColliderPos.length; index++) {
                        let fishPos = worldColliderPos[index];
                        if (MathUtil.dist(bulletPos,fishPos) <= Math.max(radius[0],radius[1])) {
                            //横轴线是否与子弹相交
                            var h_startPos = cc.v2(fishPos.x + radius[0] * 0.5, fishPos.y);
                            var h_endPos = cc.v2(fishPos.x - radius[0] * 0.5, fishPos.y)

                            if (cc.Intersection.pointLineDistance(bulletPos, h_startPos,h_endPos,true) <= bullet.getFLightLine().speed) { 
                                bullet.onCollisionEnter(fish, bullet);
                                return true;
                            } 
                            else{
                                var v_startPos = cc.v2(fishPos.x, fishPos.y + radius[1] * 0.5);
                                var v_endPos = cc.v2(fishPos.x, fishPos.y - radius[1] * 0.5);
                                if (cc.Intersection.pointLineDistance(bulletPos, v_startPos,v_endPos,true) <= bullet.getFLightLine().speed) { 
                                    bullet.onCollisionEnter(fish, bullet);
                                    return true;
                                } 
                            }
                        }
                    }
                }
            }
        }

        return false;
    }

    removeBullet(bullet:any){
        for (let i = 0; i < this.commonBulletArray.length; i++) {
            if (this.commonBulletArray[i].node == bullet) {
                this.commonBulletArray.splice(i, 1);
                break
            }
        }

        for (let i = 0; i < this.sweepEndBulletArray.length; i++) {
            if (this.sweepEndBulletArray[i].node == bullet) {
                this.sweepEndBulletArray.splice(i, 1);
                break
            }
        }
    }

    removeBulletById(bulletId:number,playerId:number){
        for (let i = 0; i < this.commonBulletArray.length; i++) {
            if (this.commonBulletArray[i].getBulletId() == bulletId &&
                this.commonBulletArray[i].getPlayerId() == playerId) {
                PoolManager.getInstance().putNode(this.commonBulletArray[i].node);
                this.commonBulletArray.splice(i, 1);
                break
            }
        }
    }

    removeBitBullt(posId: number): void {
        if (this.bitBulletArray[posId]) {
            this.bitBulletArray[posId].node?.destroy();
            this.bitBulletArray[posId] = null;
        }
        if (this.laserBulletArray[posId]) {
            this.laserBulletArray[posId].node?.destroy();
            this.laserBulletArray[posId] = null;
        }
    }

    clearAllBullet(): void {
        for (let i = 0; i < this.commonBulletArray.length; i++) {
            PoolManager.getInstance().putNode(this.commonBulletArray[i].node);
        }
        for (let i = 0; i < this.sweepEndBulletArray.length; i++) {
            PoolManager.getInstance().putNode(this.sweepEndBulletArray[i].node);
        }
        this.sweepEndBulletArray.length = 0;
        this.commonBulletArray.length = 0;

        /**玩家发射子弹数清理 */
        let playerArray = GameScene.getInstance().getPlayerArray();
        for (let index = 0; index < playerArray.length; index++) {
            playerArray[index].setbulletMaxNum(0)
        }

        

        
    }

    clearnEff(): void {
        console.log("断线清除所有技能鱼特效================")
        // this.node.removeAllChildren()
        this.clearnAllBet()
        this.bulletPrefab && PoolManager.getInstance().clearPool(this.bulletPrefab.name);
        this.bulletPaoPrefab && PoolManager.getInstance().clearPool(this.bulletPaoPrefab.name);
        this.bulletNetPrefab && PoolManager.getInstance().clearPool(this.bulletNetPrefab.name);
        this.bulletSpineNetPrefab && PoolManager.getInstance().clearPool(this.bulletSpineNetPrefab.name);
        this.sweepEndBulletPrefab && PoolManager.getInstance().clearPool(this.sweepEndBulletPrefab.name);
        
    }

    getShootBulletArray(): any[] {
        return this.commonBulletArray;
    }

    getShootBitBulletArray(): BitBullet[] {
        return this.bitBulletArray;
    }

    clearnAllBet(){
        for (let index = 0; index < this.bitBulletArray.length; index++) {
            let element = this.bitBulletArray[index];
            if (element) {
                // element.node.removeAllChildren()
                element.node?.destroy();
                this.bitBulletArray[index] = null;
            }
        }
    }

    getShootLaserBulletArray(): LaserBullet[] {
        return this.laserBulletArray;
    }

    getShootSweepEndBulletArray(): SweepEndBullet[] {
        return this.sweepEndBulletArray;
    }
}

