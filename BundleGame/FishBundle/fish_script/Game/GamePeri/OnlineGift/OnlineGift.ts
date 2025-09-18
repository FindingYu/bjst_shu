import BaseEvent from "../../../Base/BaseEvent";
import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import GameData from "../../Core/Player/GameData";
import { IRewardInfo } from "../../Define/GameInterface";

const {ccclass, property} = cc._decorator;

@ccclass
export default class OnlineGift extends BaseEvent {
    @property(cc.Label)
    countDownL:cc.Label = null;
    @property(cc.Sprite)
    onlineGift:cc.Sprite = null;
    @property(sp.Skeleton)
    boxEffect:sp.Skeleton = null;

    onlineData:{type:number,curId:number,total:number,state:number,updateTime:number,reward:IRewardInfo[]} = null;

    countDownCall:Function = null;

    seconds:number = 0;

    pos:cc.Vec3 = null;

    init(){
        if(GameData.getIsGoldRoom()){
            this.node.active = false;
            return;
        }
        this.sendDataEvent(0);
        this.addEventListener(GAME_MSG_TYPE.EVENT_RESTORE_GAME,this.onRestoreGame,this)
        this.addEventListener(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA, this.onRestoreGame, this);
    }

    onRestoreGame(){
        if(!cc.isValid(this.node)) return;

        this.sendDataEvent(0);
    }

    onDestroy(){
        super.onDestroy()

    }
    
    update(){

    }

    //optional int32 type                     = 1;                    // 0-获取数据 1-领取
    sendDataEvent(type:number){

    }

    // optional int32 type                     = 1;                    // 0-获取数据 1-领取
    // optional int32 curId                    = 2;                    // 当前Id
    // optional int32 total                    = 3;                    // 累计时长
    // optional int32 state                    = 4;                    // 状态 0-未完成 1-已完成 3-已结束
    // optional int64 updateTime               = 5;                    // 更新时间
    // repeated RewardInfo reward              = 6;                    // 奖品数据
    recivedMsg(cmd: number, data:any){


    }

    updateState(){

    }

    countDown(){

    }
        
    stopCountDown(){
   
    }

    showAnima(){

    }

    stopAnima(){
        this.onlineGift.node.scale = 1;
        this.boxEffect.node.active = false;
    }

    updateGuidePos(){

    }

    onClick(){

    }
}
