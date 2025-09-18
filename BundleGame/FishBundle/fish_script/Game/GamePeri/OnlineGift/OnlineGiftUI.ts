import BasePopup from "../../../Base/BasePopup";
import { IRewardInfo } from "../../Define/GameInterface";

const {ccclass, property} = cc._decorator;

@ccclass
export default class OnlineGiftUI extends BasePopup {
    @property(cc.Label)
    countDownL:cc.Label = null;
    @property(cc.Node)
    getcount:cc.Node = null;
    @property(cc.Node)
    know:cc.Node = null;

    @property(cc.Node)
    lingquCuttime:cc.Node = null;
    @property(cc.Node)
    lingquTitle:cc.Node = null;
    @property(cc.Node)
    lingquTomrrow:cc.Node = null;
    @property(cc.Node)
    showmeBack:cc.Node = null;
    @property(cc.Node)
    onlinegift:cc.Node = null;
    @property(cc.Node)
    iknow:cc.Node = null;

    seconds:number = 0;

    onlineData:{type:number,curId:number,total:number,state:number,updateTime:number,reward:IRewardInfo[]} = null;
    
    countDownCall:Function = null;
    
    onRestoreGame(){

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

    // 状态 0-未完成 1-已完成 3-已结束
    updateState(){

    }

    init(options:{seconds:number,curId:number}){

    }

    initI18n(){

    }

    countDown(){
 
    }
        
    stopCountDown(){
      
    }

    onDestroy(){

    }
}
