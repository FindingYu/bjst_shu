import { BaseScene, SCENE_NAME } from "../Base/BaseScene";
import { GAME_MSG_TYPE } from "../Config/MessageType";
import { ProtoId } from "../Config/ProtoMsgTypefish";
import GlobalCsvData, { ERoomType } from "../Data/GlobalCsvDatafish";
import { RES_PATH, ROOM_ID, PLAYER_INFO_ITEM, GOOSDS_TYPE } from "../Data/GlobalDefine";
import { i18nSprite } from "../i18n/i18nSprite";
import EventDispatcher from "../Manager/EventDispatcher";
import PopupManager from "../Manager/PopupManager";
import TextConversManager from "../Manager/TextConversManager";
import { Interface } from "../Utils/Global";
import FuKaItem from "./RoomItem/FuKaItem";
import RedItem from "./RoomItem/RedItem";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FuKaRoomScene extends BaseScene {
    @property(cc.Node)
    middle:cc.Node = null;
    @property(cc.Node)
    list:cc.Node = null;
    @property(cc.Prefab)
    roomItem:cc.Prefab = null;
    @property(cc.Prefab)
    red_roomItem:cc.Prefab = null;
    /**快速开始 */
    @property(cc.Node)
    quickStart:cc.Node = null;
    /**快速开始 的房间 */
    @property(cc.Label)
    quickStart_l:cc.Label = null;
    /**大厅上方节点 */
    // @property(HallHead)
    // hallHead:HallHead = null;
    /**红包商城 */
    @property(cc.Node)
    redShop:cc.Node = null;
    /**背景资源 */
    @property(cc.SpriteFrame)
    bg_s:cc.SpriteFrame[] = [];
    /**背景 */
    @property(cc.Sprite)
    roomBg:cc.Sprite = null;

    /**走马灯节点 */
    private noticeBar:cc.Node = null;

    roomId:number = ROOM_ID.FK_NEW_ROOM;
    roomType:number = ERoomType.DIAMONDS;

    private static instance: FuKaRoomScene = null

    public static getInstance(): FuKaRoomScene {
        return FuKaRoomScene.instance;
    }

    onLoad(){
        FuKaRoomScene.instance = this;
        super.onLoad()
        this.initI18n();
        this.registerListener();
        this.initRoomScene();
        this.checkUI();
    }

    onDestroy(){
        FuKaRoomScene.instance = null;
        super.onDestroy();

        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.playerPropertyChange);

    }
    
    registerListener(){
        this.quickStart.on("click",this.onClick,this);
        this.redShop.on("click",this.onClick,this);

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.playerPropertyChange, this);

    }

    recivedMsg(cmd: number, data: any){
        if(!cc.isValid(this.node)){
            return;
        }
        if(cmd == ProtoId.GET_PLAYER_INFO){
            this.updateRoomState();
        }
    }

    /**玩家数据变化接口*/
    playerPropertyChange(name:string,itemData :any) {
        if(!cc.isValid(this.node)){
            return;
        }

        if(window["net_ctr"].getPlayId() != itemData.playerId) return;
        switch (itemData.changeIndex) {
            case PLAYER_INFO_ITEM.GOLD:
            case PLAYER_INFO_ITEM.PACKET:
                this.updateRoomState();
                break;
        }
    }

    initI18n(){
        this.quickStart.getChildByName("quickStart").getComponent(i18nSprite).setI18nPath(RES_PATH.BOTTOM_KSKS);
        this.redShop.getComponent(i18nSprite).setI18nPath(RES_PATH.ACTIVITY_HBCZ);
    }

    initRoomScene(){
        this.playHallBGM();
    }

    /**检测 */
    checkUI(){
        // FreeRedManager.getInstance().checkOneRed();
    }

    setRoomType(roomType:number){
        this.roomType = roomType;
        if(this.roomType == ERoomType.DIAMONDS){
            this.roomId = ROOM_ID.RED_BRONZE_ROOM;
        }
        this.initListView();
    }

    getRoomType(){
        return this.roomType;
    }

    initListView(){
        this.list.removeAllChildren();

        GlobalCsvData.getInstance().roomList.forEach((itemInfo)=>{
            if(itemInfo.roomType == this.roomType){
                if(itemInfo.roomType == ERoomType.GOLD){
                    let item = cc.instantiate(this.roomItem);
                    this.list.addChild(item);
                    item.getComponent(FuKaItem).init(itemInfo);
                }else if(itemInfo.roomType == ERoomType.DIAMONDS){
                    let item = cc.instantiate(this.red_roomItem);
                    this.list.addChild(item);
                    item.getComponent(RedItem).init(itemInfo);
                }
            }
        })
        this.scheduleOnce(()=>{
            this.middle.width -=  Interface.getBangsWidth();
        },0)
        this.initUI();
    }

    initUI(){
        this.updateRoomState();
        this.updateQuick();
        // this.hallHead.setHallInfo(this.roomType,()=>{
            this.loadHallScene();
        // })

        if(this.roomType == ERoomType.DIAMONDS){
            this.roomBg.spriteFrame = this.bg_s[0];
        }else if(this.roomType == ERoomType.GOLD){
            this.roomBg.spriteFrame = this.bg_s[1];
        }
    }

    /**查找当前玩家状态可进入的房间id */
    updateRoomState(){
        let _roomId = this.roomId;
        
        // this.roomId = HallManager.getInstance().updateRedRoomState(this.roomType) || (this.roomType == ERoomType.GOLD ? ROOM_ID.FK_NEW_ROOM : ROOM_ID.RED_BRONZE_ROOM);
        
        if(this.roomId != _roomId){
            this.updateQuick();
        }
    }

    updateQuick(){
        this.quickStart_l.string = TextConversManager.getInstance().getRoomNameById(this.roomId)[0];
    }

    onClick(button: cc.Button){
        if(!PopupManager.getInstance().checkInterval()) return;

        // switch (button.node) {
        //     case this.quickStart:
        //         if(this.roomType == ERoomType.GOLD){
        //             if(HallManager.getInstance().checkEnterRoom(this.roomId,(str:string,num:number)=>{
        //                 cc.tween(this.node)
        //                     .delay(1)
        //                     .call(()=>{
        //                         if(str == "gold"){
        //                             if(GlobalUserData.getIsOpenFK() && GlobalUserData.getIsShowBuyRed()){
        //                                 PopupManager.getInstance().showShopUI({type:GOOSDS_TYPE.PACKET,isShowPacket:true});
        //                             }else{
        //                                 HallManager.getInstance().showBuyPacketUI();
        //                             }
        //                         }else if(str == "vip"){
        //                             PopupManager.getInstance().showVipPrivilegeUI({isGuide:true,vip:num});
        //                         }
        //                     })
        //                     .start();
        //             })){
        //                 HallManager.getInstance().requestEnterRoom(this.roomId);
        //             }
        //         }else{
        //             HallManager.getInstance().requestEnterRoom(this.roomId);
        //         }
        //     case this.redShop:

        //         break;
        // }
    }   

    playHallBGM(){
        // if(GlobalUserData.lastSceneName != SCENE_NAME.HALL_SCENE){
        //     HallProxy.getInstance().requestGetItemList(2);
        //     this.scheduleOnce(()=>{
        //         AudioManager.getInstance().playMusicSync(AUDIO_RES_PATH.sd_t1_background_music,true);
        //     },0)
        // }
    }

    loadHallScene(){
        if(!PopupManager.getInstance().checkInterval(true,800)) return;

        // HallManager.getInstance().loadHallScene();
    }

    showRuleDescriptionUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        PopupManager.getInstance().showRuleDescriptionUI(0,window.config.fishProI18n.replace("%s","zh"));
    }
}
