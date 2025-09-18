
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { BundleMgr } from "../../../Manager/BundleManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import LuckFKGuideUI from "./LuckFKGuideUI";
import TriggerGuideUI from "./TriggerGuideUI";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TriggerGuideIdMgr extends cc.Component {

    /**触发引导 */
    @property(cc.Prefab)
    triggerGuideFab:cc.Prefab = null;

    luckFKGuide:cc.Node = null;

    private triggerGuideId:{ [index:number]: cc.Node} = {}

    private static instance: TriggerGuideIdMgr = null;
    public static getInstance(): TriggerGuideIdMgr {
        return TriggerGuideIdMgr.instance;
    }

    onLoad() {
        TriggerGuideIdMgr.instance = this;
    }

    sendGuidanceStep(trigger:string){
   
    }

    async recivedMsg (cmd: number, data: any) {
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`))
            return;
        }
    }

    /**添加触发引导 */
    addTrigerGudance(id:number,pos:cc.Vec3,posAdd:cc.Vec3 = null){
        let guidanceConf = GlobalCsvData.getInstance().getGuidanceTriggerConfById(id)
        if(!guidanceConf){
            return;
        }
        if(!GlobalUserData.getGuidanceComplete() || (GlobalUserData.getTrigger()[id] && GlobalUserData.getTrigger()[id]["key"]) || this.triggerGuideId[id]) return

        this.hideTrigerGudance(id)
        let guidanceNode = cc.instantiate(this.triggerGuideFab)
        this.node.addChild(guidanceNode);
        guidanceNode.setSiblingIndex(0);
        guidanceNode.setPosition(0,0);
        guidanceNode.getComponent(TriggerGuideUI).setGuidanceInfo(id,pos,posAdd)
        this.triggerGuideId[id] = guidanceNode
    }

    /**添加带mask的触发引导 */
    addTrigerMaskGudance(id:number,node: cc.Node, hideCb: Function){
        if(!GlobalUserData.getGuidanceComplete() || (GlobalUserData.getTrigger()[id] && GlobalUserData.getTrigger()[id]["key"]) || this.triggerGuideId[id]) return
        
        let guidanceConf = GlobalCsvData.getInstance().getGuidanceTriggerConfById(id)
        if(!guidanceConf){
            return;
        }

        this.hideTrigerGudance(id)
        let guidanceNode = cc.instantiate(this.triggerGuideFab)
        this.node.addChild(guidanceNode) 
        guidanceNode.setPosition(0,0);
        guidanceNode.getComponent(TriggerGuideUI).setMaskGuidance(id,node,hideCb)
        this.triggerGuideId[id] = guidanceNode
    }

    /**隐藏触发引导 */
    hideTrigerGudance(id:number){
        if(this.triggerGuideId&&this.triggerGuideId[id]){
            this.triggerGuideId[id].getComponent(TriggerGuideUI).hideGuidance();
            this.triggerGuideId[id].destroy()
            delete this.triggerGuideId[id]; 
            this.sendtriggerStep(id);
        }
    }   

    updatePos(id:number,pos:cc.Vec3){
        if(this.triggerGuideId&&this.triggerGuideId[id]){
            this.triggerGuideId[id].getComponent(TriggerGuideUI).updatePos(pos);
        }
    }

    sendtriggerStep(id:number){
        let trigerConf = GlobalCsvData.getInstance().getGuidanceTriggerConfById(id);
        let trigger = GlobalUserData.getTrigger()
        if(!trigger[id]){
            trigger[id] = {};
        }
        if(trigerConf && trigerConf.key && trigerConf.key != ""){
            trigger[id]["key"] = trigerConf.key;
        }
        if(!trigger[id]["showtimes"]){
            trigger[id]["showtimes"] = 1;
        }else{
            trigger[id]["showtimes"] += 1;
        }

        this.sendGuidanceStep(JSON.stringify(trigger))
    }

    showLuckFKGuide(idx:number,cb?:Function):Promise<cc.Node>{
        return new Promise<cc.Node>((resolve) => {
            if(cc.isValid(this.luckFKGuide)){
                if(this.luckFKGuide.active){
                    return;
                }
                this.luckFKGuide.active = true;
                this.luckFKGuide.getComponent(LuckFKGuideUI).init(idx,cb);
                resolve(this.luckFKGuide);
            }else{
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.LUCK_FK_GUIDE_UI, function(res: cc.Prefab){
                    if(!cc.isValid(this.luckFKGuide)){
                        if(GlobalUserData.getFkLuckGuide().has(idx + "")){
                            return;
                        }
                        this.luckFKGuide = cc.instantiate(res);
                        this.node.addChild(this.luckFKGuide);
                        this.luckFKGuide.setPosition(0,0);
                        this.luckFKGuide.getComponent(LuckFKGuideUI).init(idx,cb);
                        resolve(this.luckFKGuide);
                    }
                }.bind(this));
            }
        })
    }

    getLuckFKGuide(){
        return this.luckFKGuide.getComponent(LuckFKGuideUI);
    }

    getTriggerGuideId(id:number){
        return this.triggerGuideId && this.triggerGuideId[id];
    }
}