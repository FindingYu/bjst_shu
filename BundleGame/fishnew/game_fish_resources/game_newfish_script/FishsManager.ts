// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import BulletView from "./BulletView";
import fishBaseComponent from "./newfishBaseComponent";
import FishView from "./FishView";
import PaoView from "./PaoView";
import UserManager from "./UserManager";
import FishLine from "./FishLine"


const {ccclass, property} = cc._decorator;

@ccclass
export default class FishsManager extends fishBaseComponent {

    private static _instance: FishsManager | null = null;

    /**
     * 获取单例实例
     * @returns {FishsManager}
     */
    public static getInstance(): FishsManager {
        if (!this._instance) {
            this._instance = new FishsManager();
        }
        return this._instance;
    }


    //鱼容器
    fishContainer:cc.Node = null
    //鱼模型
    fishNode:cc.Prefab = null
    //鱼形预制体数组
    public fishPrefList:cc.Prefab[] = []

    //鱼线数据
    fishLineData = {}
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

    public initFish(fishFather:cc.Node,fishView:cc.Prefab){
        // 初始化鱼
        this.fishContainer = fishFather
        this.fishNode = fishView
        //初始化鱼线
        this.fishLineData = FishLine.getAllData()
        
        
        

        
    }

    //测试创建鱼
    public testcreatfish(){
        for (let index = 1; index < 4; index++) {
            let yuindex = Math.floor(Math.random() * (19 - 1 + 1)) + 1
            let lujin = Math.floor(Math.random() * (28 - 1 + 1)) + 1
            let element = index;
            this.createFish(yuindex,lujin)
            
        }
    }

    private fish_list = []

    // 创建鱼 配置鱼线
    public createFish(id:number,lineID:number) {
        if (!this.fishNode  || !this.fishContainer) {
            console.error('请确保 fishContainer, fishContainer 和 fishContainer 都已正确赋值！');
            return;
        }
        
        let fish = cc.instantiate(this.fishNode);
        this.fishContainer.addChild(fish)
        fish.active = true
        fish.getComponent(FishView).creatFish(id)
        fish.getComponent(FishView).fishSwimData = this.fishLineData[String(lineID)]
        // console.log("初始化鱼线",this.fishLineData)
        
        // 将鱼储存起来
        this.fish_list.push(fish);
        fish.setPosition(cc.v2(this.fishLineData[String(lineID)]["StartPosX"],this.fishLineData[String(lineID)]["StartPosY"]));
        this.moveFishWithRotation(fish)

        // let xx = Math.floor(Math.random() * (1500 - 100 + 100)) + 100 - 900
        // let yy = Math.floor(Math.random() * (741 - 100 + 100)) + 100 - 350
        // fish.setPosition(xx,yy); // 设置鱼的初始位置
        // fish.angle = angle

       
    }

    //移除某条鱼
    public removeFish(id:number){
        for (let index = 0; index < this.fish_list.length; index++) {
            let fish = this.fish_list[index];
            if(fish.getComponent(FishView).fishID == id){
                fish.removeFromParent()
                fish = null
                this.fish_list.splice(index,1)
                return
            }
        }
    }



    // moveFishWithRotation(fishNode: cc.Node) {
    //     if (!fishNode) {
    //         console.error("鱼节点不存在！");
    //         return;
    //     }
    
    //     const fishData = fishNode.getComponent(FishView);
    //     if (!fishData || !fishData.fishSwimData) {
    //         console.error("鱼数据无效！");
    //         return;
    //     }
    
    //     const swimDataList = fishData.fishSwimData["PointData"];
    //     if (!swimDataList || swimDataList.length <= 0) {
    //         console.log(`鱼 ID ${fishData.fishID} 游动结束`);
    //         this.removeFish(fishData.fishID);
    //         return;
    //     }
    //     console.log("鱼线数据",fishData.fishSwimData)
    //     const startPosX = fishData.fishSwimData["StartPosX"];
    //     const startPosY = fishData.fishSwimData["StartPosY"];
    //     const swimData = swimDataList[0];
    
    //     if (!swimData || swimData["Speed"] == null || swimData["Duration"] == null || swimData["Ratotion"] == null) {
    //         console.error("游动数据无效！", swimData);
    //         return;
    //     }
    
    //     // 设置初始位置和旋转角度
    //     fishNode.setPosition(cc.v2(startPosX, startPosY));
    //     let nowangle = fishNode.angle
    //     fishNode.angle = fishNode.angle-swimData["Ratotion"]; // 顺时针为负
    
