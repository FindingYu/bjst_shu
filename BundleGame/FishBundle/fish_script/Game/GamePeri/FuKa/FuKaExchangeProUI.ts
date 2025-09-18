import BasePopup from "../../../Base/BasePopup";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH } from "../../../Data/GlobalDefine";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import PopupManager from "../../../Manager/PopupManager";
import TextConversManager from "../../../Manager/TextConversManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FuKaExchangeProUI extends BasePopup {
    @property(cc.ProgressBar)
    progress:cc.ProgressBar = null;

    @property(cc.Label)
    tipL:cc.Label = null;
    @property(cc.Node)
    btnJxnl:cc.Node = null
    @property(cc.Node)
    zhLayout:cc.Node = null
    @property(cc.Node)
    enLayout:cc.Node = null
    tips1:cc.Label = null;
    jdNum:cc.Label = null;
    
    onLoad() {
        // super.onLoad()
        this.btnJxnl.getComponent(i18nSprite).setI18nPath(RES_PATH.FUKA_JIXUNL);
        let layout = this.zhLayout;
        if(i18nMgr.getLanguage() == "en"){
            layout = this.enLayout;
        }
        layout.active = true;
        this.tips1 = layout.getChildByName("tips1").getComponent(cc.Label);
        this.jdNum = layout.getChildByName("jdNum").getComponent(cc.Label);
    }

    init(fukaNum:number){
        let couponConf = Array.from(GlobalCsvData.getInstance().shopExchangeConf.values());
        let reward = couponConf[couponConf.length - 1].reward;
        let payNum:number = couponConf[couponConf.length - 1].payItem[0].count;
        let rewardName:string = "";
        if(reward[0].id == PLAYER_INFO_ITEM.GOLD || reward[0].id == PLAYER_INFO_ITEM.DIAMOND || reward[0].id == PLAYER_INFO_ITEM.GOLD_PHP){
            rewardName = reward[0].count + TextConversManager.getInstance().getItemNameById(reward[0].id)[0];
        }else{
            rewardName = TextConversManager.getInstance().getItemNameById(reward[0].id)[0];
        }

        this.progress.progress = fukaNum/payNum;
        
        let fukaCount = payNum - fukaNum;
        if(fukaCount < 0){
            fukaCount = 0;
        }
        this.tipL.string = cc.js.formatStr(i18nMgr._getLabel("fuka_jdktips"),rewardName,fukaCount)
        
        this.tips1.string = cc.js.formatStr(i18nMgr._getLabel("fuka_manexchang"),payNum)
        this.jdNum.string = rewardName;
    }

    close(){
        if(!PopupManager.getInstance().checkInterval()) return;

        this.hide();
    }
}
