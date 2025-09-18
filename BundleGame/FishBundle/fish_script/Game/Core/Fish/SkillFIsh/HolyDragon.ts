import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import { MapManager } from "../../../Map/MapManager";
import ShakeAction from "../../../Map/ShakeAction";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass,} = cc._decorator;
const TIMESCALE = 5;

const HITANGLE = [
    [-45],
    [45],
    [-60,-120,-180],
    [0,-45,-90,-135],
] 
@ccclass
export default class HolyDragon extends SkillFishBase {
    player:Player = null;
    dragonHead:cc.Node = new cc.Node();
    skillFish:IFishSkillFishInfo = null;
    fishSpine_1:cc.Node = null;
    fishSpine_2:cc.Node = null;
    recovery:boolean = null;
    fortuneCatAttackNum:cc.Node = null;
    delayTime:number = 0;
    /**龙攻击节点 */
    holyDragonHit:cc.Node = null;
    /**攻击时间 */
    attackTime:number = 0;

    startTime = 0;

    init(data:any,recovery:boolean){
        this.skillFish = data.skillFish;
        this.player = GameScene.getInstance().getPlayerByUid(data.playerId);
        this.recovery = recovery;
        
        if(!recovery){
            NormalFishManager.getInstance().swtichIceEffect(false);
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_yuangushenglong_siwang,true);
            this.setLeaveFish();
        }else{
            let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFish.deadTime)/1000;
            this.skillFish.curAttackNum = Math.ceil((deliver - 0.3)/(4.73)) //2 待机动画时长 2.5攻击动画时长 4.73
            if(this.skillFish.curAttackNum < 0){
                this.skillFish.curAttackNum = 0;
            }
            if(this.skillFish.curAttackNum > this.skillFish.totalAttackNum){
                // console.log("重连远古圣龙攻击结束");
                SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.HOLY_DRAGON,this.skillFish.id);
                let resId = GlobalCsvData.getInstance().getFishInfoById(MapManager.getInstance().getCurMapInfo().stageFishId)?.resId;
                if(resId !== GameDefine.FISHID.HOLY_DRAGON){
                    SkillFishManager.getInstance().deleteSkillBossFire(true);
                }
                this.sendDataEvent([]);
                return;
            }
            this.delayTime = (4.73) - (deliver - 0.3)%(4.73);
            if(this.delayTime < 0){
                this.delayTime = 0;
            }
        }

        SkillFishManager.getInstance().loadSkillBossFire(GameDefine.FISHID.HOLY_DRAGON);
        
        this.loadDragonHead();
        this.loadDragon();
    }

    /**远古圣龙快速离场 */
    setLeaveFish(){
        let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
        fish.isRun = true;
        fish.setFishIsGetByPlayer(false);
        fish.setLeaveFish(12,8); 
    }

    loadDragonHead(){
        this.dragonHead.addComponent(sp.Skeleton);
        this.addChild(this.dragonHead);
        this.dragonHead.setPosition(780,420);
        this.dragonHead.getComponent(sp.Skeleton).premultipliedAlpha = false;
        SkillFishManager.getInstance().loadSpine(this.dragonHead,RES_PATH.HOLY_DRAGON_HEAD).then(()=>{
            if(cc.isValid(this)){
                this.showFortuneCatAttackNum((this.skillFish.curAttackNum == 0 ? 1 : this.skillFish.curAttackNum));
                this.dragonHead.scale = 0;
                cc.tween(this.dragonHead)
                    .to( 0.3 , { scale : 1 } )
                    .call(()=>{
                        this.shwoDragonHeadAttack();
                    })
                    .start();
            }
        },()=>{
            // console.log("远古圣龙龙头加载失败");
        })
    }

    loadDragon():Promise<void>{
        return new Promise((resolve, reject) => {
            if(cc.isValid(this.holyDragonHit)){
                resolve();
                return;
            }
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.HOLY_DRAGON_HIT, function(res: cc.Prefab){
                if(cc.isValid(this)){
                    this.holyDragonHit = cc.instantiate(res);
                    this.holyDragonHit.active = false;
                    this.addChild(this.holyDragonHit,-1);
                    this.holyDragonHit.setPosition(780,360);
                    resolve();
                }else{
                    reject();
                    // console.log("远古圣龙加载失败");
                }
            }.bind(this));
        })
    }

    shwoDragonHeadAttack(){
        // this.startTime = new Date().getTime();
        if(this.skillFish.curAttackNum + 1 > this.skillFish.totalAttackNum){
            cc.tween(this.dragonHead)
                .to( 0.3 , { scale : 0 } )
                .call(()=>{
                    SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.HOLY_DRAGON,this.skillFish.id);
                    let resId = GlobalCsvData.getInstance().getFishInfoById(MapManager.getInstance().getCurMapInfo().stageFishId)?.resId;
                    if(resId !== GameDefine.FISHID.HOLY_DRAGON){
                        SkillFishManager.getInstance().deleteSkillBossFire();
                    }
                })
                .start();
            return;
        }
        if(this.recovery){
            this.recovery = false;
            this.dragonHead.getComponent(sp.Skeleton).setAnimation(1,"idle",true);
            cc.tween(this)
                .delay(this.delayTime + 2)
                .call(()=>{
                    this.delayTime = 0;
                    this.skillFish.curAttackNum += 1;
                    this.showAttack();
                })
                .start();
        }else{
            this.dragonHead.getComponent(sp.Skeleton).setAnimation(1,"idle",false);
            this.dragonHead.getComponent(sp.Skeleton).setCompleteListener((trackEntry)=>{
                let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                if(animationName == "idle"){
                    this.skillFish.curAttackNum += 1;
                    this.showAttack();
                }
            })
        }
    }

    showAttack(){
        this.loadDragon().then(()=>{
            EventDispatcher.notify(GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE, {playerId:this.player.getPlayId()});
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_yuangushenglong_nuhou,true);
            this.dragonHead.getComponent(sp.Skeleton).setAnimation(1,"attack",false);
            cc.tween(this)
                .delay(0.2)
                .call(()=>{
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_yuangushenglong_feixing,true);
                    MapManager.getInstance().node.getComponent(ShakeAction).startShake3(1);
                    this.showFortuneCatAttackNum(this.skillFish.curAttackNum);
                    
                    this.holyDragonHit.active = true;
                    let angleL = HITANGLE[this.skillFish.curAttackNum > 4 ? 3 : this.skillFish.curAttackNum - 1];
                    this.holyDragonHit.children.forEach((childNode,idx)=>{
                        if(angleL[idx]!=null){
                            childNode.active = true;
                            childNode.angle = angleL[idx];
                            childNode.children.forEach((dragonHit)=>{
                                dragonHit.getComponent(sp.Skeleton).setAnimation(1,"act",false);
                                if(this.attackTime == 0){
                                    //@ts-ignore
                                    this.attackTime = dragonHit.getComponent(sp.Skeleton)._skeleton.data.animations[0].duration;
                                }
                            })
                        }else{
                            childNode.active = false;
                        }
                    })
                    cc.tween(this)
                        .delay(0.8)
                        .call(()=>{
                            this.sendDataEvent();
                        })
                        .delay(this.attackTime - 0.8)
                        .call(()=>{
                            this.holyDragonHit.active = false;
                            // cc.log("=》》》" + ((new Date().getTime()) - this.startTime)/1000);
                            this.shwoDragonHeadAttack();
                        })
                        .start()
                })
                .start()
        },()=>{});
    }

    /**显示攻击次数 */
    showFortuneCatAttackNum(num:number,isFrist:boolean = false){
        let anima = ()=>{
            if(isFrist){
                this.fortuneCatAttackNum.scale = 0;
                cc.tween(this.fortuneCatAttackNum)
                    .to( 0.3 , { scale : 1 } )
                    .start();
            }else{
                this.fortuneCatAttackNum.scale = 1;
                cc.tween(this.fortuneCatAttackNum)
                    .to( 0.08 , { scale : 2 } )
                    //   .delay(0.2)
                    .to( 0.3 , { scale : 1 } )
                    .start();
            }
            
        }

        if(this.fortuneCatAttackNum){
            this.fortuneCatAttackNum.getComponent(cc.Label).string = "x" + num;
            anima();
        }else{
            window["AssetsUtil"].loadBundleFont("FishBundle", RES_PATH.FONT_FORTUNECAT, function(asset: cc.Font){
                if (cc.isValid(this)) {
                    this.fortuneCatAttackNum = new cc.Node();
                    this.addChild(this.fortuneCatAttackNum);
                    this.fortuneCatAttackNum.setPosition(cc.v2(780,580));
                    this.fortuneCatAttackNum.addComponent(cc.Label);

                    let label = this.fortuneCatAttackNum.getComponent(cc.Label);
                    label.lineHeight = 100;
                    label.spacingX = -20;
                    label.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
                    label.verticalAlign = cc.Label.VerticalAlign.TOP;
                    label.fontSize = 1;
                    label.font = asset;
                    this.fortuneCatAttackNum.getComponent(cc.Label).string = "x" + num;
                    anima();
                }
            }.bind(this));
        }
    }

    sendDataEvent(fishList?:any){
        let fishIdList = fishList;
        let playerIdL = [];
        let player = GameScene.getInstance().getPlayerByUid(this.player.getPlayId());

        if(GameData.getIsBigFight() && !fishList){
            playerIdL = BigFightMgr.getInstance().checkIntersection(this.player,GameDefine.HitRangeType.SCREEN,null,null);
        }

        if((player.getIsPlayerSelf() || (player.getAsRobot() && AIPlayerManager.getInstance().controlPower)) && !fishList){
            let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId)
            let range = skillFishInfo.rangeParameter[0].match(/\[(\S*)\]/)[1] //[-1,300];[-1,500]2;2
            let rangeType = skillFishInfo.rangeType[0]

            fishIdList = SkillFishManager.getInstance().getFishByRange(null,range,rangeType);
        }else{
            playerIdL = [];
        }

        let hitFishObj = {
            playerId: this.player.getPlayId(),
            attackNum: this.skillFish.curAttackNum,
            id: this.skillFish.id,
            fishId: fishIdList,
            hitPlayerId:playerIdL
        }
        // console.log("测试点 远古圣龙 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }
}
