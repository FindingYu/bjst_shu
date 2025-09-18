import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData, { EFishType } from "../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import EventDispatcher from "../../../Manager/EventDispatcher";
import MathUtil from "../../../Utils/MathUtils";
import GameDefine from "../../Define/GameDefine";
import { Behavior_Type, EBatteryState, ISkillCDLongBehavior, ISkillCDShortBehavior, SkillCDLong_Type, SkillCDShort_Type } from "../../Define/GameInterface";
import { GameProxy } from "../../GameProxy";
import { GameScene } from "../../GameScene";
import { BatteryManager } from "../Battery/BatteryManager";
import SkillBatteryBase from "../Battery/SkillBattery/SkillBatteryBase";
import SweepEndBattery from "../Battery/SkillBattery/SweepEndBattery";
import { NormalFishManager } from "../Fish/NormalFishManager";
import Player from "./Player";

const {ccclass, property} = cc._decorator;

/**移动最大角度 */
const MOVE_ANGLE = 60
/**随机时间 */
const MOVE_TIME = 4
/**最低鱼数 */
const LIMIT_FISH_NUM = 10

@ccclass
export default class AIPlayerManager extends cc.Component {

    /**游戏加载完毕 */
    gameLoadEd:boolean = false
    /**循环时间 sin参数 模拟玩家左右摇摆滑动开炮*/
    private loopdt = 0
    public controlPower:boolean = false
    
    private static instance: AIPlayerManager = null;
    public static getInstance(): AIPlayerManager {
        return AIPlayerManager.instance;
    }

