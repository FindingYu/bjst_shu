import { ProtoId } from "../../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_HALL_LAYER, MAX_ZINDEX, RES_PATH } from "../../../../Data/GlobalDefine";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import { BundleMgr } from "../../../../Manager/BundleManager";
import PoolManager from "../../../../Manager/PoolManager";
import PersistRootManager from "../../../../PersistNode/PersistRootManager";
import { IFishInfo, IFishPath, IFishPointPath } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import FishPathManager from "../../../Resource/FishPathManager";
import { NormalFishManager } from "../NormalFishManager";
import BaseFish from "./BaseFish";

const enum EPropState{
    Complete,
    Break_One,
    Break_Two
}

const { ccclass, property } = cc._decorator;

@ccclass()
export class PropBreakFish extends BaseFish {

    /**属性 */
    private shield_h:sp.Skeleton = null;
    private shield_q:sp.Skeleton = null;
    private propIco:cc.Sprite = null;
    private state:EPropState = EPropState.Complete;

    onDestroy() {
        super.onDestroy()

        this.removeListener()
    }

    //清理所有状态
    clearAllStatus(){
        super.clearAllStatus()

        if (cc.isValid(this.propBreakNode)) {
            PoolManager.getInstance().putNode(this.propBreakNode);
        }

        this.removeListener()
    }

    addListener(){
        
    }

    removeListener(){
        
    }

    recivedMsg(cmd: number, data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }

