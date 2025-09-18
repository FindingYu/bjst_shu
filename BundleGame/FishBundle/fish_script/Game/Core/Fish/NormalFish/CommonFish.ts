import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import PoolManager from "../../../../Manager/PoolManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { IFishInfo } from "../../../Define/GameInterface";
import GameResManager from "../../../Resource/GameResManager";
import { NormalFishManager } from "../NormalFishManager";
import BaseFish from "./BaseFish";
import GodOfWealth from "./FishComponent/GodOfWealth";

const { ccclass, property } = cc._decorator;

@ccclass()
export class CommonFish extends BaseFish {
    //y阴影alpha
    protected shadowAlpha: number = 0.5;

    audioNum:number = 1;

    //清理所有状态
    clearAllStatus(){
        super.clearAllStatus()
        this.node.stopAllActions()
        GameResManager.getInstance().setSpineDataToPool(this.getFishResId(),this.spineSwim.skeletonData)
        this.audioNum = 1;

        if (cc.isValid(this.swimShadowNode)) {
            PoolManager.getInstance().putNode(this.swimShadowNode);
        }

        if (cc.isValid(this.swimNode)) {
            PoolManager.getInstance().putNode(this.swimNode);
        }
          
        if (cc.isValid(this.spiritNode)) {
            PoolManager.getInstance().putNode(this.spiritNode);
        }

        if (cc.isValid(this.godOfWealthNode)) {
            PoolManager.getInstance().putNode(this.godOfWealthNode);
        }

        if(cc.isValid(this.fishEffect)){
            this.fishEffect.destroy()
        }

        if(cc.isValid(this.fishEffect1)){
            this.fishEffect1.destroy()
        }
    }

    async createFish(fishInfo: IFishInfo,immediately:boolean = false, combinatNode?:cc.Node,callback?:Function) {
        super.createFish(fishInfo)

        await this.createFishData(fishInfo,combinatNode).then(()=>{
            this.analysisBones()
            this.createFishSwim(fishInfo,immediately);
            this.showFishEffect()
            this.addcraneTools(this.swimNode.zIndex + 1)
            /**创建完成 回调 */
            callback && callback()
        },()=>{
            this.notifyFishDeadEvent();
        })
    }

    showFishEffect(){
        switch (this.getFishResId()) {
            case GameDefine.FISHID.CRAB_KING:
                this.fishEffect = new cc.Node();
                this.fishEffect.addComponent(sp.Skeleton);
                this.node.addChild(this.fishEffect,this.swimNode.zIndex - 1);
                this.fishEffect.getComponent(sp.Skeleton).premultipliedAlpha = false;
                this.loadSpine(this.fishEffect,this.getFishResId(),"",()=>{
                    // console.log("测试点 播放动画 222");
                    if(this.fishEffect.getComponent(sp.Skeleton).findAnimation("act")){
                        this.fishEffect.getComponent(sp.Skeleton).setAnimation(1,"act",true);
                    }
                })

                this.fishEffect1 = new cc.Node();
                this.fishEffect1.addComponent(sp.Skeleton);
                this.node.addChild(this.fishEffect1,this.swimNode.zIndex + 1);
                this.fishEffect1.getComponent(sp.Skeleton).premultipliedAlpha = false;
                // console.log("测试点 播放动画 333");
                this.loadSpine(this.fishEffect1,this.getFishResId(),"_1",()=>{
                    if(this.fishEffect1.getComponent(sp.Skeleton).findAnimation("act")){
                        this.fishEffect1.getComponent(sp.Skeleton).setAnimation(1,"act",true);
                    }
                })
                break;
            case GameDefine.FISHID.GOD_OF_WEALTH:
                this.godOfWealthNode = PoolManager.getInstance().getNode(NormalFishManager.getInstance().godOfWealthPrefab);
                this.node.addChild(this.godOfWealthNode);
                this.godOfWealthNode.setPosition(0,-136);
                this.godOfWealthNode.getComponent(GodOfWealth).init(this.fishInfo.ratio,this.fishInfo.id);
                break;
            default:
                if (NormalFishManager.getInstance().isSpiritFish(this.fishType)) {
                    this.spiritNode = PoolManager.getInstance().getNode(NormalFishManager.getInstance().spiritPrefab)
                    this.node.addChild(this.spiritNode,this.swimNode.zIndex - 1)

                    if (this.spineSwim.timeScale > 0) {
                        this.spiritNode.getComponent(cc.Animation).play();
                    }else{
                        this.spiritNode.getComponent(cc.Animation).stop();
                    } 
                }
                break;
        }
    }

