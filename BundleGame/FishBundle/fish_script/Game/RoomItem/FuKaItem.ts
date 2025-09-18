import { GAME_MSG_TYPE } from "../../Config/MessageType";
import { IRoom } from "../../Data/GlobalCsvDatafish";
import { GOOSDS_TYPE, PLAYER_INFO_ITEM, RES_PATH } from "../../Data/GlobalDefine";
import GlobalUserData from "../../Data/GlobalUserData";
// import HallManager from "../../Hall/HallManager";
import { i18nMgr } from "../../i18n/i18nMgr";
import EventDispatcher from "../../Manager/EventDispatcher";
import PopupManager from "../../Manager/PopupManager";
import PersistRootManager from "../../PersistNode/PersistRootManager";
import MathUtil from "../../Utils/MathUtils";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FuKaItem extends cc.Component {
    @property(cc.Sprite)
    bg:cc.Sprite = null;
    @property(cc.Node)
    limitBg:cc.Node = null;
    @property(cc.Label)
    limit_l:cc.Label = null;
    @property(cc.Node)
    roomName:cc.Node = null;
    @property(cc.Node)
    wait_n:cc.Node = null;
    @property(cc.Node)
    rank_n:cc.Node = null;
    @property(cc.Node)
    fishBook_n:cc.Node = null;
    /**vip限制 */
    @property(cc.Label)
    vipLimit_l:cc.Label = null;
    
    pool:number = 0;
    roomConf:IRoom = null;

    onLoad(){
        this.node.on("click",this.onClick,this);
        this.fishBook_n.on("click",this.onClick,this);
        this.rank_n.on("click",this.onClick,this);

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.response, this);
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this);
    }
    
    response(eventName:string,itemData :any) {
        if(eventName == GAME_MSG_TYPE.EVENT_PROP_CHANGE){
            if(!cc.isValid(this.node)){
                return;
            }

            if(window["net_ctr"].getPlayId() != itemData.playerId) return;
            switch (itemData.changeIndex) {
                case PLAYER_INFO_ITEM.VIP_LEVEL:
                    this.updateVip();
                    break;
            }
        }
    }

    init(roomConf:IRoom){
        this.roomConf = roomConf;

        this.limit_l.string = "≥" + MathUtil.goldZhuangH(roomConf.goldMin);
        i18nMgr._getSprite(RES_PATH.GOLD_ITEM_NAME + roomConf.id,(res)=>{
            if(res && cc.isValid(this.roomName)){
                this.roomName.getComponent(cc.Sprite).spriteFrame = res;
            }
        })
        this.updateVip();
    }

    updateVip(){
        if(GlobalUserData.getPlayerInfo().vip < this.roomConf.vipLevel){
            this.vipLimit_l.node.parent.active = true;
            this.vipLimit_l.string = i18nMgr._getLabel("fkroom_txt1").replace("%s",this.roomConf.vipLevel+"")
        }else{
            this.vipLimit_l.node.parent.active = false;
        }
    }

    onClick(button:cc.Button){
        if(!PopupManager.getInstance().checkInterval()) return;
        if(!this.roomConf){
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_activetips1"));
            return;
        }
        switch (button.node) {
            case this.node:
                // if(HallManager.getInstance().checkEnterRoom(this.roomConf.id,(str:string,num:number)=>{
                //     cc.tween(this.node)
                //         .delay(1)
                //         .call(()=>{
                //             if(str == "gold"){
                //                 if(GlobalUserData.getIsOpenFK() && GlobalUserData.getIsShowBuyRed()){
                //                     PopupManager.getInstance().showShopUI({type:GOOSDS_TYPE.PACKET,isShowPacket:true});
                //                 }else{
                //                     HallManager.getInstance().showBuyPacketUI();
                //                 }
                //             }else if(str == "vip"){
                //                 PopupManager.getInstance().showVipPrivilegeUI({isGuide:true,vip:num});
                //             }
                //         })
                //         .start();
                // })){
                //     HallManager.getInstance().requestEnterRoom(this.roomConf.id);
                // }
                break;
            case this.fishBook_n:
                PopupManager.getInstance().showRoomMoreInfoUI(this.roomConf.id)
                break;
            case this.rank_n:
                PopupManager.getInstance().showRoomRankUI(this.roomConf.id);
                break;
        }
    }
}
