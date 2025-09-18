import { access } from "fs";
import { RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nSprite } from "../../../i18n/i18nSprite";
import PopupManager from "../../../Manager/PopupManager";
import GameData from "../../Core/Player/GameData";

const {ccclass, property} = cc._decorator;

@ccclass
export default class GoldRankCtrl extends cc.Component {

    onLoad(){
        this.node.active = false;
        return;
        this.node.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_RANK);

        this.node.on("click",()=>{
            if(!PopupManager.getInstance().checkInterval()) return;

            PopupManager.getInstance().showRoomRankUI(window["net_ctr"].getRoomType());
        })
    }
}