    //计算骨骼节点
    analysisBones(){
        this.middleBoneNode = this.spineSwim.findBone("hit_m");
        this.foodBoneNode = this.spineSwim.findBone("food_carnival");
        if (this.foodBoneNode) {
            this.craneFoodNodeRoot = this.swimNode
        }
        
        let idx = 1
        while(true){
            let boneName = "hit_h_" + this.fixBoneName(idx)
            let boneNode = this.spineSwim.findBone(boneName);
            if (boneNode) {
                this.hBoneNode.push(boneNode)
                idx++
            }else{
                break
            }
        }
     
        idx = 1
        while(true){
            let boneName = "hit_v_" + this.fixBoneName(idx)
            let boneNode = this.spineSwim.findBone(boneName);
            if (boneNode) {
                this.vBoneNode.push(boneNode)
                idx++
            }else{
                break
            }
        }
    }

    /**创建鱼接口函数 异步函数，可以在调用处.then(()=>{})执行别的逻辑 */
    createFishData(fishInfo: IFishInfo,combinatNode?:cc.Node) {
        return new Promise(async (resolve, rejcet) => {
            if (cc.isValid(combinatNode)) {
                if(window["Shadow"]){
                    this.swimShadowNode = PoolManager.getInstance().getNode(NormalFishManager.getInstance().ShadowPrefab)
                    this.node.addChild(this.swimShadowNode)
                    this.swimShadowNode.active = true
                    this.spineShadow = this.swimShadowNode.getComponent(sp.Skeleton);

                    let material = this.spineShadow.getMaterial(0);
                    material.setProperty("alpha",this.shadowAlpha);
                    this.spineShadow.setMaterial(0, material) 
                    this.spineShadow.timeScale = 1;
                }

                this.swimNode = combinatNode
                this.node.addChild(this.swimNode);
                this.spineSwim = this.swimNode.getComponent(sp.Skeleton);
                this.swimNode.color = cc.color(255,255,255);
    
                this.node.scale = this.resScale/100;
                this.spineSwim.timeScale = 1;
                let _fishResId = this.getFishResId();
                // console.log("鱼资源名 ", _fishResId);
                let spineData = GameResManager.getInstance().getSpineDataInMap(_fishResId);
                if (spineData) {
                    // console.log("缓存创建了鱼类型 = " + fishInfo.type + "  鱼ID = " + fishInfo.id);
                    this.spineSwim.skeletonData = spineData;
                    if(this.spineShadow){
                        this.spineShadow.skeletonData = spineData;
                    }
                    this.spineIsLoaded = true;
                    this.addEventListener();
                    resolve(true);
                } else {
                    let pathStr = this.getFishPathByType(_fishResId);
                    // console.log("鱼资源路径名 ", pathStr);
                    window["AssetsUtil"].loadBundleSpine("FishBundle", pathStr, function(asset: sp.SkeletonData){
                        if (cc.isValid(this.node)  && cc.isValid(this.swimNode) && this.isLive) {
                            this.spineIsLoaded = true;
                            // console.log("动态创建了鱼 Fishid =" + this.fishOrdinal + "  鱼类型= " + this.fishType + "  名字  =" + asset.name);
                            let spineData = GameResManager.getInstance().getSpineDataInMap(_fishResId);
                            if (spineData) {
                                // console.log("缓存池拿了鱼 Fishid =" + this.fishOrdinal);
                                this.spineSwim.skeletonData = spineData;
                                if(this.spineShadow){
                                    this.spineShadow.skeletonData = spineData;
                                }
                            } else {
                                // console.log("加载成功 Fishid =" + this.fishOrdinal);
                                GameResManager.getInstance().setSpineDataToMap(_fishResId, asset);
                                this.spineSwim.skeletonData = asset;
                                if(this.spineShadow){
                                    this.spineShadow.skeletonData = asset;
                                }
                            }
                            this.addEventListener();
                            resolve(true);
                        }else{
                            rejcet("")
                        }
                    }.bind(this));
                }

                //--------------------------
                this.spineSwim.node.setScale(NormalFishManager.getInstance().GMScaleList.get(this.fishType) || 1);
                if(this.spineShadow){
                    this.spineShadow.node.setScale(NormalFishManager.getInstance().GMScaleList.get(this.fishType) || 1);
                }
                
            }
        })
    }

