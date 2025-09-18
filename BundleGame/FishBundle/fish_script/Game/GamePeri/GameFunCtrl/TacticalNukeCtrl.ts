import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nSprite } from "../../../i18n/i18nSprite";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import { GameScene } from "../../GameScene";
import GamePeriManager from "../GamePeriManager";
import TacticalNukeUI from "../TacticalNuke/TacticalNukeUI";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TacticalNukeCtrl extends cc.Component {
    @property(i18nSprite)
    icon:i18nSprite = null;
    @property(cc.Node)
    tacticalNukeUI:cc.Node = null;

    lastClickTime:number = 0;

    onLoad(){
        this.initI18n();
        this.init();
        // EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.playerPropertyChange, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, ()=>{
            this.lastClickTime = (new Date).getTime()/1000;
            this.switchTacticalNukeUI(false);
        }, this);
    }

    onDestroy(){
        // EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);
    }

    initI18n(){
        this.icon.setI18nPath(RES_PATH.GAME_SCENE_NUKEBOMB)
    }

    init(){
        this.node.active = 0 > 0;
        
        this.icon.node.on("click",()=>{
            if(!this.tacticalNukeUI.getComponent(TacticalNukeUI).getIsNoShow() && ((new Date).getTime()/1000) - this.lastClickTime < 0.3){
                return;
            }
            this.switchTacticalNukeUI();
        })
    }

    switchTacticalNukeUI(isShow?:boolean){
        if(typeof isShow !== "boolean" && !PopupManager.getInstance().checkInterval()) return;

        let tacticalNukeUI_C = this.tacticalNukeUI.getComponent(TacticalNukeUI);
        if(isShow != null){
            if(tacticalNukeUI_C.isShow == isShow){
                return;
            }
        }

        tacticalNukeUI_C.switchTacticalNukeUI();
    }

    /**玩家数据变化接口*/
    playerPropertyChange(name:string,itemData :any) {
        let player = GameScene.getInstance()?.getPlayerByUid(itemData.playerId);
        let showTips = itemData.showTips || false;
        if(!player) return;
        switch (itemData.changeIndex) {
            case PLAYER_INFO_ITEM.NORMOLBOMB:
            case PLAYER_INFO_ITEM.SCARCEBOMB:
            case PLAYER_INFO_ITEM.EPICBOMB:
            case PLAYER_INFO_ITEM.LEGENDBOMB:
                if (player.getIsPlayerSelf()) {
                    let tacticalNukeUI_C = this.tacticalNukeUI.getComponent(TacticalNukeUI);
                    tacticalNukeUI_C.updateBombNum(itemData.changeIndex,parseInt(itemData.changeValue))
                    if (showTips) {
                        cc.tween(this.tacticalNukeUI.children[Number(itemData.changeIndex) - PLAYER_INFO_ITEM.NORMOLBOMB]).to(0.192, { scale:1.1}).
                            to(0.192, { scale: 1.0 }).to(0.192, { scale: 1.1 }).to(0.192, { scale: 1.0 }).start();
                    }
                }
                break;
        }
    }
}
