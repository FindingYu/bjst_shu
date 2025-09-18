import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import GlobalCsvData, { ERoomType, IRoom } from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, RES_PATH, ROOM_ID } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
// import HallManager from "../../../../Hall/HallManager";
import { i18nLabel } from "../../../../i18n/i18nLabel";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import PopupManager from "../../../../Manager/PopupManager";
import TextConversManager from "../../../../Manager/TextConversManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameData from "../../../Core/Player/GameData";
import { GameScene } from "../../../GameScene";
import { GameUIManager } from "../GameUIManager";

const {ccclass, property} = cc._decorator;

const goldRoomIdx = [ROOM_ID.LAVA_GIANT_TURTLE,ROOM_ID.DREAM_MERMAID,ROOM_ID.BEIMING_KUNPENG];

@ccclass
export default class UnlockRoom extends cc.Component {
    /**解锁进度 */
    @property(cc.ProgressBar)
    unlock_Pro: cc.ProgressBar = null;
    /**解锁金币 */
    @property(cc.Label)
    unlock_Gold: cc.Label = null;
    @property(cc.Node)
    roomBg_Btn: cc.Node = null;
    @property(cc.Node)
    Bg: cc.Node = null;
    @property(cc.Node)
    unlock_l: cc.Node = null;
    /**还要多少金币解锁下个房间 */
    @property(cc.Label)
    gold_Distance: cc.Label = null;
    @property(cc.Sprite)
    fish_ico: cc.Sprite = null;
    @property(cc.Node)
    effect: cc.Node = null;
    @property(cc.Node)
    redRoomBg: cc.Node = null;
    @property(cc.Node)
    redRoomName: cc.Node = null;
    @property(i18nLabel)
    tips: i18nLabel = null;

    private _unlockGoldNum:number = -1;
    /**首次进入奖励 */
    private _fristEnter:number = -1;
    /**从上次进入后金币是否一直大于_unlockGoldNum */
    private _isFrist:boolean = false;
    private _isMustFrist:boolean = true;

    private _roomInfo:IRoom = null;

    private goRedRoomGold:number = 0;

    isHide:boolean = false;
    isInit:boolean = true;

    start(){
        this.initI18n();
    }

