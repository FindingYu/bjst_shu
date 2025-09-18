import GlobalCsvData from "../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME } from "../../Data/GlobalDefine";
// import HallManager from "../../Hall/HallManager";
import { BundleMgr } from "../../Manager/BundleManager";
import MathUtil from "../../Utils/MathUtils";

const {ccclass, property} = cc._decorator;

@ccclass
export default class GameViewScene extends cc.Component {

    /**画碰撞线 */
    @property(cc.Toggle)
    drawLine: cc.Toggle = null;
    /**画勾选框 */
    @property(cc.Toggle)
    drawFrameLine: cc.Toggle = null;
    /**画锁定点 */
    @property(cc.Toggle)
    drawLockPointLine: cc.Toggle = null;

    /**画设计碰撞线 */
    protected drawHitLineNode: cc.Graphics = null;
    /**画锁定选择线框 */
    protected drawLockFrameNode: cc.Graphics = null;
    /**画锁定点 */
    protected drawLockPointNode: cc.Graphics = null;

    /**骨骼数 */    
    @property(cc.Label)
    boneCount: cc.Label = null;
    /**动画名称 */    
    @property(cc.EditBox)
    aniName: cc.EditBox = null;

    @property(cc.Node)
    aniNameList: cc.Node = null;
    @property(cc.Node)
    aniNameLabel: cc.Node = null;

    /**动画时长 */    
    @property(cc.Label)
    aniTIme: cc.Label = null;

    /**召唤鱼id */    
    @property(cc.EditBox)
    summonId: cc.EditBox = null;

    /**鱼 */
    @property(sp.Skeleton)
    fish: sp.Skeleton = null;

    /**鱼id */
    private fishMap:number[] = []
    private fishIdx:number = 0
    private curAminate:string = ""

    //骨骼点数据
    protected middleBoneNode:any = null
    protected foodBoneNode:any = null

    protected hBoneNode:any[] = []
    protected vBoneNode:any[] = []

    /**鱼的圆碰撞偏移 */
    protected colliderOffset: cc.Vec3[] = [];
    /**鱼的宽高 */
    protected fishRadius: any[] = [];
    protected colliderPoints:cc.Vec2[] = [];

    start () {
        this.drawHitLineNode = this.fish.node.getChildByName("drawHitLine").getComponent(cc.Graphics)
        this.drawLockFrameNode = this.fish.node.getChildByName("drawLockFrame").getComponent(cc.Graphics)
        this.drawLockPointNode = this.fish.node.getChildByName("drawLockPoint").getComponent(cc.Graphics)

        GlobalCsvData.getInstance().fishSettingList.forEach((value,key)=>{
            this.fishMap.push(key)
　　　　 })
        this.fishMap.sort((a, b) => a - b)
        this.summonId.string = this.fishMap[this.fishIdx].toString()
        this.callFish()
    }

    /**召唤一条鱼 */
    callFish(){
        if (Number(this.summonId.string)) {
            for (let index = 0; index < this.fishMap.length; index++) {
                if (this.fishMap[index] == Number(this.summonId.string)) {
                    this.fishIdx = index
                    break
                }
            }

            this.summonId.string = this.fishMap[this.fishIdx].toString()
            let resId = GlobalCsvData.getInstance().getFishInfoById(Number(this.summonId.string)).resId;
            let pathStr = "Fish" + "/" + resId + "/" + "fish_" + resId;
            window["AssetsUtil"].loadBundleSpine("FishBundle", pathStr, function(asset: sp.SkeletonData){
                if (cc.isValid(this.node)) {
                    this.fish.skeletonData = asset;

                    this.aniNameList.removeAllChildren()
                    // @ts-ignore
                    let animations = this.fish.attachUtil._skeleton.data.animations
                    for (let index = 0; index < animations.length; index++) {
                        let element = animations[index];
                        let name_l = cc.instantiate(this.aniNameLabel);
                        name_l.active = true;
                        name_l.on("click",()=>{
                            this.setCurAminate(index)
                        })
                        name_l.getComponent(cc.Label).string = element.name;
                        this.aniNameList.addChild(name_l)
                    }
                    this.aniNameList.height = animations.length * this.aniNameLabel.getComponent(cc.Label).lineHeight;

                    /**默认第一个动画 */
                    if (animations.length > 0) {
                        this.setCurAminate(0)
                    }

                    // @ts-ignore
                    let bones = this.fish.attachUtil._skeleton.data.bones
                    this.boneCount.string = bones.length

                    this.analysisBones()

                    let fishConfig = GlobalCsvData.getInstance().getFishInfoById(Number(this.summonId.string));   //暂时写4做测试
                    this.colliderOffset = []
                    if (fishConfig.colliderOffset ) {
                        this.colliderOffset.push(fishConfig.colliderOffset);
                    }
                    this.fishRadius = [fishConfig.radius[0], fishConfig.radius[1]];
                    this.colliderPoints = fishConfig.colliderPoints
                }
            }.bind(this));
        }
    }

