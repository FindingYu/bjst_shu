import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import EventDispatcher from "../../../Manager/EventDispatcher";
import { BatteryManager } from "../../Core/Battery/BatteryManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class LuckFKGuideUI extends cc.Component {
    @property(cc.Node)
    desc1:cc.Node = null;
    @property(cc.Node)
    desc2:cc.Node = null;
    @property(cc.Node)
    arrow:cc.Node = null;
    @property(cc.Node)
    mask:cc.Node = null;

    isShow:boolean = false;
    cb:Function = null;
    idx:number = 0;

    onLoad(){
        this.registListener();
    }

    onDestroy(){
        this.unRegistListener();
        if(this.idx == 1 && !GlobalUserData.getFkLuckGuide().has(1 + "")){
            GlobalUserData.setFkLuckGuide(Array.from(GlobalUserData.getFkLuckGuide().add("1").values()).join("|"));
        }
    }

    registListener(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, this.hideUI, this);
    }

    unRegistListener(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);
    }

    init(idx:number,cb?:Function){
        this.idx = idx;
        this.cb = cb;
        this.arrow.active = false;
        this.desc1.active = false;
        this.desc2.active = false;
        this.mask.active = false;
        this.isShow = false;
        this["showGuide" + idx]();
        this.scheduleOnce(()=>{
            this.isShow = true;
        },1);
        this.node.setContentSize(cc.view.getVisibleSize().width,cc.view.getVisibleSize().height);
    }

    showGuide1(){
        this.mask.active = true;
        this.desc2.active = true;
        this.desc2.children[0].getComponent(cc.RichText).string = i18nMgr._getLabel("luck_fk_guide_txt1");
    }

    showGuide2(){
    }

    showGuide3(){
        this.desc1.stopAllActions();
        this.arrow.active = true;
        this.mask.active = true;
        this.desc1.active = true;
        this.desc1.children[0].getComponent(cc.Label).string = i18nMgr._getLabel("luck_fk_guide_txt3");
        // @ts-ignore
        this.desc1.children[0].getComponent(cc.Label)._forceUpdateRenderData();
        this.desc1.width = this.desc1.children[0].width + 100;
    }

    hideUI(){
        if(this.isShow){
            if(this.idx == 2){
                if(!GlobalUserData.getFkLuckGuide().has(2 + "")){
                    return;
                }
            }else if(this.idx == 1){
                GlobalUserData.setFkLuckGuide(Array.from(GlobalUserData.getFkLuckGuide().add("1").values()).join("|"));
                BatteryManager.getInstance().showAutoGuidance();
            }
            this.node.active = false;
            this.isShow = false;
            this.cb && this.cb();
        }
    }
}
