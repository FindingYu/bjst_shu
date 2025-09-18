import BasePopup from "../../../Base/BasePopup";
import { RES_PATH } from "../../../Data/GlobalDefine";
import { i18nFont } from "../../../i18n/i18nFont";
import { i18nSprite } from "../../../i18n/i18nSprite";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FaCaiJin extends BasePopup {

    @property(cc.Label)
    goldCount:cc.Label = null;

    @property(cc.Label)
    xiangouCount:cc.Label = null;

    @property(cc.Label)
    curPrice:cc.Label = null;

    @property(cc.Label)
    lastPrice:cc.Label = null;

    @property(cc.Node)
    title_s:cc.Node = null;

    onLoad(){


        this.initI18n();
    }

    onDestroy(){

    }

    initI18n(){
        this.title_s.getComponent(i18nSprite).setI18nPath(RES_PATH.BANKRUPTCY_TITLE);
        this.curPrice.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_ACTIVITY_BTN_60);
    }

    async init (options:any) {

    }

    async buy(){

    }

    recivedMsg(cmd: number, data:any){

    }

    close(){
        this.hide()
    }
}
