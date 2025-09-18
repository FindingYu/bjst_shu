import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import TriggerGuideIdMgr from "../TriggerGuide/TriggerGuideIdMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class LevelGift extends cc.Component {
    @property(cc.ProgressBar)
    progressBar:cc.ProgressBar = null;
    @property(cc.Label)
    level:cc.Label = null;
    @property(cc.Node)
    levelName:cc.Node = null;
    @property(sp.Skeleton)
    boxEffect:sp.Skeleton = null;

    tweenIdx:cc.Tween = null;

    onLoad(){
        this.checkLevelGift();
        if(!this.node.active){
            return;
        }
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.playerPropertyChange, this);
        this.initI18n();
    }

    start(){
        this.updateLevel();

        this.node.on("click",()=>{
            if(this.node.opacity == 0){
                return;
            }
            if(this.progressBar.progress >=1){
                if(!PopupManager.getInstance().checkInterval()) return;
                TriggerGuideIdMgr.getInstance()?.hideTrigerGudance(1)

                this.requestData();
            }else{
                PopupManager.getInstance().showLevelGiftUI();
            }
        },this);

        if(i18nMgr.getLanguage() == "en"){
            this.level.node.setAnchorPoint(0,0.5);
            this.level.node.setPosition(0,11);
            this.levelName.setPosition(-32,0);
        }
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.playerPropertyChange);
    }

    initI18n(){
        cc.find("panel/levelName",this.node).getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_SCENE_LEVEL);
    }

    /**是否显示等级礼包 */
    checkLevelGift(){
        this.node.active = false;
        // this.node.active = GlobalCsvData.getInstance().getLevelConfById(GlobalUserData.getPlayerInfo().level).reward.length > 2;
        // if(this.node.active){
        //     this.node.opacity = 255;
        // }

        // let roomId = window["net_ctr"].getRoomType();

        // if((window["net_ctr"].getRoomId() == -1 && DzMgr.getInstance().texasWFType == ETexasWFType.DlbTexas)||(roomId >= ROOM_ID.BIG_SLOTS && roomId <= ROOM_ID.BLACK_DIAMOND_SLOTS)){
        //     this.node.active = false;
        // }

        // let roomType = GlobalCsvData.getInstance().getRoomById(roomId)?.roomType;
        // if(roomType == ERoomType.GOLD){
        //     this.node.active = false;
        // }
    }

    updateLevel(){
        let playerInfo = GlobalUserData.getPlayerInfo();
        this.level.string = playerInfo.level + "";
        
        this.progressBar.progress = Number(playerInfo.experience)/GlobalCsvData.getInstance().getLevelConfById(playerInfo.level).exp;
        if(this.progressBar.progress >= 1){
            if(!this.boxEffect.node.active){
                this.boxEffect.node.active = true;
                this.boxEffect.setAnimation(0,"animation",true);

                if(TriggerGuideIdMgr.getInstance() && cc.isValid(TriggerGuideIdMgr.getInstance()?.node) && !(GlobalUserData.getTrigger()[1] && GlobalUserData.getTrigger()[1]["key"])){
                    let levelPos = this.node.convertToWorldSpaceAR(cc.v2(this.boxEffect.node.x, this.boxEffect.node.y));
                    TriggerGuideIdMgr.getInstance().addTrigerGudance(1,cc.v3(levelPos.x,levelPos.y))
                }
            }

            if(this.tweenIdx) return;
            this.tweenIdx = cc.tween(this.node.getChildByName("levelBox"))
                    .repeatForever(
                        cc.tween().parallel(
                            cc.tween().to( 0.7 ,{ scaleX : 1.1 } ),
                            cc.tween().to( 0.7 ,{ scaleY : 0.9 } )
                    )
                    .parallel(
                        cc.tween().to( 0.7 ,{ scaleX : 0.9 } ),
                        cc.tween().to( 0.7 ,{ scaleY : 1.1 } )
                    )
                )
                .start();
                
        }else{
            this.tweenIdx?.stop();
            this.node.getChildByName("levelBox").scale = 1;
            this.boxEffect.node.active = false;
        }
    }

    requestData(){

    }

    // repeated RewardInfo reward              = 1;                    // 奖品数据
    LuckRecivedMsg(cmd: number, data:any){
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }
        if(!cc.isValid(this.node)){
            return;
        }
    }

    /**玩家数据变化接口*/
    playerPropertyChange(name:string,itemData :any) {
        if(!cc.isValid(this.node)){
            return;
        }
        if (itemData.playerId != window["net_ctr"].getPlayId()) {
            return;
        }
    }
}
