import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import GameDefine from "../../../Define/GameDefine";
import { IFishDeadNotice, IFishSkillFishInfo, IKillFish } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import CoinManager, { ECoinType } from "../../../Notice/CoinTips/CoinManager";
import JieSuanBanner from "../../../Notice/JiesuanTips/JieSuanBanner";
import JiesuanManager from "../../../Notice/JiesuanTips/JiesuanManager";
import { BatteryManager } from "../../Battery/BatteryManager";
import BigFightMgr from "../../BigFight/BigFightMgr";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass, property} = cc._decorator;
                        // 90 15 120 15 120
const ANGLE_PROPORTION = [ 1/3*Math.PI , 1/6*Math.PI , 2/3*Math.PI , 1/6*Math.PI , 2/3*Math.PI ]

interface IFishInfo{
    /**鱼节点 */
    fish:any,
    /**鱼与中心点的弧度 */
    radian:number,
    /**鱼与中心点的距离 */
    radius:number,
    /**鱼到中心点的速度 */
    speed:number,
}

@ccclass
export default class DevourWorld extends SkillFishBase {
    /**开始吞噬 */
    startDevour:boolean = false;

    schedule_kill:Function = null;

    player:Player = null;

    skillFish:IFishSkillFishInfo = null;

	fishDiedInfo:IFishDeadNotice = null;

    winSize:cc.Size = cc.view.getDesignResolutionSize();
    /**旋转总时间 */
    tatoltime:number = 3;
    /**当前旋转次数 */
    curCount:number = 0;
    /**当前持续时间 */
    curTime:number = 0;

    fishList:IFishInfo[] = [];
    
    fishIdList:number[] = [];

    hitPlayer:Set<Player> = new Set<Player>();

    init(data:any,recovery:boolean){
        this.skillFish = data.skillFish;
        this.player = GameScene.getInstance().getPlayerByUid(data.playerId);

        if(recovery){
            this.sendDataEvent();
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.DEVOUR_WORLD,this.skillFish.id);
            return;
        }
        
