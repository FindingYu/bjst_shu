import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
import { i18nFont } from "../../../../i18n/i18nFont";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import PopupManager from "../../../../Manager/PopupManager";
import { MapManager } from "../../../Map/MapManager";
import GameResManager from "../../../Resource/GameResManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class GoldFingerEnter extends cc.Component {

    @property(cc.Label)
    boxNum: cc.Label = null;

    @property(cc.Label)
    itemNum: cc.Label = null;

    @property(cc.Sprite)
    fishIco: cc.Sprite = null;

    @property(cc.Node)
    surpluNum:cc.Node

    @property(cc.Node)
    goldfinger:cc.Node

    count:number = 0;

    start(){
        this.requestGoldFinger(0);

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CHANGE_MAP,this.registerMsg,this);

        this.registerMsg(null,MapManager.getInstance().getCurMapInfo().mapId);


        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.propChange, this);

        this.surpluNum.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_LASTBOX_NUM);
        this.goldfinger.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_GOLDFINGER_NUM);
    }
    
    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CHANGE_MAP,this);

        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this);
    }

    onLoad(){
        this.initI18n();
    }

    initI18n(){
        this.itemNum.node.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_ITEM_30);
    }

    async registerMsg(cmd,mapId){
        let killImg = GlobalCsvData.getInstance().getFishInfoById(GlobalCsvData.getInstance().getMapConfById(mapId).stageFishId)?.killImg;
        if(killImg){
            this.fishIco.spriteFrame = await GameResManager.getInstance().loadWheelFishNetRes(killImg);
        }
    }
    
    onPlayGame(){
        if(!PopupManager.getInstance().checkInterval(true,400)) return;

        PopupManager.getInstance().showGoldFingerUI();
    }
    /**
     * 
     * @param count 转运珠个数
     * @param curNum 当前奖品数量 剩余宝箱数
     */
    updateBoxNum(count?:number,curNum?:number){
        if(count != null){
            this.count = count;
            this.itemNum.string = "x" + count;

            this.node.getChildByName("effect").active = count > 0;
        }
        if(curNum != null){
            this.boxNum.string = curNum + "";
        }
    }

    // optional int32 type                     = 1[default=0];             // 类型 0-获取数据 1-抽奖 2-购买
    requestGoldFinger(type:number){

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
            case PLAYER_INFO_ITEM.GOLD_FINGER:
                this.updateBoxNum(this.count + Number(data.changeValue));
                break;
        }
    }
}
