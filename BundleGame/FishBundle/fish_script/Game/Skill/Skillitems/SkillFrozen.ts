import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import GuidanceManager from "../../../PersistNode/MemberNode/PlayerGuidance/GuidanceManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import { GameProxy } from "../../GameProxy";
import { GameScene } from "../../GameScene";
import { MapManager } from "../../Map/MapManager";
import { SkillBase } from "./SkillBase";

const { ccclass, property } = cc._decorator;
@ccclass()
export class SkillFrozen extends SkillBase {

    proSkill(){
        if(!this.roomConf.propsUse.includes(this.type)){
            PersistRootManager.getInstance().showTips(cc.js.formatStr(i18nMgr._getLabel("tips_room_use_tip")))
            return;
        }
        if(GlobalUserData.getGuidanceComplete()){
            if (!MapManager.getInstance().canUseSkillFrozen()) {
                PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_switchscenestopfrozen"))
            }else{
                if (this.cd ) {
                    if (this.itemNum <= 0 ) {
                        this.lackSkillItem(()=>{
                            GameProxy.getInstance().sendDataEvent(ProtoId.USER_FROZEN, {playerId:GameScene.getInstance().getPlayerSelf()?.getPlayId()});
                        })
                    }else{
                        GameProxy.getInstance().sendDataEvent(ProtoId.USER_FROZEN, {playerId:GameScene.getInstance().getPlayerSelf()?.getPlayId()});
                    }
                }
            }
        }else{
            if(this.lock.active) return

            let guidanceConf = GlobalCsvData.getInstance().getGuidanceConfById(GuidanceManager.getInstance().getStep())
            if(guidanceConf.type == 4 && guidanceConf.propId == this.type.toString()){
                this.setLockState(true)
                GuidanceManager.getInstance().sendGuidanceStep(GuidanceManager.getInstance().getStep())
                GuidanceManager.getInstance().setStep(GuidanceManager.getInstance().getStep() + 1)
            }
        }
    }

    startSkill(coolDown:number,remainTime: number) {
        super.startSkill(coolDown,remainTime)
        GuidanceManager.getInstance().hideGuidance()
    }
}