     //计算骨骼节点
     analysisBones(){
        this.hBoneNode = []
        this.vBoneNode = []
        this.middleBoneNode = this.fish.findBone("hit_m")
        this.foodBoneNode = this.fish.findBone("food_carnival")
        
        let idx = 1
        while(true){
            let boneName = "hit_h_" + this.fixBoneName(idx)
            let boneNode = this.fish.findBone(boneName)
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
            let boneNode = this.fish.findBone(boneName)
            if (boneNode) {
                this.vBoneNode.push(boneNode)
                idx++
            }else{
                break
            }
        }
    }

    fixBoneName(idx: number): string{
        if (idx < 10) {
            return "0" + idx
        }

        return idx.toString()
    }

    /**设置当前动画 */
    setCurAminate(idx:number){
        // @ts-ignore
        let animations = this.fish.attachUtil._skeleton.data.animations

        this.curAminate = animations[idx].name
        this.fish.setSlotsToSetupPose();
        this.fish.setAnimation(0, this.curAminate, true);
        this.fish.timeScale = 1.0;
        this.aniName.string = this.curAminate

        let durtion = animations[idx].duration;
        this.aniTIme.string = durtion.toFixed(2) + 'S'
    }

    /**召唤前一条鱼 */
    callUpwardFish(){
        this.fishIdx -= 1
        if (this.fishIdx < 0) {
            this.fishIdx = this.fishMap.length - 1
        }
        this.summonId.string = this.fishMap[this.fishIdx].toString()
        this.callFish()
    }

    /**召唤后一条鱼 */
    callNextFish(){
        this.fishIdx += 1
        if (this.fishIdx > this.fishMap.length - 1) {
            this.fishIdx = 0
        }
        this.summonId.string = this.fishMap[this.fishIdx].toString()
        this.callFish()
    }

    /**冰冻 */
    frozen(event:any, customEventData:any){
        // console.log(customEventData)
        if (customEventData == "1") {
            this.fish.timeScale = 0;
            this.fish.setAttachment("ice", "ice");
        } else {
            this.fish.setSlotsToSetupPose();
            this.fish.setAnimation(0, this.curAminate, true);
            this.fish.timeScale = 1.0;
        }
    }

    /**创建drawLineNode */
    update(){
        this.drawHitLine()
        this.drawChooseFrame()
        this.drawLockPoint()
    }

