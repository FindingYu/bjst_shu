import BasePopup from "../../../Base/BasePopup";
import { RES_PATH } from "../../../Data/GlobalDefine";
import { i18nSprite } from "../../../i18n/i18nSprite";

const {ccclass, property} = cc._decorator;

@ccclass
export default class HongFuGZUI extends BasePopup {

    init(data:any){
        this.main.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_HONGFUGZ)
    }
}
