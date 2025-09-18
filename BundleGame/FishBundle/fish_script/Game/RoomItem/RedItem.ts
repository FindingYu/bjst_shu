import { GAME_MSG_TYPE } from "../../Config/MessageType";
import { ProtoId } from "../../Config/ProtoMsgTypefish";
import GlobalCsvData, { IRoom } from "../../Data/GlobalCsvDatafish";
import { GOOSDS_TYPE, PLAYER_INFO_ITEM, RES_PATH, ROOM_ID } from "../../Data/GlobalDefine";
import GlobalUserData from "../../Data/GlobalUserData";
// import ItemCtrl from "../../Hall/CustomControl/ItemCtrl";
// import RollNumber from "../../Hall/CustomControl/RollNumber";
// import HallManager from "../../Hall/HallManager";
import { i18nFont } from "../../i18n/i18nFont";
import { i18nMgr } from "../../i18n/i18nMgr";
import { i18nSprite } from "../../i18n/i18nSprite";
import EventDispatcher from "../../Manager/EventDispatcher";
import PopupManager from "../../Manager/PopupManager";
import PersistRootManager from "../../PersistNode/PersistRootManager";
import MathUtil from "../../Utils/MathUtils";

const {ccclass, property} = cc._decorator;

@ccclass
export default class RedItem extends cc.Component {
    @property(cc.Label)
    limitGold:cc.Label = null;
    @property(cc.Node)
    rewardLayout:cc.Node = null;
    @property(i18nSprite)
    roomName:i18nSprite = null;
    @property(cc.Node)
    fishBook_n:cc.Node = null;
    @property(cc.Node)
    goldLimit:cc.Node = null;
    @property(cc.Node)
    vipLimit:cc.Node = null;
    /**房间spine */
    @property(sp.Skeleton)
    roomSpine:sp.Skeleton = null;
    @property(sp.SkeletonData)
    roomSpineL:sp.SkeletonData[] = [];
    @property(cc.Node)
    showItem:cc.Node = null;

    @property(cc.Label)
    hongfujujiang_l:cc.Label = null;
    /**鸿福巨奖背景 */
    @property(cc.Sprite)
    hongfujujiang:cc.Sprite = null;
    /**金币跳动spine */
    @property(sp.Skeleton)
    hongfujujiang_Gold:sp.Skeleton = null;
    @property(sp.SkeletonData)
    gold_small_skeletonData:sp.SkeletonData = null;
    @property(sp.SkeletonData)
    gold_big_skeletonData:sp.SkeletonData = null;
    @property(cc.SpriteFrame)
    hongfujujiang_Sprite:cc.SpriteFrame = null;

    roomConf:IRoom = null;

    pool:number = 0;

    onLoad(){
        this.node.on("click",this.onClick,this);
        this.fishBook_n.on("click",this.onClick,this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.response, this);
        this.initI18n();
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
    
    recivedMsg(cmd: number, data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            return;
        }

        if(cmd == ProtoId.ACTIVE_POOL){
            if(data.type == this.roomConf.id){
                this.pool = data.pool;

                this.updateHongFu();
            }
        }
    }

    requestData(type:number){
  
    }
    
