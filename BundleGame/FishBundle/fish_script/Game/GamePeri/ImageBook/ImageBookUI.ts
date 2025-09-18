import BasePopup from "../../../Base/BasePopup";
import GlobalCsvData, { EFishType, EImageBook, IFishSetting } from "../../../Data/GlobalCsvDatafish";
import GlobalUserData from "../../../Data/GlobalUserData";
// import ListView from "../../../Hall/CustomControl/ListView";
import PopupManager from "../../../Manager/PopupManager";
import BossFishItem from "./BossFishItem";
import OrdinaryFishItem from "./OrdinaryFishItem";
import SpecialFishItem from "./SpecialFishItem";
import TextConversManager from "../../../Manager/TextConversManager";
import { i18nSprite } from "../../../i18n/i18nSprite";
import { RES_PATH } from "../../../Data/GlobalDefine";
import { i18nMgr } from "../../../i18n/i18nMgr";

const {ccclass, property} = cc._decorator;

export interface IFishBookInfo{
    id:number,
    ratioMin:number,
    ratioMax:number,
    name:string
}

@ccclass
export default class ImageBookUI extends BasePopup {
    /**普通鱼 */
    ordinaryFishList:IFishBookInfo[] = [];
    /**特殊鱼 */
    specialFishList:IFishBookInfo[] = [];
    /**boss鱼 */
    bossFishList:IFishBookInfo[] = [];
    /**房间boss鱼 */
    roomBossFishList:IFishBookInfo[] = [];
   
    @property(cc.SpriteFrame)
    selectSprite:cc.SpriteFrame[] = [];

    @property(cc.Node)
    ordinaryFish_Btn:cc.Node = null;
    @property(cc.Node)
    specialFish_Btn:cc.Node = null;
    @property(cc.Node)
    bossFish_Btn:cc.Node = null;
    @property(cc.Node)
    close_Btn:cc.Node = null;

    // @property(ListView)
    // ordinaryFish_Scr:ListView = null;
    // @property(ListView)
    // specialFish_Scr:ListView = null;
    @property(cc.Node)
    bossFish_Scr:cc.Node = null;

    @property(cc.Node)
    bossFish_Content:cc.Node = null;
    @property(cc.Prefab)
    BossFishItemNode:cc.Prefab = null;

    @property(cc.Node)
    title:cc.Node = null;
    
    specialFishIsLoad:boolean = false;
    bossFishIsLoad:boolean = false;

    start () {
        let roomFish = [];
        let fishInfo:IFishSetting = null;
        for (const value of roomFish[EImageBook.COMING_FISH]) {
            fishInfo = GlobalCsvData.getInstance().getFishInfoById(value);
            let nameConf = TextConversManager.getInstance().getFishNameById(fishInfo.resId)
            if(!fishInfo||!fishInfo.ratioMin){
                continue;
            }
            this.ordinaryFishList.push({id:value,ratioMin:fishInfo.ratioMin,ratioMax:fishInfo.ratioMax,name:nameConf[0]});
        }

        for (const value of roomFish[EImageBook.SPECIAL_FISH]) {
            fishInfo = GlobalCsvData.getInstance().getFishInfoById(value);
            let nameConf = TextConversManager.getInstance().getFishNameById(fishInfo.resId)
            if(!fishInfo||!fishInfo.ratioMin){
                continue;
            }
            this.specialFishList.push({id:value,ratioMin:fishInfo.ratioMin,ratioMax:fishInfo.ratioMax,name:nameConf[0]});
        }

        for (const value of roomFish[EImageBook.BOOS_FISH]) {
            fishInfo = GlobalCsvData.getInstance().getFishInfoById(value);
            let nameConf = TextConversManager.getInstance().getFishNameById(fishInfo.resId)
            if(!fishInfo||!fishInfo.ratioMin){
                continue;
            }
            if(fishInfo.fishType == EFishType.ROOM_BOSS){
                this.roomBossFishList.push({id:fishInfo.id,ratioMin:fishInfo.ratioMin,ratioMax:fishInfo.ratioMax,name:nameConf[0]});
            }else{
                this.bossFishList.push({id:fishInfo.id,ratioMin:fishInfo.ratioMin,ratioMax:fishInfo.ratioMax,name:nameConf[0]});
            }
        }

        this.initOrdinaryFish_Scr();
        this.registerListener();

        this.initI18n()
    }