    addEventListener(){
        this.spineSwim.setEventListener((trackEntry, event) => {
            let name_L = event.data.name.split("_");
            if(name_L[1] == "sound"){
                let fishId = Number(name_L[0]);
                if(this.getFishResId() == GameDefine.FISHID.DIM_WHITE_TIGER){
                    fishId = Number(fishId + "" + this.audioNum)
                }
                ++this.audioNum;
                NormalFishManager.getInstance().playComeEffect(fishId,false);
            }
        });
    }

    achieveCurSwinIndex(): boolean{
        if (this.curSwinIndex > this.pathAllPoints.length - 1) { //鱼生存点超出鱼线
            this.playDeathAnimation()
            return false
        }
        
        if (this.curSwinIndex < 0) { //鱼还不在鱼线上
            this.curSwinIndex = 0;
        }

        if (this.curSwimAniName != this.animSpeedArray[this.curSwinIndex].name) {
            let spineData: any = this.spineSwim.skeletonData;
            let animation = spineData._skeletonCache.animations
            let findAni = false
            for (let index = 0; index < animation.length; index++) {
                if(animation[index].name == this.animSpeedArray[this.curSwinIndex].name){
                    findAni = true
                    break
                }
            }

            if(findAni){
                this.curSwimAniName = this.animSpeedArray[this.curSwinIndex].name;
                this.curTimeScale = this.animSpeedArray[this.curSwinIndex].speed
            }else{
                this.playDeathAnimation()
                return false 
            }
        }
        
        this.setFishPosAndAngle();

        return true
    }

    //播放击中动画
    public playHitAmin(action?: boolean) {
        let fishAnimation = this.swimNode.getComponent(cc.Animation);

        if (!this.playFishStruggleTimer) {
            fishAnimation.play("HitAnim");
            
            if (action && this.isRun) {
                this.playFishStruggle()
            }
            this.playFishStruggleTimer = setTimeout(() => {
                clearTimeout(this.playFishStruggleTimer);
                this.playFishStruggleTimer = null

                if (action && this.isRun) {
                    this.playFishRecovery()
                }
            },500);
        }
    }

    stopHitAmin(){
        let fishAnimation = this.swimNode?.getComponent(cc.Animation);
        if(fishAnimation){
            fishAnimation.stop("HitAnim");
            this.swimNode.color = new cc.Color(255,255,255,255);
        }
    }

    public playFishSwim(play: boolean) {
        // console.log("尝试播放鱼游动动画");
        if(!this.isLive) return //死亡不需要解冻
        // console.log("播放鱼游动动画-----");
        super.playFishSwim(play)
        this.setSwimAniName(play)
        if (play) {
            this.spineSwim.setSlotsToSetupPose();
           
            this.spineSwim.timeScale = this.curTimeScale;
            if(this.spineShadow){
                this.spineShadow.timeScale = this.curTimeScale;
            }

            if(cc.isValid(this.fishEffect)){
                this.fishEffect.getComponent(sp.Skeleton).timeScale = 1;
                if(this.fishEffect.active && cc.isValid(this.fishEffect1)){
                    this.fishEffect1.active = true;
                }
            }
            
            if (cc.isValid(this.spiritNode)) {
                this.spiritNode.getComponent(cc.Animation).play();
            }
        } else {
            this.spineSwim.timeScale = 0;
            if(this.spineShadow){
                this.spineShadow.timeScale = 0;
            }
            if(this.spineSwim.findSlot("ice")){
                this.spineSwim.setAttachment("ice", "ice");
            }

            if(cc.isValid(this.fishEffect)){
                this.fishEffect.getComponent(sp.Skeleton).timeScale = 0;
                if(this.fishEffect.active && cc.isValid(this.fishEffect1)){
                    this.fishEffect1.active = false;
                }
            }

            if (cc.isValid(this.spiritNode)) {
                this.spiritNode.getComponent(cc.Animation).stop();
            }
        }
    }