    initI18n(){
        this.hongfujujiang_l.node.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_BONUS_23);
    }

    init(roomConf:IRoom){
        this.roomConf = roomConf;
        this.roomSpine.skeletonData = this.roomSpineL[roomConf.id%10 - 1];
        this.roomSpine.setAnimation(0,"animation",true);
        i18nMgr._getSprite(RES_PATH.GOLD_ITEM_NAME + roomConf.id,(res)=>{
            if(res){
                this.roomName.getComponent(cc.Sprite).spriteFrame = res;
            }
        })

        // let conf = GlobalCsvData.getInstance().luckFuKaConf.get(roomConf.id%10);
        // this.rewardLayout.children.forEach((node,idx)=>{
        //     if(conf.reward[idx]){
        //         node.getChildByName("num").getComponent(cc.Label).string = "x" + MathUtil.goldZhuangH(conf.reward[idx].count); 
        //     }else{
        //         node.active = false;
        //     }
        // })
        if(roomConf.goldMin == -1 && roomConf.goldMax == -1){
            this.limitGold.node.parent.parent.active = false;
        }else{
            if(roomConf.goldMin != -1 && roomConf.goldMax != -1){
                this.limitGold.string = MathUtil.goldZhuangH(roomConf.goldMin) + "-" + MathUtil.goldZhuangH(roomConf.goldMax);
            }

            if(roomConf.goldMin != -1 && roomConf.goldMax == -1){
                this.limitGold.string = "≥" + MathUtil.goldZhuangH(roomConf.goldMin);
            }
            
            if(roomConf.goldMin == -1 && roomConf.goldMax != -1){
                this.limitGold.string = "≤" + MathUtil.goldZhuangH(roomConf.goldMax);
            }
        }

        if(this.roomConf.id == ROOM_ID.RED_GOLD_ROOM){
            this.limitGold.node.parent.parent.y -= 3;
            this.hongfujujiang_Gold.node.y -= 3;
            this.hongfujujiang.node.y -= 3;
        }

        this.vipLimit.getComponent(cc.Label).string = i18nMgr._getLabel("fkroom_txt1").replace("%s",this.roomConf.vipLevel+"")
        this.updateVip();

        this.roomName.setI18nPath(RES_PATH.RED_ITEM_NAME + roomConf.id);
        this.initHongfu();
        this.initShowItem();
    }

    initShowItem(){
        if(this.roomConf.produceShow.length > 3){
            this.showItem.parent.getComponent(cc.Layout).type = cc.Layout.Type.GRID;
        }

        this.roomConf.produceShow.forEach((element,idx) => {
            let itemNode = this.showItem;
            if(idx != 0){
                itemNode = cc.instantiate(this.showItem);
                this.showItem.parent.addChild(itemNode);
            }
            itemNode.active = true;
            let icon = itemNode.getChildByName("icon");
            if(element == PLAYER_INFO_ITEM.GOLDEN_BALL || element == PLAYER_INFO_ITEM.TURN_BALL){
                icon.scale = 0.45;
            }
            itemNode.active = true;
            // itemNode.getChildByName("icon").getComponent(ItemCtrl).init(element);
        });
    }

    initHongfu(){

    }

    updateHongFu(){
        // this.hongfujujiang_l.getComponent(RollNumber).init(Number(this.pool),(roolNum:number)=>{
            
        //     this.hongfujujiang_l.string = MathUtil.digitalConversion(Math.floor(roolNum));
        // },20 + (this.roomConf.id - 10)/6 * 20);
    }

    updateVip(){
        this.vipLimit.active = GlobalUserData.getPlayerInfo().vip < this.roomConf.vipLevel;
        this.goldLimit.active = !this.vipLimit.active;
    }

    onClick(button:cc.Button){
        if(!PopupManager.getInstance().checkInterval()) return;
        if(!this.roomConf){
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_activetips1"));
            return;
        }
        switch (button.node) {
            case this.node:
                // if(HallManager.getInstance().checkEnterRoom(this.roomConf.id,(str,num:number)=>{
                //     cc.tween(this.node)
                //         .delay(1)
                //         .call(()=>{
                //             if(str == "gold"){
                //                 let giftType = HallManager.getInstance().getSpecialGiftType();
                //                 if(giftType > 0){
                //                     PopupManager.getInstance().showSpecialGiftUI({roomId:this.roomConf.id,type:giftType,buyCallback:()=>{
                //                         PopupManager.getInstance().showShopUI({type:GOOSDS_TYPE.GOLDS});
                //                     },gold:num},false);
                //                 }else{
                //                     PopupManager.getInstance().showShopUI({type:GOOSDS_TYPE.GOLDS});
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
        }
    }
}
