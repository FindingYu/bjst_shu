// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html


import BaseComponent from "../../common/baseComponent/BaseComponent";
import { ACTIVITY_TYPE } from "../Config/GlobalEnum";
import customScrollList from "./customScrollList";

const {ccclass, property} = cc._decorator;

@ccclass
export default class activityCtr extends BaseComponent {

    @property(cc.Node)
    content = null;

    activityType = ACTIVITY_TYPE.all;
    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {

    }

    // update (dt) {}

    ///////////////////////////////////////
    initActivityUI(){
        this.content.removeAllChildren();
        const config = this.checkActivity(ACTIVITY_TYPE.all);
        this.node.getChildByName("customScrollview").getComponent(customScrollList).dataList = config;
    }

    flushItem(item: cc.Node, data: any, index: number) {
        item.x = -5;
        window["AssetsUtil"].loadAssert(data.path,cc.SpriteFrame,"resources",(sf)=>{
            item.getComponent(cc.Sprite).spriteFrame = sf;
            //注册事件
        })
        item.attr({preUrl:data.preUrl})
        item.on(cc.Node.EventType.TOUCH_START,this.onActivityTouchStart,this)
        item.on(cc.Node.EventType.TOUCH_END,this.onActivityClick,this)
    }

    _lastPos = null;
    onActivityTouchStart(event){
        // this._touchId = event.getID()
        this._lastPos = event.getLocation()
    }

    onActivityClick(event,customEventData){
        let pos = event.getLocation();
        if(Math.abs(this._lastPos.x-pos.x) > 2 || Math.abs(this._lastPos.y-pos.y) > 2){

            return;
        }
        if(event){
            window["AssetsUtil"].showUiByBundleUrl(event.target.preUrl,cc.Prefab,"secondRes",(showNode)=>{

                });
        }
    }

    lastSelect = 1;
    onToggle(event,customEventData){
        if(customEventData){
            if(this.lastSelect == Number(customEventData)) return;
            this.content.removeAllChildren();
            const config = this.checkActivity(customEventData);
            this.node.getChildByName("customScrollview").getComponent(customScrollList).dataList = config;
            this.lastSelect = Number(customEventData);
        }
        // console.log("onToggle event = ",event,"customEventData = ",customEventData);
    }

    checkActivity(act_type){
        const config = window["config_ctr"]["activityConf"];
        if(act_type == ACTIVITY_TYPE.all) return config;
        let arr = [];
        config.forEach(info => {
            if((info.type instanceof Array && info.type.includes(Number(act_type))) || (typeof info.type === "number" && act_type == info.type)){
                arr.push(info);
            }
        });
        return arr;
    }
}
