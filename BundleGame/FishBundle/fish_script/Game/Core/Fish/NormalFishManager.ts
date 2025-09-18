/***
 * 鱼工厂类
 */
import { AUDIO_RES_PATH } from '../../../Data/GlobalAudioDefine';
import GlobalCsvData from '../../../Data/GlobalCsvDatafish';
import { MAX_ZINDEX, PLAYER_INFO_ITEM, RES_PATH } from '../../../Data/GlobalDefine';
import AudioManager from '../../../Manager/AudioManager';
import PoolManager from '../../../Manager/PoolManager';
import MathUtil from '../../../Utils/MathUtils';
import GameDefine from '../../Define/GameDefine';
import { IFishDeadNotice, IFishInfo } from '../../Define/GameInterface';
import { GameScene } from '../../GameScene';
import { MapManager } from '../../Map/MapManager';
import GameResManager from '../../Resource/GameResManager';
import { BatteryManager } from '../Battery/BatteryManager';
import CommonBattery from '../Battery/NormalBattery/CommonBattery';
import GameData from '../Player/GameData';
import Player from '../Player/Player';
import SkillFishManager from './SkillFishManager';
const { ccclass, property } = cc._decorator;

@ccclass()
export class NormalFishManager extends cc.Component {

    @property(cc.Prefab)
    lockAnimPrefab: cc.Prefab = null; //锁定点
    /**鱼 */
    @property(cc.Prefab)
    fishPrefab: cc.Prefab = null;
    /**鱼游 */
    @property(cc.Prefab)
    SwimNodePrefab: cc.Prefab = null;
     /**影子 */
    @property(cc.Prefab)
    ShadowPrefab: cc.Prefab = null;

    /**悬挂节点*/
    @property(cc.Prefab)
    foodFishNodePrefab: cc.Prefab = null;
   
    /**道具击破鱼 */
    @property(cc.Prefab)
    PropBreakPrefab: cc.Prefab = null;

    /**精灵 */
    @property(cc.Prefab)
    spiritPrefab: cc.Prefab = null;
    /**爆炸 */
    @property(cc.Prefab)
    bombPrefab: cc.Prefab = null;
    /**财神倍率 */
    @property(cc.Prefab)
    godOfWealthPrefab: cc.Prefab = null;

    private forzenPrefab: cc.Prefab = null; //冰冻
    @property(cc.Node)
    gameSpineEffect: cc.Node = null; //冰冻特效或者其他特效

    isIceShow:boolean = false;

    private fishMap: { [index: string]: any } = {};
    private spineEffectDataMap: { [key: string]: any } = {};
    private fishCacheMap: { [index: number]: any } = {};
    private lockedAnimNode: cc.Node = null;
    private lockAnimateEnd:boolean = false;  //锁定动画播放完毕
    private lockAnimateStart:boolean = true;  //锁定动画起始
    private systemOffsetMs:number;  //在游戏中偏差时间只校验一次
    private deadFishOrdinal: number[] = []; //鱼死亡了 还没创建就先记录原始id

    GMScaleList:Map<number,number> = new Map<number,number>();

    private static instance: NormalFishManager = null!;
    public static getInstance(): NormalFishManager {
        return NormalFishManager.instance;
    }

    onLoad() {
        NormalFishManager.instance = this;
        this.initFish();
    }

    onDestroy() {
        this.fishPrefab && PoolManager.getInstance().clearPool(this.fishPrefab.name);
        this.forzenPrefab && PoolManager.getInstance().clearPool(this.forzenPrefab.name);
        this.bombPrefab && PoolManager.getInstance().clearPool(this.bombPrefab.name);
        this.foodFishNodePrefab && PoolManager.getInstance().clearPool(this.foodFishNodePrefab.name);
        this.spiritPrefab && PoolManager.getInstance().clearPool(this.spiritPrefab.name);
        this.SwimNodePrefab && PoolManager.getInstance().clearPool(this.SwimNodePrefab.name);
        this.ShadowPrefab && PoolManager.getInstance().clearPool(this.ShadowPrefab.name);
        this.PropBreakPrefab && PoolManager.getInstance().clearPool(this.PropBreakPrefab.name);

        for (let key in GameDefine.FishType) {
            let fishType = GameDefine.FishType[key]
            if (fishType.prefab) {
                PoolManager.getInstance().clearPool(fishType.prefab.name);
                fishType.prefab = null
            }
        }
    }

