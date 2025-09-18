import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH } from "../../../Data/GlobalDefine";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PoolManager from "../../../Manager/PoolManager";
import { BatteryManager } from "../../Core/Battery/BatteryManager";
import { NormalFishManager } from "../../Core/Fish/NormalFishManager";
import { GameScene } from "../../GameScene";
import GameResManager from "../../Resource/GameResManager";
import { GameUIManager } from "../GameUITips/GameUIManager";
import BeatDigitalWheel from "./Wheel/BeatDigitalWheel";
import DigitalDropItem from "./Wheel/DigitalDropItem";
import DigitalWheel from "./Wheel/DigitalWheel";
import FixDigitalWheel from "./Wheel/FixDigitalWheel";


const {ccclass, property} = cc._decorator;
const DELAY_TIME = 0.3
@ccclass
export default class ColorWheelManager extends cc.Component {
    
    //数字条幅
    private digitalWheelPrefab: cc.Prefab = null;
    //固定数字 彩盘 鱼
    private fixDigitalWheelPrefab: cc.Prefab = null;
    //跳动数字 彩盘 鱼
    private beatDigitalWheelPrefab: cc.Prefab = null;
    //获得物品 彩盘
    private digitalDropItemPrefab: cc.Prefab = null;

    private colorWheelMap: Map<string,any> = new Map<string,any>();
    private wheelList:any[] = [];
    private showRibbonTimer:any = null;

    private static instance: ColorWheelManager = null!;
    public static getInstance(): ColorWheelManager {
        return ColorWheelManager.instance;
    }