    /**恢复之前动画 */
    public setSwimAniName(play: boolean){
        let rackEntry  = this.spineSwim.getCurrent(0)
        if (!rackEntry) {
            if(this.getFishResId() == GameDefine.FISHID.HOLY_DRAGON || 
                this.getFishResId() == GameDefine.FISHID.FLAME_PHOENIX){ //龙和凤凰切换前后台位置发生变化
                let spineData: any = this.spineSwim.skeletonData;
                let durtion = 0;
                for (let index = 0; index < spineData._skeletonCache.animations.length; index++) {
                    if (spineData._skeletonCache.animations[index].name == this.curSwimAniName) {
                        durtion = spineData._skeletonCache.animations[0].duration;
                        break
                    }
                }

                let liveTime = ((Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - Number(this.birthTime)))/1000;
                let aniTime = liveTime % durtion
                aniTime = aniTime*this.curTimeScale
                // console.log("测试点 播放动画 444");
                this.spineSwim.setAnimation(0, this.curSwimAniName, false);
                this.spineSwim.getCurrent(0).animationStart = aniTime
                if(this.spineShadow){
                    this.spineShadow.setAnimation(0, this.curSwimAniName, false);
                    this.spineShadow.getCurrent(0).animationStart = aniTime
                }
                // 注册动画的结束回调
                this.spineSwim.setTrackCompleteListener(this.spineSwim.getCurrent(0),(trackEntry:any, loopCount:any) => {
                    if (cc.isValid(this.node)) {
                        let isLoop = this.isSwimAniaLoop();
                        this.spineSwim.setAnimation(0, this.curSwimAniName, isLoop);
                        if(this.spineShadow){
                            this.spineShadow.setAnimation(0, this.curSwimAniName, isLoop);
                        }
                    }
                });
            }else{
                let isLoop = this.isSwimAniaLoop();
                // console.log("测试点 播放动画 555");
                this.spineSwim.setAnimation(0, this.curSwimAniName, isLoop);
                if(this.spineShadow){
                    this.spineShadow.setAnimation(0, this.curSwimAniName, isLoop);
                }
            }
        }

        if(this.getFishResId() == GameDefine.FISHID.HOLY_DRAGON){
            if(!play){
                this.swimNode.color = cc.color(205,229,252);
            }else{
                this.swimNode.color = cc.color(255,255,255);
            }
            NormalFishManager.getInstance().swtichIceEffect(!play);
        }
    }

