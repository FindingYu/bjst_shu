import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import PopupManager from "../../../../Manager/PopupManager";
import PersistRootManager from "../../../../PersistNode/PersistRootManager";
import MathUtil from "../../../../Utils/MathUtils";
import { ITaskData } from "../../../Define/GameInterface";
import { MapManager } from "../../../Map/MapManager";
import GameResManager from "../../../Resource/GameResManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FlopPoliteEnter extends cc.Component {
    
    @property(cc.Node)
    mask:cc.Node = null;
    @property(cc.Label)
    cardNum:cc.Label = null;
    /**盈利数 */
    @property(cc.Label)
    profitNum:cc.Label = null;
    @property(cc.Sprite)
    fishIco:cc.Sprite = null;

    @property(cc.Node)
    profitImg:cc.Node = null
    @property(cc.Node)
    flopPoliteCard:cc.Node = null
    @property(cc.Node)
    gamePlayname:cc.Node = null

    count:number = 0;

    start(){
        this.requestFlopPolite(0);

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CHANGE_MAP,this.registerMsg,this);

        this.registerMsg(null,MapManager.getInstance().getCurMapInfo().mapId);



        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CHANGE_FLOPPOLITE,this.updateNum,this);

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.propChange, this);

        this.initI18n()
    }

    initI18n(){
        this.profitImg.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_FLOP_YINGLI);
        this.flopPoliteCard.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_FLOP_KA);
        this.gamePlayname.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_FLOP);
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CHANGE_MAP,this);


        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CHANGE_FLOPPOLITE,this);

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

        PopupManager.getInstance().showFlopPoliteUIUI();
    }

    updateNum(cmd:string,count:number,tasks?:ITaskData[]){
        tasks?.sort((a,b)=>{
            if(a.id > b.id){
                return 1;
            }

            return -1;
        })
        this.count = count;
        this.cardNum.string = "x" + count;

        this.node.getChildByName("effect").active = count > 0;
        
        let taskData = null;
        let find = false;
        
        if(!tasks) return;
        for (let index = 0; index < tasks.length; index++) {
            const element = tasks[index];
            if(element.id >= 300){
                if(element.state != 2){
                    let targetNum = GlobalCsvData.getInstance().getGameDrawTaskConfById(element.id).target;
                    this.profitNum.string = MathUtil.goldZhuangH(targetNum);
                    this.mask.width = element.completeNum/targetNum * 79;
                    find = true;
                    break;
                }else{
                    taskData = element;
                }
            }
        }

        if(!find&&taskData){
            let targetNum = GlobalCsvData.getInstance().getGameDrawTaskConfById(taskData.id).target;
            this.profitNum.string = MathUtil.goldZhuangH(targetNum);
            this.mask.width = taskData.completeNum/targetNum * 79;
        }
    }

    // optional int32 type                     = 1[default=0];             // 类型 0-获取数据 1-翻牌 2-购买
    // optional int32 position                 = 2[default=0];             // 翻牌位置
    requestFlopPolite(type:number){

    }

    LuckRecivedMsg(cmd: number, data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }
        // optional int32 type                     = 1;                        // 类型 0-获取数据 1-翻牌 2-购买
        // optional int32 rewardType               = 2;                        // 奖励类型 0-无 1-单张 2-对子 3-三张 4-4条 5-小王 6-大王 7-双王
        // optional int32 count                    = 3;                        // 剩余次数
        // optional int32 curPool                  = 4;                        // 当前奖池数
        // repeated int32 positions                = 5;                        // 翻牌位置
        // repeated int32 cards                    = 6;                        // 翻出的牌
        // repeated TaskData tasks                 = 7;                        // 任务数据
        // repeated RewardInfo reward              = 8;                        // 奖品数据
        if(data.type != 2){
            this.updateNum(null,data.count,data.tasks);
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
            case PLAYER_INFO_ITEM.FLOP_CARD:
                this.updateNum(null,this.count + Number(data.changeValue));
                break;
        }
    }
}
