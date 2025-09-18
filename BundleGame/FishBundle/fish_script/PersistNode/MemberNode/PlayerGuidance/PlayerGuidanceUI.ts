import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { i18nMgr } from "../../../i18n/i18nMgr";
import TextConversManager from "../../../Manager/TextConversManager";
import PersistRootManager from "../../PersistRootManager";
import GuidanceManager from "./GuidanceManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class PlayerGuidanceUI extends cc.Component {

    /**遮罩位置 */
    @property(cc.Node)
    mask: cc.Node = null!;

    /**引导节点 */
    @property(cc.Node)
    guideNode: cc.Node = null!;

    /**引导点击图片 */
    @property(cc.Node)
    sprite: cc.Node = null!;

    /**箭头节点 */
    @property(cc.Node)
    arrowNode: cc.Node = null!;

    /**描述节点B */
    @property(cc.Node)
    descBNode: cc.Node = null!;

    /**手指 */
    @property(cc.Node)
    fingerNode: cc.Node = null!;

    /**描述节点A */
    @property(cc.Node)
    descANode: cc.Node = null!;

    /**描述文字 */
    @property(cc.Node)
    itemNode: cc.Node = null!;

    /**跳过引导 */
    @property(cc.Node)
    skilp: cc.Node = null

    private clickSize:cc.Size = cc.size(0,0)

    onLoad () {
        this.node.on(cc.Node.EventType.TOUCH_START, this.touchEvent, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.touchEvent, this);

        this.guideNode.zIndex = this.mask.zIndex + 2
        this.itemNode.active = false
        this.pauseGuidanceInfo()
    }

    //触摸点击事件
    touchEvent(touch: cc.Event.EventTouch) {
        // @ts-ignore
        this.node._touchListener.setSwallowTouches(!this.pointInsideCircle(touch.getLocation()));
    }

    //跳过引导
    async skipGuidance(){
        let popupWinNode = await PersistRootManager.getInstance()?.showPopWinUI();
        popupWinNode.showTipsDlg(i18nMgr._getLabel("tipswin_skip"),()=>{
            GuidanceManager.getInstance().sendGuidanceStep(GlobalCsvData.getInstance().guidanceConf.size - 1)
            GuidanceManager.getInstance().setStep(GlobalCsvData.getInstance().guidanceConf.size)
            GuidanceManager.getInstance().skip = true
        },()=>{})
    }

    //设置引导
    async showGuidanceInfo(step:number,guideNode:cc.Node = null,pos:cc.Vec3,posDesc:cc.Vec3 = cc.v3(0,0),callback:Function = null){
        this.pauseGuidanceInfo()
        if(cc.isValid(guideNode)){
            this.sprite.getComponent(cc.Sprite).spriteFrame = guideNode.getComponent(cc.Sprite).spriteFrame
            this.sprite.active = false
            this.clickSize = guideNode.getContentSize()
        }else{
            this.sprite.active = false
            this.clickSize = cc.size(0,0)
        }
        
        let introduceAConf = TextConversManager.getInstance().getGuidanceIntroduceAById(step)
        let introduceBConf = TextConversManager.getInstance().getGuidanceIntroduceBById(step)
        if(introduceAConf.length > 0 || introduceBConf.length > 0){
            this.mask.active = true
        }   

        this.guideNode.active = pos.x != 0
        this.guideNode.position = pos

        this.setdescBNode(step,pos)
        this.setdescANode(step,posDesc)

        callback && callback()
    }
    
    /**设置中间引导旁白 */
    async setdescANode(step:number,posDesc:cc.Vec3){
        let introduceAConf = TextConversManager.getInstance().getGuidanceIntroduceAById(step)
        this.descANode.removeAllChildren()
        this.descANode.setContentSize(cc.size(0,50))
        for (let index = 0; index < introduceAConf.length; index++) {
            if(introduceAConf[index]){
                let itemNode = cc.instantiate(this.itemNode);
                itemNode.active = true
                itemNode.getComponent(cc.RichText).string = introduceAConf[index]
                itemNode.x = 0
                this.descANode.addChild(itemNode)
            }
        }

        if(this.descANode.children.length > 0){
            // 延迟
            await new Promise(res => {
                this.scheduleOnce(res, 0);
            })
            this.descANode.active  = true

            this.adaptationContentSize(this.descANode)
            this.descANode.position = cc.v3(posDesc.x,posDesc.y + this.descANode.height/2)
        }else{
            this.descANode.active  = false
        }
    }

    /**这是引导旁白 */
    async setdescBNode(step:number,pos:cc.Vec3){
        let introduceBConf = TextConversManager.getInstance().getGuidanceIntroduceBById(step)

        this.descBNode.removeAllChildren()
        this.descBNode.setContentSize(cc.size(0,50))
        for (let index = 0; index < introduceBConf.length; index++) {
            if(introduceBConf[index]){
                let itemNode = cc.instantiate(this.itemNode);
                itemNode.active = true
                itemNode.getComponent(cc.RichText).string = introduceBConf[index]
                itemNode.x = 0
                this.descBNode.addChild(itemNode)
            }
        }

        //旁白有内容
        if(this.descBNode.children.length > 0){
            // 延迟
            await new Promise(res => {
                this.scheduleOnce(res, 0);
            })
            this.descBNode.active  = true
            this.arrowNode.active = true

            this.adaptationContentSize(this.descBNode)

            let vertical = 100
            if(pos.y <= vertical ){
                //放上面
                this.arrowNode.angle = 0
                this.arrowNode.position = cc.v3(0,this.guideNode.width/2)

                this.descBNode.position = cc.v3(0,this.arrowNode.y + this.arrowNode.height + this.descBNode.height/2)
            }else if(pos.y >= cc.view.getDesignResolutionSize().height - vertical){
                //放下面
                this.arrowNode.angle = 180
                this.arrowNode.position = cc.v3(0,-this.guideNode.width/2)

                this.descBNode.position = cc.v3(0,-(this.arrowNode.y + this.arrowNode.height + this.descBNode.height/2))
            }else{
                //放右边
                this.arrowNode.angle = -90
                this.arrowNode.position = cc.v3(this.guideNode.width/2,0)

                this.descBNode.position = cc.v3(this.arrowNode.x + this.arrowNode.width/2 + this.descBNode.width/2,0)
            }
        }else{
            this.descBNode.active  = false
            this.arrowNode.active = false
        }
    }

    adaptationContentSize(descNode:cc.Node){
        let descNodeWidth = descNode.width
        for (let index = 0; index < descNode.children.length; index++) {
            let itemNode = descNode.children[index];
            
            descNodeWidth = Math.max(descNodeWidth,itemNode.width)
        }
        descNode.width = descNodeWidth + descNode.getComponent(cc.Layout).paddingTop*4
    }

    //设置引导
    hideGuidanceInfo(){
        this.node.active = false
    }

    //设置引导
    pauseGuidanceInfo(){
        this.node.active = true
        this.mask.active = false
        this.guideNode.active = false
        this.descANode.active  = false
        this.skilp.active = GuidanceManager.getInstance().step >= 3 && 
            GuidanceManager.getInstance().step <= GlobalCsvData.getInstance().guidanceConf.size - 1 
    }

    /** 
    *  判断一个点是否在圆的内部 
    *  @param point  测试点坐标 
    *  */  
    pointInsideCircle(point:cc.Vec2) { 
        if(this.guideNode.active && this.clickSize.width == 0) {
            return true 
        }

        let dx = this.guideNode.x - point.x 
        let dy = this.guideNode.y - point.y 
        let r = this.clickSize.width/2
        
        return dx * dx + dy * dy <= r * r  
    }  
}
