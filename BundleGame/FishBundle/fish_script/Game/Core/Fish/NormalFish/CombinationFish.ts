import PoolManager from "../../../../Manager/PoolManager";
import { IFishInfo } from "../../../Define/GameInterface";
import BaseFish from "./BaseFish";

const { ccclass, property } = cc._decorator;

@ccclass()
export class CombinationFish extends BaseFish {

    //清理所有状态
    clearAllStatus(){
        super.clearAllStatus()
        
        if (cc.isValid(this.combinatNode)) {
            PoolManager.getInstance().putNode(this.combinatNode);
        }
    }

    async createFish(fishInfo: IFishInfo,immediately:boolean = false, combinatNode?:cc.Node,callback?:Function){
        super.createFish(fishInfo)

        await this.createFishData(fishInfo,combinatNode).then(()=>{
            this.analysisBones()
            this.createFishSwim(fishInfo,immediately);
            this.addcraneTools(this.combinatNode.zIndex + 1)
            /**创建完成 回调 */
            callback && callback()
        },()=>{
            this.notifyFishDeadEvent();
        })
    }

     //计算骨骼节点
     analysisBones(){
        if (cc.isValid(this.combinatNode)) {
            let combinationChilds = this.combinatNode.children;
            for (let childNode of combinationChilds) {
                if (childNode.name == "Fishs") {
                    let fishChilds = childNode.children;
                    for (let fishNode of fishChilds) {
                        this.foodBoneNode = fishNode.getComponent(sp.Skeleton).findBone("food_carnival")
                        if (this.foodBoneNode) {
                            this.craneFoodNodeRoot = fishNode
                            break
                        }
                    }

                    if (this.foodBoneNode) {
                        break
                    }
                } 
            }
        }
    }

    //创建鱼接口函数 异步函数，可以在调用处.then(()=>{})执行别的逻辑
    createFishData(fishInfo: IFishInfo,combinatNode?:cc.Node) {
        return new Promise((resolve, rejcet) => {
            if (cc.isValid(combinatNode)) {
                this.spineIsLoaded = true;
                this.combinatNode = combinatNode
                this.node.addChild(this.combinatNode);
                combinatNode.position = cc.v3(0,0)
                combinatNode.scale = this.resScale/100;
                this.rotatePedestal(true);
                resolve(true);
                if(this.node.scaleX == 0){
                    this.node.scaleX = 1;
                }
                if(this.node.scaleY == 0){
                    this.node.scaleY = 1;
                }
            }else{
                rejcet("")
            }
        })
    }

    //地盘旋转
    protected rotatePedestal(play: boolean) {
        if (cc.isValid(this.combinatNode)) {
            let fishChilds = this.combinatNode.children;
            let rorateTo = cc.repeatForever(cc.rotateBy(5, 360));
            for (let pedestal of fishChilds) {
                if (pedestal.name != "Fishs") {
                    if (play) {
                        let clone = rorateTo.clone();
                        pedestal.runAction(clone);
                    } else {
                        pedestal.stopAllActions();
                    }
                }
            }
        }
    }

