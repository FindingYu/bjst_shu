import BasePopup from "../../../../Base/BasePopup";
import GlobalCsvData, { ERoomType, IRoom } from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, GOOSDS_TYPE, RES_PATH, ROOM_ID } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
// import HallManager from "../../../../Hall/HallManager";
// import HallProxy from "../../../../Hall/HallProxy";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import { BundleMgr } from "../../../../Manager/BundleManager";
import PopupManager from "../../../../Manager/PopupManager";
import TextConversManager from "../../../../Manager/TextConversManager";
import PersistRootManager from "../../../../PersistNode/PersistRootManager";
import GameData from "../../../Core/Player/GameData";
import { GameScene } from "../../../GameScene";

const {ccclass, property} = cc._decorator;
const goldRoomIdx = [ROOM_ID.LAVA_GIANT_TURTLE,ROOM_ID.DREAM_MERMAID,ROOM_ID.BEIMING_KUNPENG];
@ccclass
export default class UnlockRoomTip extends BasePopup {
    @property(cc.Node)
    goRoom_Btn:cc.Node = null;
    @property(cc.Label)
    room_Name:cc.Label = null;
    @property(cc.Sprite)
    boss_Ico:cc.Sprite = null;
    @property(sp.Skeleton)
    effect:sp.Skeleton = null;
    @property(cc.Node)
    closeN:cc.Node = null;
    @property(cc.Node)
    go_room:cc.Node = null;
    @property(cc.Node)
    unlock_room:cc.Node = null;
    @property(cc.Node)
    goReward:cc.Node = null;
    @property(cc.Node)
    tips:cc.Node = null;
    @property(cc.Node)
    finger:cc.Node = null;

    private guidance:boolean = false;
    private roomId:number = -1;
    
    start(){
        this.registerListener();
        this.initI18n();
    }