    /**画设计碰撞线 */
    drawHitLine()
    {   
        this.drawHitLineNode.clear()
        if (this.drawLine.isChecked) {
            if (this.hBoneNode.length > 1 || this.vBoneNode.length > 1) { //至少两个点才能画线
                /**水平碰撞点画线 */
                this.drawBoneHitLine(this.hBoneNode)
                this.drawBoneHitLine(this.vBoneNode)
            }else{
                /**表碰撞点画线 */
                for (let index = 0; index < this.colliderOffset.length; index++) {
                    let fishPos = this.colliderOffset[index];
                    let h_startPos = cc.v2(fishPos.x + this.fishRadius[0] * 0.5, fishPos.y);
                    let h_endPos = cc.v2(fishPos.x - this.fishRadius[0] * 0.5, fishPos.y)

                    this.drawHitLineNode.moveTo(h_startPos.x, h_startPos.y);
                    this.drawHitLineNode.lineTo(h_endPos.x, h_endPos.y);
                    this.drawHitLineNode.stroke();
                    this.drawHitLineNode.fill();

                    let v_startPos = cc.v2(fishPos.x, fishPos.y + this.fishRadius[1] * 0.5);
                    let v_endPos = cc.v2(fishPos.x, fishPos.y - this.fishRadius[1] * 0.5);

                    this.drawHitLineNode.moveTo(v_startPos.x, v_startPos.y);
                    this.drawHitLineNode.lineTo(v_endPos.x, v_endPos.y);
                    this.drawHitLineNode.stroke();
                    this.drawHitLineNode.fill();
                }
            }
        }
    }

    /**骨骼画线 */
    drawBoneHitLine(boneNode:any,color?:any){
        if (boneNode.length > 0 ) {
            /**水平碰撞点画线 */
            let startBone = boneNode[0];
            let startBoneWorldPos = this.fish.node.convertToWorldSpaceAR(cc.v3(startBone.worldX, startBone.worldY));
            let startBoneNodePos = this.node.convertToNodeSpaceAR(cc.v3(startBoneWorldPos.x, startBoneWorldPos.y));

            let startPos = cc.v2(startBoneNodePos.x, startBoneNodePos.y);
            if (color) {
                this.drawLockPointNode.fillColor = color
                this.drawLockPointNode.circle(startPos.x, startPos.y,this.drawLockPointNode.lineWidth*2)
                this.drawLockPointNode.stroke();
                this.drawLockPointNode.fill();
            }else{
                this.drawHitLineNode.moveTo(startPos.x, startPos.y);
            }
            
            for (let index = 1; index < boneNode.length; index++) {
                let midBone = boneNode[index];
                let midBoneWorldPos = this.fish.node.convertToWorldSpaceAR(cc.v3(midBone.worldX, midBone.worldY));
                let midBoneNodePos = this.node.convertToNodeSpaceAR(cc.v3(midBoneWorldPos.x, midBoneWorldPos.y));
                let midPos = cc.v2(midBoneNodePos.x, midBoneNodePos.y);

                if (color) {
                    this.drawLockPointNode.circle(midPos.x, midPos.y,this.drawLockPointNode.lineWidth*2)
                    this.drawLockPointNode.stroke();
                    this.drawLockPointNode.fill();
                }else{
                    this.drawHitLineNode.lineTo(midPos.x, midPos.y);
                    this.drawHitLineNode.stroke();
                    this.drawHitLineNode.fill();
                    this.drawHitLineNode.moveTo(midPos.x, midPos.y);
                }
            }
        }
    }