    //播放击中动画
    public playHitAmin(action?: boolean) {
        if (!this.playFishStruggleTimer) {
            if (cc.isValid(this.combinatNode)) {
                let fishChilds = this.combinatNode.children;
                for (let childNode of fishChilds) {
                    if (childNode.name == "Fishs") {
                        let fishNodes = childNode.children;
                        for (let fishNode of fishNodes) {
                            fishNode.getComponent(cc.Animation).play("HitAnim");
                        }
                    } else {
                        childNode.getComponent(cc.Animation).play("HitAnim");
                    }
                }
            }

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

    public playFishSwim(play: boolean) {
        if(!this.isLive) return //死亡不需要解冻

        super.playFishSwim(play)
        if (cc.isValid(this.combinatNode)) {
            let fishChilds = this.combinatNode.getChildByName("Fishs").children;
            if (play) {
                for (let fish of fishChilds) {
                    let spineFish = fish.getComponent(sp.Skeleton);
                    spineFish.setSlotsToSetupPose();
                    // console.log("测试点 播放鱼动作 ", this.curSwimAniName);
                    // console.log("测试点 鱼id ", this.getFishResId());
                    spineFish.setAnimation(0, this.curSwimAniName, true);
                    spineFish.timeScale = this.curTimeScale;
                    this.rotatePedestal(true);
                }
            } else {
                for (let fish of fishChilds) {
                    let spineFish = fish.getComponent(sp.Skeleton);
                    spineFish.timeScale = 0;
                    spineFish.setAttachment("ice", "ice");
                    this.rotatePedestal(false);
                }
            }
        }
    }

     /**第一次初始化鱼的角度 不然会角度不对*/
    public setFishPosAndAngle(): boolean {
        if (super.setFishPosAndAngle()) {
            if (cc.isValid(this.combinatNode)) {
                if(this.curTimeScale != this.animSpeedArray[this.curSwinIndex].speed && this.isRun && this.isLive){ //冰冻不需要设置速度
                    let animSpeed = this.animSpeedArray[this.curSwinIndex].speed;

                    let fishChilds = this.combinatNode.getChildByName("Fishs").children;
                    for (let fish of fishChilds) {
                        let spineFish = fish.getComponent(sp.Skeleton);
                        spineFish.timeScale = animSpeed;
                    }
                    this.curTimeScale = animSpeed;
                }


                if (this.curSwimAniName != this.animSpeedArray[this.curSwinIndex].name && this.isRun && this.isLive) {
                    
                    let fishChilds = this.combinatNode.getChildByName("Fishs").children;
                    for (let fish of fishChilds) {
                        let spineFish = fish.getComponent(sp.Skeleton);
                        spineFish.setMix(this.curSwimAniName,this.animSpeedArray[this.curSwinIndex].name,1);
                        this.curSwimAniName = this.animSpeedArray[this.curSwinIndex].name
                        spineFish.setAnimation(0, this.curSwimAniName, true);
                    }
                }
            }
        }
        
        return true
    }

    //每帧更新鱼位置
    protected setFishPosition(): boolean {
        return super.setFishPosition();
    }

    public playDeathAnimation(repelPos?: cc.Vec2): void {
        super.playDeathAnimation(repelPos)

        if (!this.spineIsLoaded) {
            // console.log("鱼死亡 资源还没加载成功")
            this.notifyFishDeadEvent();
        }else{
            if (this.getFishIsGetByPlayer()) {
                //console.log("combina鱼被人打死 Fishid=" + this.fishOrdinal);
                this.playKilledAnimation(repelPos);
            } else {
                //console.log("combina鱼自然死亡 Fishid=" + this.fishOrdinal);
                this.notifyFishDeadEvent();
            }
        }
    }

    //设置鱼死亡
    public setFishPseudoDead(hideShadow: boolean = false,deadTime: any){
        super.setFishPseudoDead(hideShadow,deadTime)
        if (cc.isValid(this.combinatNode)) {
            let fishChilds = this.combinatNode.getChildByName("Fishs").children;
            for (let fish of fishChilds) {
                let spineFish = fish.getComponent(sp.Skeleton);
                spineFish.setSlotsToSetupPose();
                spineFish.setAnimation(0, this.curSwimAniName, true);
                spineFish.timeScale = this.curTimeScale;
                this.rotatePedestal(true);
            }
        }
    }


    //播放打死鱼动画
    public playKilledAnimation(repelPos?: cc.Vec2): void {
        super.playKilledAnimation(repelPos)
        this.node.stopAllActions();
        //没有动画就自定义死亡动画
        if (repelPos == undefined) repelPos = cc.v2(0, 0);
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

    /**鱼挣扎效果 */
    public playFishStruggle(){
        if (cc.isValid(this.combinatNode)) {
            let fishChilds = this.combinatNode.getChildByName("Fishs").children;
            for (let fish of fishChilds) {
                let spineFish = fish.getComponent(sp.Skeleton);
                spineFish.timeScale = this.deadSpeed;
            }
        }
    }

    /**鱼动作恢复 */
    public playFishRecovery(){
        if (cc.isValid(this.combinatNode)) {
            let fishChilds = this.combinatNode.getChildByName("Fishs").children;
            for (let fish of fishChilds) {
                let spineFish = fish.getComponent(sp.Skeleton);
                spineFish.timeScale = this.curTimeScale;
            }
        }
    }

    //计算鱼节点数据
    getLockPosByOriginData(){
        let findNodePos: cc.Vec3 = null
        if (cc.isValid(this.combinatNode)) {
            let fishs = this.combinatNode.getChildByName("Fishs")
            for (let index = 0; index < fishs.children.length; index++) {
                let fishNode = fishs.getChildByName(`Fish_${index}`)
                if (cc.isValid(fishNode)) {
                    let fishPos = fishs.convertToWorldSpaceAR(cc.v3(fishNode.position.x, fishNode.position.y));
                    if (this.checkIsInScene(fishPos)){
                        findNodePos = fishPos 
                        break
                    }
                }
            }
        }

        return findNodePos
    }

    //获取相对坐标 并且偏差位移 相对于 FishManager作为父节点
    //offset 有些获取坐标需要多些偏移量，例如锁定鱼的过程，子弹有个路程鱼已经不再原来位置了。
    public getCalculationLockPos(): cc.Vec3 {
        this.lockPos = this.getlockMiddlePosInScene() || this.getLockPosByOriginData() 
        return this.lockPos
    }
}