        if(data.id == this.fishInfo.id && data.type == 1){
            this.fishInfo.gameItem.curBlood = data.value;

            let curState = EPropState.Complete;
            if(this.fishInfo.gameItem.curBlood > this.fishInfo.gameItem.totalBlood * 0.6){//完整
                curState = EPropState.Complete;
            }else if(this.fishInfo.gameItem.curBlood >= this.fishInfo.gameItem.totalBlood * 0.3){//裂痕1
                curState = EPropState.Break_One;
            }else if(this.fishInfo.gameItem.curBlood >= 0){//裂痕2
                curState = EPropState.Break_Two;
            }

            if(curState != this.state){
                if(curState == EPropState.Break_One){
                    // console.log("准备进入第一层击破")
                    this.shield_h.setAnimation(0,"js1",false);
                    this.shield_q.setAnimation(0,"js1",false);
                }else if(curState == EPropState.Break_Two){
                    // console.log("准备进入第二层击破")
                    this.shield_h.setAnimation(0,"js2",false);
                    this.shield_q.setAnimation(0,"js2",false);
                }
            }

            this.state = curState;
        }
    }

    addSkeleListener(){
        this.shield_h.setCompleteListener((trackEntry) => {
            let animationName = trackEntry.animation ? trackEntry.animation.name : "";
            if(animationName == "js1"){
                // console.log("正式进入第一层击破")
                if(this.state == EPropState.Break_One){
                    this.shield_h.setAnimation(0,"loop2",true);
                    this.shield_q.setAnimation(0,"loop2",true);
                }
            }else if(animationName == "js2"){
                // console.log("正式进入第二层击破")
                if(this.state == EPropState.Break_Two){
                    this.shield_h.setAnimation(0,"loop3",true);
                    this.shield_q.setAnimation(0,"loop3",true);
                }
            }else if(animationName == "js3" || animationName == "xs1" || animationName == "xs2" || animationName == "xs3"){
                // console.log("死亡")
                this.notifyFishDeadEvent();
            }
        });
    }

    async createFish(fishInfo: IFishInfo,immediately:boolean = false, combinatNode?:cc.Node,callback?:Function){
        this.addListener()
        this.initFishData()
        await this.createFishData(fishInfo,combinatNode).then(()=>{
            this.analysisPathAllPoints(fishInfo)
            this.assignmentFishInfo(fishInfo)

            this.createFishSwim(fishInfo,immediately);
            this.addSkeleListener();
            /**创建完成 回调 */
            callback && callback()
        },()=>{
            this.notifyFishDeadEvent();
        })
    }

    initFishData(){
        super.initFishData();
        this.node.scaleX = 1;
        this.node.scaleY = 1;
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
            let fishPos = this.getPropPoint(fishInfo)

            let passTime = Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - Number(fishInfo.birthTime); //已经过去多久
            let endTime =  fishInfo.gameItem.totalTime - passTime/1000
            fishPathObj = FishPathManager.getInstance().parseProBreakPath(fishInfo,fishPos);
            if (fishPathObj == null) return;
            fishPointPath = FishPathManager.getInstance().generatePathPoints(pathId, fishPathObj.pathArray, false);
            this.pathAllPoints = fishPointPath.pathAllPoints;
            this.animSpeedArray = fishPointPath.animSpeedArray;
        }
    }

     /** 赋值鱼配置信息*/
     assignmentFishInfo(fishInfo: IFishInfo){
        this.zIndex = MAX_ZINDEX - 1;
        this.setFishOrdinal(fishInfo.id);
        this.setFishType(fishInfo.type);
        this.setFishIsLive(true);
        this.setFishPay(99999);
        this.fishRadius = [this.propBreakNode.width, this.propBreakNode.height];
        this.lockMiddle = cc.v3(0,0)
        this.colliderOffset.push(cc.v3(0,0));
        this.collider = this.node.getComponent(cc.PolygonCollider);

        this.collider.points.push(cc.v2(0,-this.propBreakNode.height/2))
        this.collider.points.push(cc.v2(this.propBreakNode.width/2,0))
        this.collider.points.push(cc.v2(0,this.propBreakNode.height/2))
        this.collider.points.push(cc.v2(-this.propBreakNode.width/2,0))

        this.notifyFishType()
    }

    //创建鱼接口函数 异步函数，可以在调用处.then(()=>{})执行别的逻辑
    createFishData(fishInfo: IFishInfo,propBreakNode:cc.Node) {
        this.fishInfo = fishInfo;
        if (cc.isValid(propBreakNode)) {
            this.spineIsLoaded = true;
            this.propBreakNode = propBreakNode
            propBreakNode.parent = this.node
            propBreakNode.position = cc.v3(0,0)
            propBreakNode.scale = this.resScale/100;

            this.shield_h = propBreakNode.getChildByName("shield_h").getComponent(sp.Skeleton)
            this.shield_q = propBreakNode.getChildByName("shield_q").getComponent(sp.Skeleton) 
            this.propIco = propBreakNode.getChildByName("propIco").getComponent(cc.Sprite)

            return new Promise((resolve, reject) => {
                var _path = GlobalCsvData.getInstance().getItemConfById(this.fishInfo.gameItem.itemId).icon;
                window["AssetsUtil"].loadBundleImg("FishBundle", _path, null, function(res: cc.SpriteFrame){
                    if(cc.isValid(this.node)){
                        this.propIco.node.active = true
                        this.propIco.spriteFrame = res;
                        this.shield_h.setAnimation(0,"loop",true);
                        this.shield_q.setAnimation(0,"loop",true);
    
                        resolve(true)
                    }else{
                        reject("")
                    }
                }.bind(this));
            })
        }
    }

      /*********** * child class must impl function *********/
    //创建鱼游动
    createFishSwim(fishInfo: IFishInfo,immediately:boolean = false): void {
        this.createTime = fishInfo.birthTime; //记录原始出生时间
        this.setBirthTime(Number(this.createTime)); //很早出生 被冰冻耽误了
        this.curSwinIndex = parseInt(this.getExistTime().toString());
        if (!this.achieveCurSwinIndex()) {
            return
        }

        this.node.zIndex = this.zIndex;
        this.run()
    }

    getPropPoint(fishInfo: any){
        let pathId = fishInfo.gameItem.fishInfo.pathId;
        let pathAllPoints:cc.Vec3[] = null;
        let cacheFishPointPath = FishPathManager.getInstance().getPathPointInMap(pathId);
        if (cacheFishPointPath != undefined) {
            pathAllPoints = cacheFishPointPath.pathAllPoints
        } else {
            let fishPathObj: IFishPath = null;
            let fishPointPath: IFishPointPath = null;
            if (fishInfo.gameItem.fishInfo.route != null && fishInfo.gameItem.fishInfo.route != "") {  //召唤鱼是服务器下发鱼线
                fishPathObj = FishPathManager.getInstance().parseCustomPath(fishInfo.gameItem.fishInfo);
                if (fishPathObj == null) return;
                fishPointPath = FishPathManager.getInstance().generatePathPoints(pathId, fishPathObj.pathArray, false);
            } else {
                fishPathObj = FishPathManager.getInstance().getPathInfoById(pathId);
                if (fishPathObj == null) return;
                fishPointPath = FishPathManager.getInstance().generatePathPoints(pathId, fishPathObj.pathArray);
            }
            pathAllPoints = fishPointPath.pathAllPoints;
        }

        let curSwinIndex = parseInt(((fishInfo.birthTime - fishInfo.gameItem.fishInfo.createTime - fishInfo.gameItem.fishInfo.historyFrozen) / (1000 / (60*60/60))).toString());
        if (curSwinIndex > pathAllPoints.length - 1) { //鱼生存点超出鱼线
            curSwinIndex =  pathAllPoints.length - 1;
        }
        
        if (curSwinIndex < 0) { //鱼还不在鱼线上
            curSwinIndex =  0;
        }

        let nodePos = pathAllPoints[curSwinIndex];
        if (GameScene.getInstance().getPlayerSelf()?.getPlayerPosId() > 1) {
            nodePos = cc.v3(nodePos.x, cc.view.getDesignResolutionSize().height - nodePos.y);
        }

        if(nodePos.x < 170){
            nodePos.x = 320 + this.propBreakNode.width;
        }
        if(nodePos.x > 1390){
            nodePos.x = 1390 - this.propBreakNode.width;
        }
        if(nodePos.y < 60){
            nodePos.y = 60 + this.propBreakNode.height;
        }
        if(nodePos.y > 660){
            nodePos.y = 660 - this.propBreakNode.height;
        }
        return nodePos;
    }

    setLeaveFish(speed?:number,timeScale?:number): void {
       
    }

    //播放击中动画
    public playHitAmin(action?: boolean) {
        if(cc.isValid(this.propBreakNode)){
            this.shield_h.getComponent(cc.Animation).play("HitAnim");
            this.shield_q.getComponent(cc.Animation).play("HitAnim");
        }
    }

    public playDeathAnimation(repelPos?: cc.Vec2): void {
        super.playDeathAnimation(repelPos)

        if (!this.spineIsLoaded) {
            // console.log("PropBreakNode鱼死亡 资源还没加载成功")
            this.notifyFishDeadEvent();
        }else{
            if (this.getFishIsGetByPlayer()) {
                // console.log("PropBreakNode鱼被人打死 Fishid=" + this.fishOrdinal);
                this.shield_h.setAnimation(0,"js3",false);
                this.shield_q.setAnimation(0,"js3",false);
                this.propIco.node.active = false
            } else {
                // console.log("PropBreakNode鱼自然死亡 Fishid=" + this.fishOrdinal,this.state);
                if(this.state == EPropState.Complete){
                    this.shield_h.setAnimation(0,"xs1",false);
                    this.shield_q.setAnimation(0,"xs1",false);
                } else if(this.state == EPropState.Break_One) {
                    this.shield_h.setAnimation(0,"xs2",false);
                    this.shield_q.setAnimation(0,"xs2",false);
                } else if(this.state == EPropState.Break_Two) {
                    this.shield_h.setAnimation(0,"xs3",false);
                    this.shield_q.setAnimation(0,"xs3",false);
                }  
            }
        }
    }

    //获取相对坐标 并且偏差位移 相对于 FishManager作为父节点
    //offset 有些获取坐标需要多些偏移量，例如锁定鱼的过程，子弹有个路程鱼已经不再原来位置了。
    public getCalculationLockPos(): cc.Vec3 {
        this.lockPos = this.getlockMiddlePosInScene()
        return this.lockPos
    }
}