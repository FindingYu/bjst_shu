import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { i18nMgr } from "../../../i18n/i18nMgr";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import GameData from "../../Core/Player/GameData";
import { GameProxy } from "../../GameProxy";
import { GameScene } from "../../GameScene";
import { SkillBase } from "./SkillBase";

const { ccclass, property } = cc._decorator;
@ccclass()
export class SkillSumon extends SkillBase {
    
    proSkill(){
        if(!this.roomConf.propsUse.includes(this.type)){
            PersistRootManager.getInstance().showTips(cc.js.formatStr(i18nMgr._getLabel("tips_room_use_tip")))
            return;
        }
        if(this.lock.active) return

        if (this.cd ) {
            if (GameData.getGmSummonFishId() != "" && GlobalCsvData.getInstance().getFishInfoById(Number(GameData.getGmSummonFishId()))) {
                GameProxy.getInstance().sendDataEvent(ProtoId.USE_GM_TOOl,GameData.getGmSummonFishId());
            }else{
                let resolutionSize = cc.view.getDesignResolutionSize()
                if (this.itemNum <= 0 ) {
                    this.lackSkillItem(()=>{
                        GameProxy.getInstance().sendDataEvent(ProtoId.USER_SUMMON, 
                            { width: resolutionSize.width, height: resolutionSize.height,foodId:0,playerId:GameScene.getInstance().getPlayerSelf()?.getPlayId()});
                    })
                }else{
                    GameProxy.getInstance().sendDataEvent(ProtoId.USER_SUMMON, 
                        { width: resolutionSize.width, height: resolutionSize.height,foodId:0,playerId:GameScene.getInstance().getPlayerSelf()?.getPlayId()});
                }
            }
        }  
    }
}