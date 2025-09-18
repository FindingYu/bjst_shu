import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import GlobalCsvData, { IBatteryLevelConf, IRoom } from "../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import { BatteryManager } from "../../Core/Battery/BatteryManager";
import GameData from "../../Core/Player/GameData";
import { GameScene } from "../../GameScene";
import TriggerGuideIdMgr from "../TriggerGuide/TriggerGuideIdMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class BatteryUpCtrl extends cc.Component {
    @property(i18nSprite)
    icon_s:i18nSprite = null;
    @property(cc.Label)
    curProgress:cc.Label = null;
    @property(cc.Label)
    totalProgress:cc.Label = null;
    @property(cc.Node)
    mask:cc.Node = null;
    @property(cc.Node)
    effect:cc.Node = null;
    @property(cc.Node)
    bg:cc.Node = null;

    data:any = null;
    batteryLevelConf:IBatteryLevelConf = null;
    roomConf:IRoom = null;
    curBulletId:number = null;
    isShow:boolean = true;
    isReqest:boolean = false;

    start(){
        this.node.active = GameData.getIsDiamondsRoom();
        if(!this.node.active){
            return;
        }
        this.icon_s.setI18nPath(RES_PATH.GMAM_SCENE_PBSJ);
        this.roomConf = window["config_ctr"].getFishRoomMsg();

        cc.game.on("2224", this.respones, this);//升级炮倍
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_RESTORE_GAME, this.response, this);
        this.sendDataEvent(0);
    }

    onDestroy(){
        cc.game.off("2224", this.respones, this);//升级炮倍
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_RESTORE_GAME, this);
    }

    response(eventName:string,data:any){
        if(!cc.isValid(this.node)){
            return;
        }

        if (eventName == GAME_MSG_TYPE.EVENT_RESTORE_GAME) {
            this.isReqest = false;
            this.effect.stopAllActions();
            this.effect.active =  false;
            this.sendDataEvent(0);
        }
    }

    //optional int32 type                     = 1[default=0];             // 类型 0-获取数据 1-抽奖
    sendDataEvent(type:number){
        if(type == 1){
            if(this.isReqest){
                return;
            }else{
                this.isReqest = true;
                cc.tween(this.node)
                    .delay(3)
                    .call(()=>{
                        this.isReqest = false;
                    })
                    .start();
            }
        }
        let data = {
            type:type
        }
        window["net_ctr"].askMsg(2224, data);
    }

    // optional int32 type                     = 1;                        // 类型 0-获取数据 1-领取奖励 3-推送
    // optional int32 shoot                    = 2;                        // 当前发射数
    // repeated RewardInfo reward              = 3;                        // 奖品
    // optional int32 bullet                   = 4;                        // 当前炮倍Id
    // optional int32 cannon                   = 5;                        // 当前炮倍数
    respones(protoId:number,data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            return;
        }

        if(data.type == 0){
            this.updateBetLock(data);
        }else if(data.type == 1){
            this.showGetReward(data)
        }
        
        if(this.curBulletId != data.bullet){
            this.batteryLevelConf = GlobalCsvData.getInstance().batteryLevelConf.get(data.bullet);
        }

        if(data.type != 1){
            this.hideNode(data);
        }

        if(data.type == 3){
            this.data.shoot = data.shoot;
        }else{
            this.data = data;
            GameData.setCurBulletId(data.bullet);
        }
        
        this.updateUI();

        if(data.type == 4){
            this.updateBetLock(data);
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_betLock_tip1"),null,2);
            TriggerGuideIdMgr.getInstance()?.hideTrigerGudance(9)
        }
    }
    /**炮倍升级动画 */
    showGetReward(data:any){
        let player = GameScene.getInstance().getPlayerSelf();
        if(!player){
            return;
        }
        let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
        let endPos = this.node.convertToNodeSpaceAR(BatteryManager.getInstance().node.convertToWorldSpaceAR(cc.v2(batteryPos.x , batteryPos.y + (player.getBatteryPosId() > 1 ? -85 : 85))));

        this.effect.active = true;
        this.effect.setPosition(0,0);
        this.effect.scale = 0;
        cc.tween(this.effect)
            .to(0.3 , { scale : 1 })
            .delay(0.3)
            .to(0.8 , { position : cc.v3(endPos)})
            .delay(0.3)
            .to(0.3 , { scale : 0 })
            .call(()=>{
                if(cc.isValid(this.node)){
                    this.updateBetLock(data);
                }
            })
            .delay(0.4)
            .call(()=>{
                if(data.reward.length > 0){
                    PopupManager.getInstance().showPrizeUI(data.reward); 
                    this.hideNode(data);
                }
            })
            .start();
    }

    updateUI(){
        if(!this.node.active || this.data?.bullet == -1 || this.batteryLevelConf.roomId != window["net_ctr"].getRoomType()){
            return;
        }
        this.mask.width = this.data.shoot/this.batteryLevelConf.exp * this.mask.children[0].width;
        this.curProgress.string = this.data.shoot + "/";
        this.totalProgress.string = this.batteryLevelConf.exp + "";

        if(this.data.shoot >= this.batteryLevelConf.exp){
            this.sendDataEvent(1);
        }
    }

    updateBetLock(data){
        GameScene.getInstance().updateBetLock(data.cannon,data.type == 0,data.bullet);
    }

    hideNode(data?){
        if(data?.bullet == -1 || (this.batteryLevelConf && this.batteryLevelConf.roomId != window["net_ctr"].getRoomType())){
            this.node.active = false;
            return;
        }else{
            this.node.active = true;
        }
    }
}