    initI18n(){
        this.title.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_BOOKUI_TITLE);
        i18nMgr._getSprite(RES_PATH.GAME_SCENE_BOOKUI_COMCHECK, (spriteFrame) => {
            if (spriteFrame) {
                this.ordinaryFish_Btn.getChildByName("fishName").getComponent(cc.Sprite).spriteFrame = spriteFrame
            }
        });
        i18nMgr._getSprite(RES_PATH.GAME_SCENE_BOOKUI_SUPUNCHECK, (spriteFrame) => {
            if (spriteFrame) {
                this.specialFish_Btn.getChildByName("fishName").getComponent(cc.Sprite).spriteFrame = spriteFrame
            }
        });
        i18nMgr._getSprite(RES_PATH.GAME_SCENE_BOOKUI_BOOSUNCHECK, (spriteFrame) => {
            if (spriteFrame) {
                this.bossFish_Btn.getChildByName("fishName").getComponent(cc.Sprite).spriteFrame = spriteFrame
            }
        });
    }

    registerListener(){
        this.ordinaryFish_Btn.on("click",this.onClick,this);
        this.specialFish_Btn.on("click",this.onClick,this);
        this.bossFish_Btn.on("click",this.onClick,this);
        this.close_Btn.on("click",this.onClick,this);
    }

    onClick(button:cc.Button){
        if(!PopupManager.getInstance().checkInterval()) return;

        if(button.node == this.close_Btn){
            this.hide();
            return;
        }
        
        // this.ordinaryFish_Scr.node.active = false;
        // this.specialFish_Scr.node.active = false;
        this.bossFish_Scr.active = false;

        this.ordinaryFish_Btn.getComponent(cc.Sprite).spriteFrame = this.selectSprite[0];
        this.specialFish_Btn.getComponent(cc.Sprite).spriteFrame = this.selectSprite[0];
        this.bossFish_Btn.getComponent(cc.Sprite).spriteFrame = this.selectSprite[0];
        i18nMgr._getSprite(RES_PATH.GAME_SCENE_BOOKUI_COMUNCHECK, (spriteFrame) => {
            if (spriteFrame) {
                this.ordinaryFish_Btn.getChildByName("fishName").getComponent(cc.Sprite).spriteFrame = spriteFrame
            }
        });
        i18nMgr._getSprite(RES_PATH.GAME_SCENE_BOOKUI_SUPUNCHECK, (spriteFrame) => {
            if (spriteFrame) {
                this.specialFish_Btn.getChildByName("fishName").getComponent(cc.Sprite).spriteFrame = spriteFrame
            }
        });
        i18nMgr._getSprite(RES_PATH.GAME_SCENE_BOOKUI_BOOSUNCHECK, (spriteFrame) => {
            if (spriteFrame) {
                this.bossFish_Btn.getChildByName("fishName").getComponent(cc.Sprite).spriteFrame = spriteFrame
            }
        });

        if(button.node == this.ordinaryFish_Btn){
            // this.ordinaryFish_Scr.node.active = true;
            // this.ordinaryFish_Btn.getComponent(cc.Sprite).spriteFrame = this.selectSprite[1];
            // i18nMgr._getSprite(RES_PATH.GAME_SCENE_BOOKUI_COMCHECK, (spriteFrame) => {
            //     if (spriteFrame) {
            //         this.ordinaryFish_Btn.getChildByName("fishName").getComponent(cc.Sprite).spriteFrame = spriteFrame
            //     }
            // });
        }else if(button.node == this.specialFish_Btn){
            // this.specialFish_Scr.node.active = true;
            // this.specialFish_Btn.getComponent(cc.Sprite).spriteFrame = this.selectSprite[1];
            // i18nMgr._getSprite(RES_PATH.GAME_SCENE_BOOKUI_SUPCHECK, (spriteFrame) => {
            //     if (spriteFrame) {
            //         this.specialFish_Btn.getChildByName("fishName").getComponent(cc.Sprite).spriteFrame = spriteFrame
            //     }
            // });
            // if(!this.specialFishIsLoad){
            //     this.initSpecialFish_Scr();
            // }
        }else if(button.node == this.bossFish_Btn){
            this.bossFish_Scr.active = true;
            this.bossFish_Btn.getComponent(cc.Sprite).spriteFrame = this.selectSprite[1];
            i18nMgr._getSprite(RES_PATH.GAME_SCENE_BOOKUI_BOOSCHECK, (spriteFrame) => {
                if (spriteFrame) {
                    this.bossFish_Btn.getChildByName("fishName").getComponent(cc.Sprite).spriteFrame = spriteFrame
                }
            });
            if(!this.bossFishIsLoad){
                this.initBossFish_Scr();
            }
        }
    }

    initOrdinaryFish_Scr(){
        // this.ordinaryFish_Scr.numItems = this.ordinaryFishList.length;
    }

    initSpecialFish_Scr(){
        this.specialFishIsLoad = true;
        // this.specialFish_Scr.numItems = this.specialFishList.length;
    }

    initBossFish_Scr(){
        for (let index = 0; index < this.roomBossFishList.length; index++) {
            const fishInfo = this.roomBossFishList[index];
            let bossFishItem = cc.instantiate(this.BossFishItemNode);
            bossFishItem.active = false;
            bossFishItem.getComponent(BossFishItem).init(fishInfo,index);
            this.bossFish_Content.addChild(bossFishItem);
        }
        let idx = this.roomBossFishList.length - 1;
        for (let index = 0; index < this.bossFishList.length; index++) {
            const fishInfo = this.bossFishList[index];
            let _bossFishItem = cc.instantiate(this.BossFishItemNode);
            _bossFishItem.active = false;
            _bossFishItem.getComponent(BossFishItem).init(fishInfo,idx + index + 1,false,this.roomBossFishList.length);
            this.bossFish_Content.addChild(_bossFishItem);
        }

        this.bossFish_Content.height = Math.ceil((this.bossFishList.length + this.roomBossFishList.length)/3) * (168 + 9) - 9;
    }

    onOrdinaryFishRender(item: cc.Node, idx: number) {
        item.getComponent(OrdinaryFishItem).init(this.ordinaryFishList[idx]);
    }
    
    onSpecialFishRender(item: cc.Node, idx: number) {
        item.getComponent(SpecialFishItem).init(this.specialFishList[idx]);
    }
}