     /**第一次初始化鱼的角度 不然会角度不对*/
    public setFishPosAndAngle(): boolean {
        if (super.setFishPosAndAngle()) {
            if(this.curTimeScale != this.animSpeedArray[this.curSwinIndex].speed && this.isRun && this.isLive){ //冰冻不需要设置速度 击杀后神圣巨龙不需要设置，由自己控制速度
                let animSpeed = this.animSpeedArray[this.curSwinIndex].speed;
                this.spineSwim.timeScale = animSpeed;
                if(this.spineShadow){
                    this.spineShadow.timeScale = animSpeed;
                }

                this.curTimeScale = animSpeed;
            }

            if (this.curSwimAniName != this.animSpeedArray[this.curSwinIndex].name && this.isRun && this.isLive) {
                let spineData: any = this.spineSwim.skeletonData;
                let animation = spineData._skeletonCache.animations
                let findAni = false
                for (let index = 0; index < animation.length; index++) {
                    if(animation[index].name == this.animSpeedArray[this.curSwinIndex].name){
                        findAni = true
                        break
                    }
                }

                if(findAni){
                    this.spineSwim.setMix(this.curSwimAniName,this.animSpeedArray[this.curSwinIndex].name,1);
                    if(this.spineShadow){
                        this.spineShadow.setMix(this.curSwimAniName,this.animSpeedArray[this.curSwinIndex].name,1);
                    }
                    this.curSwimAniName = this.animSpeedArray[this.curSwinIndex].name;
                    let isLoop = this.isSwimAniaLoop();
                    // console.log("测试点 播放动画 666");
                    this.spineSwim.setAnimation(0, this.curSwimAniName, isLoop);
                    if(this.spineShadow){
                        this.spineShadow.setAnimation(0, this.curSwimAniName, isLoop);
                    }
                }
            }
        }
        return true
    }

    isSwimAniaLoop(){
        if(this.getFishResId() == GameDefine.FISHID.RICH_TREE&&(this.curSwimAniName == "come" || this.curSwimAniName == "back")){
            return false;
        }else{
            return true;
        }
    }

    //每帧更新鱼位置
    protected setFishPosition(): boolean {
        if (super.setFishPosition()) {
            //影子随动画实时调整位置
            let swimNodePos = this.swimNode.getPosition()
            let swimNodeWorldPos = this.node.convertToWorldSpaceAR(swimNodePos);

            let fishConfig = GlobalCsvData.getInstance().getFishInfoById(this.fishInfo.type);
            let ShadowWorldPos = new cc.Vec2(swimNodeWorldPos.x + fishConfig.shadowOffset, swimNodeWorldPos.y - fishConfig.shadowOffset)
            let ShadowPos = this.node.convertToNodeSpaceAR(ShadowWorldPos)
            if(cc.isValid(this.swimShadowNode)){
                this.swimShadowNode.setPosition(ShadowPos)
            }
            // if(this.getFishResId() == GameDefine.FISHID.ABUSS_DEMONS && this.getFishIsLive()){
            //     let bonePos = this.swimNode.convertToWorldSpaceAR(cc.v2(this.hBoneNode[0].worldX, this.hBoneNode[0].worldY));
            //     GameScene.getInstance().showMaskLight(bonePos,true);
            // }
        }

        return true;
    }

    public playDeathAnimation(repelPos?: cc.Vec2,callback?:Function): void {
        super.playDeathAnimation(repelPos)

        if (!this.spineIsLoaded) {
            // console.log("测试点 鱼死亡 资源还没加载成功")
            this.notifyFishDeadEvent();
        }else{
            if (this.getFishIsGetByPlayer()) {
                // console.log("测试点 common鱼被人打死 Fishid=" + this.fishOrdinal);
                if(this.node.active){
                    this.playKilledAnimation(repelPos, callback);
                }else{
                    this.scheduleOnce(()=>{
                        this.notifyFishDeadEvent();
                    },1.0)
                }
            } else {
                // console.log("测试点 common鱼自然死亡 Fishid=" + this.fishOrdinal);
                this.notifyFishDeadEvent();
            }
        }
    }

    //设置鱼死亡
    public setFishPseudoDead(hideShadow: boolean = false,deadTime: any){
        super.setFishPseudoDead(hideShadow,deadTime)
        if (hideShadow && cc.isValid(this.swimShadowNode)) { //精灵鱼隐藏影子
            this.swimShadowNode.active = false
        }
    }

