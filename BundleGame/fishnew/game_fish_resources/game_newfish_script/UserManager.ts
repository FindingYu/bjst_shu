// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import BulletsManager from "./BulletsManager";
import fishBaseComponent from "./newfishBaseComponent";


const {ccclass, property} = cc._decorator;

@ccclass
export default class UserManager extends fishBaseComponent {

    private static _instance: UserManager | null = null;

    /**
     * 获取单例实例
     * @returns {UserManager}
     */
    public static getInstance(): UserManager {
        if (!this._instance) {
            this._instance = new UserManager();
        }
        return this._instance;
    }


    UserNode:cc.Node[] = []

    //炮台容器
    paoContainer:cc.Node = null
    // 自己的炮台
    selfPao:cc.Node = null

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


    //初始化炮台
    public initPao(paoFather:cc.Node,paoItem:cc.Prefab) {
        this.paoContainer = paoFather

        


        let locationlist = [cc.v2(-400,-1*cc.winSize.height/2),cc.v2(400,-1*cc.winSize.height/2),
            cc.v2(-400,cc.winSize.height/2),cc.v2(400,cc.winSize.height/2)
        ]

        this.paoContainer.removeAllChildren()
        // 在这里进行必要的初始化操作
        for (let index = 0; index < 4; index++) {
            let pao = cc.instantiate(paoItem)
            pao.setPosition(locationlist[index])
            if(index > 1){
                pao.scaleY = -1
            }else{
                pao.scaleY = 1
            }
            pao.active = true
            this.paoContainer.addChild(pao)

            this.UserNode.push(pao)

            //定义自己的炮台
            if(index == 0){
                this.selfPao = pao
            }
            
        }


        this.paoContainer.on(cc.Node.EventType.TOUCH_START, this.onbegintouch, this);
        this.paoContainer.on(cc.Node.EventType.TOUCH_MOVE, this.onTouch, this);
        this.paoContainer.on(cc.Node.EventType.TOUCH_END, this.onEnd, this);
    }

    isTouchDown = false
    //按住连续发射子弹
    downcreateBullet(){
        if(this.isTouchDown){
            
        }
    }

    
    // 炮弹按下
    private onbegintouch(touch: cc.Touch) {
        if (!this.paoContainer || !this.selfPao) return;
    
        // 获取触摸点的屏幕坐标
        const touchPos = touch.getLocation(); // 屏幕坐标
    
        // 获取炮台的旋转节点
        const paonode = this.selfPao.getChildByName("paonode");
        if (!paonode) {
            cc.error("Cannot find paonode under selfPao!");
            return;
        }
    
        // 将触摸点从世界坐标转换为 paoContainer 的本地坐标
        // const localTouchPos = this.paoContainer.convertToNodeSpaceAR(touchPos);
    
        const localTouchPos = this.worldPosToSpacePos(this.selfPao,touchPos)
        // console.log("touchPostouchPostouchPos",touchPos)
        // console.log("localTouchPos",localTouchPos)
        // 炮台中心相对于 paoContainer 的本地坐标
        const paoCenterPos = paonode.position;
    
        // 计算触摸点相对于炮台中心的方向向量
        const dirX = localTouchPos.x - paoCenterPos.x;
        const dirY = localTouchPos.y - paoCenterPos.y;
    
        // 计算旋转角度
        const angle = Math.atan2(dirY, dirX) * 180 / Math.PI; // 弧度转角度
    
        // 设置炮台的旋转角度（注意：这里假设炮台初始朝向为Y轴正方向）
        paonode.angle =  angle - 90;
        if(paonode.angle <= -80){
             // 如果初始方向为Y轴正方向
             paonode.angle = -80
        }
        
        if(paonode.angle >= 80){
            paonode.angle = 80
        }

        BulletsManager.getInstance().createBullet(0,paonode.angle)
        
    }

    //鼠标松开
    private onEnd(touch: cc.Touch){

    }

    //鼠标移动
    private onTouch(touch: cc.Touch) {
        if (!this.paoContainer || !this.selfPao) return;
    
        // 获取触摸点的屏幕坐标
        const touchPos = touch.getLocation(); // 屏幕坐标
    
        // 获取炮台的旋转节点
        const paonode = this.selfPao.getChildByName("paonode");
        if (!paonode) {
            cc.error("Cannot find paonode under selfPao!");
            return;
        }
    
        // 将触摸点从世界坐标转换为 paoContainer 的本地坐标
        // const localTouchPos = this.paoContainer.convertToNodeSpaceAR(touchPos);
    
        const localTouchPos = this.worldPosToSpacePos(this.selfPao,touchPos)
        // console.log("touchPostouchPostouchPos",touchPos)
        // console.log("localTouchPos",localTouchPos)
        // 炮台中心相对于 paoContainer 的本地坐标
        const paoCenterPos = paonode.position;
    
        // 计算触摸点相对于炮台中心的方向向量
        const dirX = localTouchPos.x - paoCenterPos.x;
        const dirY = localTouchPos.y - paoCenterPos.y;
    
        // 计算旋转角度
        const angle = Math.atan2(dirY, dirX) * 180 / Math.PI; // 弧度转角度
    
        // 设置炮台的旋转角度（注意：这里假设炮台初始朝向为Y轴正方向）
        if(angle - 90 >= -80 && angle - 90 <= 80){
            paonode.angle =  angle - 90; // 如果初始方向为Y轴正方向
        }
        
    }
    
    
    
    

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {

    }

    // update (dt) {}
}
