import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { EBackpack, RES_PATH } from "../../../Data/GlobalDefine";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import { GameScene } from "../../GameScene";

const {ccclass, property} = cc._decorator;

@ccclass
export default class MoreContentUI extends cc.Component {
    /**离开房间 */
    @property(cc.Button)
    quitBtn: cc.Button = null;
    /**设置 */
    @property(cc.Button)
    settingBtn: cc.Button = null;
    /**图鉴 */
    @property(cc.Button)
    imageBookBtn: cc.Button = null;
    /**换炮 */
    @property(cc.Button)
    chageBatteryBtn: cc.Button = null;
    /**金猪 */
    @property(cc.Button)
    goldPigBtn: cc.Button = null;
    /**是否显示 */
    isShow:boolean = false;
    /**更多 */
    @property(i18nSprite)
    moreBtn:i18nSprite = null;

    lastClickTime:number = 0;

    start(){
        this.quitBtn.node.on("click",this.onClick,this);
        this.settingBtn.node.on("click",this.onClick,this);
        this.imageBookBtn.node.on("click",this.onClick,this);
        this.chageBatteryBtn.node.on("click",this.onClick,this);
        this.goldPigBtn.node.on("click",this.onClick,this);
        this.moreBtn.node.on("click",this.onClick,this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, ()=>{
            if(this.isShow){
                this.lastClickTime = (new Date).getTime()/1000;
                this.switchMoreCotentUI();
            }
        }, this);

        this.initI18n()
        this.init();
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);
    }

    initI18n(){
        this.quitBtn.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_MORE_EXIT);
        this.settingBtn.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_MORE_SET);
        this.imageBookBtn.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_MORE_BOOK);
        this.chageBatteryBtn.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_MORE_PAO);
        this.goldPigBtn.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_MORE_PIGGY);
        this.moreBtn.setI18nPath(RES_PATH.GAME_SCENE_MORE_EXIT1);
        if(i18nMgr.getLanguage() == "en"){
            this.scheduleOnce(()=>{
                this.imageBookBtn.node.x += 2;
                this.settingBtn.node.x += 2;
            },0);
        }
    }

    init(){
        this.goldPigBtn.node.parent.active = false;
        this.node.getChildByName("line_pig").active = false;
        this.node.width = 360;
    }

    onClick(button:cc.Button){
        if(!PopupManager.getInstance().checkInterval()) return;
        
        if(button == this.quitBtn){
            // GameScene.getInstance()?.requestQuitGame();
        }else if(button == this.settingBtn){
            PopupManager.getInstance().showSettingUI();
        }else if(button == this.imageBookBtn){
            PopupManager.getInstance().showImageBookUI();
        }else if(button == this.chageBatteryBtn){
            PopupManager.getInstance().showBackpackUI(EBackpack.BATTERY);
        }else if(button == this.goldPigBtn){
            PopupManager.getInstance().showGoldPigUI();
        }else if(button.node == this.moreBtn.node){
            if(!(!this.isShow && this.node.x == 0) && ((new Date).getTime()/1000) - this.lastClickTime < 0.3){
                return;
            }

            this.switchMoreCotentUI();
        }
    }

    switchMoreCotentUI(){
        this.node.stopAllActions();
        if(this.isShow){
            cc.tween(this.node)
                .to(0.2 , { x : -this.node.width - 10} )
                .call(()=>{
                    this.node.opacity = 0;
                })
                .start();
            this.isShow = false;
        }else{
            this.node.opacity = 255;
            
            cc.tween(this.node)
                .to(0.2 , { x : 0 + 50} )
                .start();;
            this.isShow = true;
        }
    }
    
}
