import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { IKillFish } from "../../../Define/GameInterface";
import ColorWheelManager from "../../../Notice/ColorWheelTips/ColorWheelManager";
import { BatteryInfoManager } from "../../Battery/BatteryInfoManager";
import { BatteryManager } from "../../Battery/BatteryManager";
import Player from "../../Player/Player";
import { CommonFish } from "../NormalFish/CommonFish";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass, property} = cc._decorator;

@ccclass
export default class RichTree extends SkillFishBase {
    /**发财树光圈 */
    richTreeEffect:cc.Node = null;
    player:Player = null;
    fish:CommonFish = null;
    isload:boolean = false;
    isRun:boolean = false;
    coin:cc.Prefab = null;
    coinList:Array<cc.Node> = new Array<cc.Node>();

    audioId:number = null;

    async init(data:IKillFish){
        this.player = data.player;
        let hitFishObj = {
            playerId: data.player.getPlayId(),
            attackNum: 1,
            id: data.fishGameId,
            fishId: null,
            hitPlayerId:null
        }
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_WHEEL_JUMP,this.shwoEffect,this);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);

        this.fish = NormalFishManager.getInstance().getFishByOrdinal(data.fishGameId);
        this.fish.setFishPseudoDead(true,new Date().getTime());

        if(this.fish.getSpineSwim()){
            this.fish.getSpineSwim().timeScale = 5;
            this.fish.getSpineSwim().setAnimation(0,"act",true);
            if(this.fish.getSpineShadow()){
                this.fish.getSpineShadow().timeScale = 5;
                this.fish.getSpineShadow().setAnimation(0,"act",true);
            }
        }

        this.loadFlamPhoenixSkill();
        ColorWheelManager.getInstance().addWheelData(data.bonus,data.player.getPlayId(),data.fishId,data.fishGameId,null,()=>{
            if (data.bonus > 0) {
                BatteryInfoManager.getInstance().updateCoinAnima(data.player.getBatteryPosId(),Number(data.bonus));
            }
        },data.betNum);

        this.audioId = await AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_jubaopen_saqian,true,true);
        cc.director.getScheduler().enableForTarget(this);
        cc.director.getScheduler().schedule(this.shwoCoinAnima,this,0.1);
    }

    /**加载光圈 */
    loadFlamPhoenixSkill(){
        this.richTreeEffect = new cc.Node();
        this.richTreeEffect.addComponent(sp.Skeleton);
        this.addChild(this.richTreeEffect);
        this.richTreeEffect.setPosition(this.fish.node.position.x,this.fish.node.position.y + 150);
        this.richTreeEffect.scale = 2;
        this.richTreeEffect.getComponent(sp.Skeleton).premultipliedAlpha = false;
        SkillFishManager.getInstance().loadSpine(this.richTreeEffect,RES_PATH.RICH_TREE_APERTURE).then(()=>{
            if(cc.isValid(this)){
                this.isload = true;             
            }
        },()=>{ 
            // console.log("发财树光圈加载失败");
        })
    }

    shwoEffect(name:string,data:{ordinalId:string,isLast:boolean}){
        if(this.isload&&Number(data.ordinalId) == this.fish.getFishOrdinal()){
            if(data.isLast){
                cc.director.getScheduler().unscheduleAllForTarget(this);
                NormalFishManager.getInstance().playFishBombAni(this.fish);
                
                this.audioId != null && AudioManager.getInstance().stopEffect(this.audioId);
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_actfinish,true);
                cc.tween(this.fish.node)
                    .to( 0.032 , { scale : this.fish.node.scale + 0.5 } )
                    .delay(0.32)
                    .to( 0.96 , { scale : 0 } )
                    .call(()=>{
                        SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.RICH_TREE,Number(data.ordinalId));
                        this.fish.notifyFishDeadEvent();
                    })
                    .start();
            }else{
                this.richTreeEffect.getComponent(sp.Skeleton).setAnimation(1,"animation",false);
                let _scale = this.fish.node.scale;
                cc.tween(this.fish.node)
                    .to( 0.05 , { scale : _scale + 0.15 } )
                    .to( 0.05 , { scale : _scale + 0.1 } )
                    .start();
            }
        }
    }

    shwoCoinAnima(){
        if(!cc.isValid(this)){
            return;
        }

        let anima = (node:cc.Node)=>{
            if(this.player&&cc.isValid(this.fish.node)){
                let posX = MathUtil.GetRandomNum(this.fish.node.position.x - 100 , this.fish.node.position.x + 100);
                let posY = MathUtil.GetRandomNum(this.fish.node.position.y , this.fish.node.position.y + 200);
                node.setScale(MathUtil.GetRandomNum(1,2));
                node.setPosition(posX,posY);
                node.opacity = 100;
                node.active = true;
                let batteryPos = BatteryManager.getInstance().batteryPosArray[this.player.getBatteryPosId()];
                let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
                cc.tween(node)
                    .parallel(
                        cc.tween().to( 1.5 , { position : pos } , { easing : "sineOut" } ).call(()=>{
                            this.coinList.push(node);
                            node.opacity = 0;
                        }),
                        cc.tween().to( 1.5 , { opacity : 255 } , { easing : "sineOut" } ),
                        cc.tween().to( 1.5 , { scale : 0.5 } , { easing : "sineOut" } )
                    )
                    .start();
            }
            
        }

        if(this.coin){
            let node = this.coinList.pop();
            if(!cc.isValid(node)){
                node = cc.instantiate(this.coin);
                this.addChild(node);
                anima(node);
            }
        }
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.GOLD_COIN, function(res: cc.Prefab){
            if(cc.isValid(this)){
                this.coin = res;
                let node = cc.instantiate(res);
                this.addChild(node,-1);
                node.opacity = 0;
                anima(node);
            }
        }.bind(this));
    }

    clear(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_WHEEL_JUMP,this);
    }
}
