import BasePopup from "../../../Base/BasePopup";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { BUNDLE_HALL_LAYER, BuyType, PLAYER_INFO_ITEM, RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
// import RechargeManager from "../../../Hall/HallPop/Shop/RechargeManager";
import { i18nFont } from "../../../i18n/i18nFont";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSpine } from "../../../i18n/i18nSpine";
import AppManager from "../../../Manager/AppManager";
import { BundleMgr } from "../../../Manager/BundleManager";
import PopupManager from "../../../Manager/PopupManager";

import PersistRootManager from "../../../PersistNode/PersistRootManager";
import MathUtil from "../../../Utils/MathUtils";

const {ccclass, property} = cc._decorator;

@ccclass
export default class RevengeGiftUI extends BasePopup {

    @property(cc.Node)
    item1:cc.Node = null;
    @property(cc.Node)
    item2:cc.Node = null;
    @property(cc.Node)
    title:cc.Node = null;
    @property(cc.Node)
    light1:cc.Node = null;
    @property(cc.Node)
    light2:cc.Node = null;

    giftIdL:number[] = [];
    onLoad(){

        this.initI18n();
    }

    onDestroy(){


        if(this.options && this.options.buyCallback){
            this.options.buyCallback();
        }
    }
    
    initI18n(){
        this.title.getComponent(i18nSpine).setI18nPath(RES_PATH.REVENGEGIFT_E_UI,"animation",true);
        for (let index = 0; index < 2; index++) {
            let node:cc.Node = this["item" + (index + 1)];
            node.getChildByName("desc").getComponent(i18nFont).setI18nPath(RES_PATH.FONT_SL_EXPORT);
        }
        if(i18nMgr.getLanguage() == "en"){
            this.light1.setPosition(295.8,226.7);
            this.light2.setPosition(-237,309.7);
        }
    }

    init(){
        this.initUI();
    }

    async initUI(){
        // this.giftIdL = GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType()).avengeGift;
        // for (let index = 0; index < 2; index++) {
        //     let node:cc.Node = this["item" + (index + 1)];
        //     if(!this.giftIdL[index]){
        //         node.active = false;
        //         break;
        //     }
        //     let conf = await GlobalCsvData.getInstance().getGiftConfById(this.giftIdL[index]);
        //     let reward = conf.reward[0];
        //     let itemConf =  GlobalCsvData.getInstance().getItemConfById(reward.id);

        //     let path = RES_PATH.ITEM_ICO_PATH + itemConf.icon;

        //     if(reward.id != PLAYER_INFO_ITEM.GOLD){
        //         window["AssetsUtil"].loadBundleImg("FishBundle", path, null, function(res: cc.SpriteFrame){
        //             if(!cc.isValid(this.node)){
        //                 return;
        //             }
    
        //             node.getChildByName("itemIco").getComponent(cc.Sprite).spriteFrame = res;
        //         }.bind(this));
        //     }
            
        //     let desc = MathUtil.goldZhuangH(reward.count);
        //     node.getChildByName("desc").getComponent(cc.Label).string = desc;
        //     let buyBtn = node.getChildByName("buy");
        //     AppManager.getInstance().platform.convertPrize(conf.value,(price:string)=>{
        //         buyBtn.getChildByName("price").getComponent(cc.Label).string = price;
        //     });
        //     buyBtn.on("click",()=>{
        //         if(!PopupManager.getInstance().checkInterval()) return;

        //         this.buy(conf.id);
        //     })
        //     let giveBg = node.getChildByName("fclb_jb");
        //     giveBg.getChildByName("ratio").getComponent(cc.Label).string = "+" + conf.preferential + "%";

        //     giveBg.setScale(1.6);
        //     giveBg.setPosition(giveBg.x,giveBg.y + 10);
        //     giveBg.opacity = 0;
        //     cc.tween(giveBg)
        //         .delay(0.5)
        //         .call(()=>{
        //             giveBg.opacity = 255;
        //         })
        //         .to(0.1,{scale : 1.7})
        //         .to(0.1,{scale : 1.6})
        //         .parallel(
        //             cc.tween().to(0.5,{scale : 1}),
        //             cc.tween().to(0.5,{y : giveBg.y - 10})
        //         )
        //         .start();
        // }
    }

    async buy(gifId:number){

    }

    recivedMsg(cmd: number, data:any){
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }

    }
}
