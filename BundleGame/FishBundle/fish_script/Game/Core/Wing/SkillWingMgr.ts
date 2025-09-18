import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { BundleMgr } from "../../../Manager/BundleManager";
import GameDefine from "../../Define/GameDefine";
import {IFishDeadNotice, IWingSkillInfo } from "../../Define/GameInterface";
import { GameProxy } from "../../GameProxy";
import { GameScene } from "../../GameScene";
import ColorWheelManager from "../../Notice/ColorWheelTips/ColorWheelManager";
import { BatteryInfoManager } from "../Battery/BatteryInfoManager";
import { BatteryManager } from "../Battery/BatteryManager";
import { NormalFishManager } from "../Fish/NormalFishManager";
import Player from "../Player/Player";
import FlameWing from "./SkillWing/FlameWing";
import FrostWing from "./SkillWing/FrostWing";
import ThunderWing from "./SkillWing/ThunderWing";

const {ccclass, property} = cc._decorator;

export interface IAttackFish{
    playerId:number,
    wingId?:number,
    attackNum:number,
    fishId:number[],
    hitPlayerId?:number[],
}

@ccclass
export default class SkillWingMgr extends cc.Component {
    skillWingMap:Map<number,Map<number,any>> = new Map<number,Map<number,any>>();

    /**缓存技能翅膀结束数据 */  
    private killWingInfo:Map<number,Map<number,{playerId:number,totalGold:number,rewardGold:number,wingId:number}>> = new Map<number,Map<number,{playerId:number,totalGold:number,rewardGold:number,wingId:number}>>();

    private static instance: SkillWingMgr = null;
    public static getInstance(): SkillWingMgr {
        return SkillWingMgr.instance;
    }

    onLoad(){
        SkillWingMgr.instance = this;
    }

    clearAllSkilWing(){ //切换后台清理
        this.killWingInfo.clear();

        this.skillWingMap.forEach(playerM => {
            playerM.forEach(skillWingNode => {
                skillWingNode.clear()
                skillWingNode.removeFromParent()
            });
            playerM.clear();
        });
    }

    addSkillWing(player:Player,skillWing:IWingSkillInfo,recovery:boolean = false){
        this.setPlayerInfo(player,skillWing,recovery);
        let wingNode = null;
        switch (skillWing.wingId) {
            case GameDefine.SKILL_WING_ID.FLAME_WING:
                wingNode = new FlameWing();
                break;
            case GameDefine.SKILL_WING_ID.THUNDER_WING:
                wingNode = new ThunderWing();
                break;
            case GameDefine.SKILL_WING_ID.FROST_WING:
                wingNode = new FrostWing();
                break;
            default:
                break;
        }

        this.node.addChild(wingNode);
        this.skillWingMap.set(player.getPlayId(),new Map().set(skillWing.wingId,wingNode));

        wingNode.init(player,skillWing,recovery);
    }

    setPlayerInfo(player:Player,skillWing:IWingSkillInfo,recovery:boolean){
        if(!recovery){
            // let wingSkill = GlobalCsvData.getInstance().getWingSkillConfById(player.getWingId());
            // player.setEnergy(player.getEnergy() - (GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType()).wingMulti * wingSkill.energy));
            // BatteryManager.getInstance().updateWingEnergy(player,1,false);
        }
        player.setSkillWing(skillWing);
    }

    /**删除功能翅膀 */
    delKillWingInfo(playerId:number,wingId:number){
        let skillWing = this.skillWingMap.get(playerId).get(wingId);
        if (cc.isValid(skillWing)) {
            skillWing.clear();
            skillWing.removeFromParent();
        }
        this.skillWingMap.get(playerId).delete(wingId);

        this.proSkillWingOver(this.killWingInfo.get(playerId)?.get(wingId));
    }

    getKillWingInfo(playerId:number,wingId:number){
        return this.killWingInfo?.get(playerId)?.get(wingId);
    }