    initI18n(){
        this.unlock_l.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_UNLOCK_NEWROOM);
        if(GameData.getIsGoldRoom()){
            this.tips.setI18nKey("unlockroom_hbdd");
        }else{
            this.tips.setI18nKey("unlockroom_jbdd");
        }
    }

    registerListener(){
        if(GameData.getIsGoldRoom()){
            EventDispatcher.register(GAME_MSG_TYPE.MSG_RED_ENVELOPES_CHANGE, this.updateGold, this);
        }else{
            EventDispatcher.register(GAME_MSG_TYPE.MSG_GOLDCOIN_CHANGE, this.updateGold, this);
        }
        
        this.roomBg_Btn.on("click",this.onClick,this);
        this.redRoomBg.on("click",this.onClick,this);
    }
    
    unRegisterListener(){
        EventDispatcher.remove(GAME_MSG_TYPE.MSG_GOLDCOIN_CHANGE, this);
        EventDispatcher.remove(GAME_MSG_TYPE.MSG_RED_ENVELOPES_CHANGE, this);
    }
    
    init(roomInfo:IRoom,isInit:boolean = false){
        this._roomInfo = roomInfo;
        this.redRoomBg.active = false;
        this.fish_ico.node.active = false;
        this.redRoomName.active = false;
        this.goRedRoomGold = window["config_ctr"].getFishRoomMsgById(ROOM_ID.RED_BRONZE_ROOM).goldMax;
        let icoIdx = this._roomInfo.id;
        if(GameData.getIsGoldRoom()){
            this.redRoomBg.active = true;
        }else if(GameData.getIsDiamondsRoom()){
            icoIdx = goldRoomIdx[this._roomInfo.id%10 - 1];
            this.fish_ico.node.active = true;
        }else{
            this.fish_ico.node.active = true;
        }
        this.redRoomName.getComponent(cc.Label).string = TextConversManager.getInstance().getRoomNameById(roomInfo.id)[0];
        this.unlock_l.opacity = 0;
        this._unlockGoldNum = window["config_ctr"].getFishRoomMsg().goldMust;
        if(this._unlockGoldNum <= 0){
            this._unlockGoldNum = this._roomInfo.goldMin;
        }
        this.unlock_Gold.string = MathUtil.goldZhuangH(this._unlockGoldNum);
        this._fristEnter = this._roomInfo.firstEnter;
        if(GameScene.getInstance().getPlayerSelf()){
            this.updateGold(null,GameScene.getInstance().getPlayerSelf().getPlayCoin());
        }
        if(!GameData.getIsGoldRoom()){
            window["AssetsUtil"].loadBundleImg("FishBundle", RES_PATH.UNLOCKROOM_FISH_ICO + "_" + icoIdx, null, function(asset: cc.SpriteFrame){
                if (cc.isValid(this)) {
                    this.fish_ico.spriteFrame = asset;
                }
            }.bind(this));
        }

        this.registerListener();
    }

    onClick(){
        if(!PopupManager.getInstance().checkInterval()) return;

        if(this.unlock_Pro.progress == 1){
            GameUIManager.getInstance().showUnlockRoomTipUI(this.isMust(),true);
            if(!this.isHide){
                this.switchBg();
                this.gold_Distance.node.active = false;
                this.redRoomName.active = this.unlock_l.active = true;
            }
            this.effect.active = true;
        }else{
            this.effect.active = false;
            this.switchBg();
            this.redRoomName.active = this.unlock_l.active = !this.isHide;
            this.gold_Distance.node.active = this.isHide;
        }
    }
    
    updateGold(name: string, data: any){
        let showGoRed = (cb?:Function)=>{
            if(GameData.getIsClassicRoom() && this.goRedRoomGold > 0 && GameUIManager.getInstance().showUnlockRedTipNum < 1){
                if(data >= this.goRedRoomGold/2){
                    GameUIManager.getInstance().showUnlockRedTipNum += 1;
                    // PopupManager.getInstance().showUnlockRoomTipUI({roomId:HallManager.getInstance().updateRedRoomState(ERoomType.DIAMONDS) || ROOM_ID.RED_BRONZE_ROOM,isMust:false,callback:()=>{
                        cb && cb();
                    // }});1
                }else{
                    cb && cb();
                }
            }else{
                cb && cb();
            }
        }
        if(cc.isValid(this.unlock_Pro)){
            let isMust = this.isMust();
            if(!isMust){
                if(this.unlock_Pro.progress == 1&&data > this._unlockGoldNum&&GameUIManager.getInstance().showUnlockTipNum >= 1){
                    return;
                }
            }
            
            if(this._unlockGoldNum != -1){
                this.unlock_Pro.progress = data/this._unlockGoldNum > 1 ? 1 : data/this._unlockGoldNum;
                this.gold_Distance.string = MathUtil.goldZhuangH(MathUtil.goldtoFixed(this._unlockGoldNum - data));
                if(!this.gold_Distance.node.active){
                    this.isHide = true;
                    this.switchBg();
                    this.redRoomName.active = this.unlock_l.active = true;
                }
            }
            if(this.unlock_Pro.progress == 1){
                this.effect.active = true;
                this.redRoomName.active = this.unlock_l.active = true;
                if(!this.isHide){
                    this.switchBg();
                    this.gold_Distance.node.active = false;
                }

                this.gold_Distance.node.active = false;
                if(this.isInit){
                    this._isFrist = true;
                }
                if((!this.isInit && !this._isFrist) || (isMust && this._isMustFrist)){
                    if(isMust){
                        this._isMustFrist = false;
                    }
                    if(!this._isFrist){
                        this._isFrist = true;
                    }
                    showGoRed(()=>{
                        GameUIManager.getInstance().showUnlockRoomTipUI(isMust);
                    })
                    return;
                }
            }else{
                this.effect.active = false;
                this._isFrist = false;
                this._isMustFrist = true;
                // let isShow = !this.unlock_l.active;
                // if(GameData.getIsDiamondsRoom() || GameData.getIsGoldRoom()){
                    let isShow = !this.redRoomName.active;
                // }
                if(isShow){
                    this.gold_Distance.node.active = true;
                }
            }
        }
        this.isInit = false;

        showGoRed()
    }

    isMust():boolean{
        let roomInfo = window["config_ctr"].getFishRoomMsg();
        if(!roomInfo){
            return false;
        }
        if(roomInfo.goldMust == -1){
            return false;
        }

        return GameScene.getInstance().getPlayerSelf().getPlayCoin() >= roomInfo.goldMust;
    }

    switchBg(){
        if(this.isHide){
            this.isHide = false;
            this.Bg.active = true;
            cc.tween(this.Bg)
                .to(0.1 , { x : 0 })
                
                .start();
        }else{
            this.isHide = true;
            cc.tween(this.Bg)
                .to(0.1 , { x : 209 })
                .call(()=>{
                    this.Bg.active = false;
                })
                .start();
        }
    }

    onDestroy(){
        this.unRegisterListener();
    }
}
