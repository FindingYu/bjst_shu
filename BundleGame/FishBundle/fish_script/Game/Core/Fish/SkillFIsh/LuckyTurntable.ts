import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import GameDefine from "../../../Define/GameDefine";
import { IFishDeadNotice, IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import { BatteryManager } from "../../Battery/BatteryManager";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";
import Turntable from "./Turntable";

const {ccclass, property} = cc._decorator;

@ccclass
export default class LuckyTurntable extends SkillFishBase {
    player:Player = null;
    endPos:cc.Vec3 = null;
    turntable:Turntable = null;
    recovery:boolean = false;
    skillFish:IFishSkillFishInfo = null;
    toTurntable:cc.Node = null;

    dataL:any[] = [];
    fish = null;

    init(data:any,recovery:boolean){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM,this.eventMessage,this);

        this.skillFish = data.skillFish;
        this.recovery = recovery;
        this.player = GameScene.getInstance().getPlayerByUid(data.playerId);

        let posId = this.player.getBatteryPosId();
        let pos = BatteryManager.getInstance().batteryPosArray[posId];
        this.endPos = this.convertToNodeSpaceAR(BatteryManager.getInstance().node.convertToWorldSpaceAR(cc.v3(pos.x,pos.y)));
        if(!recovery){
            this.moveToBattery();
        }else{
            this.loadTurntable();
        }
    }

    eventMessage(name: string, playerId: any){
        if(this.player.getPlayId() == playerId){
            // console.log("玩家 》" + playerId + "退出房间删除幸运大转盘")
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE,this.skillFish.id,false);
            if(this.fish&&cc.isValid(this.fish.node)){
                this.fish.notifyFishDeadEvent();
            }
        }
    }

    show(data:IFishDeadNotice){
        super.show(data);
        if(!this.player.getIsPlayerSelf()){
            if(!cc.isValid(this.turntable)){
                this.dataL.push(data);
            }else{
                this.turntable.onClick(data);
            }
        }
    }

    moveToBattery(){
        let posId = this.player.getBatteryPosId();
        let moveEndPos = posId > 1 ? new cc.Vec3(this.endPos.x,this.endPos.y - 160) : new cc.Vec3(this.endPos.x,this.endPos.y + 160);
        if(this.player.getIsPlayerSelf()){
            moveEndPos = cc.v3(cc.view.getDesignResolutionSize().width/2,0)
        }
        
        this.fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
        
        if((this.fish.node as cc.Node).scaleY = -1){
            this.fish.node.angle = -180;
        }else{
            this.fish.node.angle = 0;
        }

        (this.fish.node as cc.Node).removeFromParent();
        this.addChild(this.fish.node);
        cc.tween(this.fish.node as cc.Node)
            .delay(0.5)
            .to( 0.8 , { position : moveEndPos } )
            .parallel(cc.tween().to( 0.1 , { scaleX : 0 } ),cc.tween().to( 0.1 , { scaleY : 0 } ))
            .start();

        cc.tween(this)
            .delay(1.35)
            .call(()=>{
                this.loadToTurntable(moveEndPos);
            })
            .delay(0.15)
            .call(()=>{
                if(cc.isValid(this.fish.node)){
                    this.fish.notifyFishDeadEvent();
                }
                this.loadTurntable();
            })
            .start();
    }

    loadTurntable(){
        let posId = this.player.getBatteryPosId();
        let showPos = posId > 1 ? new cc.Vec3(this.endPos.x,this.endPos.y - 160) : new cc.Vec3(this.endPos.x,this.endPos.y + 160);
        if(this.player.getIsPlayerSelf()){
            showPos = cc.v3(cc.view.getDesignResolutionSize().width/2,0)
        }
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.LUCKY_TURNTABLE, function(res: cc.Prefab){
            if(cc.isValid(this)){
                let node = cc.instantiate(res);
                let turntableNode = node.getChildByName("TurntableNode");
                let mask = node.getChildByName("mask");
                if(!this.player.getIsPlayerSelf()){
                    mask.active = false;
                    turntableNode.opacity = 100;
                }
                turntableNode.scale = 0;
                this.addChild(node);
                this.turntable = turntableNode.getComponent(Turntable);
                node.setPosition(showPos);
                this.turntable.init(this.skillFish,this.player,this.recovery);
                //加载之前收到数据
                for (let index = 0; index < this.dataL.length; index++) {
                    const element = this.dataL[index];
                    this.turntable.onClick(element);
                }

                this.dataL.length = 0;
                cc.tween(turntableNode)
                    .to(0.2 , { scale : this.player.getIsPlayerSelf() ? 2.5 : 1.3})
                    .to(0.1 , { scale : this.player.getIsPlayerSelf() ? 2.2 : 1})
                    .start();
                cc.tween(mask)
                    .to(0.3 , { opacity : 155})
                    .start();
            }
        }.bind(this));
    }

    loadToTurntable(pos:cc.Vec3){
        this.toTurntable = new cc.Node();
        this.toTurntable.addComponent(sp.Skeleton);
        this.addChild(this.toTurntable,999);
        this.toTurntable.setPosition(pos)
        this.toTurntable.getComponent(sp.Skeleton).premultipliedAlpha = false;
        SkillFishManager.getInstance().loadSpine(this.toTurntable,RES_PATH.LUCKY_TURNTABLE_EFFECT).then(()=>{
            if(cc.isValid(this)){
                this.toTurntable.getComponent(sp.Skeleton).setAnimation(1,"animation",false);
            }
        },()=>{
            // console.log("幸运转盘动画加载失败");
        })
    }

    clear(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM,this)
    }
}
