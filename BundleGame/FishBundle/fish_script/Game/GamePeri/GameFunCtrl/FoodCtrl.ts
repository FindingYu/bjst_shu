import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { OPEN_UI_ID, PLAYER_INFO_ITEM, RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
// import FreeRedManager from "../../../Hall/HallLayer/FreeRed/FreeRedManager";
import { i18nSprite } from "../../../i18n/i18nSprite";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import { GameProxy } from "../../GameProxy";
import { GameScene } from "../../GameScene";
import FoodCall from "../FoodCall/FoodCall";
import GamePeriManager from "../GamePeriManager";
import TriggerGuideIdMgr from "../TriggerGuide/TriggerGuideIdMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FoodCtrl extends cc.Component {
    /**游戏美食 */
    @property(cc.Node)
    foodBtn:cc.Node = null;
    /**游戏美食icon */
    @property(cc.Node)
    icon:cc.Node = null;
    @property(cc.Node)
    mask:cc.Node = null;
    @property(cc.Node)
    red:cc.Node = null;

    lastClickTime:number = 0;

    pos:cc.Vec3 = null;

    onLoad(){
        this.checkActiveFood();
        if(!this.node.active){
            return;
        }
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_FREE_FISH_COIN, this.checkActiveFoodRed, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.playerPropertyChange, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, ()=>{
            this.lastClickTime = (new Date).getTime()/1000;
            this.switchActiveFoodUI(false);
        }, this);
        this.checkActiveFoodRed();
        this.initI18n();
        this.icon.on("click",()=>{
            if(!this.node.getComponent(FoodCall).getIsNoShow() && ((new Date).getTime()/1000) - this.lastClickTime < 0.3){
                return;
            }
            TriggerGuideIdMgr.getInstance().hideTrigerGudance(14);
            this.switchActiveFoodUI();
        })
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_FREE_FISH_COIN, this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);
    }

    update(){
        if(!this.pos){
            this.pos = this.node.position;
        }else{
            if(this.pos.x != this.node.position.x || this.pos.y != this.node.position.y){
                this.pos = this.node.position;
                let _pos = this.node.convertToWorldSpaceAR(cc.v2(400,0));
                TriggerGuideIdMgr.getInstance()?.updatePos(14,this.node.convertToWorldSpaceAR(cc.v3(_pos.x, _pos.y)));
            }
        }
    }

    initI18n(){
        this.foodBtn.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_SCENE_FOODITEMS);
        this.icon.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_FOODICON)
    }

    /**是否显示美食 */
    checkActiveFood(){
        // if(GlobalUserData.getActiveFood() && GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType()).dropFood > 0){
        //     this.mask.active = this.node.active = GlobalUserData.getActiveFood().periods != -1
        // }else{
            this.mask.active = this.node.active = false
        // }
    }

    addTrigerGudance(){
        if(!(GlobalUserData.getTrigger()[14] && GlobalUserData.getTrigger()[14]["key"])){
            let pos = this.node.convertToWorldSpaceAR(this.icon.position);
            this.scheduleOnce(()=>{
                TriggerGuideIdMgr.getInstance().addTrigerGudance(14,pos);
            },0.2)
        }
    }

    checkActiveFoodRed(){
        // this.red.active = FreeRedManager.getInstance().getIsShowOneMap().has(OPEN_UI_ID.FOOD_205_UI);
    }

    switchActiveFoodUI(isShow?:boolean){
        if(typeof isShow !== "boolean" && !PopupManager.getInstance().checkInterval()) return;

        let foodCallCom = this.node.getComponent(FoodCall);
        if(isShow != null){
            if(foodCallCom.isShow == isShow){
                return;
            }
        }

        if(foodCallCom.isShow){
            foodCallCom.switchShow()
        }else{
            let foodObj = {
                type:0
            }
            GameProxy.getInstance().sendDataEvent(ProtoId.ACTIVE_FOOD,foodObj);
        }
    }

    /**更新美食数量 */
    updateFoodNum(id: any, num: number,showTips:boolean = false){
        let foodCallCom = this.node.getComponent(FoodCall);
        foodCallCom.updateFoodNum(id,num,showTips)
    }

    /**玩家数据变化接口*/
    playerPropertyChange(name:string,itemData :any) {
        let player = GameScene.getInstance()?.getPlayerByUid(itemData.playerId);
        let showTips = itemData.showTips || false;
        if(!player) return;
        switch (itemData.changeIndex) {
            case PLAYER_INFO_ITEM.MAPO_TOUFU:
            case PLAYER_INFO_ITEM.COOKET_PORK:
            case PLAYER_INFO_ITEM.ANT_UP_TREE:
            case PLAYER_INFO_ITEM.KUNG_PAO_CHICKEN:
            case PLAYER_INFO_ITEM.ACID_FISH:
            case PLAYER_INFO_ITEM.BLOOD_DUCK:
            case PLAYER_INFO_ITEM.SICHUAN_HOTPOT:
            case PLAYER_INFO_ITEM.DUCK_BLOOD_FANS:
            case PLAYER_INFO_ITEM.CALL_CHICKEN:
            case PLAYER_INFO_ITEM.LOTUS_LEAF:
            case PLAYER_INFO_ITEM.HAM_PERCH:
            case PLAYER_INFO_ITEM.SHHEP_FISH:
            case PLAYER_INFO_ITEM.SQUIRREL:
            case PLAYER_INFO_ITEM.FAREWELL:
            case PLAYER_INFO_ITEM.BRAISD_HEART:
            case PLAYER_INFO_ITEM.OIL_CHICKEN:
            case PLAYER_INFO_ITEM.SPARE_RIBS:
            case PLAYER_INFO_ITEM.PINPLE_APPLE:
            case PLAYER_INFO_ITEM.DECOT_THREE_BAO:
            case PLAYER_INFO_ITEM.SEAFOOD_PORRIGE:
            case PLAYER_INFO_ITEM.WHITE_GOURD:
                if (player.getIsPlayerSelf()) {
                    this.updateFoodNum(itemData.changeIndex,Number(itemData.changeValue),showTips);
                    this.addTrigerGudance();
                }
                break;
        }
    }
}