    detKillWingInfo(playerId:number,wingId:number){
        return this.killWingInfo?.get(playerId)?.delete(wingId);
    }

    // optional int32 playerId                 = 1[default=0];             // 上报拥有者玩家Id 0-自己
    // optional int32 attackNum                = 2[default=1];             // 上报攻击次数
    // repeated int32 fishId                   = 3;                        // 范围内鱼Id
    reportDataEvent(reportFishObj:IAttackFish){
        GameProxy.getInstance().sendDataEvent(ProtoId.FISH_SKILL_WINGREPORT, reportFishObj);
    }

    // optional int32 playerId                 = 1[default=0];             // 上报拥有者玩家Id 0-自己
    // optional int32 attackNum                = 2[default=1];             // 上报攻击次数
    // repeated int32 fishId                   = 3;                        // 击杀鱼的Id
    hitDataEvent(hitFishObj:IAttackFish){
        GameProxy.getInstance().sendDataEvent(ProtoId.FISH_WING_SKILLHIT, hitFishObj);
    }
    // optional int32 playerId                 = 1;                        // 玩家Id
    // optional int32 attackNum                = 2;                        // 攻击次数
    // repeated int32 fishId                   = 3;                        // 可攻击鱼Id
    showSkillWing(data:IAttackFish){
        this.skillWingMap.get(data.playerId)?.get(data.wingId)?.show(data);
    }

    // optional int32 playerId                 = 1;                        // 玩家Id
    // optional int64 totalGold                = 2;                        // 技能鱼总金额
    // optional int64 rewardGold               = 3;                        // 保底奖励金额
    // optional int32 wingId                   = 4;                        // 翅膀Id
    proSkillWingOver(data:any){
        if(!data) { return ;}
        if(this.skillWingMap.get(data.playerId).get(data.wingId)){
            this.killWingInfo.set(data.playerId,new Map().set(data.wingId,data));
        }else{
            this.updataBatteryInfoGold(data,GameScene.getInstance().getPlayerByUid(data.playerId),data.wingId);
        }
    }

    /**更新金币 */
    updataBatteryInfoGold(bonus:any,player:Player,wingId:number){
        // console.log(`功能鱼获得总金币=${killInfo.totalGold}  实际增加金额1=${killInfo.realGold} 实际增加金额2=${goldNum} `)
        if(!player) return;
        player.delSkillWing(wingId);
        this.detKillWingInfo(player.getPlayId(),wingId);
        ColorWheelManager.getInstance().addWingdWheelData(bonus.totalGold,player.getPlayId(),wingId,()=>{
            if (bonus.rewardGold > 0) {
                BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(bonus.rewardGold));
            }
        }) 
    }

    proSkillWingHit(data:IFishDeadNotice){
        this.skillWingMap.get(data.playerId)?.get(data.weaponType)?.hit(data);
    }


    /**
     * 筛选功能鱼能攻击的鱼
     * @param pos 攻击点位置
     * @param range  攻击范围
     * @param rangeType 攻击类型
     * @returns 
     */
     getFishByRange(pos:cc.Vec3,range:any,rangeType :any,action :boolean = true):{fishIdList:number[],fishPosList:cc.Vec2[]}{
        return NormalFishManager.getInstance().getFishByRange(pos,range,rangeType,action);
    }
    
    /**
     * 加载spine
     * @param node 
     * @param pathStr 
     * @returns 
     */
     loadSpine(node:cc.Node,pathStr:string):Promise<void>{ //BOMB_CRAB_SPIN
        return new Promise((resolve,rejcet)=>{
            // console.log("测试点 加载spine资源333 ", pathStr);
            window["AssetsUtil"].loadBundleSpine("FishBundle", pathStr, function(asset: sp.SkeletonData){
                if (cc.isValid(node)) {
                    node.getComponent(sp.Skeleton).skeletonData = asset;
                    resolve();
                }else{
                    rejcet();
                }
            }.bind(this));
        })
    }
}
