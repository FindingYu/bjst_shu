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
export default class LuckTurnsJoyEnter extends cc.Component {

    @property(cc.Label)
    itemNum1: cc.Label = null;
    @property(cc.Label)
    itemNum2: cc.Label = null;
    @property(cc.Label)
    itemNum3: cc.Label = null;

    @property(cc.Sprite)
    fishIco: cc.Sprite = null;

    @property(cc.Node)
    gamePlayname:cc.Node = null

    count1:number = 0;
    count2:number = 0;
    count3:number = 0;

    start(){
        this.requestData(0);

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CHANGE_MAP,this.registerMsg,this);

        this.registerMsg(null,MapManager.getInstance().getCurMapInfo().mapId);


        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.propChange, this);

        this.gamePlayname.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_LUCKBALL);
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CHANGE_MAP,this);


        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this);
    }

    onLoad(){
        this.initI18n();
    }

    initI18n(){
        this.itemNum1.node.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_ITEM_30);
        this.itemNum2.node.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_ITEM_30);
        this.itemNum3.node.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_ITEM_30);
    }

    async registerMsg(cmd,mapId){
        let killImg = GlobalCsvData.getInstance().getFishInfoById(GlobalCsvData.getInstance().getMapConfById(mapId).stageFishId)?.killImg;
        if(killImg){
            this.fishIco.spriteFrame = await GameResManager.getInstance().loadWheelFishNetRes(killImg);
        }
    }

    onPlayGame(){
        if(!PopupManager.getInstance().checkInterval(true,400)) return;

        PopupManager.getInstance().showLuckTurnsJoyUI(null);
    }


    /**更新球的数量 */
    updateBallNum(item:{itemId: number,num: number,useCount: number}[]){
        let find = false;
        for (const iterator of item) {
            if(iterator.itemId == PLAYER_INFO_ITEM.COPPER_BALL){
                this.count1 = Number(iterator.num);
                this.itemNum1.string = this.count1 + "";
            }else if(iterator.itemId == PLAYER_INFO_ITEM.SILVER_BALL){
                this.count2 = Number(iterator.num);
                this.itemNum2.string = this.count2 + "";
            }else if(iterator.itemId == PLAYER_INFO_ITEM.GOLDEN_BALL){
                this.count3 = Number(iterator.num);
                this.itemNum3.string = this.count3 + "";
            }
            if(!find){
                find = iterator.num > 0;
            }
        }

        this.node.getChildByName("effect").active = find;
    }

    /**
     * 
     * @param type 类型 0-获取数据 1-上报 2-购买 3-领取奖池
     * @param luckyId 金币区域(购买时 物品Id)
     * @param rewardAreaId 玩家碰撞奖励
     */
     requestData(type:number,luckyId?:number,rewardAreaId?:number[]){

    }

    // optional int32 type                     = 1;                        // 类型 0-获取数据 1-上报 2-购买 3-领取奖池
    // optional int32 goldPool                 = 2;                        // 金币奖池数
    // repeated ItemInfo item                  = 3;                        // 玩家道具球信息
    // repeated RewardInfo reward              = 4;                        // 碰到的奖励数据
    LuckRecivedMsg(cmd: number, data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }

        if(data.type == 0 || data.type == 4){
            this.updateBallNum(data.item)
        }
    }

    propChange(eventName:string,data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if(data.playerId != window["net_ctr"].getPlayId()){
            return;
        }
        let find = false;
        let changeValue = Number(data.changeValue);
        switch (data.changeIndex) {
            case PLAYER_INFO_ITEM.COPPER_BALL:
                this.count1 += changeValue;
                this.itemNum1.string = this.count1 + "";
                break;
            case PLAYER_INFO_ITEM.SILVER_BALL:
                this.count2 += changeValue;
                this.itemNum2.string = this.count2 + "";
                break;
            case PLAYER_INFO_ITEM.GOLDEN_BALL:
                this.count3 += changeValue;
                this.itemNum3.string = this.count3 + "";
                break;
        }

        if(!find){
            find = Number(this.itemNum1.string) > 0;
        }
        if(!find){
            find = Number(this.itemNum2.string) > 0;
        }
        if(!find){
            find = Number(this.itemNum3.string) > 0;
        }
        
        this.node.getChildByName("effect").active = find;
    }

}