    initFish() {
        this.fishMap = {};
        this.deadFishOrdinal = []
        this.fishCacheMap = {};
        this.spineEffectDataMap = {};
    }

    //存缓存池获取鱼
    async getFish() {
        return new Promise<any>(async (resolve, rejcet) => {
            if (cc.isValid(this.node)) {
                let fishNode = PoolManager.getInstance().getNode(this.fishPrefab)
                fishNode.removeAllChildren()
                this.node.addChild(fishNode);
                resolve(fishNode)
            }
        })
    }

    /*存缓存池获取鱼 调用逻辑实例对象 */
    getFishComp(fishNode:cc.Node,fishInfo: IFishInfo): cc.Component {
        if(fishInfo.gameItem){
            return fishNode.addComponent("PropBreakFish")
        }else if (GameDefine.FishType[fishInfo.type]) {
            return fishNode.addComponent(GameDefine.FishType[fishInfo.type].className)
        }else{
            return fishNode.addComponent("CommonFish")
        }
    }

    //创建鱼
    createFish(fishInfo: IFishInfo, immediately:boolean = false, callback?:Function) {
        if(!fishInfo.gameItem){ //道具鱼不做配置判断
            let fishConfig = GlobalCsvData.getInstance().getFishInfoById(fishInfo.type);   //暂时写4做测试
            if (fishConfig == null){
                // console.log(`没有配置鱼${fishInfo.type}`)
                return;
            }
            if (fishConfig.radius.length == 0){
                // console.log(`没有配置鱼${fishConfig.name}宽高属性`)
                return;
            }
        }else{
            let passTime = Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - Number(fishInfo.birthTime); //已经过去多久
            let endTime =  fishInfo.gameItem.totalTime - passTime/1000
            if(endTime <= 0){
                // console.log(`道具鱼剩余时间不足`)
                return;
            }
        }

        // if (fishInfo.type != 100216) {
        //     return
        // }
        //延迟出生时间
        fishInfo.immediately = immediately
        fishInfo.callback = callback
        fishInfo.eclipse = Number(fishInfo.birthTime) - Number(new Date().getTime()) - Number(this.systemOffsetMs);
        if ( fishInfo.eclipse <= 0 || immediately) {
            if (this.hasSameFishInMap(fishInfo.id)) return;
            if (this.getDeadFishOrdinal(fishInfo.id)) {
                // console.log("待创建鱼已经死了",fishInfo.id)
                this.delDeadFishOrdinal(fishInfo.id)
                return;
            }

            this.getFish().then(async (fishNode)=>{
                let fishComp:any = this.getFishComp(fishNode,fishInfo)
                if(fishInfo.gameItem){
                    let PropBreakNode = PoolManager.getInstance().getNode(this.PropBreakPrefab)
                    fishComp.createFish(fishInfo,fishInfo.immediately,PropBreakNode,fishInfo.callback);
                }else if (GameDefine.FishType[fishInfo.type]) {
                    let res = "Prefab/Fish/CombinationFish/" + GameDefine.FishType[fishInfo.type].prefabName
                    GameDefine.FishType[fishInfo.type].prefab = await GameResManager.getInstance().loadPrefab(this.node,GameDefine.FishType[fishInfo.type].prefab,res)
                    let CombinatNode = PoolManager.getInstance().getNode(GameDefine.FishType[fishInfo.type].prefab)
                    fishComp.createFish(fishInfo,fishInfo.immediately,CombinatNode,fishInfo.callback);
                } else {
                    let SwimNode = PoolManager.getInstance().getNode(this.SwimNodePrefab)
                    fishComp.createFish(fishInfo,fishInfo.immediately,SwimNode,fishInfo.callback);
                }

                this.setFishToMap(fishInfo.id, fishComp);
            });
        } else {
            // console.log("出生延迟 先缓数据",fishInfo.id,fishInfo.eclipse)
            this.setCacheToMap(fishInfo.id, fishInfo);
        }
    }