    //     // 计算方向和目标位置
    //     const radian = cc.misc.degreesToRadians(swimData["Ratotion"]);

    //     const direction = cc.v2(Math.cos(radian), Math.sin(radian));
    //     const distance = swimData["Speed"] * swimData["Duration"];
    //     const targetPos = cc.v2(startPosX + direction.x * distance, startPosY + direction.y * distance);
    
    //     console.log(`鱼 ID ${fishData.fishID} 阶段移动开始`, {
    //         startPos: { x: startPosX, y: startPosY },
    //         targetPos: { x: targetPos.x, y: targetPos.y },
    //         rotation: swimData["Ratotion"],
    //         speed: swimData["Speed"],
    //         duration: swimData["Duration"],
    //     });
    
    //     // 使用 cc.Action 创建动作
    //     const moveAction = cc.moveTo(swimData["Duration"], targetPos);
    //     const callbackAction = cc.callFunc(() => {
    //         // 更新鱼数据
    //         fishData.fishSwimData["PointData"].splice(0, 1);
    //         fishData.fishSwimData["StartPosX"] = targetPos.x;
    //         fishData.fishSwimData["StartPosY"] = targetPos.y;
    
    //         if (fishData.fishSwimData["PointData"].length > 0) {
    //             console.log(`鱼 ID ${fishData.fishID} 进入下一阶段`);
    //             this.moveFishWithRotation(fishNode);
    //         } else {
    //             console.log(`鱼 ID ${fishData.fishID} 游动结束`);
    //             this.removeFish(fishData.fishID);
    //         }
    //     });
    
    //     // 组合动作
    //     const sequenceAction = cc.sequence(moveAction, callbackAction);
    
    //     // 运行动作
    //     fishNode.runAction(sequenceAction);
    // }

    

    //鱼每个阶段的移动
    moveFishWithRotation(fishNode: cc.Node){
    // moveFishWithRotation(fishNode: cc.Node,startPos: cc.Vec2 | cc.Vec3,rotationAngle: number,speed: number,duration: number) {
        if (!fishNode) {
            console.error("鱼节点不存在！");
            return;
        }

        let fishData = fishNode.getComponent(FishView)
    
        // 设置初始位置
        // fishNode.setPosition(cc.v2(fishData.fishSwimData["StartPosX"],fishData.fishSwimData["StartPosY"]));
        
        let SwimList = fishData.fishSwimData["PointData"]
        
        if(SwimList.length <= fishData.swimindex){
            // 鱼游动结束了
            return
        }
        let swimData = SwimList[fishData.swimindex]
        
        


        // 设置旋转角度
        let nowangle = fishNode.angle
        fishNode.angle = -swimData["Ratotion"]; // Cocos Creator 2.x 的 angle 逆时针为正，顺时针为负
        // Speed
        fishData.lastrotate = fishData.lastrotate + swimData["Ratotion"]
        console.log("鱼儿游动阶段")
        console.log("开始位置：",cc.v2(fishData.fishSwimData["StartPosX"],fishData.fishSwimData["StartPosY"]))
        console.log("旋转角度：",fishData.lastrotate)

        // 计算移动方向
        const radian = cc.misc.degreesToRadians(swimData["Ratotion"]); // 转换角度为弧度
        const direction = cc.v2(Math.sin(radian), Math.cos(radian)); // 根据角度计算方向向量
    
        // 计算目标位置
        const distance = swimData["Speed"] * swimData["Duration"]; // 移动的总距离
        const targetPos = cc.v2(
            fishNode.x + direction.x * distance,
            fishNode.y + direction.y * distance
        );
    
        // 创建移动动作
        const moveAction = cc.moveTo(swimData["Duration"], targetPos);

        // 创建回调动作
        const callbackAction = cc.callFunc(() => {
            // let newlist = fishNode.getComponent(FishView).fishSwimData["PointData"]
            fishData.swimindex++

            if(fishNode.getComponent(FishView).fishSwimData["PointData"].length <= fishData.swimindex){
                // 鱼游动结束了
                this.removeFish(fishNode.getComponent(FishView).fishID)
                console.log("移除鱼")
                return
            }
            else{
                console.log("鱼游动进入下一阶段")
                this.moveFishWithRotation(fishNode)
            }
        });

        // 组合动作
        const sequenceAction = cc.sequence(moveAction, callbackAction);
        // 运行动作
        fishNode.runAction(sequenceAction);
    }
    




    
    
}
