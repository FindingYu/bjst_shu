import GlobalUserData from "../../../Data/GlobalUserData";
// import { EType } from "../../../Hall/HallLayer/ChatARank/Rank/GoldRank";
import PopupManager from "../../../Manager/PopupManager";
import GameData from "../../Core/Player/GameData";
import TriggerGuideIdMgr from "../TriggerGuide/TriggerGuideIdMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class RichRankCtrl extends cc.Component {
    isShowGudie:boolean = false;
    pos:cc.Vec3 = new cc.Vec3();

    onLoad(){
        this.init();
    }

    update(){
        if(!this.isShowGudie && this.checkShow()){
            if(cc.isValid(TriggerGuideIdMgr.getInstance()?.node)){
                this.isShowGudie = true;
                TriggerGuideIdMgr.getInstance().addTrigerGudance(GameData.getIsGoldRoom() ? 16 : 15,this.node.parent.convertToWorldSpaceAR(this.node.position));
            }
        }

        if(this.node.position.x != this.pos.x || this.node.position.y != this.pos.y){
            this.pos = this.node.position;
            TriggerGuideIdMgr.getInstance().updatePos(GameData.getIsGoldRoom() ? 16 : 15,this.node.parent.convertToWorldSpaceAR(this.node.position));
        }
    }

    init(){
        this.node.active = this.checkShow();
        if(this.node.active){
            this.node.opacity = 255;
        }else{
            return;
        }
        
        this.node.on("click",()=>{
            if(!PopupManager.getInstance().checkInterval()) return;

            // PopupManager.getInstance().showRankInfo({type:EType.Global,subType:(GameData.getIsGoldRoom() ? 3 : 2)});
            TriggerGuideIdMgr.getInstance().hideTrigerGudance(GameData.getIsGoldRoom() ? 16 : 15);
        });
    }

    checkShow(){
        // if(GameData.getIsDiamondsRoom() && GlobalUserData.getNewState()){
        //     return true;
        // }

        if(GameData.getIsGoldRoom()){
            return true;
        }

        return false;
    }
}
