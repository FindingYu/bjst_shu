import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, PrizeType } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { BatteryBetInfo } from "../../../Game/Core/Battery/BatteryInfo/BatteryBetInfo";
import { BatteryManager } from "../../../Game/Core/Battery/BatteryManager";
import CommonBattery from "../../../Game/Core/Battery/NormalBattery/CommonBattery";
import { NormalFishManager } from "../../../Game/Core/Fish/NormalFishManager";
import { IFishInfo } from "../../../Game/Define/GameInterface";
import SkillManager from "../../../Game/Skill/SkillManger";
import AudioManager from "../../../Manager/AudioManager";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import PersistRootManager from "../../PersistRootManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class GuidanceManager {

    public step:number = 1 //步骤
    public skip:boolean = false//是否跳过

    private static _instance: GuidanceManager = null!; //单例
    public static getInstance(): GuidanceManager {
        if (this._instance == null) {
            this._instance = new GuidanceManager();
        }
        return this._instance;
    }

    constructor(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PAUSE_GAME,this.onPauseGame,this)
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_RESTORE_GAME,this.onRestoreGame,this)
    }

    public onPauseGame() {
        if(GlobalUserData.getGuidanceComplete()) return
    }

    public onRestoreGame() {
        this.recoveryGame()
    }

    async recoveryGame(connect:boolean = false){

    }

    setStep(step:any){
        this.step = step
    }

    getStep(){
        return this.step
    }

    startGuidance(){
        if(GlobalUserData.getGuidanceComplete()) return

        this.step = GlobalUserData.getGuidanceStep()
        // console.log("新手引导开始",this.step)
        if(this.step == 0){
            this.step = 1
            this.showGuidance()
        }else if(this.step <= 2){   //防止重复刷道具 直接介绍炮台
            this.step = 3
            this.introduceBattery()
        }else if(this.step == 6){  //选择炮倍 需要切换炮倍触发
            this.step = 5
            this.recoveryGame(true)
        }else if(this.step == 14){ //切换地图 直接出熔岩巨龟
            this.step = 15
            this.recoveryGame(true)
        }else if(this.step == 18){ //补发新手引导
            this.showGuidance()
        }else {
            this.recoveryGame(true)
        }
    }

    async showGuidance(guideNode:cc.Node = null,posGuide:cc.Vec3 = cc.v3(0,0),posDesc:cc.Vec3 = cc.v3(0,0),callback:Function = null){

    }

    sendGuidanceStep(step:number){

    }

    /**隐藏引导 解除触摸屏蔽*/
    async hideGuidance(){
        // console.log("#########隐藏引导 解除触摸屏蔽")
        if(GlobalUserData.getGuidanceComplete()) return

        let guidance = await PersistRootManager.getInstance().showGuidanceUI();
        guidance.hideGuidanceInfo()
    }

    //暂停引导 触摸屏蔽
    async pauseGuidanceInfo(){
        if(GlobalUserData.getGuidanceComplete()) return

        let guidance = await PersistRootManager.getInstance().showGuidanceUI();
        guidance.pauseGuidanceInfo()
    }

    //获取是否可以射击
    limitShoot(): boolean{
        if(GlobalUserData.getGuidanceComplete()) return false

        if(cc.isValid(PersistRootManager.getInstance().GuidanceNode)){
            return PersistRootManager.getInstance().GuidanceNode.active
        }else{
            return false
        }
    }

    async recivedMsg (cmd: number, data: any) {

    }

    //介绍炮台
    introduceBattery(){

    }

    //点击屏幕打鱼
    async clickHitFish(){

    }

    //切换炮倍
    switchBattery(){

    }

    clear(){
        this.step = 1;
        this.skip = false;
    }
}