        cc.director.getScheduler().enableForTarget(this);
        this.devourWorldKillFish();  
    }
    /**吞噬天下spin动画 */
    showAttackAnima():Promise<cc.Node>{
        return new Promise<cc.Node>((resolve, reject) => {
            let devourNode = new cc.Node();
            devourNode.active = false;
            devourNode.addComponent(sp.Skeleton);
            this.addChild(devourNode);
            devourNode.setPosition(this.winSize.width/2,this.winSize.height/2);
            devourNode.getComponent(sp.Skeleton).premultipliedAlpha = false;
            SkillFishManager.getInstance().loadSpine(devourNode,RES_PATH.DEVOUR_WORLD).then(()=>{
                if(cc.isValid(this)){
                    resolve(devourNode);
                }else{
                    reject(null);
                }
            },()=>{
                // console.log("吞噬天下动画加载失败")
                reject(null);
            })
        })
    }
    /**吞噬天下击杀鱼动画 */  
    showDevourFishAnima(){
        this.showAttackAnima().then((devourNode:cc.Node)=>{
            cc.tween(this)
                .delay(0.95)
                .call(()=>{
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_tunshitianxia_jineng_tunshi,true);
                })
                .start();
            cc.director.getScheduler().schedule(()=>{
                cc.director.getScheduler().unscheduleAllForTarget(this);
                if(!cc.isValid(this)){
                    return;
                }
               
                this.showBatteryA();
                devourNode.active = true;
                let devourAnima = devourNode.getComponent(sp.Skeleton);
                devourAnima.setAnimation(1,"animation",false);
                devourAnima.setCompleteListener(()=>{
                    SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.DEVOUR_WORLD,this.skillFish.id);

                    this.sendDataEvent()
                    
                    // console.log("吞噬天下动画播放完成");
                });
                
                cc.director.getScheduler().schedule(()=>{
                    if(!cc.isValid(this)){
                        return;
                    }
                    cc.director.getScheduler().unscheduleAllForTarget(this);

                    this.curCount = 0;
                    this.startDevour = true;

                    cc.director.getScheduler().schedule(this.update,this,0);

                },this,0.2)
                
            },this,1.5)
        },()=>{
            // console.log("吞噬天下节点不存在");
        })
    }

    update(dt: number) {
        if(!this.startDevour){
            return;
        }

        this.fishList.forEach(fishInfo => {
            if(!cc.isValid(fishInfo.fish.node)){
                return;
            }
            if(this.curTime >= this.tatoltime||this.curCount >= ANGLE_PROPORTION.length){
                cc.tween(fishInfo.fish.node)
                    .to( 0.2 , { scale : 0 } )
                    .call(()=>{
                        fishInfo.fish.playDeathAnimation();
                    })       
                    .start();
                    return;
            }

            if(fishInfo.radius <= 0.5){
                return;
            }
            // 更新节点的位置
            fishInfo.fish.node.x = this.winSize.width/2 + fishInfo.radius * Math.cos(fishInfo.radian);
            fishInfo.fish.node.y = this.winSize.height/2 + fishInfo.radius * Math.sin(fishInfo.radian);
            // 计算下一帧的角度
            let radianPerFrame = dt * (ANGLE_PROPORTION[this.curCount] / 0.6);
            let radiusPerFrame = dt * fishInfo.speed;
            fishInfo.radian -= radianPerFrame;
            fishInfo.radius -= radiusPerFrame;
            // 重置角度，避免数值过大
            if (this.angle >= 2 * Math.PI) this.angle %= 2 * Math.PI;
            else if (this.angle <= -2 * Math.PI) this.angle %= -2 * Math.PI;
        });

        if(this.curTime >= this.tatoltime||this.curCount >= ANGLE_PROPORTION.length){
            this.startDevour = false;
            cc.director.getScheduler().unscheduleAllForTarget(this);
            JiesuanManager.getInstance().showRibbon(this.fishDiedInfo,false)

            cc.tween(this)
                .delay(0.5)
                .call(()=>{
                    this.hideBatteryA();
                })
                .start();
            for (let index = 0; index < this.fishDiedInfo.bonusInfo.length; index++) {
                const info = this.fishDiedInfo.bonusInfo[index];
                if(info.type == 1){
                    let srcPos = null;
                    let player = GameScene.getInstance().getPlayerByUid(info.id);
                    if(!player){
                        continue;
                    }
                    let jieSuan = JiesuanManager.getInstance().getRibbonBySkillFish(this.skillFish.id);
                    let jieSuanPos:cc.Vec3 = new cc.Vec3(780,180);
                    let bannerComp = jieSuan.getComponent(JieSuanBanner);
                    if (cc.isValid(jieSuan)) {
                        jieSuanPos = BatteryManager.getInstance().node.convertToNodeSpaceAR(jieSuan.convertToWorldSpaceAR(bannerComp.money.node.position));
                    }
                    let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
                    srcPos = cc.v2(batteryPos.x , batteryPos.y + (player.getBatteryPosId() > 1 ? -60 : 60));
                    /**显示获取金币*/
                    let showCoinData = <IKillFish>{
                        player: player,
                        fishId: info.id,
                        fishGameId: info.id,
                        srcPos: srcPos,
                        destPos: jieSuanPos,
                        bonus: info.bonus,
                        great: info.great,
                        weaponType : this.fishDiedInfo.weaponType,
                        multi : info.multi,
                        type : info.type
                    };

                    CoinManager.getInstance().showCoinAnima(showCoinData,()=>{
                        // BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),-Number(info.bonus));
                    },ECoinType.GOLD_COIN)
                }
            }
        }
        this.curTime += dt;
        this.curCount = Math.floor(this.curTime/0.6);
    }
    /**吞噬天下击杀鱼 */
    devourWorldKillFish(){
        NormalFishManager.getInstance().clearFishCacheMap();//清掉延迟刷新的鱼
        let fishMap = NormalFishManager.getInstance().getFishMap();
        for (const key in fishMap) {
            let fish = fishMap[key];
            if(fish.getFishIsLive()){
                fish.setFishPseudoDead(true,this.skillFish.deadTime);
                let distance = Math.sqrt(Math.pow(fish.node.x - this.winSize.width/2, 2) + Math.pow(fish.node.y - this.winSize.height/2, 2));
                this.fishList.push({ fish : fish , radian : Math.atan2((fish.node.y - this.winSize.height/2) , (fish.node.x - this.winSize.width/2)) , radius : distance,speed: distance/this.tatoltime })
            }
        }

        this.showDevourFishAnima();   
    }

    show(data:IFishDeadNotice){
        super.show(data);
		this.fishDiedInfo = data;
    }

    showBatteryA(){
        GameScene.getInstance().getPlayerArray().forEach((player)=>{
            if(player.getPlayId() != this.player.getPlayId()){
                BigFightMgr.getInstance().showBatteryAttack([player.getPlayId()],true);
                this.hitPlayer.add(player);
            }
        })
    }

    hideBatteryA(){
        this.hitPlayer.forEach((player)=>{
            BigFightMgr.getInstance().hideBatteryA(player);
        })
    }

    sendDataEvent(){
        let hitFishObj = {
            playerId: this.player.getPlayId(),
            attackNum: 1,
            id: this.skillFish.id,
            fishId: this.fishIdList,
            hitPlayerId:null
        }
        // console.log("测试点 吞噬天下 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }
    
    clear(){
        cc.director.getScheduler().unscheduleAllForTarget(this);
    }
}