    initI18n(){
        this.goRoom_Btn.getChildByName("go").getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_UNLOCK_GO);
        this.go_room.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_UNLOCK_GOROOM);
        this.unlock_room.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_UNLOCK_UNLOCKROOM);
        this.goReward.getChildByName("hdjl").getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_UNLOCK_HDJL);
    }

    registerListener(){
        this.goRoom_Btn.on("click",this.onClick,this);
    }

    onClick(button: cc.Button){
        if(!PopupManager.getInstance().checkInterval()) return;
        if(button.node == this.goRoom_Btn){
            this.changeRoom();
        }
    }   

    init(options: any){
        // GameScene.getInstance().checkGoogleEva();

        this.guidance = options.guidance || false;
        this.roomId = options?.roomId || -1;
        this.go_room.active = options.isMust;
        this.unlock_room.active = !options.isMust;
        if(options.isMust){
            this.closeN.active = false;
        }else{
            this.background.on(cc.Node.EventType.TOUCH_END,()=>{
                this.hide();
            })
        }
        let room = this.getRoomIdByGold();
        let iconPath = RES_PATH.UNLOCKROOM_FISH_ICO + room.id;
        if(room.roomType == ERoomType.DIAMONDS){
            iconPath = RES_PATH.UNLOCKROOM_FISH_ICO + goldRoomIdx[room.id%10 - 1];
        }else if(room.roomType == ERoomType.GOLD){
            iconPath = RES_PATH.UNLOCKROOM_FISH_ICO + ROOM_ID.FK_NEW_ROOM;
        }
        window["AssetsUtil"].loadBundleImg("FishBundle", iconPath, null, function(asset: cc.SpriteFrame){
            if (cc.isValid(this)) {
                this.boss_Ico.spriteFrame = asset;
                if(room.roomType == ERoomType.DIAMONDS){
                    this.boss_Ico.node.scale = 0.9;
                }
            }
        }.bind(this));

        let descConf = TextConversManager.getInstance().getRoomNameById(room.id);
        this.room_Name.string = descConf[0];

        this.effect.setAnimation(0,"pd1",false);
        this.effect.setCompleteListener(()=>{
            this.effect.setAnimation(0,"pd2",true);
        })

        if(GlobalUserData.getEnterRooms().has(room.id) || Number(room.firstEnter) <= 0){
            this.tips.active = true;
        }else{
            this.goReward.active = true;

            this.goReward.getChildByName("rewardNum").getComponent(cc.Label).string = room.firstEnter + "";
        }

        // if(!GlobalUserData.getNewState() && (room.roomType == ERoomType.GOLD || room.roomType == ERoomType.DIAMONDS)){
        //     this.finger.active = true;
        // }
    }

    getRoomIdByGold():IRoom{
        if(this.guidance){
            return window["config_ctr"].getFishRoomMsgById(ROOM_ID.RED_BRONZE_ROOM);
        }
        if(this.roomId != -1){
            return window["config_ctr"].getFishRoomMsgById(this.roomId);
        }
        let room:IRoom = null;
        let roomConf = window["config_ctr"].getFishRoomMsg();
        let isClassic = roomConf.roomType == ERoomType.CLASSIC || roomConf.roomType == ERoomType.RICH;
        let playerGold = GameScene.getInstance().getPlayerSelf()?.getPlayCoin();
        if(isClassic){
            GlobalCsvData.getInstance().roomList.forEach((roomItem)=>{
                if(roomItem.roomType != ERoomType.CLASSIC && roomItem.roomType != ERoomType.RICH){
                    return;
                }
                if(playerGold >= roomItem.goldMin){
                    room = roomItem;
                }
            })
        }else{
            room = GlobalCsvData.getInstance().getNextRoomById(roomConf.id);
        }
       
        return room;
    }

    async changeRoom(){
        if(GameScene.getInstance().checkProQuitGame()){
            let room = this.getRoomIdByGold();
            if(!room){
                return;
            }
            if(window["net_ctr"].getRoomType() == room.id){
                this.hide();
                return;
            }
            let palyer = GameScene.getInstance().getPlayerSelf();
            let coinNum = palyer.getPlayCoin();
            if(coinNum < room.goldMin){
                if(GameData.getIsGoldRoom()){
                    PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_fukashortforroom"));
                }else{
                    PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_goldshortforroom"));
                }
                
                this.hide();
                return;
            }
            if(GlobalUserData.getPlayerInfo().level >= room.lvMin){
                this.hide(0);
                // console.log("++++++++++++切换房间+++++++++++",room.id,this.guidance)
                if(this.guidance){
                    // console.log("++++++++++++新手引导完切换房间+++++++++++")
                    // HallProxy.getInstance().firstRequest();
                    // HallProxy.getInstance().preSynchronization();
                }

                // if(HallManager.getInstance().checkEnterRoom(room.id,(str:string,num:number)=>{
                //     setTimeout(() => {
                //         if(str == "gold"){
                //             let giftType = HallManager.getInstance().getSpecialGiftType();
                //             if(giftType > 0){
                //                 PopupManager.getInstance().showSpecialGiftUI({type:giftType,buyCallback:()=>{
                //                     PopupManager.getInstance().showShopUI({type:GOOSDS_TYPE.GOLDS});
                //                 },gold:num},false);
                //             }else{
                //                 PopupManager.getInstance().showShopUI({type:GOOSDS_TYPE.GOLDS});
                //             }
                //         }else if(str == "vip"){
                //             PopupManager.getInstance().showVipPrivilegeUI({isGuide:true,vip:num});
                //         }
                //     }, 1000);
                // })){
                //     HallManager.getInstance().requestEnterRoom(room.id);
                // }
            }else{
                PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_levelshortforroom"));
                this.hide();
            }
        }
    }

    close(){
        if(!PopupManager.getInstance().checkInterval(true,400) || !this.closeN.active) return;
        this.hide();
    }

    onDestroy(){
        if(this.roomId == ROOM_ID.FK_NEW_ROOM){
            GameData.delGuideLimitHit(10);
        }
    }
}