    updateFish(dt?: number): void {
        //延迟鱼生成
        for (let key in this.fishCacheMap) {
            let fishInfo = this.fishCacheMap[key];
            fishInfo.eclipse -= dt * 1000;
            if (fishInfo.eclipse <= 0) {
                // console.log("缓存鱼到点 准备出生",fishInfo.id)
                this.createFish(fishInfo,true);
                this.removeCacheFromMap(parseInt(key));
            }
        }
        
        //已创建鱼更新
        for (let key in this.fishMap) {
            let fish = this.fishMap[key];
            if(cc.isValid(fish.node)&&cc.isValid(fish.node.parent)){
                fish.updateFish(dt);
            }
        }

        this.getNextLockFish()
    }

    swtichIceEffect(isShow:boolean){
        if(this.gameSpineEffect.getComponent(sp.Skeleton).skeletonData.name == "Ice_effects_qp"){
            if(isShow){
                if(!this.gameSpineEffect.active){
                    this.isIceShow = true;
                    this.gameSpineEffect.active = true;
                    this.gameSpineEffect.getComponent(sp.Skeleton).setAnimation(0,"ice",false);
                }
            }else{
                if(!this.isIceShow){
                    return;
                }
                this.isIceShow = false;
                this.gameSpineEffect.getComponent(sp.Skeleton).setAnimation(0,"ice2",false);
                this.gameSpineEffect.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                    let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                    if(animationName == "ice2"){
                        this.gameSpineEffect.active = false;
                    }
                })
            }
        }
    }

    getFishCount(): number {
        this.getFishMap();
        return Object.keys(this.fishMap).length
    }

    //玩家可以自动切换锁定的目标，直接挑选倍率最大的
    getNextLockFish() {
        let player = GameScene.getInstance().getPlayerSelf();
        if (player?.getUserSelfLock()) return; //已经选择锁定鱼
        if (!player?.getIsLocked()) return; //没有开启锁定
        if (!player?.getPlayerIsProHit()) return; //不允许开炮
        if (player?.limitShoot()) return; //限制射击
        let selectInfo = GameData.getLockSelectInfo();
        if (!selectInfo.isOpen || selectInfo.modelType != 1) return;
        // console.log("测试点 isOpen 111 ");
        let batteryPos = BatteryManager.getInstance().getBatteryPosByType(player?.getBatteryPosId());
        let firHeight = BatteryManager.getInstance().getBatteryFirHeightByType(player?.getBatteryPosId());
        let pay = 9999;
        this.getFishMap();
        let fishLockInfo = {
            fish:null,
            idx:999
        }
        for (let key in this.fishMap) {
            let fish = this.fishMap[key];
            if (fish.getFishIsLive() && fish.getCalculationLockPos()
                 && MathUtil.dist(fish.getLockPos(), batteryPos) > firHeight) {
                if (player?.getLastSelfLockOrdinal() == fish.getFishOrdinal()) {
                    fish.lockFish()
                    player?.setUserSelfLock(true)
                    return
                }else{
                    let fishType = fish.getFishType();
                    let isSpiritFish = GlobalCsvData.getInstance().isSpiritFish(fishType);
                    if(isSpiritFish){
                        fishType = GameDefine.FISHID.CYCLONE_FISH;
                    }
                    let idx = selectInfo.fishLockId.indexOf(fishType);
                    if(idx >= 0 && idx <= fishLockInfo.idx){
                        if(idx == fishLockInfo.idx){
                            if (fish.getFishPay() < pay) {
                                pay = fish.getFishPay();
                                fishLockInfo.fish = fish;
                            }
                        }else{
                            fishLockInfo.fish = fish;
                        }
                        fishLockInfo.idx = idx;
                    }
                }
                // else 
            }
        }
        player?.setLastSelfLockOrdinal(0)//未找到之前手动锁定的鱼id 直接重置
        if (fishLockInfo.fish && !fishLockInfo.fish.getFishIsLockedBySelf()) { 
            fishLockInfo.fish.lockFish();
        }else{
            if (fishLockInfo.fish == null) {
                this.resetLockFish()
            }
        }
    }

    resetlockAnimateStart(){
        this.lockAnimateStart = true
        this.lockAnimateEnd = false
    }

    //创建锁定动画
    async createLockAnimation(pos: cc.Vec3) {
        if(!GameScene.getInstance().getPlayerSelf()){
            return;
        }
        if (GameScene.getInstance().getPlayerSelf().getIsFrenzy()) return;        //如果有狂暴时间就不生成锁定动画
        
        if (!cc.isValid(this.lockedAnimNode)) {
            this.lockedAnimNode = cc.instantiate(this.lockAnimPrefab);
            this.lockedAnimNode.parent = this.node;
            this.lockedAnimNode.zIndex = MAX_ZINDEX;
        }
        
        if (this.lockAnimateStart) {
            this.lockAnimateStart = false
            let skeleton = this.lockedAnimNode.getComponent(sp.Skeleton)
            let track = skeleton.setAnimation(0, "chuxian", false);
            skeleton.timeScale = 0.5
            if (track) {
                // 注册动画的结束回调
                skeleton.setTrackCompleteListener(track,() => {
                    this.lockAnimateEnd = true
                    skeleton.setAnimation(0, "loop", true);
                    skeleton.timeScale = 1
                });
            }
        }else{
            if (this.lockAnimateEnd) {
                let skeleton = this.lockedAnimNode.getComponent(sp.Skeleton)
                skeleton.setAnimation(0, "loop", true);
                skeleton.timeScale = 1
            }
        }
        
        this.lockedAnimNode.position = pos;
        this.showLockAnimation();
    }

    //更新锁定动画位置
    updateLockAnimation(offset: cc.Vec3) {
        if(!offset){
            return;
        }
        if (GameScene.getInstance().getPlayerSelf()?.getIsFrenzy() || 
            (GameScene.getInstance().getPlayerSelf().getBatteryType() != GameDefine.EBatteryType.COMMOM)){ //开启狂暴 发射核弹 隐藏锁定动画 
            this.hideLockAnimation()
        }else{
            if (!cc.isValid(this.lockedAnimNode)) {
                this.createLockAnimation(offset);
            }else{
                this.showLockAnimation();
                this.lockedAnimNode.position = offset;
            }
        }
    }

    /**重置锁定 */
    resetLockFish() {
        let fish = this.getFishByOrdinal(GameScene.getInstance().getPlayerSelf()?.getLockFishId())
        if (fish) {
            fish.setFishIsLocked(false);
            fish.setFishIsLockedBySelf(false)
        }
        GameScene.getInstance().getPlayerSelf()?.initLockData();
        GameScene.getInstance().getPlayerSelf()?.setUserSelfLock(false);
        this.hideLockAnimation()
        this.gameSpineEffect.active = false;
    }

    hideLockAnimation(){
        let lockSelelct = GameData.getLockSelectInfo();
        if(lockSelelct.isOpen){
            // console.log("测试点 hideLockAnimation 111 ");
            if(lockSelelct.modelType == 2 || (!lockSelelct.isFrenzy && GameScene.getInstance().getPlayerSelf()?.getUserSelfLock())){
                return;
            }
        }
        
        if (cc.isValid(this.lockedAnimNode)) {
            this.lockedAnimNode.active = false;
        }
    }

    showLockAnimation(){
        if (cc.isValid(this.lockedAnimNode)) {
            this.lockedAnimNode.active = true;
        }
    }

    setLockAnimationParent(node:cc.Node = this.node){
        if(cc.isValid(this.lockedAnimNode) && this.lockedAnimNode.parent != node){
            this.lockedAnimNode.removeFromParent();
            this.lockedAnimNode.parent = node;
        }
    }

    //普通鱼路径走完死亡
    fishDeathRemove(fish: any) {
        if (cc.isValid(fish.node)){
            fish.node.active = true
            SkillFishManager.getInstance().deleteAttack(fish.getFishOrdinal());
            fish.clearAllStatus()

            if(fish.getFishInfo().gameItem){
                fish.node.removeComponent("PropBreakFish")
            }else if (GameDefine.FishType[fish.getFishType()]) {
                fish.node.removeComponent(GameDefine.FishType[fish.getFishType()].className)
            }else{
                fish.node.removeComponent("CommonFish")
            }
            
            // console.log("+++++++++++++清理==============",fish.getFishOrdinal())
            this.removeFishFromMap(fish.getFishOrdinal());
            PoolManager.getInstance().putNode(fish.node);
        }
        if(fish.getFishResId() == GameDefine.FISHID.ABUSS_DEMONS || fish.getFishResId() == GameDefine.FISHID.HOLY_DRAGON || fish.getFishResId() == GameDefine.FISHID.FLAME_PHOENIX){
            MapManager.getInstance().switchBossMap();
            if(fish.getFishResId() == GameDefine.FISHID.ABUSS_DEMONS){
                GameScene.getInstance().hideMaskLight();
            }
        }
    }

    //播放击中鱼动画
    hitFishPlayHitAmin(fishList: any) {
        for (let fishId of fishList) {
            let fish = this.getFishByOrdinal(fishId);
            if (fish && fish.getFishIsLive() && fish.getSpineIsLoaded()) {
                fish.playHitAmin();
            }
        }
    }

    //根据鱼的序号让鱼死亡(普通鱼死亡)
    diedFishByOrdinal(fish: any, player: Player,playBombAni:boolean = true,callback?:Function) {     
        fish.setFishOwner(player);
        fish.setFishIsGetByPlayer(true);
        let repelPos = this.getRepelByPlayer(player, fish);     //击退坐标
        if(!repelPos){
            // console.log("测试点 找不到炮台节点");
            repelPos = cc.v2(0, 0);
        }
        // console.log("测试点 根据鱼的序号让鱼死亡(普通鱼死亡) ", repelPos);
        fish.playDeathAnimation(repelPos, callback);

        if (playBombAni) {
            this.playFishBombAni(fish)
        }
    }

    /*** 播放鱼死亡金币爆发特效*/
    async playFishBombAni(fish: any)
    {
        let fishConfig = GlobalCsvData.getInstance().getFishInfoById(fish.getFishType());
        if (fishConfig) {
            if (fishConfig.deathEffect == 1 || fishConfig.deathEffect == 2 || fishConfig.deathEffect == 3 ) {
                let fishPos = fish.node.position
                let fishzIndex = fish.node.zIndex + 1
                if (cc.isValid(this.node)) {
                    let bombNode = PoolManager.getInstance().getNode(this.bombPrefab)
                    this.node.addChild(bombNode);
                    bombNode.position = fishPos
                    bombNode.zIndex = fishzIndex
                    bombNode.getComponent(sp.Skeleton).setAnimation(0, `jb${fishConfig.deathEffect}`, false);
                    bombNode.getComponent(sp.Skeleton).setCompleteListener(() => {
                        PoolManager.getInstance().putNode(bombNode);
                    }) 
                }
            }
        }
    }

    getBombEffect(){
        return PoolManager.getInstance().getNode(this.bombPrefab);
    }

    /***冰冻鱼 */
    forzenFish(data: any) {
        this.createForzenEffect();
        for (let fish of data) {
            let fishObj = this.getFishByOrdinal(fish.id);
            // console.log("fishId =" + fish.id + "  fish.frozenTime = " + fish.frozenTime)
            if (fishObj && fish.frozenTime != 0) {
                fishObj.setHistoryTime(fish.historyFrozen);
                fishObj.setFishFrozen(window["config_ctr"].getSkillConfById(PLAYER_INFO_ITEM.FROZEN).duration);
            }
        }
        
        //新手引导的鱼 冻住
        this.getFishMap();
        for (let key in this.fishMap) {
            let fish = this.fishMap[key];
            if (fish.getFishInfo().guidance) {
                fish.setFishFrozen(24**3600);
                fish.setFishPosAndAngle();
                break
            }
        }
    }

    /***冰冻特效 */
    async createForzenEffect() {
        this.forzenPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.forzenPrefab,RES_PATH.FORZEN_NODE_PREFEB)
        for (let i = 0; i < GameDefine.ICE_BOMB_COUNT; i++) {
            if (cc.isValid(this.node)) {
                let forzenNode = PoolManager.getInstance().getNode(this.forzenPrefab);
                if (forzenNode) {
                    forzenNode.position = cc.v3(MathUtil.GetRandomNum(40, 1500), MathUtil.GetRandomNum(20, 690));
                    forzenNode.parent = this.node;
                    forzenNode.zIndex = MAX_ZINDEX - 1;
                    let random = MathUtil.GetRandomNum(1, 3);
                    let angele = MathUtil.GetRandomNum(0, 180);
                    let time = MathUtil.GetRandomNum(0, 5) / 10;
                    forzenNode.runAction(cc.sequence(cc.delayTime(time), cc.callFunc(() => {
                        forzenNode.getComponent(sp.Skeleton).setAnimation(0, `ice${random}`, false);
                        forzenNode.angle = angele;
                        forzenNode.getComponent(sp.Skeleton).setCompleteListener(() => {
                            PoolManager.getInstance().putNode(forzenNode);
                        })
                    })))
                }
            }
        }
    }

    getRepelByPlayer(player: Player, fish: any): cc.Vec2 {
        let fishPos = fish.node.position;
        let _battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(player.getBatteryPosId());
        if(!_battery){
            return;
        }
        if(!_battery.node){
            return;
        }
        let batteryPos = _battery.node.position;// “BatteryManager”
        let mixPos = cc.v2(fishPos.x - batteryPos.x, fishPos.y - batteryPos.y);
        let norPos = mixPos.normalize();
        let repelPos = new cc.Vec2(fishPos.x + fish.getDeadMove() * norPos.x, fishPos.y + fish.getDeadMove() * norPos.y);
        return repelPos;
    }

    getAngleByPlayer(player: Player, fishPos: cc.Vec3) {
        let localPos = BatteryManager.getInstance().getBatteryPosByType(player.getBatteryPosId());
        let slope = BatteryManager.getInstance().getSlope(localPos, fishPos); //斜率
        let degree = Math.atan(slope) * 180 / Math.PI; //角度
        if (fishPos.x - localPos.x > 0) {
            degree = 90 - degree;
        } else {
            degree = -90 - degree;
        }
        return degree;
    }

    //队列中 是否有重复的鱼和鱼阵。 可能存在之前队列中有鱼数据，然后切换后台回来再次请求的时候有之前的鱼
    hasSameFishInMap(key: any) {
        // return this._fishMap.has(key);
        this.getFishMap();
        if (this.fishMap[key]) {
            return true;
        }
        return false;
    }

    //把鱼添加到总的鱼的Map里面
    setFishToMap(key: any, value: any) {
        this.fishMap[key] = value;
    }

    //把鱼从Map数组移除掉
    removeFishFromMap(key: any) {
        delete this.fishMap[key];
    }
   
    //设置鱼特效缓存数据
    setSpineEffectDataToMap(key: string, value: any) {
        if (this.spineEffectDataMap[key]) {
            return;
        }
        this.spineEffectDataMap[key] = value;
    }

    getSpineEffectDataToMap(key: string) {
        return this.spineEffectDataMap[key];
    }

    setCacheToMap(key: number, value: any) {
        this.fishCacheMap[key] = value;
    }

    getCacheInMap(key: number) {
        return this.fishCacheMap[key];
    }

    removeCacheFromMap(key: number) {
        delete this.fishCacheMap[key];
    }

    clearFishCacheMap(){
        this.fishCacheMap = {};
    }

    //设置所有鱼迅速离开
    setAllFishLeave() {
        for (let key in this.fishMap) {
            let fish = this.fishMap[key];
            if (fish.getFishIsLive()) {
                fish.setLeaveFish();
            }
        }
        this.fishCacheMap = {}
    }

    //清除所有鱼
    clearAllFish() {
        // console.log("+++++++++++++开始清理==============")
        for (let key in this.fishMap) {
            this.fishMap[key].setFishIsLive(false)
            this.fishMap[key].notifyFishDeadEvent();
        }
        // console.log("+++++++++++++清理完成==============")
        this.fishMap = {};
        this.fishCacheMap = {};

        this.node.destroyAllChildren();
    }

    //根据鱼的序号去获取鱼
    getFishByOrdinal(key: any) {
        return this.fishMap[key];
    }

    getFishMap(): any {
        for (let key in this.fishMap) {
            if(!cc.isValid(this.fishMap[key].node) || !cc.isValid(this.fishMap[key].node.parent)){
                delete this.fishMap[key];
            }
        }
        if(this.fishMap == null){
            this.fishMap = {};
        }
        return this.fishMap;
    }

    //偏移时间
    setSystemOffsetMs(offsetTime:number){
        this.systemOffsetMs = offsetTime
    }

    getSystemOffsetMs():number{
        return this.systemOffsetMs
    }
    /**是不是旋风精灵 */
    isSpiritFish(fishId:number):boolean{
        return GlobalCsvData.getInstance().isSpiritFish(fishId);
    }

    /**
     * 获取中心点范围碰撞鱼
     * @param pos 中心点
     * @param range 范围
     * @param rangeType 范围类型 0-无效 1-圆形 2-矩形 3-全屏
     * @param action 鱼被攻击到是否加速
     * @returns 
     */
    getFishByRange(pos:cc.Vec3,range:any,rangeType :any,action :boolean):{fishIdList:number[],fishPosList:cc.Vec2[]} {
        // console.log("测试点 getFishByRange 获取中心点范围碰撞鱼");
        let _rangeType = Number(rangeType)
        let fishIdList:number[] = [];
        let fishPosList:cc.Vec2[] = [];
        if (_rangeType != GameDefine.HitRangeType.NONE ) {

            let bRange: cc.Vec2[] = []
            if (_rangeType == GameDefine.HitRangeType.RECT) { //先解析矩行 加快效率
                let _range = range.split(",")
                if (_range.length == 2) {
                    bRange.push(cc.v2(pos.x - Number(_range[0])/2,pos.y + Number(_range[1])/2))
                    bRange.push(cc.v2(pos.x + Number(_range[0])/2,pos.y + Number(_range[1])/2))
                    bRange.push(cc.v2(pos.x + Number(_range[0])/2,pos.y - Number(_range[1]/2)))
                    bRange.push(cc.v2(pos.x - Number(_range[0])/2,pos.y - Number(_range[1])/2))
                }
            }

            this.getFishMap();
            for (let key in this.fishMap) {
                let fish = this.fishMap[key];
                if (fish.getFishIsLive()) {
                    if (fish.getCalculationLockPos()) {
                        if (_rangeType == GameDefine.HitRangeType.CIRCLE) {   //1-圆形
                            // console.log("测试点 圆形");
                            if (fish.skillFishColliderCircle({position: cc.v2(pos), radius: Number(range)})) {
                                // console.log("测试点 圆形222");
                                fish.playHitAmin(action)
                                fishIdList.push(fish.getFishOrdinal());
                                fishPosList.push(fish.node.position)
                            }
                        }else if (_rangeType == GameDefine.HitRangeType.RECT) {  //2-矩形
                            // console.log("测试点 矩形");
                            if (fish.skillFishColliderPolygon(bRange)) {
                                // console.log("测试点 圆形222");
                                fish.playHitAmin(action)
                                fishIdList.push(fish.getFishOrdinal());
                                fishPosList.push(fish.node.position)
                            }
                        }else if (_rangeType == GameDefine.HitRangeType.SCREEN) { //3-全屏
                            // console.log("测试点 全屏");
                            fish.playHitAmin(action)
                            fishIdList.push(fish.getFishOrdinal());
                            fishPosList.push(fish.node.position)
                        }
                    }
                }
            }
        }
        
        return {fishIdList:fishIdList,fishPosList:fishPosList} ;
    }

    /**
     * 鱼在创建前就死了 先记录下
     */
    addDeadFishOrdinal(ordinalo:number)
    {
        this.deadFishOrdinal.push(ordinalo)
    }

    /**
     * 查找存在删除的鱼id
     * @param ordinalo 
     * @returns 
     */
    getDeadFishOrdinal(ordinalo:number) :boolean{
        return this.deadFishOrdinal.includes(ordinalo)
    }

    /**
     * 删除某个id
     * @param ordinalo 
     */
    delDeadFishOrdinal(ordinalo:number){
        let index = this.deadFishOrdinal.indexOf(ordinalo);
        if (index !== -1) {
            this.deadFishOrdinal.splice(index, 1);
        }
    }

    playFishDeadAudio(data:IFishDeadNotice){
        for (let info of data.bonusInfo) {
            let fish = NormalFishManager.getInstance().getFishByOrdinal(info.id);
            if(!fish){
                continue;
            }
            let fishInfo = GlobalCsvData.getInstance().getFishInfoById(fish.getFishType());
            if(!fishInfo){
                continue;
            }
            let random = Math.random();
            if(random > fishInfo.musicRate/100){
                return;
            }
            
            let musicIdx = MathUtil.GetRandomNum(0,fishInfo.musicRes.length - 1);
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH[fishInfo.musicRes[musicIdx]],true);
        }
        
    }
    /**鱼出场音效 */
    playComeEffect(fishId:number,isComming:boolean = true){
        switch (fishId) {
            case GameDefine.FISHID.LAVA_GIANT_TURTLE:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_rongyanjugui_chuchang01,true);
                break;
            case GameDefine.FISHID.OCTOPUS_KING:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zhangyuwang_chuchang01,true);
                break;
            case GameDefine.FISHID.MERMAIDS_FISH:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_meirenyu_chuchang01,true);
                break;
            case GameDefine.FISHID.DIM_WHITE_TIGER:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_youmingbaihu_chuchang01,true);
                break;
            case Number(GameDefine.FISHID.DIM_WHITE_TIGER + "" + 1):
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_youmingbaihu_nuhou01,true);
                break;
            case Number(GameDefine.FISHID.DIM_WHITE_TIGER + "" + 2):
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_youmingbaihu_nuhou02,true);
                break
            case GameDefine.FISHID.BASALTIC_GREAT:
                if(isComming){
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_xuanwudadi_chuchang01,true);
                }else{
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_xuanwudadi_nuhou,true);
                }
                break;
            case GameDefine.FISHID.BEIMING_KUNENG:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_beimingkunpeng_chuchang01,true);
                break;
            case GameDefine.FISHID.ABUSS_DEMONS:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_shenyuantumo_chuchuang01,true);
                break;
            case GameDefine.FISHID.CRAB_KING:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_mokuxiehuang_chuchang01,true);
                break;
            case GameDefine.FISHID.HOLY_DRAGON:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_yuangushenglong_chuchuang01,true);
                break;
            case GameDefine.FISHID.FLAME_PHOENIX:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chiyanfenghuang_chuchuang01,true);
                break;
            case GameDefine.FISHID.FIRE_UNICORN:
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_liehuoqilin_chuchuang01,true);
                break;
        }
    }

    setGMScale(fishId:number,scale:number){
        this.GMScaleList.set(fishId,scale);
        //已创建鱼更新
        for (let key in this.fishMap) {
            let fish = this.fishMap[key];
            if(fish.getFishType() == fishId){
                if(cc.isValid(fish.node)&&cc.isValid(fish.node.parent)){
                    fish.getSpineSwim().node.setScale(scale);
                    fish.getSpineShadow().node.setScale(scale);
                }
            }
        }
    }
    /**激光蟹和钻头蟹自动释放要向自己选择的鱼释放 */
    getSkillFishLockPos(){
        let selectInfo = GameData.getLockSelectInfo();
        if (!selectInfo.isOpen || selectInfo.modelType != 1) return;
        // console.log("测试点 isOpen 222 ");
        for (let key in this.fishMap) {
            let fish = this.fishMap[key];
            if(selectInfo.fishLockId.includes(fish.getFishType())){
                if(cc.isValid(fish.node)&&cc.isValid(fish.node.parent)){
                    return fish.node.parent.convertToWorldSpaceAR(fish.node);
                }
            }
        }
    }
}