    /**画锁定选择框 */
    drawChooseFrame(){
        this.drawLockFrameNode.clear()
        if (this.drawFrameLine.isChecked) {
            if (this.colliderPoints.length > 0) {
                this.drawLockFrameNode.clear()
                let startPoint:cc.Vec2 = this.colliderPoints[0];
                this.drawLockFrameNode.moveTo(startPoint.x,startPoint.y);

                for (let index = 1; index < this.colliderPoints.length; index++) {
                    let point = this.colliderPoints[index];
                    this.drawLockFrameNode.lineTo(point.x, point.y);
                    this.drawLockFrameNode.stroke();
                    this.drawLockFrameNode.fill();
        
                    this.drawLockFrameNode.moveTo(point.x, point.y);
                }
                this.drawLockFrameNode.lineTo(startPoint.x, startPoint.y);
                this.drawLockFrameNode.stroke();
                this.drawLockFrameNode.fill();
            }else{
                let boneNode:any[] = [] 
                if (this.hBoneNode.length > 0) {
                    boneNode = this.hBoneNode
                }else if (this.vBoneNode.length > 0) {
                    boneNode = this.vBoneNode
                }
                
                if (boneNode.length > 0) {
                    let startBone = boneNode[0];
                    let startBoneWorldPos = this.fish.node.convertToWorldSpaceAR(cc.v3(startBone.worldX, startBone.worldY));
                    let startBoneNodePos = this.node.convertToNodeSpaceAR(cc.v3(startBoneWorldPos.x, startBoneWorldPos.y));
                    let startPos = cc.v3(startBoneNodePos.x, startBoneNodePos.y);
                    
                    for (let index = 1; index < boneNode.length; index++) {
                        let midBone = boneNode[index];
                        let midBoneWorldPos = this.fish.node.convertToWorldSpaceAR(cc.v3(midBone.worldX, midBone.worldY));
                        let midBoneNodePos = this.node.convertToNodeSpaceAR(cc.v3(midBoneWorldPos.x, midBoneWorldPos.y));
                        let midPos = cc.v3(midBoneNodePos.x, midBoneNodePos.y);
            
                        let rectPoinit = this.getRectPoint(startPos,midPos,this.fishRadius[1] / 2)
                        if (rectPoinit.length == 4) {
                            this.drawLockFrameNode.moveTo(rectPoinit[0].x, rectPoinit[0].y);
            
                            for (let i = 1; i < rectPoinit.length; i++) {
                                let point = rectPoinit[i];
            
                                this.drawLockFrameNode.lineTo(point.x, point.y);
                                this.drawLockFrameNode.stroke();
                                this.drawLockFrameNode.fill();
            
                                this.drawLockFrameNode.moveTo(point.x, point.y);
                            }
            
                            this.drawLockFrameNode.lineTo(rectPoinit[0].x, rectPoinit[0].y);
                            this.drawLockFrameNode.stroke();
                            this.drawLockFrameNode.fill();
                        }
                        startPos = midPos
                    }
                }
            }
        }
    }

    /**画锁定点 */
    drawLockPoint(){
        this.drawLockPointNode.clear()
        if (this.drawLockPointLine.isChecked) {
            if (this.middleBoneNode) {
                let startBoneWorldPos = this.fish.node.convertToWorldSpaceAR(cc.v3(this.middleBoneNode.worldX, this.middleBoneNode.worldY));
                let startBoneNodePos = this.node.convertToNodeSpaceAR(cc.v3(startBoneWorldPos.x, startBoneWorldPos.y));
                let startPos = cc.v2(startBoneNodePos.x, startBoneNodePos.y);
                
                this.drawLockPointNode.fillColor = cc.Color.GREEN
                this.drawLockPointNode.circle(startPos.x, startPos.y,this.drawLockPointNode.lineWidth*2)
                this.drawLockPointNode.stroke();
                this.drawLockPointNode.fill();
            }

            if (this.foodBoneNode) {
                this.fish.node.getChildByName("FoodFishItem").active = true

                let startBoneWorldPos = this.fish.node.convertToWorldSpaceAR(cc.v3(this.foodBoneNode.worldX, this.foodBoneNode.worldY));
                let startBoneNodePos = this.node.convertToNodeSpaceAR(cc.v3(startBoneWorldPos.x, startBoneWorldPos.y));
                let startPos = cc.v2(startBoneNodePos.x, startBoneNodePos.y);
                
                this.drawLockPointNode.fillColor = cc.Color.RED
                this.drawLockPointNode.circle(startPos.x, startPos.y,this.drawLockPointNode.lineWidth*2)
                this.drawLockPointNode.stroke();
                this.drawLockPointNode.fill();

                let foodFishItemPos = this.fish.node.convertToNodeSpaceAR(cc.v3(startBoneWorldPos.x, startBoneWorldPos.y));
                this.fish.node.getChildByName("FoodFishItem").position = cc.v3(foodFishItemPos.x, foodFishItemPos.y)
            }else{
                this.fish.node.getChildByName("FoodFishItem").active = false
            }

            this.drawBoneHitLine(this.hBoneNode,cc.Color.BLUE)
            this.drawBoneHitLine(this.vBoneNode,cc.Color.YELLOW) 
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

    /**鱼预览 */
    onBackClick(){
        // HallManager.getInstance().quickStartGame();
    }
}
