import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import MathUtil from "../../../Utils/MathUtils";
import GameDefine from "../../Define/GameDefine";
import { GameScene } from "../../GameScene";
import { MapManager } from "../../Map/MapManager";
import ShakeAction from "../../Map/ShakeAction";
import { BatteryManager } from "../Battery/BatteryManager";
import CommonBattery from "../Battery/NormalBattery/CommonBattery";
import { NormalFishManager } from "../Fish/NormalFishManager";
import GameData from "../Player/GameData";
import Player from "../Player/Player";

const {ccclass, property} = cc._decorator;

const BATTERYID = 199999;

interface IBatteryPosConf{
    pos:cc.Vec2,
    rect:cc.Rect,
    polygon:cc.Vec2[]
}

@ccclass
export default class BigFightMgr extends cc.Component {
    batteryPosConfM:Map<number,IBatteryPosConf> = new Map<number,IBatteryPosConf>();
    /**炮台受击动画 */
    @property(sp.SkeletonData)
    batteryAttack:sp.SkeletonData = null;
    attackNodeM:Map<number,cc.Node> = new Map<number,cc.Node>();

    private static instance: BigFightMgr = null;
    public static getInstance(): BigFightMgr {
        return BigFightMgr.instance;
    }

    onLoad(){
        BigFightMgr.instance = this;
        this.initConf();
    }

    onDestroy(){
        BigFightMgr.instance = null;
    }

    initConf(){
        // let node = new cc.Node();
        // this.node.addChild(node);
        // node.addComponent(cc.Graphics);
        for (let index = 0; index < 4; index++) {
            let pos = BatteryManager.getInstance().batteryPosArray[index];
            let radius = GlobalCsvData.getInstance().getFishInfoById(BATTERYID)?.radius;
            if(!radius){
                radius = [];
                radius[0] = 300;
                radius[1] = 400;
            }
            let polygon = [];
            polygon.push(cc.v2(pos.x - Number(radius[0])/2,pos.y + Number(radius[1])/2))
            polygon.push(cc.v2(pos.x + Number(radius[0])/2,pos.y + Number(radius[1])/2))
            polygon.push(cc.v2(pos.x + Number(radius[0])/2,pos.y - Number(radius[1]/2)))
            polygon.push(cc.v2(pos.x - Number(radius[0])/2,pos.y - Number(radius[1])/2))
            let rect:cc.Rect = new cc.Rect(pos.x - radius[0]/2,pos.y - radius[1]/2 + (index > 1 ? 30 : -30),radius[0],radius[1]);
            this.batteryPosConfM.set(index,{ pos : pos, rect : rect , polygon : polygon });

            // node.getComponent(cc.Graphics).moveTo(pos.x,pos.y);
            // node.getComponent(cc.Graphics).rect(rect.x,rect.y,rect.width,rect.height);
            // node.getComponent(cc.Graphics).stroke();
        }
    }

    /**
     * 
     * @param player 
     * @param type 
     * @param pos 
     * @param shapeData number|cc.Rect|{startPos:cc.Vec2,endPos:cc.Vec2}
     */
    checkIntersection(player:Player,type:number,pos:cc.Vec3, shapeData:any,isShowAttack:boolean = true):number[]{
        if(!GameData.getIsBigFight()) return;

        let playerIdL:number[] = [];
        for (let index = 0; index < 4; index++) {
            let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(index);
            if(!battery || !battery.getPlayer() || player.getBatteryPosId() == index) continue;
            let curDate = Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs());
            if(curDate - battery.getPlayer().getDefendTime() < 0){//玩家无敌时间
                continue;
            }

            let batteryConf = this.batteryPosConfM.get(index);

            if(type == GameDefine.HitRangeType.NONE){
                if(batteryConf.rect.contains(cc.v2(pos))){
                    playerIdL.push(battery.getPlayer().getPlayId());
                }
            }else if(type == GameDefine.HitRangeType.LINE){
                if(cc.Intersection.lineRect(shapeData.startPos,shapeData.endPos,batteryConf.rect)){
                    playerIdL.push(battery.getPlayer().getPlayId());
                }
            }else if(type == GameDefine.HitRangeType.RECT){
                if(cc.Intersection.polygonPolygon(shapeData,batteryConf.polygon)){
                    playerIdL.push(battery.getPlayer().getPlayId());
                }
            }else if(type == GameDefine.HitRangeType.CIRCLE){
                if(cc.Intersection.polygonCircle(batteryConf.polygon,{position:cc.v2(pos),radius:shapeData})){
                    playerIdL.push(battery.getPlayer().getPlayId());
                }
            }else if(type == GameDefine.HitRangeType.SCREEN){
                playerIdL.push(battery.getPlayer().getPlayId());
            }
        }

        
        isShowAttack && this.showBatteryAttack(playerIdL);
        return playerIdL;
    }

    showBatteryAttack(playerId:number[],isLoop:boolean = false){
        if(!GameData.getIsBigFight() || !playerId) return;

        for (let index = 0; index < playerId.length; index++) {
            const id = playerId[index];
            let player = GameScene.getInstance().getPlayerByUid(id);
            let batteryPosId = player?.getBatteryPosId();
            let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(batteryPosId);
            if(!battery) continue;
            if(player.getIsPlayerSelf()){
                MapManager.getInstance().node.getComponent(ShakeAction).startShake2(1);
            }

            let attackN = this.attackNodeM.get(batteryPosId);
            if(!attackN){
                attackN = new cc.Node();
                attackN.active = false;
                this.node.addChild(attackN);
                let batteryPos = this.batteryPosConfM.get(batteryPosId).pos;
                attackN.setPosition(batteryPos.x,batteryPos.y + (batteryPosId > 1 ? -60 : 60));
                attackN.addComponent(sp.Skeleton);
                attackN.getComponent(sp.Skeleton).skeletonData = this.batteryAttack;
                attackN.getComponent(sp.Skeleton).premultipliedAlpha = false;
                this.attackNodeM.set(batteryPosId,attackN);
            }

            if(attackN.active){
                break;
            }

            attackN.scale = 1 + 0.8 * Math.random();
            attackN.angle = MathUtil.GetRandomNum(0,360);
            battery.showShake(isLoop);
            attackN.active = true;
            let attackSpine = attackN.getComponent(sp.Skeleton);
            attackSpine.clearTracks();
            attackSpine.setAnimation(0,"animation",isLoop);
            attackSpine.setCompleteListener(()=>{
                if(!isLoop){
                    battery.hideShake();
                    attackN.active = false;
                }
            })
        }
    }

    hideBatteryA(player:Player){
        let attack = this.attackNodeM.get(player.getBatteryPosId());
        let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(player.getBatteryPosId());
        if(battery){
            battery.hideShake();
        }
        
        if(attack){
            attack.active = false;
        }
    }

    checkBatteryA(batteryPosId:number):boolean{
        return this.attackNodeM.get(batteryPosId)?.active;
    }

    clear(){
        this.attackNodeM.forEach((value)=>{
            value.getComponent(sp.Skeleton).clearTracks();
            value.active = false;
        })
    }
}