    onLoad(){
        ColorWheelManager.instance = this;
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM, this.response, this);
    }

    onDestroy(){
        this.clearWheel()
        this.digitalWheelPrefab && PoolManager.getInstance().clearPool(this.digitalWheelPrefab.name);
        this.fixDigitalWheelPrefab && PoolManager.getInstance().clearPool(this.fixDigitalWheelPrefab.name);
        this.beatDigitalWheelPrefab && PoolManager.getInstance().clearPool(this.beatDigitalWheelPrefab.name);
        this.digitalDropItemPrefab && PoolManager.getInstance().clearPool(this.digitalDropItemPrefab.name);

        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM, this);
    }

    clearWheel1(){
        this.clearWheel()
        this.digitalWheelPrefab && PoolManager.getInstance().clearPool(this.digitalWheelPrefab.name);
        this.fixDigitalWheelPrefab && PoolManager.getInstance().clearPool(this.fixDigitalWheelPrefab.name);
        this.beatDigitalWheelPrefab && PoolManager.getInstance().clearPool(this.beatDigitalWheelPrefab.name);
        this.digitalDropItemPrefab && PoolManager.getInstance().clearPool(this.digitalDropItemPrefab.name);
    }

    clearWheel(){
        if (this.showRibbonTimer) {
            clearInterval(this.showRibbonTimer)
            this.showRibbonTimer = null
        }
        this.wheelList = []
        this.colorWheelMap.forEach((value,key)=>{
            if (value && cc.isValid(value.node)) {
                PoolManager.getInstance().putNode(value.node);
                this.colorWheelMap.delete(key);
            }
        })
        this.colorWheelMap.clear();
    }

    response(eventName:string,data:any){
        for (let index = this.wheelList.length - 1; index >= 0; index--) {
            let element = this.wheelList[index];
            if(element.playerId == data){
                this.wheelList.splice(index,1)
            }
        }
    }

    /**
     * 显示转盘
     * @param bonus 获得金币数
     * @param playerId 玩家id 
     * @param fishType 鱼类型
     * @param fishOrdinalId 鱼唯一id
     * @param wheelTextPath 彩盘文字路径 不传默认鱼彩盘
     * @param callBack 回调
     */

    addWheelData(bonus:any,playerId:any,fishType:any,fishOrdinalId:any,wheelTextPath:string = null,callBack?:Function,betNum?:number){
        this.wheelList.push({bonus:bonus,playerId:playerId,fishType:fishType,fishOrdinalId:fishOrdinalId,wheelTextPath:wheelTextPath,callBack:callBack,funName:"showWheel",betNum:betNum});

        if (!this.showRibbonTimer) {
            this.show()
            this.showRibbonTimer = setInterval(() => {
                this.show()
            }, DELAY_TIME*1000);
        }
    }

    async showWheel(bonus:any,playerId:any,fishType:any,fishOrdinalId:any,wheelTextPath:string = null,callBack?:Function,betNum?:number){
        let player = GameScene.getInstance().getPlayerByUid(playerId);
        let fishInfo = GlobalCsvData.getInstance().getFishInfoById(fishType);

        let _showWheel = async ()=>{
            let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
            let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
            player.getBatteryPosId() > 1 ? pos.y -=  240 : pos.y +=  240;
            if (bonus > 0) {
                let banner:cc.Node = null
                let bannerComp:any = null
                if(fishInfo.fishDish == 2){ /**鱼盘彩盘 1.无彩盘 2.数字+条幅 3.固定数字+鱼 4.跳动数字+鱼 */
                    this.digitalWheelPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.digitalWheelPrefab,RES_PATH.DIGITAL_WHEEL_PREFEB)
                    banner = PoolManager.getInstance().getNode(this.digitalWheelPrefab,DigitalWheel);
                    bannerComp = banner.getComponent(DigitalWheel)
                }else if (fishInfo.fishDish == 3) {
                    this.fixDigitalWheelPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.fixDigitalWheelPrefab,RES_PATH.FIX_DIGITAL_WHEEL_PREFEB)
                    banner = PoolManager.getInstance().getNode(this.fixDigitalWheelPrefab,FixDigitalWheel);
                    bannerComp = banner.getComponent(FixDigitalWheel)
                }else if (fishInfo.fishDish == 4) {
                    // console.log("boss动画播放咯")
                    this.beatDigitalWheelPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.beatDigitalWheelPrefab,RES_PATH.BEAT_DIGITAL_WHEEL_PREFEB)
                    banner = PoolManager.getInstance().getNode(this.beatDigitalWheelPrefab,BeatDigitalWheel);
                    bannerComp = banner.getComponent(BeatDigitalWheel)
                }

                if (banner && cc.isValid(this.node)) {
                    this.node.addChild(banner)
                    banner.position = pos
                    let key = fishOrdinalId + "Wheel" + new Date().getTime() + playerId;

                    if(!wheelTextPath){
                        if(NormalFishManager.getInstance().isSpiritFish(fishInfo.id)){ //旋风精灵鱼
                            wheelTextPath = "100201";
                        }else{
                            wheelTextPath = fishInfo.resId + "";
                        }
                    }
                    
                    if(fishInfo.fishDish == 3){
                        bannerComp.showRibbonInfo(bonus,playerId,key,fishInfo,wheelTextPath,callBack,null,betNum)
                    }else{
                        bannerComp.showRibbonInfo(bonus,playerId,key,fishInfo,wheelTextPath,callBack,betNum)
                    }
                    
                    this.colorWheelMap.set(key, bannerComp)
                }
            }else{
                if (callBack) {
                    callBack()
                }
            }
        }

        if(player.getIsPlayerSelf() && betNum && fishInfo.bigWinStar.length > 0){
            GameUIManager.getInstance().showKillBossShow(fishType,bonus,Number(bonus)/Number(betNum),()=>{
                _showWheel();
            });
        }else{
            _showWheel();
        }
    }

    /**
     * 
     * @param bonus 
     * @param playerId 
     * @param wingId 
     * @param callBack 
     */
    addWingdWheelData(bonus:any,playerId:any,wingId:number,callBack?:Function){
        this.wheelList.push({bonus:bonus,playerId:playerId,wingId:wingId,callBack:callBack,funName:"showWingWheel"});

        if (!this.showRibbonTimer) {
            this.show()
            this.showRibbonTimer = setInterval(() => {
                this.show()
            }, DELAY_TIME*1000);
        }
    }

    async showWingWheel(bonus:any,playerId:any,wingId:number,callBack?:Function){
        let player = GameScene.getInstance().getPlayerByUid(playerId)
        let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
        let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
        player.getBatteryPosId() > 1 ? pos.y -=  240 : pos.y +=  240;

        if (bonus > 0) {
            let banner:cc.Node = null
            let bannerComp:any = null

            this.fixDigitalWheelPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.fixDigitalWheelPrefab,RES_PATH.FIX_DIGITAL_WHEEL_PREFEB)
            banner = PoolManager.getInstance().getNode(this.fixDigitalWheelPrefab,FixDigitalWheel);
            bannerComp = banner.getComponent(FixDigitalWheel)

            if (banner && cc.isValid(this.node)) {
                this.node.addChild(banner)
                banner.position = pos
                let key = wingId + "Wheel" + new Date().getTime() + playerId;
                
                bannerComp.showRibbonInfo(bonus,playerId,key,null,wingId,callBack,true) 
                this.colorWheelMap.set(key, bannerComp)
            }
        }else{
            if (callBack) {
                callBack()
            }
        }
    }

    /**
     * 显示道具获取转盘
     */
    showDropItemData(items :any,fishInfo:any,fishOrdinalId:any,playerId :any,jipo: boolean = false){
        this.wheelList.push({items:items,fishInfo:fishInfo,fishOrdinalId:fishOrdinalId,playerId:playerId,wheelTextPath:(jipo ? "jipo" : null),funName:"showDropItem"});
        if(!jipo && items.length == 1 && this.getIsShowColorWheelItem(items[0].changeIndex,items[0].changeValue)){
            this.wheelList[this.wheelList.length - 1].wheelTextPath = "4";
        }
        if (!this.showRibbonTimer) {
            this.show()
            this.showRibbonTimer = setInterval(() => {
                this.show()
            }, DELAY_TIME*1000);
        } 
    }
    
    async showDropItem(items :any,fishInfo:any,fishOrdinalId:any,playerId :any,wheelTextPath: string = null){
        let player = GameScene.getInstance().getPlayerByUid(playerId)
        let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
        let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
        player.getBatteryPosId() > 1 ? pos.y -=  240 : pos.y +=  240;

        this.digitalDropItemPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.digitalDropItemPrefab,RES_PATH.DIGITAL_DROP_ITEM_PREFEB)
        if(cc.isValid(this.node)){
            let banner:cc.Node = PoolManager.getInstance().getNode(this.digitalDropItemPrefab,DigitalDropItem)
            let bannerComp:any = banner.getComponent(DigitalDropItem)
            this.node.addChild(banner)
            banner.position = pos
            let key = playerId + fishOrdinalId + "DropItem" + new Date().getTime();

            if(!wheelTextPath){
                wheelTextPath = fishInfo.resId + "";
            }

            bannerComp.showRibbonInfo(items,playerId,fishInfo,key,wheelTextPath)
            this.colorWheelMap.set(key, bannerComp)
        }
    }

    /**核弹打死彩盘 */
    addNukeWheelData(bonus:any,playerId:any,nukeType:any,callBack?:Function){
        this.wheelList.push({bonus:bonus,playerId:playerId,nukeType:nukeType,callBack:callBack,funName:"showNukeWheel"});

        if (!this.showRibbonTimer) {
            this.show()
            this.showRibbonTimer = setInterval(() => {
                this.show()
            }, DELAY_TIME*1000);
        }
    }

    async showNukeWheel(bonus:any,playerId:any,nukeType:any,callBack?:Function){
        let player = GameScene.getInstance().getPlayerByUid(playerId)
        let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
        let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
        player.getBatteryPosId() > 1 ? pos.y -=  240 : pos.y +=  240;

        if (bonus > 0) {
            this.digitalWheelPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.digitalWheelPrefab,RES_PATH.DIGITAL_WHEEL_PREFEB)
            if(cc.isValid(this.node)){
                let banner:cc.Node = PoolManager.getInstance().getNode(this.digitalWheelPrefab,DigitalWheel);
                let bannerComp:any = banner.getComponent(DigitalWheel)
                this.node.addChild(banner)
                banner.position = pos
                let key = playerId + nukeType + "NukeWheel" + new Date().getTime();
                bannerComp.showNukeRibbonInfo(bonus,playerId,key,nukeType,callBack) 
                this.colorWheelMap.set(key, bannerComp)
            }
        }else{
            if (callBack) {
                callBack()
            }
        }
    }

    show(){
        if(this.wheelList.length > 0){
            let wheel = this.wheelList.shift();
            if(wheel.funName == "showWheel"){
                this.showWheel(wheel.bonus,wheel.playerId,wheel.fishType,wheel.fishOrdinalId,wheel.wheelTextPath,wheel.callBack,wheel.betNum);
            }else if(wheel.funName == "showDropItem"){
                this.showDropItem(wheel.items,wheel.fishInfo,wheel.fishOrdinalId,wheel.playerId,wheel.wheelTextPath)
            }else if (wheel.funName == "showNukeWheel") {
                this.showNukeWheel(wheel.bonus,wheel.playerId,wheel.nukeType,wheel.callBack);
            }else if (wheel.funName == "showWingWheel") {
                this.showWingWheel(wheel.bonus,wheel.playerId,wheel.wingId,wheel.callBack);
            }
        }else{
            if (this.showRibbonTimer) {
                clearInterval(this.showRibbonTimer)
                this.showRibbonTimer = null
            }
        }
    }

    /**删除彩盘 */
    retrieveWheel(id:any){
        let banner = this.colorWheelMap.get(id)
        if (banner && cc.isValid(banner.node)) {
            PoolManager.getInstance().putNode(banner.node);
            this.colorWheelMap.delete(id); 
        }
    }

     /**检测是否包含我自己的彩盘 */
     checkMyselfWheel(){
        let mySelf = false
        for (let index = this.wheelList.length - 1; index >= 0; index--) {
            let element = this.wheelList[index];
            if(element.playerId == window["net_ctr"].getPlayId()){
                mySelf = true
            }
        }

        this.colorWheelMap.forEach((value,key)=>{
            if (value && cc.isValid(value.node)) {
                if(value.getPlayer()?.getIsPlayerSelf()){
                    mySelf = true
                }
            }
        })

        return mySelf
    }

    //击杀鱼掉落的红包或者钻石
    getIsShowColorWheelItem(id:number,num:number){
        return id == PLAYER_INFO_ITEM.PACKET || (id == PLAYER_INFO_ITEM.DIAMOND && num >=3);
    }
}