    //播放打死鱼动画
    public playKilledAnimation(repelPos?: cc.Vec2,callback?:Function): void {
        console.log("测试点 播放打死鱼动画 ", repelPos);
        super.playKilledAnimation(repelPos)
        this.node.stopAllActions();
        if (this.spineSwim.findAnimation("dead") == null) {
            if(this.getFishType() == GameDefine.FISHID.HOLY_DRAGON){
                this.isRun = true;
                this.setFishIsGetByPlayer(false);
                this.setLeaveFish(12,8); 
            }else{
                //没有动画就自定义死亡动画
                if (repelPos == undefined) repelPos = cc.v2(0, 0);
                this.spineSwim.setSlotsToSetupPose();
                let scaleY = 2*this.resScale/100;
                if (this.pathAllPoints[this.pathAllPoints.length - 1].x > this.pathAllPoints[0].x) {
                    scaleY = -2*this.resScale/100;
                }
                let moveTo = cc.moveTo(this.getDeadMoveTime(), repelPos);
                let scaleTo = cc.scaleTo(0.032, 2*this.resScale/100, scaleY);
                let delayTo = cc.delayTime(0.32);
                let scaleTo1 = cc.scaleTo(0.96, 0);
                this.playFishStruggle()
                this.node.runAction(cc.sequence(moveTo, scaleTo, delayTo, scaleTo1, cc.callFunc(() => {
                    this.notifyFishDeadEvent();
                })))
            }
        } else {
            //如果有死亡动画就播放 s
            let deadName = this.getDeadAnimaName();
            let spineData: any = this.spineSwim.skeletonData;
            let durtion = spineData._skeletonCache.animations[1].duration;
            // console.log("测试点 播放动画 777");
            if(this.spineShadow){
                this.spineShadow.setAnimation(0, deadName, false);
            }
            this.spineSwim.setAnimation(0, deadName, false);
            
            this.curTimeScale = 1;
            this.spineSwim.timeScale = this.curTimeScale;
            if(this.spineShadow){
                this.spineShadow.timeScale = this.curTimeScale;
            }
            this.spineSwim.setCompleteListener((trackEntry) => {
                let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                if(animationName == deadName){
                    callback && callback();
                    this.notifyFishDeadEvent();
                }
            });

            if(this.spineShadow){
                let material = this.spineShadow.getMaterial(0);
                let delayTo = cc.delayTime(durtion - 1);
                this.node.runAction(cc.sequence(delayTo, cc.callFunc((dt:any) => {
                    let obj = {a:0.5}
                    cc.tween(obj)
                        .to(0.5, { a: 0} ,{progress : (start, end, current, t) => {
                            if (cc.isValid(this.spineShadow)) {
                                let val =  Number.parseFloat((start + (end - start) * t) + "").toFixed(1) 
                                material.setProperty("alpha",val);
                                this.spineShadow.setMaterial(0, material) 
                            }
                            }})
                    .start()
                }))) 
            }

            if(cc.isValid(this.fishEffect)){
                if(this.fishEffect.active && this.fishEffect.getComponent(sp.Skeleton).findAnimation("dead")){
                    // console.log("测试点 播放动画 888");
                    this.fishEffect.getComponent(sp.Skeleton).setAnimation(1,"dead",false);
                }
            }   
            
            if(cc.isValid(this.fishEffect1)){
                if(this.fishEffect1.active&&this.fishEffect1.getComponent(sp.Skeleton).findAnimation("dead")){
                    // console.log("测试点 播放动画 999");
                    this.fishEffect1.getComponent(sp.Skeleton).setAnimation(1,"dead",false);
                }
            }
        }
    }

    getDeadAnimaName(){
        if(this.getFishResId() == GameDefine.FISHID.RICH_TREE){
            return "back";
        }

        return "dead"
    }

    /**鱼挣扎效果 */
    public playFishStruggle(){
        if(this.spineSwim&&this.spineSwim.skeletonData){
            this.spineSwim.timeScale = this.deadSpeed;
            if(this.spineShadow){
                this.spineShadow.timeScale = this.deadSpeed;
            }
        }
    }

    /**鱼动作恢复 */
    public playFishRecovery(){
        if(this.spineSwim&&this.spineSwim.skeletonData){
            this.spineSwim.timeScale = this.curTimeScale;
            if(this.spineShadow){
                this.spineShadow.timeScale = this.curTimeScale;
            }
        }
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
}