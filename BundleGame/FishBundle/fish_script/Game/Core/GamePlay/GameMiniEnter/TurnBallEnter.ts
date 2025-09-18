import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
import { i18nFont } from "../../../../i18n/i18nFont";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import PopupManager from "../../../../Manager/PopupManager";
import PersistRootManager from "../../../../PersistNode/PersistRootManager";
import { MapManager } from "../../../Map/MapManager";
import GameResManager from "../../../Resource/GameResManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TurnBallEnter extends cc.Component {

    @property(cc.Label)
    surplusBallNum: cc.Label = null;

    @property(cc.Label)
    itemNum: cc.Label = null;

    @property(cc.Sprite)
    fishIco: cc.Sprite = null;

    @property(cc.Node)
    surplusBall:cc.Node = null
    @property(cc.Node)
    gamePlayname:cc.Node = null

    count:number = 0;

    start(){
        this.requestTurnBall(0);

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CHANGE_MAP,this.registerMsg,this);

        this.registerMsg(null,MapManager.getInstance().getCurMapInfo().mapId);



        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.propChange, this);

        this.initI18n()
    }

    initI18n(){
        this.surplusBall.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_TurnBall_NUM);
        this.gamePlayname.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_TurnBall);
        this.itemNum.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_ITEM_30);
    }
    
    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CHANGE_MAP,this);


        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this);
    }

    async registerMsg(cmd,mapId){
        let killImg = GlobalCsvData.getInstance().getFishInfoById(GlobalCsvData.getInstance().getMapConfById(mapId).stageFishId)?.killImg;
        if(killImg){
            this.fishIco.spriteFrame = await GameResManager.getInstance().loadWheelFishNetRes(killImg);
        }
    }
    
    onPlayGame(){
        if(!PopupManager.getInstance().checkInterval(true,400)) return;

        PopupManager.getInstance().showTurnBallUI();
    }
    /**
     * 
     * @param count 转运珠个数
     * @param curNum 当前奖品数量 剩余转运珠数
     */
    updateBallNum(count?:number,curNum?:number){
        if(count != null){
            this.count = count;
            this.itemNum.string = "x" + count;

            this.node.getChildByName("effect").active = count > 0;
        }
        if(curNum != null){
            this.surplusBallNum.string = curNum + "";
        }
    }

    // optional int32 type                     = 1[default=0];             // 类型 0-获取数据 1-转一次 10-转10次
    requestTurnBall(type:number){

    }

    LuckRecivedMsg(cmd: number, data){
        if(!cc.isValid(this.node)){
            return;
        }

    }

    propChange(eventName:string,data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if(data.playerId != window["net_ctr"].getPlayId()){
            return;
        }
        switch (data.changeIndex) {
            case PLAYER_INFO_ITEM.TURN_BALL:
                this.updateBallNum(this.count + Number(data.changeValue));
                break;
        }
    }
}
