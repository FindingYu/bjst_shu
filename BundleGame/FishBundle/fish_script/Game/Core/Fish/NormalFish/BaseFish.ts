import GlobalCsvData, { EFishType } from "../../../../Data/GlobalCsvDatafish";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import { BUNDLE_GAME, BUNDLE_HALL_LAYER, PLAYER_INFO_ITEM, RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { IFish, IFishInfo, IFishPath, IFishPointPath } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import { MapManager } from "../../../Map/MapManager";
import ShakeAction from "../../../Map/ShakeAction";
import FishPathManager from "../../../Resource/FishPathManager";
import { BatteryManager } from "../../Battery/BatteryManager";
import { NormalFishManager } from "../NormalFishManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import PoolManager from "../../../../Manager/PoolManager";
import GlobalUserData from "../../../../Data/GlobalUserData";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import { GAME_MSG_TYPE } from "../../../../Config/MessageType";

const { ccclass, property } = cc._decorator;
@ccclass()
export default class BaseFish extends cc.Component implements IFish {

    /*** 检测空白区域点击碰撞盒 */
    protected collider: cc.PolygonCollider = null;
    /** 是否游走*/
    protected isRun: boolean = false;
    /** 起始位置*/
    /**贝塞尔曲线相关 */
    protected oriPosition: cc.Vec3 = null;
    /** 鱼动画速率播放数组*/
    protected animSpeedArray: any[] = [];
    /**全部路径点数组 */
    protected pathAllPoints: cc.Vec3[] = [];
    /**鱼出生时间 */
    protected birthTime: number = 0;
    /**鱼原始出生时间 */
    protected createTime: number = 0;
    /**鱼的历史冰冻时间 */
    protected historyTime: number = 0;
    /**当前所在的路径数组中的索引 */
    protected curSwinIndex = 0;
    /**鱼是否被捕获 */
    protected fishIsGetPlayer: boolean = false;
    /**鱼的倍率 */
    protected fishPay: number = 1;
    /**鱼的拥有者 */
    protected owner: any = null;
    /**是否被锁定 */
    protected isLocked: boolean = false;
    /**是否被我锁定 */
    protected isLockedBySelf: boolean = false;
    /**鱼的编号 */
    protected fishOrdinal: number = -1;
    /**鱼的类型 */
    protected fishType: number = 0;
    /**鱼的资源id */
    protected fishResId: number = null;
    /**鱼是否还活着 */
    protected isLive: boolean = false;
    /**鱼的宽高 */
    protected fishRadius: any[] = [];
    /**鱼的锁定中心坐标 */
    protected lockMiddle: cc.Vec3 = cc.v3(0,0);
    /**鱼的圆碰撞偏移 */
    protected colliderOffset: cc.Vec3[] = [];
     /**鱼的锁定点 */
     protected lockPos: cc.Vec3 = null;
    /**鱼的显示层级 */
    protected zIndex: number = 0;
    /**死鱼震屏 */
    protected deadShake: number = 0;
     /**鱼的击退距离 */
     protected deadMove: number = 0;
    /**鱼的击退时间 */
    protected deadMoveTime: number = 0;
    /**死亡加速 */
    protected deadSpeed: number = 0;
    /**加速度倍数 */
    protected fastSpeed: number = 0;
    /**逻辑值 */
    protected addIdx: number = 0;
    /**鱼spine */
    protected spineIsLoaded: boolean = false;
    /**冰冻时长 */
    protected frozenTime: number = 0;
    /**击杀鱼的武器 */
    protected weaponType: number = -1;
    /**是否显示阴影 */
    protected shadow: number = 1;
    /**鱼缩放 */
    protected resScale: number = 100;
    /**动作加速 */
    protected curTimeScale = 1;
    /**鱼游走动画 */
    protected curSwimAniName = ""
    /**鱼信息 */
    protected fishInfo: IFishInfo = null;


    ///////////////////////////////////////////////////////////////////////
    //解析节点
    ///////////////////////////////////////////////////////////////////////
    /*** 组合鱼父节点 */
    protected swimNode: cc.Node = null;
    /**影子节点 */
    protected swimShadowNode : cc.Node = null;
    /**鱼的特效 */
    protected fishEffect: cc.Node = null;
    /**鱼的特效 */
    protected fishEffect1: cc.Node = null;
    /**鱼游动节点*/
    protected spineSwim: sp.Skeleton = null;
    /**鱼阴影节点*/
    protected spineShadow: sp.Skeleton = null;
   

    ///////////////////////////////////////////////////////////////////////
    ///////////////////////////////////////////////////////////////////////
    /**精灵漩涡*/
    protected spiritNode: cc.Node = null;
    /*** 组合鱼节点 */
    protected combinatNode: cc.Node = null;
    /** 道具鱼 */
    protected propBreakNode: cc.Node = null;
    /**悬挂食物*/
    protected craneFoodNode: cc.Node = null;
    /**财神倍率 */
    protected godOfWealthNode: cc.Node = null;
    protected craneFoodScale:number = 0;
    protected craneFoodNodeRoot:cc.Node = null

    //骨骼点数据
    protected middleBoneNode:any = null
    protected foodBoneNode:any = null

    protected hBoneNode:any[] = null
    protected vBoneNode:any[] = null
    protected playFishStruggleTimer:any = null

    //新手引导
    protected guidanceLockStopIime:number = 0 //暂停运动时间
    protected guidanceFrozenStopIime:number = 0 //暂停运动时间
    protected guidanceLockHitCount:number = 0 //锁定攻击次数

    //定时发送鱼类型
    protected fishTypeTimer:any = null;

    //子弹倍数
    protected multi:number = 0;

    onLoad() {
        this.fishRadius = [0, 0];
    }

    onDestroy() {
        this.fishTypeTimer && clearInterval(this.fishTypeTimer)
    }

    //初始化鱼数据
    public initFishData(): void {
        this.setFishOrdinal(-1);
        this.setFishType(-1);
        this.setFishIsLive(false);
        this.setFishOwner(null);
        this.setFishIsLocked(false);
        this.setFishIsGetByPlayer(false);
        this.setFishPay(0);
        this.setHistoryTime(0);
        this.node.setPosition(-100,-100);
        this.node.angle = 0;
        // this.node.scaleX = 1;//道具鱼掉落没有显示查到是这个节点的缩放都是0，暂时只改道具鱼节点不大改
        // this.node.scaleY = 1;
        this.animSpeedArray = [];
        this.pathAllPoints = [];
        this.birthTime = 0;
        this.historyTime = 0;
        this.createTime = 0;
        this.curSwinIndex = 0;
        this.fastSpeed = 0;
        this.oriPosition = null;
        this.addIdx = 0;
        this.frozenTime = 0;
        this.weaponType = -1;
        this.spineIsLoaded = false;
        this.curTimeScale = 1;
        this.curSwimAniName = ""
        this.fishInfo = null;
        this.zIndex = 0;
        this.deadMoveTime = 0; 
        this.deadSpeed = 0; 
        this.deadMove = 0;
        this.shadow = 1;
        this.resScale = 100;
        this.deadShake = 0;
        this.guidanceLockStopIime = 0;
        this.guidanceFrozenStopIime = 0;
        this.lockPos = null
        this.hBoneNode = []
        this.vBoneNode = []
        this.craneFoodNode = null;
        this.combinatNode = null;
        this.propBreakNode = null;
        this.spiritNode = null;
        this.godOfWealthNode = null;
        this.swimShadowNode = null;
        this.spineShadow = null;
        this.swimNode = null;
        this.spineSwim = null;
    }

    getSpineSwim():sp.Skeleton{
        return this.spineSwim;
    }

    getSpineShadow():sp.Skeleton{
        return this.spineShadow;
    }

    getGodOfWealthNode():cc.Node{
        return this.godOfWealthNode;
    }

    //清理所有状态
    clearAllStatus(){
        if (cc.isValid(this.craneFoodNode)) {
            PoolManager.getInstance().putNode(this.craneFoodNode);
        }

        this.fishTypeTimer && clearInterval(this.fishTypeTimer)
    }

    /** 解析鱼线 创建是异步 创建完成前播放死亡出问题*/
    analysisPathAllPoints(fishInfo: IFishInfo){
        let pathId = fishInfo.pathId;
        let cacheFishPointPath = FishPathManager.getInstance().getPathPointInMap(pathId);
        if (cacheFishPointPath != undefined) {
            // console.log(`############缓存中有鱼线${pathId}坐标################`)
            this.pathAllPoints = cacheFishPointPath.pathAllPoints
            this.animSpeedArray = cacheFishPointPath.animSpeedArray
        } else {
            // console.log(`============缓存没有有鱼线${pathId}坐标===============`)
            let fishPathObj: IFishPath = null;
            let fishPointPath: IFishPointPath = null;
            if (fishInfo.route != null && fishInfo.route != "") {  //召唤鱼是服务器下发鱼线
                fishPathObj = FishPathManager.getInstance().parseCustomPath(fishInfo);
                if (fishPathObj == null) return;
                fishPointPath = FishPathManager.getInstance().generatePathPoints(pathId, fishPathObj.pathArray, false);
            } else {
                fishPathObj = FishPathManager.getInstance().getPathInfoById(pathId);
                if (fishPathObj == null) return;
                fishPointPath = FishPathManager.getInstance().generatePathPoints(pathId, fishPathObj.pathArray);
            }
            this.pathAllPoints = fishPointPath.pathAllPoints;
            this.animSpeedArray = fishPointPath.animSpeedArray;
        }
    }

    /** 赋值鱼配置信息*/
    assignmentFishInfo(fishInfo: IFishInfo){
        this.fishInfo = fishInfo;
        let fishConfig = GlobalCsvData.getInstance().getFishInfoById(fishInfo.type);   //暂时写4做测试
        //设置鱼信息 
        this.zIndex = fishConfig.showLayer;
        this.shadow = fishConfig.shadow
        this.resScale = fishConfig.resScale
        this.deadMoveTime = fishConfig.deadMoveTime;
        this.deadSpeed = fishConfig.deadSpeed;
        this.deadMove = fishConfig.deadMoveDistance;
        this.setFishOrdinal(fishInfo.id);
        this.setFishType(fishInfo.type);
        this.setFishIsLive(true);
        this.setFishPay(fishConfig.ratioMax);
        this.fishRadius = [fishConfig.radius[0], fishConfig.radius[1]];
        this.lockMiddle = fishConfig.lockMiddle
        if (fishConfig.colliderOffset ) {
            this.colliderOffset.push(fishConfig.colliderOffset);
        }
        this.collider = this.node.getComponent(cc.PolygonCollider);
        this.collider.points = fishConfig.colliderPoints
        this.deadShake = fishConfig.deadShake;

        this.notifyFishType()
    }

    /**父类 主要初始化鱼的信息和解析鱼线*/
    createFish(fishInfo: IFishInfo,immediately:boolean = false, combinatNode?:cc.Node,callback?:Function) {
        this.initFishData()
        this.analysisPathAllPoints(fishInfo)
        this.assignmentFishInfo(fishInfo)
    }

    /**通知玩家 鱼类型 做AI逻辑 */
    notifyFishType(){
        let fishConfig = GlobalCsvData.getInstance().getFishInfoById(this.fishInfo.type)
        if(fishConfig && fishConfig.fishType >= EFishType.SKILL_FISH){
            this.fishTypeTimer = setInterval(() => {
                EventDispatcher.notify(GAME_MSG_TYPE.EVENT_BOSSFISH_TYPE, {fishType:fishConfig.fishType});
            },MathUtil.GetRandomNum(5000,10000));
        }
    }

    /**计算两点 端点垂线上固定距离坐标 */
    getRectPoint(src:cc.Vec3,dest:cc.Vec3,radius:any): cc.Vec2[] {
        let rectPoint:cc.Vec2[] = []
        let k = MathUtil.getSlope(dest, src);
        if (k) {
            let angle = Math.atan(k) * 180 / Math.PI;

            let deg = angle*Math.PI / 180
            let x_add = Math.sin(deg)*radius
            let y_add = Math.cos(deg)*radius
    
            rectPoint.push(cc.v2(src.x - x_add,src.y + y_add))
            rectPoint.push(cc.v2(src.x + x_add,src.y - y_add))
    
            rectPoint.push(cc.v2(dest.x + x_add,dest.y - y_add))
            rectPoint.push(cc.v2(dest.x - x_add,dest.y + y_add))
        }

        return rectPoint;
    }

    /*********** * child class must impl function *********/
    //创建鱼游动
    createFishSwim(fishInfo: IFishInfo,immediately:boolean = false): void {
        if (immediately) {
            this.createTime = Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) //客户端本地缓存鱼就是当前时间
        }else{
            this.createTime = fishInfo.birthTime; //记录原始出生时间
        }

        if (fishInfo.deadTime && fishInfo.deadTime > 0) { //死亡了还创建 功能鱼恢复对局情况
            this.curSwinIndex = parseInt(((fishInfo.deadTime - fishInfo.birthTime - fishInfo.history_frozen) / (1000 / (60*60/60))).toString());
            if (!this.achieveCurSwinIndex()) {
                return
            }
        }else{
            this.setHistoryTime(fishInfo.history_frozen);
            this.setBirthTime(Number(this.createTime) + Number(this.historyTime)); //很早出生 被冰冻耽误了
            this.curSwinIndex = parseInt(this.getExistTime().toString());
            if (!this.achieveCurSwinIndex()) {
                return
            }
        }
        
        if(this.getFishResId() == GameDefine.FISHID.RICH_TREE){
            this.node.scaleY = this.resScale/100;
        }else{
            //如果鱼是从左至右的 需要镜像Y轴
            if (this.pathAllPoints[this.pathAllPoints.length - 1].x > this.pathAllPoints[0].x) {
                this.node.scaleY = -this.resScale/100;
            } else {
                this.node.scaleY = this.resScale/100;
            }
        }

        this.node.zIndex = this.zIndex;
        this.run()
    }
    
    achieveCurSwinIndex(): boolean{
        if (this.curSwinIndex > this.pathAllPoints.length - 1) { //鱼生存点超出鱼线
            this.playDeathAnimation()
            return false
        }
        
        if (this.curSwinIndex < 0) { //鱼还不在鱼线上
            this.curSwinIndex = 0;
        }
        this.curSwimAniName = this.animSpeedArray[this.curSwinIndex].name;
        this.curTimeScale = this.animSpeedArray[this.curSwinIndex].speed
        this.setFishPosAndAngle();

        return true
    }

    /**添加道具 */
    async addcraneTools(zIndex:number){
        if(cc.isValid(this.node.getChildByName("FoodFishItem")) ){
            this.node.getChildByName("FoodFishItem").destroy()
        }

        if (this.fishInfo.foodId) {
            this.craneFoodNode = PoolManager.getInstance().getNode(NormalFishManager.getInstance().foodFishNodePrefab)
            this.node.addChild(this.craneFoodNode,zIndex)
            this.craneFoodNode.active = false
            this.craneFoodNode.angle = 0
            this.craneFoodScale = this.craneFoodNode.scaleX
            this.craneFoodNode.setScale(this.craneFoodScale, this.craneFoodScale, this.craneFoodScale);

            let path = RES_PATH.ITEM_ICO_PATH + "icon_" + this.fishInfo.foodId;

            window["AssetsUtil"].loadBundleImg("FishBundle", path, null, function(res: cc.SpriteFrame){
                if (cc.isValid(this.node) && this.isLive) {
                    this.craneFoodNode.getChildByName("itemIco").getComponent(cc.Sprite).spriteFrame = res;
                }
            }.bind(this));
            // 延迟
            await new Promise(res => {
                this.scheduleOnce(res, 0);
            })

            if(this.foodBoneNode){
                let startBoneWorldPos = this.craneFoodNodeRoot.convertToWorldSpaceAR(cc.v3(this.foodBoneNode.worldX, this.foodBoneNode.worldY));
                let startBoneNodePos = this.node.convertToNodeSpaceAR(startBoneWorldPos);
                this.craneFoodNode.position = cc.v3(startBoneNodePos.x, startBoneNodePos.y)
            }else{
                if (this.lockMiddle) {
                    this.craneFoodNode.position = cc.v3(cc.v3(this.lockMiddle.x, this.lockMiddle.y))
                }else{
                    if (this.middleBoneNode && this.swimNode) {
                        let middleBoneWorldPos = this.swimNode.convertToWorldSpaceAR(cc.v3(this.middleBoneNode.worldX, this.middleBoneNode.worldY));
                        let middleBoneNodePos = this.node.convertToNodeSpaceAR(middleBoneWorldPos)
                        this.craneFoodNode.position = cc.v3(middleBoneNodePos.x, middleBoneNodePos.y)
                    }
                }
            }
        }
    }

    run() {
        if (this.spineIsLoaded) {
            this.playFishSwim(true);
        }
    }

    //播放击中动画
    public playHitAmin(action?: boolean) {

    }

    //接口更新鱼函数,
    public updateFish(dt?: number): void {
        //如果是鱼阵的鱼不需要改变自身的位置 深渊屠魔播放完死亡动画加速离场
        if (this.isRun) {
            this.setFishPosition();
        }

        if (this.fishInfo.deadTime && this.fishInfo.deadTime > 0) return //已经死了 功能鱼
        
        // if (this.frozenTime > 0) {
        //     this.frozenTime -= dt;
        //     if (this.frozenTime - dt <= 0) {
                // this.playFishSwim(true);
        //     }
        // }   

        //检测锁定
        this.checkLockAnimation();
    }

    //设置鱼冰冻时间
    public setFishFrozen(dt: number) {
        this.frozenTime = dt;
        this.playFishSwim(false);

        let history: number = Number(this.historyTime) + Number(dt * 1000);
        this.setBirthTime(Number(this.createTime) + Number(history));
    }

    //播放鱼游动动画l
    public playFishSwim(play: boolean) {
        this.isRun = play;
    }

    /**第一次初始化鱼的角度 不然会角度不对*/
    public setFishPosAndAngle(): boolean {
        if (this.curSwinIndex > this.pathAllPoints.length - 1 - 60/60 )
        {
            return false;
        } 

        if(this.fishInfo.guidance){ //新手引导鱼 被冰冻了 
            return true;
        }

        let nodePos = this.pathAllPoints[this.curSwinIndex];
        let translatePos = this.setFishTranslatePosition(nodePos)
        this.node.setPosition(translatePos);
        let mixPos = null
        if (this.oriPosition) {
            mixPos = cc.v3(translatePos.x - this.oriPosition.x, translatePos.y - this.oriPosition.y);
        }else{
            let nextPosition = this.setFishTranslatePosition(this.pathAllPoints[this.curSwinIndex + 60/60]);
            mixPos = cc.v3(nextPosition.x - translatePos.x, nextPosition.y - translatePos.y);
        }
        this.oriPosition = cc.v3(this.node.position);

        if(this.getFishResId() == GameDefine.FISHID.RICH_TREE){
            this.node.angle = 0;
            return true;
        }

        if (mixPos.x == 0 && mixPos.y == 0) { //同一点
            this.node.angle = this.node.angle;
        } else {
            this.node.angle = this.getAngle(mixPos);
        }
        return true;
    }

    //每帧更新鱼位置
    protected setFishPosition(): boolean {
        this.addIdx += this.fastSpeed * 60/60;
        let nextSwinIndex = parseInt(this.getExistTime().toString()) + this.addIdx
        if (nextSwinIndex <= this.curSwinIndex) return false
        this.curSwinIndex = nextSwinIndex;
        if (this.curSwinIndex > this.pathAllPoints.length - 1) {
            this.playDeathAnimation();
            return false;
        }

        this.setFishPosAndAngle()

        return true;
    }

    //设置鱼转化以后的位置
    //根据玩家所处位置转化
    protected setFishTranslatePosition(pos: cc.Vec3): cc.Vec3 {
        if (GameScene.getInstance().getPlayerSelf()?.getPlayerPosId() > 1) {
            pos = cc.v3(pos.x, cc.view.getDesignResolutionSize().height - pos.y);
        }
        return pos;
    }

    //检测锁定动画
    protected checkLockAnimation(): void {
        if (this.getFishIsLocked()) { 
            // console.log("#########算位置#########",this.fishType)
            this.getCalculationLockPos()

            if (this.getFishIsLockedBySelf()) {
                let player = GameScene.getInstance().getPlayerSelf();
                let batteryPosId = player.getBatteryPosId();
                let batteryPos = BatteryManager.getInstance().getBatteryPosByType(batteryPosId);
                let firHeight = BatteryManager.getInstance().getBatteryFirHeightByType(batteryPosId);
                if (this.lockPos && MathUtil.dist(this.lockPos, batteryPos) > firHeight) {
                    //更新锁定坐标
                    player?.setLockShootPos(this.lockPos)
                    NormalFishManager.getInstance().updateLockAnimation(this.lockPos); 
                }else{
                    NormalFishManager.getInstance().resetLockFish();  //被锁定的鱼游出频幕重新检测锁定鱼
                }
            }
        }
    }

    //播放鱼死亡动画
    public playDeathAnimation(repelPos?: cc.Vec2): void {
        this.setDeadState()
    }

    /**设置死亡状态 */
    public setDeadState(){
        this.isRun = false
        this.setFishIsLive(false);
        if (this.getFishIsLocked()) { //被锁定
            this.setFishIsLocked(false)
            if (this.getFishIsLockedBySelf()) {
                NormalFishManager.getInstance().resetLockFish();
            }
        }
    }

    //设置鱼假性死亡 不参与碰撞 冰冻 移动 就停止不动 （打死功能鱼）
    public setFishPseudoDead(hideShadow: boolean = false,deadTime: any){
        this.fishInfo.deadTime = deadTime //死了记录当前死亡时间
        this.setDeadState()
    }

    //播放打死鱼动画
    public playKilledAnimation(repelPos?: cc.Vec2): void {
        this.playDeadEffect();
        if (this.owner && this.owner.getIsPlayerSelf()) { //抖动
            if (this.deadShake == 1 ) {
                MapManager.getInstance().node.getComponent(ShakeAction).startShake1()
            }else if (this.deadShake == 2) {
                MapManager.getInstance().node.getComponent(ShakeAction).startShake2()
            }else if (this.deadShake == 3) {
                MapManager.getInstance().node.getComponent(ShakeAction).startShake3()
            }
            let type = GlobalCsvData.getInstance().getFishInfoById(this.fishType)?.fishType;
            if( type == EFishType.REWARD_BOSS || type == EFishType.ROOM_BOSS){
                if (window.navigator.vibrate) {
                    // 实现震动的方式
                    navigator.vibrate(200); // 振动200ms
                  }
            }
        }
    }

    /**鱼挣扎效果 */
    public playFishStruggle(){
    }

    /**鱼动作恢复 */
    public playFishRecovery(){
    }

    /**播放死鱼音效 */
    playDeadEffect(){
        let deathEffect = GlobalCsvData.getInstance().getFishInfoById(this.fishType)?.deathEffect;
        if( deathEffect == 2 || deathEffect == 3 ){
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_actfinish,true);
        }
    }

    //发送鱼死亡通知
    public notifyFishDeadEvent() {
        // console.log("发送鱼死亡通知")
        NormalFishManager.getInstance().fishDeathRemove(this)
    }

    //圆圈范围内碰撞鱼
    skillFishColliderCircle(circle: {position: cc.Vec2, radius: number}){
        if (this.collider.points.length > 0) {
            return cc.Intersection.polygonCircle(this.collider.world.points, circle)
        }else{
            let boneNode:any[] = [] 
            if (this.hBoneNode.length > 0) {
                boneNode = this.hBoneNode
            }else if (this.vBoneNode.length > 0) {
                boneNode = this.vBoneNode
            }
            if (boneNode.length > 0 ) {
                let startBone = boneNode[0];
                if(this.swimNode){
                    let startPos = this.swimNode.convertToWorldSpaceAR(cc.v3(startBone.worldX, startBone.worldY));
                
                    for (let index = 1; index < boneNode.length; index++) {
                        let midBone = boneNode[index];
                        let midPos = this.swimNode.convertToWorldSpaceAR(cc.v3(midBone.worldX, midBone.worldY));

                        let rectPoinit = this.getRectPoint(startPos,midPos, this.getFishRadius()[1] / 2)
                        if (rectPoinit.length == 4) {
                            if (cc.Intersection.polygonCircle(rectPoinit, circle)) {
                                return true
                            } 
                        }
                        startPos = midPos
                    }
                }
            }
            
            return false
        }
    }

    //圆圈范围内碰撞鱼
    skillFishColliderPolygon(bRange:cc.Vec2[]){
        if (this.collider.points.length > 0) {
            return cc.Intersection.polygonPolygon(this.collider.world.points,bRange)
        }else{
            let boneNode:any[] = [] 
            if (this.hBoneNode.length > 0) {
                boneNode = this.hBoneNode
            }else if (this.vBoneNode.length > 0) {
                boneNode = this.vBoneNode
            }
            if (boneNode.length > 0 ) {
                let startBone = boneNode[0];
                if(this.swimNode){
                    let startPos = this.swimNode.convertToWorldSpaceAR(cc.v3(startBone.worldX, startBone.worldY));
                
                    for (let index = 1; index < boneNode.length; index++) {
                        let midBone = boneNode[index];
                        let midPos = this.swimNode.convertToWorldSpaceAR(cc.v3(midBone.worldX, midBone.worldY));

                        let rectPoinit = this.getRectPoint(startPos,midPos,this.getFishRadius()[1] / 2)
                        if (rectPoinit.length == 4) {
                            if (cc.Intersection.polygonPolygon(rectPoinit,bRange)) {
                                return true
                            } 
                        }
                        startPos = midPos
                    }
                }
            }
            
            return false
        }
    }

    /**触摸到鱼 */
    touchClickFish(location:any){
        if (this.collider.points.length > 0) {
            return cc.Intersection.pointInPolygon(location, this.collider.world.points)
        }else{
            let boneNode:any[] = [] 
            if (this.hBoneNode.length > 0) {
                boneNode = this.hBoneNode
            }else if (this.vBoneNode.length > 0) {
                boneNode = this.vBoneNode
            }
            if (boneNode.length > 0 ) {
                let startBone = boneNode[0];
                if(this.swimNode){
                    let startPos = this.swimNode.convertToWorldSpaceAR(cc.v3(startBone.worldX, startBone.worldY));
                
                    for (let index = 1; index < boneNode.length; index++) {
                        let midBone = boneNode[index];
                        let midPos = this.swimNode.convertToWorldSpaceAR(cc.v3(midBone.worldX, midBone.worldY));

                        let rectPoinit = this.getRectPoint(startPos,midPos,this.getFishRadius()[1] / 2)
                        if (rectPoinit.length == 4) {
                            if (cc.Intersection.pointInPolygon(location, rectPoinit)) {
                                return true
                            } 
                        }
                        startPos = midPos
                    }
                }
            }
            
            return false
        }
    }

    //触摸鱼回调
    touchEventChoose(event: cc.Event.EventTouch): boolean {
        if (!GameScene.getInstance().getPlayerSelf()?.getPlayerIsProHit()) return; //不允许开炮
        if (GameScene.getInstance().getPlayerSelf()?.limitShoot()) return; //限制射击

        let local = event.getLocation();
        let batteryPos = BatteryManager.getInstance().getBatteryPosByType(GameScene.getInstance().getPlayerSelf().getBatteryPosId());
        let firHeight = BatteryManager.getInstance().getBatteryFirHeightByType(GameScene.getInstance().getPlayerSelf().getBatteryPosId());
        let _lockBySelf = this.getFishIsLockedBySelf();
        let _clickFish = this.touchClickFish(local);
        let _lockPos = this.getCalculationLockPos();
        let _dist = this.lockPos?MathUtil.dist(this.lockPos, batteryPos):0;
        // console.log("测试点 触摸鱼回调 _lockBySelf", _lockBySelf);
        // console.log("测试点 触摸鱼回调 _clickFish", _clickFish);
        // console.log("测试点 触摸鱼回调 _lockPos", _lockPos);
        // console.log("测试点 触摸鱼回调 _dist", _dist);
        if (!_lockBySelf && _clickFish && _lockPos && (_dist > firHeight)) {
            this.lockFish()
            GameScene.getInstance().getPlayerSelf()?.setUserSelfLock(true);
            GameScene.getInstance().getPlayerSelf()?.setLastSelfLockOrdinal(this.getFishOrdinal());
            // console.log("测试点 锁定鱼");
            return true
        } 
        
        return false
    }

    //锁定鱼 生成锁定动画
    public lockFish() {
       //  console.log("测试点 2222222222 生成锁定动画");
        this.setFishIsLockedBySelf(true)
        NormalFishManager.getInstance().resetLockFish();
        this.setFishIsLocked(true);

        GameScene.getInstance().getPlayerSelf()?.setLockShootPos(this.lockPos)
        NormalFishManager.getInstance().createLockAnimation(this.lockPos);
        GameScene.getInstance().getPlayerSelf()?.refreshLockData(this.getFishOrdinal(), this.getFishType(), this.getFishPay());
    }

    /**获取水平骨骼点世界坐标 */
    public getWorldHBoneColliderPos(): cc.Vec3[] {
        let worldColliderPos:cc.Vec3[] = []
        for (let index = 0; index < this.hBoneNode.length; index++) {
            let bone = this.hBoneNode[index];
            if(this.swimNode){
                let bonePosWorld = this.swimNode.convertToWorldSpaceAR(cc.v3(bone.worldX, bone.worldY));
                worldColliderPos.push(this.node.parent.convertToNodeSpaceAR(bonePosWorld))
            }
        } 

        return worldColliderPos
    }
    
    /**获取垂直骨骼点世界坐标 */
    public getWorldVBoneColliderPos(): cc.Vec3[] {
        let worldColliderPos:cc.Vec3[] = []

        for (let index = 0; index < this.vBoneNode.length; index++) {
            let bone = this.vBoneNode[index];
            if(this.swimNode){
                let bonePosWorld = this.swimNode.convertToWorldSpaceAR(cc.v3(bone.worldX, bone.worldY));
                worldColliderPos.push(this.node.parent.convertToNodeSpaceAR(bonePosWorld))
            }
        } 

        return worldColliderPos
    }

    /**获取表配置碰撞点世界坐标 */
    public getWorldColliderPos(): cc.Vec3[] {
        let worldColliderPos:cc.Vec3[] = []
        
        for (let index = 0; index < this.colliderOffset.length; index++) {
            let bonePosWorld = this.node.convertToWorldSpaceAR(cc.v3(this.colliderOffset[index].x, this.colliderOffset[index].y))
            worldColliderPos.push(this.node.parent.convertToNodeSpaceAR(bonePosWorld));
        }

        return worldColliderPos
    }
    
    //offset 有些获取坐标需要多些偏移量，例如锁定鱼的过程，子弹有个路程鱼已经不再原来位置了。
    public getlockMiddlePosInScene(): cc.Vec3 {
        if(cc.isValid(this.node) && cc.isValid(this.node.parent)){
            if (this.middleBoneNode && this.swimNode) {
                let middleBoneWorldPos = this.swimNode.convertToWorldSpaceAR(cc.v3(this.middleBoneNode.worldX, this.middleBoneNode.worldY));
                let middleBoneNodePos = this.node.parent.convertToNodeSpaceAR(middleBoneWorldPos)
                if (this.checkIsInScene(middleBoneNodePos)) {
                    return middleBoneNodePos;
                }
            }
    
            if (this.lockMiddle) { //龙碰撞区域没有配置
                let lockMiddleWorldPos = this.node.convertToWorldSpaceAR(cc.v3(this.lockMiddle.x, this.lockMiddle.y));
                let lockMiddleNodeWorld = this.node.parent.convertToNodeSpaceAR(lockMiddleWorldPos);
                if (this.checkIsInScene(lockMiddleNodeWorld)) {
                    return lockMiddleNodeWorld;
                }
            }
        }

        return null;
    }

    public getLockPos(){
        return this.lockPos
    }

    //获取骨骼节点
    public getLockPosByBoneData(): cc.Vec3 {
        let findNodePos: cc.Vec3 = null
        if (Math.abs(MathUtil.getSlope(this.pathAllPoints[0],this.pathAllPoints[this.pathAllPoints.length - 1])) > 1) { //斜率大于1 用上下
            findNodePos = this.getLockPosByBone(this.vBoneNode)
            if (!findNodePos){
                findNodePos = this.getLockPosByBone(this.hBoneNode)
            }
        }else{
            findNodePos = this.getLockPosByBone(this.hBoneNode)
            if (!findNodePos){
                findNodePos = this.getLockPosByBone(this.vBoneNode)
            }
        }
        
        return findNodePos;
    }

    //获取骨骼节点
    public getLockPosByBone(bones:any): cc.Vec3 {
        let midPos = cc.v3(cc.view.getDesignResolutionSize().width/2,cc.view.getDesignResolutionSize().height/2)
        if (this.lockMiddle) {  //龙没配置锁定点
            midPos = this.node.convertToWorldSpaceAR(cc.v3(this.lockMiddle.x, this.lockMiddle.y));
            midPos = this.node.parent.convertToNodeSpaceAR(midPos);
        }

        let findNodePos: cc.Vec3 = null
        
        let distance = 0
        for (let index = 0; index < bones.length; index++) {
            let bone = bones[index];
            let bonePos = this.swimNode.convertToWorldSpaceAR(cc.v3(bone.worldX, bone.worldY));
            bonePos = this.node.parent.convertToNodeSpaceAR(bonePos);
            if (this.checkIsInScene(bonePos)) {
                if (distance == 0) {
                    distance = MathUtil.dist(midPos, bonePos);
                    findNodePos = bonePos 
                }else{
                    let _distance = MathUtil.dist(midPos, bonePos)
                    if (_distance < distance ) {
                        distance = _distance;
                        findNodePos = bonePos 
                    }
                }
            }
        }
        
        return findNodePos;
    }
    //获取相对坐标 并且偏差位移 相对于 FishManager作为父节点
    //offset 有些获取坐标需要多些偏移量，例如锁定鱼的过程，子弹有个路程鱼已经不再原来位置了。
    public getCalculationLockPos(): cc.Vec3 {
        this.lockPos = this.getlockMiddlePosInScene() || this.getLockPosByBoneData()
        return this.lockPos
    }

    fixBoneName(idx: number): string{
        if (idx < 10) {
            return "0" + idx
        }

        return idx.toString()
    }
    
    //检查鱼刚好到屏幕边界
    public checkIsInScene(pos:cc.Vec3): boolean {
        let screenWidth = cc.view.getDesignResolutionSize().height * cc.view.getVisibleSize().width / cc.view.getVisibleSize().height
        let deviationWidth = (cc.view.getDesignResolutionSize().width - screenWidth) / 2
        let boundary = 10 //定义修正范围

        if (pos.x < deviationWidth + boundary || pos.x > cc.view.getDesignResolutionSize().width - deviationWidth - boundary
            || pos.y < boundary || pos.y > cc.view.getVisibleSize().height - boundary) {
            return false;
        } else {
            return true;
        }
    }

    loadSpine(node:cc.Node,resId:number,lastStr:String,callBack:Function){
        let res = NormalFishManager.getInstance().getSpineEffectDataToMap(resId + "" + lastStr);
        if(res){
            node.getComponent(sp.Skeleton).skeletonData = res;
            callBack && callBack();
            return;
        }
        let path = RES_PATH.FISH_EFFECT.replace(/%d/g,resId+"") + lastStr;
        // console.log("测试点 加载spine资源222 ", path);
        window["AssetsUtil"].loadBundleSpine("FishBundle", path, function(asset: sp.SkeletonData){
            if (cc.isValid(this.node)) {
                // console.log(path);
                NormalFishManager.getInstance().setSpineEffectDataToMap(resId + "" + lastStr,asset);
                node.getComponent(sp.Skeleton).skeletonData = asset;
                callBack && callBack();
            }
        }.bind(this));
    }
    /**
     * 线段与鱼的横轴线的交点
     * @param startPos 线段起点
     * @param endPos 线段终点
     * @returns 
     */
    segmentsIntrH(startPos:cc.Vec2,endPos:cc.Vec2):cc.Vec2{
        /**鱼水平节点碰撞 */
        let worldHboneColliderPos = this.getWorldHBoneColliderPos();
        if(worldHboneColliderPos.length > 1){
            for (let index = 0; index < worldHboneColliderPos.length; index++) {
                if(index == worldHboneColliderPos.length - 1){
                    break;
                }
                let h_startPos = cc.v2(worldHboneColliderPos[index]);
                let h_endPos = cc.v2(worldHboneColliderPos[index + 1]);
                let pos1 = MathUtil.segmentsIntr(h_startPos,h_endPos, startPos, endPos);
                if(pos1){
                    return pos1;
                }
            }
        }else{
            let worldColliderPos = this.getWorldColliderPos();
            for (let index = 0; index < worldColliderPos.length; index++) {
                let fishPos = worldColliderPos[index];
                let radius = this.getFishRadius();
                let h_startPos = cc.v2(fishPos.x + radius[0] * 0.5, fishPos.y);
                let h_endPos = cc.v2(fishPos.x - radius[0] * 0.5, fishPos.y);
                let pos1 = MathUtil.segmentsIntr(h_startPos,h_endPos, cc.v2(startPos), cc.v2(endPos));
                return pos1;
            }
        }

        return null;
    }
    /**
     * 线段与鱼的垂直轴线的交点
     * @param startPos 线段起点
     * @param endPos 线段终点
     * @returns 
     */
    segmentsIntrV(startPos:cc.Vec2,endPos:cc.Vec2):cc.Vec2{
        /**鱼垂直节点碰撞 */
        let worldVBoneColliderPos = this.getWorldVBoneColliderPos();
        if(worldVBoneColliderPos.length > 1){
            for (let index = 0; index < worldVBoneColliderPos.length; index++) {
                if(index == worldVBoneColliderPos.length - 1){
                    break;
                }
                let h_startPos = cc.v2(worldVBoneColliderPos[index]);
                let h_endPos = cc.v2(worldVBoneColliderPos[index + 1]);
                let pos1 = MathUtil.segmentsIntr(h_startPos,h_endPos,startPos, endPos);
                if(pos1){
                    return pos1;
                }
            }
        }else{
            let worldColliderPos = this.getWorldColliderPos();
            for (let index = 0; index < worldColliderPos.length; index++) {
                let fishPos = worldColliderPos[index];
                let radius = this.getFishRadius();
                let v_startPos = cc.v2(fishPos.x, fishPos.y + radius[1] * 0.5);
                let v_endPos = cc.v2(fishPos.x, fishPos.y - radius[1] * 0.5);
                let pos1 = MathUtil.segmentsIntr(v_startPos,v_endPos, cc.v2(startPos), cc.v2(endPos));
                return pos1;
            }
        }
        
        return null;
    }

    //获得鱼的资源id
    getFishResId(): number {
        if(!this.fishResId){
            this.fishResId = GlobalCsvData.getInstance().getFishInfoById(this.fishType)?.resId;
        }
        
        return this.fishResId;
    }

     /**根据鱼类型获取spine动画资源路径 */
     getFishPathByType(type: number): string {
        let path = "Fish" + "/" + type + "/" + "fish_" + type;
        return path;
    }

    //获得存在的时间
    getExistTime(): number {
        return (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - Number(this.birthTime)) / (1000 / (60*60/60));
    }

    getAngle(Pos: cc.Vec3): number {
        let angle = new cc.Vec2(1, 0).signAngle(cc.v2(Pos.x, Pos.y)) * 180 / Math.PI;
        return angle - 180;
    }

    //设置出生时间
    setBirthTime(birth?: number) {
        if (birth) {
            this.birthTime = birth;
            return;
        }
        this.birthTime = new Date().getTime();
    }

    //生成时间
    getCreateTime(){
        return this.createTime
    }

    //获取
    getBirthTime() {
        return this.birthTime;
    }

    getForzenTime(): number {
        return this.frozenTime;
    }

    //设置鱼的编号
    setFishOrdinal(ordinal: number): void {
        this.fishOrdinal = ordinal;
    }
    //获得鱼的编号
    getFishOrdinal(): number {
        return this.fishOrdinal;
    }

    //设置鱼的类型
    setFishType(type: number): void {
        this.fishType = type;
        this.fishResId = GlobalCsvData.getInstance().getFishInfoById(this.fishType)?.resId;
    }

    //获得鱼的类型
    getFishType(): number {
        return this.fishType;
    }

    getRun(){
        return this.isRun
    }

    //改变鱼的速度
    public setSwimSpeed(value: number): void {
        this.fastSpeed = value;
    }

    //改变鱼的动画速度
    public setTimeScale(value: number): void {
        if(this.curTimeScale == value) return;
        this.curTimeScale = value;
        if(this.spineSwim){
            this.spineSwim.timeScale = value;
        }
        if(this.spineShadow){
            this.spineShadow.timeScale = value;
        }
    }

    setLeaveFish(speed?:number,timeScale?:number): void {
        if (!GlobalUserData.getGuidanceComplete()) {
            this.playFishSwim(true);
        }
        this.setFishIsLive(false)
        this.setSwimSpeed(speed ? speed : this.getLeaveSpeed());
        this.setTimeScale(timeScale ? timeScale : this.getLeaveTimeScale());
        if (this.getFishIsLocked()) { //被锁定
            this.setFishIsLocked(false)
            if (this.getFishIsLockedBySelf()) {
                NormalFishManager.getInstance().resetLockFish();
            }
        }
    }

    getLeaveSpeed(){
        if(this.getFishResId() == GameDefine.FISHID.RICH_TREE){
            return 40;
        }

        return GameDefine.FISH_FAST_MOVE;
    }

    getLeaveTimeScale(){
        if(this.getFishResId() == GameDefine.FISHID.HOLY_DRAGON){
            return 9;
        }

        return this.curTimeScale;
    }

    //设置鱼的生存状态
    setFishIsLive(isTrue: boolean): void {
        this.isLive = isTrue;
    }
    //获取鱼的生存状态
    getFishIsLive(): boolean {
        return this.isLive;
    }

    getFishRadius(): any[] {
        return this.fishRadius;
    }

    //获取是否被锁定
    setFishIsLocked(isLock: boolean): void {
        this.isLocked = isLock;
    }

    getFishIsLocked(): boolean {
        return this.isLocked;
    }

    //获取是否被锁定
    setGuidanceLockHitCount(guidanceLockHitCount: number): void {
        this.guidanceLockHitCount = guidanceLockHitCount;
    }

    getGuidanceLockHitCount(): number {
        return this.guidanceLockHitCount;
    }

    //获取是否被我锁定
    setFishIsLockedBySelf(isLockedBySelf: boolean): void {
        this.isLockedBySelf = isLockedBySelf;
    }

    getFishIsLockedBySelf(): boolean {
        return this.isLockedBySelf;
    }

    //设置鱼的拥有者
    setFishOwner(owner: any): void {
        this.owner = owner;
    }

    //获得鱼的拥有者
    getFishOwner(): any {
        return this.owner;
    }

    //获得鱼的赔率
    getFishPay(): number {
        return this.fishPay;
    }

    //设置鱼的赔率
    setFishPay(pay: number): void {
        this.fishPay = pay;
    }

    //获取鱼是否被捕获
    getFishIsGetByPlayer() {
        return this.fishIsGetPlayer;
    }

    setFishIsGetByPlayer(value: boolean) {
        this.fishIsGetPlayer = value;
    }

    /***设置历史冰冻时间  */
    setHistoryTime(dt: number) {
        this.historyTime = dt;
    }

    getDeadMoveTime(): number {
        return this.deadMoveTime;
    }

    getDeadMove(): number {
        return this.deadMove
    }
    
    getCollider(): cc.PolygonCollider {
        return this.collider
    }

    getSpineIsLoaded(){
        return this.spineIsLoaded
    }

    getFishInfo(): IFishInfo{
        return this.fishInfo
    }

    getGuidanceLockStopIime(){
        return this.guidanceLockStopIime
    }

    getGuidanceFrozenStopIime(){
        return this.guidanceFrozenStopIime
    }

    setMulti(num:number){
        this.multi = num;
    }

    getMulti(num:number){
        this.multi = num;
    }
}