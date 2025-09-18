import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import GlobalUserData from "../../../Data/GlobalUserData";
import AudioManager from "../../../Manager/AudioManager";
import TextConversManager from "../../../Manager/TextConversManager";
import TriggerGuideIdMgr from "./TriggerGuideIdMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TriggerGuideUI extends cc.Component {

    /**引导节点 */
    @property(cc.Node)
    guideNode: cc.Node = null!;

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

    /**遮罩 */
    @property(cc.Node)
    mask: cc.Node = null!;

    private gudanceTimer:any = null;
    private gudanceId:number =  0
    private addArrowNode:cc.Node = null
    hideCb:Function = null;

    onLoad () {
        this.node.active = false;
        this.node.setContentSize(cc.view.getVisibleSize().width,cc.view.getVisibleSize().height);
    }

    onDestroy(){
        this.gudanceTimer && clearInterval(this.gudanceTimer);
    }

    //设置引导
    async setGuidanceInfo(id:number,pos:cc.Vec3,posAdd:cc.Vec3 = null){
        this.gudanceId = id
        this.showGuidanceInfo()
        
        let guidanceConf = GlobalCsvData.getInstance().getGuidanceTriggerConfById(id)
        if(guidanceConf?.sound){
            AudioManager.getInstance().playEffectSync("Hall/Guidance/" + guidanceConf.sound,true);
        }

        let _pos = cc.v3(this.node.convertToNodeSpaceAR(pos));
        this.guideNode.position = _pos
        this.guideNode.active = true
        let trigger = GlobalUserData.getTrigger()
        if(!trigger[id] || guidanceConf.showtimes == -1 || !trigger[id]["showtimes"] || (trigger[id]["showtimes"] < guidanceConf.showtimes)){
            this.setdescBNode(id,pos,posAdd);
        }

        if(guidanceConf.delay >= 0){
            this.gudanceTimer = setInterval(() => {
                TriggerGuideIdMgr.getInstance()?.hideTrigerGudance(this.gudanceId)
            }, guidanceConf.delay*1000);
        }
    }

    //设置引导
    async setMaskGuidance(id:number,node:cc.Node,hideCb:Function){
        this.mask.active = true;
        let pos = node.parent.convertToWorldSpaceAR(node.position);
        this.setGuidanceInfo(id,pos);
        this.hideCb = hideCb;
        node.removeFromParent();
        this.node.addChild(node);
        node.setPosition(this.node.convertToNodeSpaceAR(pos));
        node.setSiblingIndex(this.mask.getSiblingIndex() + 1);
    }

    hideGuidance(){
        this.hideCb && this.hideCb();
    }

    updatePos(pos:cc.Vec3){
        let _pos = cc.v3(this.node.convertToNodeSpaceAR(pos));
        this.guideNode.position = _pos
        this.updateDescBNodePos(pos);
    }

    /**这是引导旁白 */
    async setdescBNode(id:number,pos:cc.Vec3,posAdd:cc.Vec3 = null){
        let introduceBConf = TextConversManager.getInstance().getGuidanceTriggerIntroduceById(id)
        if(!introduceBConf){
            return;
        }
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
            this.fingerNode.active = true

            this.adaptationContentSize(this.descBNode)

            this.updateDescBNodePos(pos);

            if(posAdd){
                this.fingerNode.active = false
                if(cc.isValid(this.addArrowNode)){
                    this.addArrowNode.destroy()
                }

                this.addArrowNode = cc.instantiate(this.arrowNode)
                this.guideNode.addChild(this.addArrowNode)
                this.addArrowNode.position = cc.v3(this.arrowNode.x + (posAdd.x - pos.x),this.arrowNode.y)

                let descBNodePos = this.descBNode.position
                this.descBNode.position = cc.v3((this.arrowNode.x + this.addArrowNode.x)/2,descBNodePos.y)
            }
        }else{
            this.descBNode.active  = false
            this.arrowNode.active = false
            this.fingerNode.active = false
        }
    }

    updateDescBNodePos(pos:cc.Vec3){
        if(pos.y < 200){
            //放上面
            this.arrowNode.angle = 0
            this.arrowNode.position = cc.v3(0,this.guideNode.width/3)

            this.descBNode.position = cc.v3(0,this.guideNode.width/2 + this.descBNode.height/2)
        }else{
            if(pos.x > 600 && pos.x < 960){
                //放下面
                this.arrowNode.angle = 180
                this.arrowNode.position = cc.v3(0,-this.guideNode.width/3)

                this.descBNode.position = cc.v3(0,- this.guideNode.width/2 - this.descBNode.height/2)
            }else{
                if(pos.x <= 600){
                    //放右边
                    this.arrowNode.angle = -90
                    this.arrowNode.position = cc.v3(this.guideNode.width/2,0)

                    this.descBNode.position = cc.v3(this.arrowNode.x + this.arrowNode.width/2 + this.descBNode.width/2,0)
                }else{
                    //放左边
                    this.arrowNode.angle = 90
                    this.arrowNode.position = cc.v3(- this.guideNode.width/2,0)

                    this.descBNode.position = cc.v3(this.arrowNode.x - this.arrowNode.width/2 - this.descBNode.width/2,0)
                }
            }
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

    //出现引导引导
    showGuidanceInfo(){
        this.node.active = true
        this.itemNode.active = false
        this.guideNode.active = false
        this.descANode.active  = false
        if(cc.isValid(this.addArrowNode)){
            this.addArrowNode.destroy()
        }
    }
}