    onLoad() {
        console.log("加载ai==================");
        AIPlayerManager.instance = this;
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_BOSSFISH_TYPE, this.response, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE, this.response, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_FOOD_TYPE, this.response, this);
    }

    onDestroy() {
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_BOSSFISH_TYPE,this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE,this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_FOOD_TYPE,this);
    }

    setGameLoaded () {
        this.gameLoadEd = true
    }

    response(eventName:string,data:any){
        if (eventName == GAME_MSG_TYPE.EVENT_BOSSFISH_TYPE) {
            if(this.controlPower){
                /**随机出一个机器人放技能 */
                let playerArray:Player[] = GameScene.getInstance().getPlayerArray();
                let robptPlayer:Player[] = []
                for(let index = 0; index < playerArray.length; index++){
                    let player = playerArray[index]
                    if(player.getAsRobot() && !player.limitShoot() &&
                        player.getState() > 0 && player.getState() != 3){
                        robptPlayer.push(player)
                    }
                } 
                if(robptPlayer.length > 0){
                    let chooseplayer = robptPlayer[MathUtil.GetRandomNum(0,robptPlayer.length - 1)]
                    if(chooseplayer){
                        let rPlaySkill = MathUtil.GetRandomNum(0,100);
                        let playSkill = false
                        if(data.fishType == EFishType.SKILL_FISH){
                            if(rPlaySkill <= 20) playSkill = true
                        }else if(data.fishType == EFishType.REWARD_BOSS){
                            if(rPlaySkill <= 50) playSkill = true
                        }else if(data.fishType == EFishType.ROOM_BOSS){
                            if(rPlaySkill <= 100) playSkill = true
                        }else if(data.fishType == EFishType.SKILL_BOSS){
                            if(rPlaySkill <= 100) playSkill = true
                        }else if(data.fishType == EFishType.SPECIAL_BOSS){
                            if(rPlaySkill <= 100) playSkill = true
                        }
    
                        if(playSkill){
                            this.creatLongCDSkill(chooseplayer)
                            this.creatShortCDSkill(chooseplayer)
                        }
                    }
                }
            }
        }else if(eventName == GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE){
            if(this.controlPower){
                let playerArray:Player[] = GameScene.getInstance().getPlayerArray();
                let chooseplayer:Player = null
                for(let index = 0; index < playerArray.length; index++){
                    let player = playerArray[index]
                    if(player.getAsRobot() && player.getPlayId() == data.playerId && 
                        player.getState() > 0 && player.getState() != 3){
                        chooseplayer = player
                        break
                    }
                } 

                if(chooseplayer && !chooseplayer.limitShoot()){
                    this.creatShortCDSkill(chooseplayer,[20,50])
                }
            }
        }else if(eventName == GAME_MSG_TYPE.EVENT_FOOD_TYPE){
            if(this.controlPower){
                // let playerArray:Player[] = GameScene.getInstance().getPlayerArray();
                // let chooseplayer:Player = null
                // for(let index = 0; index < playerArray.length; index++){
                //     let player = playerArray[index]
                //     if(player.getAsRobot() && player.getPlayId() == data.playerId && 
                //         player.getState() > 0 && player.getState() != 3){
                //         chooseplayer = player
                //         break
                //     }
                // }
                
                // let roomConf = GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType());
                // if(chooseplayer && chooseplayer.getPlayerIsProHit()){
                //     let foodRadom = MathUtil.GetRandomNum(0,100);
                //     if(foodRadom <= 15 && roomConf.propsUse.includes(PLAYER_INFO_ITEM.SUMMON)){
                //         GameProxy.getInstance().sendDataEvent(ProtoId.USER_SUMMON, 
                //             { width: cc.view.getDesignResolutionSize().width, height: cc.view.getDesignResolutionSize().height,foodId:Number(data.itemId),playerId:chooseplayer.getPlayId()});
                //     }
                // }
            }
        }
    }

    update (dt:number) {
        this.loopdt += MathUtil.GetRandomNum(1,3)*dt
        
        if(this.gameLoadEd && GlobalUserData.getGuidanceComplete()){
            /**查询有哪个真实玩家控制AI */

            let playerArray:Player[] = GameScene.getInstance().getPlayerArray();
            let openAIPlayerId = -1
            for(let index = 0; index < playerArray.length; index++){
                let player = playerArray[index]
                if(!player.getAsRobot() && player.getState() > 0){
                    openAIPlayerId = player.getPlayId()
                    break
                }
            } 

            //console.log(`找到id ${openAIPlayerId} 位置${find} 控制权是否自己${this.controlPower}` )
            let playerControl = GameScene.getInstance().getPlayerByUid(openAIPlayerId)
            if(playerControl && playerControl.getIsPlayerSelf() && window["net_ctr"].isNetworkConnected()) { //socket连上 直接登录){
                this.controlPower = true
                for(let index = 0; index < playerArray.length; index++){
                    let player = playerArray[index]
                    if(player.getAsRobot() && player.getState() > 0 && player.getState() != 3){
                        this.shoot(player,dt)
                        this.longCDSkill(player,dt)
                        this.shortCDSkill(player,dt)
                    }
                } 
            }else{
                this.controlPower = false
            }
        }
    }

    /**生成长技能 锁定 光棱 */
    creatLongCDSkill(player:Player){
        let coolDown = 0
        if(!player.skillCDlongBehavior){
            player.skillCDlongBehavior = {} as ISkillCDLongBehavior
            let skillType = MathUtil.GetRandomNum(0,100);
            if(skillType <= 50){
                player.skillCDlongBehavior.type = SkillCDLong_Type.SkillBehavior_NONE
            }else if(skillType <= 80){
                player.skillCDlongBehavior.type = SkillCDLong_Type.SkillBehavior_Frenzy
            }else {
                player.skillCDlongBehavior.type = SkillCDLong_Type.SkillBehavior_Lock
            }
            player.skillCDlongBehavior.use = false

            switch (player.skillCDlongBehavior.type) {
                case SkillCDLong_Type.SkillBehavior_NONE:
                    player.skillCDlongBehavior.startTime = MathUtil.GetRandomNum(1,5)
                    player.skillCDlongBehavior.cd = MathUtil.GetRandomNum(1,10)
                    break
                case SkillCDLong_Type.SkillBehavior_Frenzy:
                    coolDown = window["config_ctr"].getSkillConfById(PLAYER_INFO_ITEM.FRENZY).coolDown
                    player.skillCDlongBehavior.startTime = MathUtil.GetRandomNum(1,5)
                    player.skillCDlongBehavior.cd = MathUtil.GetRandomNum(coolDown*1.5,coolDown*2)
                    break;
                case SkillCDLong_Type.SkillBehavior_Lock:
                    coolDown = window["config_ctr"].getSkillConfById(PLAYER_INFO_ITEM.LOCK).coolDown
                    player.skillCDlongBehavior.startTime = MathUtil.GetRandomNum(1,5)
                    player.skillCDlongBehavior.cd = MathUtil.GetRandomNum(coolDown*1.5,coolDown*2)
                    break;
                default:
                    break;
            }
        }
    }

    /**生成短技能 冰冻 召唤 */
    creatShortCDSkill(player:Player,probability?:number[]){
        let coolDown = 0
        if(!player.skillCDshortBehavior){
            player.skillCDshortBehavior = {} as ISkillCDShortBehavior
            let skillType = MathUtil.GetRandomNum(0,100);
            if(probability){
                if(skillType <= probability[0]){
                    player.skillCDshortBehavior.type = SkillCDShort_Type.SkillBehavior_NONE
                }else if(skillType <= probability[1]){
                    player.skillCDshortBehavior.type = SkillCDShort_Type.SkillBehavior_Frozen
                }else {
                    player.skillCDshortBehavior.type = SkillCDShort_Type.SkillBehavior_Sumon
                }
            }else{
                if(skillType <= 50){
                    player.skillCDshortBehavior.type = SkillCDShort_Type.SkillBehavior_NONE
                }else if(skillType <= 80){
                    player.skillCDshortBehavior.type = SkillCDShort_Type.SkillBehavior_Frozen
                }else {
                    player.skillCDshortBehavior.type = SkillCDShort_Type.SkillBehavior_Sumon
                }
            }
            
            player.skillCDshortBehavior.use = false
            
            switch (player.skillCDshortBehavior.type) {
                case SkillCDShort_Type.SkillBehavior_NONE:
                    player.skillCDshortBehavior.startTime = MathUtil.GetRandomNum(1,5)
                    player.skillCDshortBehavior.cd = MathUtil.GetRandomNum(1,10)
                    break;
                case SkillCDShort_Type.SkillBehavior_Frozen:
                    coolDown = window["config_ctr"].getSkillConfById(PLAYER_INFO_ITEM.FROZEN).coolDown
                    player.skillCDshortBehavior.startTime = MathUtil.GetRandomNum(1,5)
                    player.skillCDshortBehavior.cd = MathUtil.GetRandomNum(coolDown,coolDown*10)
                    break;
                case SkillCDShort_Type.SkillBehavior_Sumon:
                    coolDown = window["config_ctr"].getSkillConfById(PLAYER_INFO_ITEM.SUMMON).coolDown
                    player.skillCDshortBehavior.startTime = MathUtil.GetRandomNum(1,5)
                    player.skillCDshortBehavior.cd = MathUtil.GetRandomNum(coolDown,coolDown*10)
                    break;
                default:
                    break;
            }
        }
    }

    /**开炮 */
    async shoot(player:Player,dt:number){
        /**玩家射击行为 */
        if(player.behavior.duration <= 0){

            let playType = MathUtil.GetRandomNum(0,100);
            if(playType <= 30){
                player.behavior.type = Behavior_Type.Behavior_Stand
            }else if(playType <= 70){
                player.behavior.type = Behavior_Type.Behavior_ShootStand
            }else {
                player.behavior.type = Behavior_Type.Behavior_ShootMove
            }

            /**允许射击 定点射击和不动 可以切换炮倍 */
            if(player.getPlayerIsProHit() &&
                (player.behavior.type == Behavior_Type.Behavior_Stand || player.behavior.type == Behavior_Type.Behavior_ShootStand)){
                player.changeCannon()
            }

            player.behavior.duration = MathUtil.GetRandomNum(MOVE_TIME/2,MOVE_TIME);
            player.behavior.rotation = MathUtil.GetRandomNum(-MOVE_ANGLE,MOVE_ANGLE)
            if(player.getBatteryPosId() == 0 || player.getBatteryPosId() == 2){
                player.behavior.setUpRotation = MathUtil.GetRandomNum(20,MOVE_ANGLE);
            }else{
                player.behavior.setUpRotation = MathUtil.GetRandomNum(-20,-MOVE_ANGLE);
            }

            if(player.getIsLocked()){  //锁定中途随机时间切换锁定鱼
                player.initLockData();
            }
        }

        /**玩家炮是普通炮 并且不限制发炮 */
        if(player.getPlayerIsProHit()){
            //普通炮台可以发射
            if(player.getIsLocked()){
                player.behavior.duration -= dt
                if (!player.limitShoot()) {

                    let batteryPos = BatteryManager.getInstance().getBatteryPosByType(player.getBatteryPosId());
                    let firHeight = BatteryManager.getInstance().getBatteryFirHeightByType(player.getBatteryPosId());
                    let lockFish = NormalFishManager.getInstance().getFishByOrdinal(player.getLockFishId())
                    
                    if (lockFish && lockFish.getFishIsLive() && lockFish.getCalculationLockPos() 
                        && MathUtil.dist(lockFish.getLockPos(), batteryPos) > firHeight) {
                        let batteryRotation = GameScene.getInstance().changeBatteryAngle(lockFish.getLockPos(),player.getBatteryPosId());
                        player.shoot(batteryRotation,player.getLockFishId())
                    }else{
                        lockFish = player.getLockFish()
                        if(lockFish){
                            let batteryRotation = GameScene.getInstance().changeBatteryAngle(lockFish.getLockPos(),player.getBatteryPosId());
                            player.shoot(batteryRotation,player.getLockFishId())
                        }
                    }
                }
            }else{
                let fishMap = NormalFishManager.getInstance().getFishMap()
                if(player.behavior.type == Behavior_Type.Behavior_Stand) {
                    player.behavior.duration -= 2*dt
                }else if(player.behavior.type == Behavior_Type.Behavior_ShootStand) {
                    player.behavior.duration -= dt
                    if (!player.limitShoot() && Object.keys(fishMap).length >= LIMIT_FISH_NUM) {
                        player.shoot(player.behavior.rotation,player.getLockFishId())
                    }
                }else{
                    player.behavior.duration -= dt
                    if (!player.limitShoot() && Object.keys(fishMap).length >= LIMIT_FISH_NUM) {
                        player.shoot(Math.sin(this.loopdt)*player.behavior.rotation,player.getLockFishId())
                    }
                }
            }
        }else{
            if(player.getBatteryType() == GameDefine.EBatteryType.COMMOM){
                //打死需要看放技能的功能鱼
                player.behavior.duration -= dt
            }else{
                let sweepEndBattery = BatteryManager.getInstance().getBatteryByPosID<SweepEndBattery>(player.getBatteryPosId(),GameDefine.EBatteryType.SWEEPEND)
                let bitBattery = BatteryManager.getInstance().getBatteryByPosID<SkillBatteryBase>(player.getBatteryPosId(),GameDefine.EBatteryType.BIT)
                let laserBattery = BatteryManager.getInstance().getBatteryByPosID<SkillBatteryBase>(player.getBatteryPosId(),GameDefine.EBatteryType.LASER)

                if(player.getBatteryType() == GameDefine.EBatteryType.SWEEPEND && sweepEndBattery?.state == EBatteryState.READY){
                    player.behavior.duration -= dt
                    player.shoot(Math.sin(this.loopdt)*MOVE_ANGLE,player.getLockFishId())
                }else if(player.getBatteryType() == GameDefine.EBatteryType.BIT && bitBattery?.state == EBatteryState.READY){
                    await new Promise(res => {
                        cc.director.getScene().getComponentInChildren(cc.Canvas).scheduleOnce(res,player.behavior.duration);
                    })

                    bitBattery?.setBatteryDegree(player.behavior.setUpRotation)
                    bitBattery?.reqShootBullet()
                }else if(player.getBatteryType() == GameDefine.EBatteryType.LASER && laserBattery?.state == EBatteryState.READY){    
                    await new Promise(res => {
                        cc.director.getScene().getComponentInChildren(cc.Canvas).scheduleOnce(res,player.behavior.duration);
                    })

                    laserBattery?.setBatteryDegree(player.behavior.setUpRotation)
                    laserBattery?.reqShootBullet()
                }
            }
        }
    }

    /**玩家长CD技能 锁定 光棱 */
    longCDSkill(player:Player,dt:number){
         if(player.skillCDlongBehavior){
            if(player.skillCDlongBehavior.startTime > 0){
                player.skillCDlongBehavior.startTime -= dt
            }else{
                if(!player.skillCDlongBehavior.use){
                    player.skillCDlongBehavior.use = true
                    switch (player.skillCDlongBehavior.type) {
                        case SkillCDLong_Type.SkillBehavior_Frenzy:
                            if(player.getPlayerIsProHit() && !player.getIsLocked() 
                                && player.getFrenzyNum() > 0 && player.getState() > 0
                                && player.getState() != 3){
                                GameProxy.getInstance().sendDataEvent(ProtoId.USER_FRENZY, {playerId:player.getPlayId(),state:1});
                            }
                            break;
                        case SkillCDLong_Type.SkillBehavior_Lock:
                            if(player.getPlayerIsProHit() && !player.getIsLocked() 
                                && player.getLockNum() > 0 && player.getState() > 0 
                                && player.getState() != 3 ){
                                GameProxy.getInstance().sendDataEvent(ProtoId.USER_LOCK, {playerId:player.getPlayId(),state:1});
                            }
                            break;
                        default:
                            break;
                    }
                }else{
                    if(player.skillCDlongBehavior.cd > 0){
                        player.skillCDlongBehavior.cd -= dt
                    }else{
                        player.skillCDlongBehavior = null
                    }
                }
            }
        }
    }

    /**短技能 冰冻 召唤 */
    shortCDSkill(player:Player,dt:number){
        if(player.skillCDshortBehavior){
            if(player.skillCDshortBehavior.startTime > 0){
                player.skillCDshortBehavior.startTime -= dt
            }else{
                if(!player.skillCDshortBehavior.use){
                    player.skillCDshortBehavior.use = true
                    switch (player.skillCDshortBehavior.type) {
                        case SkillCDShort_Type.SkillBehavior_Frozen:
                            if(player.getPlayerIsProHit() && player.getFrozenNum() > 0 
                                && player.getState() > 0 && player.getState() != 3){
                                GameProxy.getInstance().sendDataEvent(ProtoId.USER_FROZEN, {playerId:player.getPlayId()});
                            }
                            break;
                        case SkillCDShort_Type.SkillBehavior_Sumon:
                            if(player.getPlayerIsProHit() && player.getSumonNum() > 0 
                                && player.getState() > 0 && player.getState() != 3){
                                let resolutionSize = cc.view.getDesignResolutionSize()
                                GameProxy.getInstance().sendDataEvent(ProtoId.USER_SUMMON, 
                                    { width: resolutionSize.width, height: resolutionSize.height,foodId:0,playerId:player.getPlayId()});
                            }
                            break;
                        default:
                            break;
                    }
                }else{
                    if(player.skillCDshortBehavior.cd > 0){
                        player.skillCDshortBehavior.cd -= dt
                    }else{
                        player.skillCDshortBehavior = null
                    }
                }
            }
        }
    }
}
