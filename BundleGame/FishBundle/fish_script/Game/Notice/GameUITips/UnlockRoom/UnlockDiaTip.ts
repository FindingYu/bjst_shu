import BasePopup from "../../../../Base/BasePopup";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { RES_PATH, ROOM_ID } from "../../../../Data/GlobalDefine";
// import HallManager from "../../../../Hall/HallManager";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import PopupManager from "../../../../Manager/PopupManager";
import TextConversManager from "../../../../Manager/TextConversManager";
import GameDefine from "../../../Define/GameDefine";

const {ccclass, property} = cc._decorator;

@ccclass
export default class UnlockDiaTip extends BasePopup {
    @property(cc.Label)
    fishName:cc.Label = null;
    @property(i18nSprite)
    roomName_s:i18nSprite = null;
    @property(cc.Node)
    goNow:cc.Node = null;
    /**赠送钻石数 */
    @property(cc.Label)
    rewardNum:cc.Label = null;
    @property(i18nSprite)
    getReward_s:i18nSprite = null;

    onLoad(){
        this.initi18n();
    }
    
    initi18n(){
        this.roomName_s.setI18nPath(RES_PATH.UNLOCK_DIA_TIP);
        this.getReward_s.setI18nPath(RES_PATH.GMAM_UNLOCK_HDJL);
    }

    init(){
        // this.rewardNum.string = GlobalCsvData.getInstance().getRoomById(ROOM_ID.RED_BRONZE_ROOM)?.firstEnter + "";
        // this.fishName.string = TextConversManager.getInstance().getFishNameById(GameDefine.FISHID.BEIMING_KUNENG);

        // this.goNow.on("click",()=>{
        //     if(!PopupManager.getInstance().checkInterval()) return;

        //     // HallManager.getInstance().requestEnterRoom(ROOM_ID.RED_BRONZE_ROOM,false);
        // })
    }
}
