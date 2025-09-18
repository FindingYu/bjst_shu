import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import GlobalCsvData, { ERoomType } from "../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH, ROOM_ID, SqlUtil_Guide_Key } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nSprite } from "../../../i18n/i18nSprite";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import GameData from "../../Core/Player/GameData";
import TriggerGuideIdMgr from "../TriggerGuide/TriggerGuideIdMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class ExchangeCtrl extends cc.Component {
    @property(cc.Node)
    effect:cc.Node = null;
    
    guide:number = null;
    fukaNum:number = 0;

    onLoad(){
        if(GameData.getIsClassicRoom()){
            this.node.active = false;
            return;
        }

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.response, this);
        EventDispatcher.register(GAME_MSG_TYPE.MSG_RED_ENVELOPES_CHANGE,this.redChange, this);
        
        this.init();
        this.checkExchange();
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE,this);
        EventDispatcher.remove(GAME_MSG_TYPE.MSG_RED_ENVELOPES_CHANGE,this);
    }

    response(eventName:string,data:any){
        if(!cc.isValid(this.node)) return;
        if(eventName == GAME_MSG_TYPE.EVENT_PROP_CHANGE){
            if (data.playerId != window["net_ctr"].getPlayId()) {
                return;
            }
    
            switch (data.changeIndex) {
                case PLAYER_INFO_ITEM.PACKET:
                case PLAYER_INFO_ITEM.CAN_PACKET:
                    this.checkExchange();
                    this.checkGuide(data);
                    // this.checkGoFKRoom();
                case PLAYER_INFO_ITEM.VIP_LEVEL:
                    this.checkExchange();
                    break;
            }
        }
    }

    init(){
        this.node.getChildByName("icon").getComponent(i18nSprite).setI18nPath(RES_PATH.ACTIVITY_DH);
    }

    redChange(){
        this.checkExchange();
        this.checkGuide()
    }

    checkExchange(){
        let num = GlobalUserData.getPlayerInfo().fuKa;
        this.node.getChildByName("effect").active = num >= GlobalUserData.fkLimitList || GlobalUserData.getItemInfo(PLAYER_INFO_ITEM.NORMOLBOMB).num > 0 || GlobalUserData.getItemInfo(PLAYER_INFO_ITEM.SCARCEBOMB).num > 0
        || GlobalUserData.getItemInfo(PLAYER_INFO_ITEM.EPICBOMB).num > 0 || GlobalUserData.getItemInfo(PLAYER_INFO_ITEM.LEGENDBOMB).num > 0;
    }
    
    checkGuide(data?:any){
        if(!this.node.active){
            this.guide = null;
            return;
        }
        if(GlobalUserData.getPlayerInfo().fuKa > this.fukaNum){
            this.fukaNum = GlobalUserData.getPlayerInfo().fuKa;
            if(!GlobalUserData.getIsOpenFK()){
                return false;
            }
            if(GlobalUserData.getPlayerInfo().fuKa > 0){
                if(!PopupManager.getInstance().getPopupByName("EXCHANGE_UI") && !PopupManager.getInstance().getWaitPopupByName("EXCHANGE_UI")){
                        if(this.guide == null){
                            let id = GlobalCsvData.getInstance().getFirstExchangeId();
                            if(id != -1){
                                let parent = this.node.parent;
                                let subIndex = this.node.getSiblingIndex();
                                parent.getComponent(cc.Layout).enabled = false;
                                TriggerGuideIdMgr.getInstance().addTrigerMaskGudance(10,this.node,()=>{
                                    this.node.removeFromParent();
                                    if(cc.isValid(parent)){
                                        parent.addChild(this.node);
                                        this.node.setSiblingIndex(subIndex);
                                        this.node.x = 0;
                                        parent.getComponent(cc.Layout).enabled = true;
                                    }
                                })

                                this.guide = 2;
                                GameData.setGuideLimitHit(10);
                            }
                        }
                }
            }
        }
    }

    showExchangeUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        TriggerGuideIdMgr.getInstance().hideTrigerGudance(10);
        let guide = this.guide;
        PopupManager.getInstance().showExchangeUI({isHall:true,guide:this.guide,callback:()=>{
            if(guide == 2){
                GameData.delGuideLimitHit(10);
                this.guide = null;
                // let roomConf = GlobalCsvData.getInstance().getRoomById(ROOM_ID.FK_NEW_ROOM);
                // let curRoomConf = GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType());
                // if(curRoomConf.roomType != ERoomType.GOLD){
                //     if(GlobalUserData.getPlayerInfo().fuKa >= roomConf.goldMin && GlobalUserData.getPlayerInfo().vip >= roomConf.vipLevel && !GlobalUserData.getGuideStr().has(SqlUtil_Guide_Key.SQL_FK_NEW_ROOM)){
                //         PopupManager.getInstance().showUnlockRoomTipUI({roomId:ROOM_ID.FK_NEW_ROOM,isMust:true});
                //         GlobalUserData.setGuideStr(Array.from(GlobalUserData.getGuideStr().add(SqlUtil_Guide_Key.SQL_FK_NEW_ROOM).values()).join("|"));
                //     }else{
                //         GameData.delGuideLimitHit(10);
                //         this.guide = null;
                //     }
                // }else{
                //     GameData.delGuideLimitHit(10);
                //     this.guide = null;
                // }
            }else{
                GameData.delGuideLimitHit(10);
                this.guide = null;
            }
        }});
    }

    checkGoFKRoom(){
        let roomConf = window["config_ctr"].getFishRoomMsgById(ROOM_ID.FK_NEW_ROOM);
        let curRoomConf = window["config_ctr"].getFishRoomMsg();
        if(this.guide == null && curRoomConf.roomType != ERoomType.GOLD && !GlobalUserData.getGuideStr().has(SqlUtil_Guide_Key.SQL_FK_NEW_ROOM)){
            if(GlobalUserData.getPlayerInfo().fuKa >= roomConf.goldMin){
                if(GlobalUserData.getPlayerInfo().vip >= roomConf.vipLevel){
                    PopupManager.getInstance().showUnlockRoomTipUI({roomId:ROOM_ID.FK_NEW_ROOM,isMust:true});
                    GlobalUserData.setGuideStr(Array.from(GlobalUserData.getGuideStr().add(SqlUtil_Guide_Key.SQL_FK_NEW_ROOM).values()).join("|"));
                }
            }
        }
    }
}
