import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import PoolManager from "../../../../Manager/PoolManager";
import GameDefine from "../../../Define/GameDefine";
import { IFishDeadNotice, IFishSkillFishInfo, IKillFish } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import { MapManager } from "../../../Map/MapManager";
import ShakeAction from "../../../Map/ShakeAction";
import CoinManager, { ECoinType } from "../../../Notice/CoinTips/CoinManager";
import CoinNum from "../../../Notice/CoinTips/CoinNum";
import JieSuanBanner from "../../../Notice/JiesuanTips/JieSuanBanner";
import JiesuanManager from "../../../Notice/JiesuanTips/JiesuanManager";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass} = cc._decorator;

const LEFTPOS = cc.v2(400,360);
const RIGHTPOS = cc.v2(1160,360);

const SPEED = 15;

@ccclass
export default class AbyssDemons extends SkillFishBase {
    skillFish:IFishSkillFishInfo = null;
    player: Player = null;
    abyssDemons:cc.Node = new cc.Node();
    abyssDemonsAttack:cc.Node = null;
    /**true 左到右 false 右到左 */
    direction:boolean = true;
    isFrist:boolean = true;
    tweenIndex_1:cc.Tween = null;

    fishDeadInfo:IFishDeadNotice = null
    fishMap:any[] = [];
    playerIdL:number[] = [];

    init(data:any,recovery:boolean){
        //隐藏灯光遮罩
        GameScene.getInstance().hideMaskLight();

        this.skillFish = data.skillFish;
        this.player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!recovery){
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_shenyuantumo_siwang,true);
            this.setLeaveFish();
        }else{
            // GameScene.getInstance().hideMaskLight();
            GameScene.getInstance().showMaskLight(null,true);
            this.loadAttackAnima().then(()=>{
                this.abyssDemons.active = false;
                let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
                if(!fish){
                    return;
                }

                if(fish.node.angle%180 == 0){
                    if((fish.node.angle/180)%2 == 0){
                        this.direction = true;
                    }else{
                        this.direction = false;
                    }
                }else{
                    this.direction = fish.node.angle%180 < 90;
                }

                // if(fish.node.angle%180 == 0){
                //     this.direction = false;
                // }else{
                //     this.direction = fish.node.angle%180 > 90;
                // }
                
                NormalFishManager.getInstance().diedFishByOrdinal(fish, this.player, false);

                let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFish.deadTime)/1000;
                this.skillFish.curAttackNum = Math.ceil((deliver - 3)/(0.3 + 3.66)) //3.66动画时长
                if(this.skillFish.curAttackNum < 0){
                    this.skillFish.curAttackNum = 0;
                }
                this.direction = this.skillFish.curAttackNum % 2 == 0 ? !this.direction : this.direction;

                if(this.skillFish.curAttackNum > this.skillFish.totalAttackNum){
                    // console.log("重连深渊屠魔攻击结束");
                    SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.ABYSS_DEMONS,this.skillFish.id);
                    let resId = GlobalCsvData.getInstance().getFishInfoById(MapManager.getInstance().getCurMapInfo().stageFishId)?.resId;
                    if(resId !== GameDefine.FISHID.ABUSS_DEMONS){
                        GameScene.getInstance().hideMaskLight();
                    }
                    this.sendDataEvent([]);
                }
                // console.log("重连深渊屠魔攻击 === > " + this.skillFish.curAttackNum + "===>" + this.direction);
                cc.director.getScheduler().enableForTarget(this);
                cc.director.getScheduler().schedule(()=>{
                    cc.director.getScheduler().unscheduleAllForTarget(this);
                    this.abyssDemons.active = true;
                    this.showAttackAnima();

                },this,(0.3 + 3.66) - (deliver - 3)%(0.3 + 3.66));
            });
        }
    }
    /**深渊屠魔快速离场 */
    setLeaveFish(){
        let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
        if(fish.node.angle%180 == 0){
            if((fish.node.angle/180)%2 == 0){
                this.direction = true;
            }else{
                this.direction = false;
            }
        }else{
            this.direction = fish.node.angle%180 < 90;
        }
      
        let spineSwim = fish.getSpineSwim();
        if(spineSwim){
            spineSwim.setAnimation(0, "dead", false);
            if(fish.getSpineShadow()){
                fish.getSpineShadow().setAnimation(0, "dead", false);
            }
            //播放爆炸特效
            NormalFishManager.getInstance().playFishBombAni(fish);
            spineSwim.setCompleteListener((trackEntry) => {
                let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                if(animationName == "dead" && this.isFrist){
                    //快速离场
                    this.isFrist  = false;
                    fish.isRun = true;
                    spineSwim.setMix("dead","act",0.2);
                    spineSwim.setAnimation(0, "act", true);
                    spineSwim.timeScale = 6;
                    fish.setLeaveFish(SPEED);
                }
            });
        }
        
        let time = 3

        cc.director.getScheduler().enableForTarget(this);
        cc.director.getScheduler().schedule(()=>{
            cc.director.getScheduler().unscheduleAllForTarget(this);
            this.loadAttackAnima().then(()=>{
                this.abyssDemons.active = false;
                //正式播放攻击动画
                this.showAttackAnima();
            });
            this.loadAttackEffect();
        },this,time);
    }

    /** 深渊屠魔动画 */
    loadAttackAnima():Promise<cc.Node>{//attack
        return new Promise<cc.Node>((resolve, reject) => {
            this.abyssDemons.addComponent(sp.Skeleton);
            this.addChild(this.abyssDemons);
            this.abyssDemons.setPosition(780,360)
            this.abyssDemons.getComponent(sp.Skeleton).premultipliedAlpha = false;
            SkillFishManager.getInstance().loadSpine(this.abyssDemons,RES_PATH.ABYSS_DEMONS_SPINE).then(()=>{
                if(cc.isValid(this)){
                    resolve(this.abyssDemons);
                }
            },()=>{
                // console.log("深渊屠魔动画加载失败");
                reject(null);
            })
        })
    }

    /**深渊屠魔攻击特效 */
    loadAttackEffect():Promise<cc.Node>{//attack
        if(cc.isValid(this.abyssDemonsAttack)){
            return Promise.resolve(this.abyssDemonsAttack);
        }
        return new Promise<cc.Node>((resolve, reject) => {
            this.abyssDemonsAttack = new cc.Node();
            this.abyssDemonsAttack.active = false;
            this.abyssDemonsAttack.addComponent(sp.Skeleton);
            this.addChild(this.abyssDemonsAttack);
            this.abyssDemonsAttack.getComponent(sp.Skeleton).premultipliedAlpha = false;
            SkillFishManager.getInstance().loadSpine(this.abyssDemonsAttack,RES_PATH.ABYSSDEMONS_ATTACK_SPINE).then(()=>{
                if(cc.isValid(this)){
                    this.abyssDemonsAttack.active = false;
                    resolve(this.abyssDemonsAttack);
                }else{
                    this.abyssDemonsAttack?.destroy();
                    reject(null);
                }
            },()=>{
                // console.log("深渊屠魔攻击特效加载失败");
                reject(null);
            })
        })
    }


    showAttackAnima(){
        this.skillFish.curAttackNum += 1;
        if(this.skillFish.curAttackNum > this.skillFish.totalAttackNum){
            // console.log("深渊屠魔攻击结束");
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.ABYSS_DEMONS,this.skillFish.id);
            let resId = GlobalCsvData.getInstance().getFishInfoById(MapManager.getInstance().getCurMapInfo().stageFishId)?.resId;
            if(resId !== GameDefine.FISHID.ABUSS_DEMONS){
                GameScene.getInstance().hideMaskLight();
            }
            this.sendDataEvent([]);
            return;
        } 
        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE, {playerId:this.player.getPlayId()});

        this.sendDataEvent();
        //0.3秒后播放攻击动画
        cc.director.getScheduler().schedule(()=>{
            this.swimToLigh();
            cc.director.getScheduler().unscheduleAllForTarget(this);
            this.abyssDemons.active = true;
            if(this.direction){
                this.abyssDemons.angle = 180;
            }else{
                this.abyssDemons.angle = 0;
            }
            //播放震屏
            this.tweenIndex_1?.stop();
            this.tweenIndex_1 = MapManager.getInstance().node.getComponent(ShakeAction).startShake1(0);
            //播放攻击动画
            this.abyssDemons.getComponent(sp.Skeleton).setAnimation(1,"attack",false);
            this.abyssDemons.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                if(animationName == "attack"){
                    this.direction = !this.direction;
                    this.showAttackAnima();
                }
            });
            this.abyssDemons.getComponent(sp.Skeleton).setEventListener((trackIndex, event) => {
                this.loadAttackEffect().then(()=>{
                    if(!cc.isValid(this)){
                        return;
                    }
                    this.setMaskOpacity();
                    this.tweenIndex_1?.stop();
                    let pos:cc.Vec2 = new cc.Vec2(RIGHTPOS.x,RIGHTPOS.y);
                    if(this.direction){
                        pos = new cc.Vec2(LEFTPOS.x,LEFTPOS.y);
                    }
                    //深渊屠魔咬合动画
                    this.abyssDemonsAttack.active = true;
                    this.abyssDemonsAttack.setPosition(pos);
                    this.abyssDemonsAttack.getComponent(sp.Skeleton).setAnimation(1,"animation",false);
                    this.abyssDemonsAttack.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                        this.abyssDemonsAttack.active = false;
                    });

                    BigFightMgr.getInstance().showBatteryAttack(this.playerIdL);
                    this.showGoldNum(this.fishDeadInfo);
                    this.killFish();
                })
            });
            this.showMaskLight();
        },this,0.3);
    }

    /**灯 */
    showMaskLight(){
        let posX = this.direction ? 0 : cc.view.getDesignResolutionSize().width;
        let endPosX = this.direction ? 400 : 1160;

        let obj = {a:posX}
        cc.tween(obj)
            .to(1, { a : endPosX } ,{progress : (start, end, current, t) => {
                let val =  Number.parseInt((start + (end - start) * t) + "");
                if(!GameScene.getInstance() || !cc.isValid(GameScene.getInstance().node)) return;
                GameScene.getInstance().showMaskLight(cc.v2(val,360));
                }})
            .start();
    }

    /**灯 */
    setMaskOpacity(){
        GameScene.getInstance().showMaskLight();
        let obj = {a:170}
        cc.tween(obj)
            .to(0.3, { a : 0 } ,{progress : (start, end, current, t) => {
                let val =  Number.parseInt((start + (end - start) * t) + "");
                if(!GameScene.getInstance() || !cc.isValid(GameScene.getInstance().node)) return;
                GameScene.getInstance().setMaskOpacity(val);
                }})
            .call(()=>{
                if(!GameScene.getInstance() || !cc.isValid(GameScene.getInstance().node)) return;
                GameScene.getInstance().hideMaskLight();
            })
            .start();
    }
    //鱼游向深渊屠魔的灯
    show(data:IFishDeadNotice){
        super.show(data);
        this.fishDeadInfo = data;
    }   

    swimToLigh(){
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_shenyuantumo_xiyu,true);
        if(!this.fishDeadInfo||this.fishDeadInfo.bonusInfo.length <= 0){
            return;
        }
        let pos:cc.Vec2 = new cc.Vec2(RIGHTPOS.x,RIGHTPOS.y);
        if(this.direction){
            pos = new cc.Vec2(LEFTPOS.x,LEFTPOS.y);
        }
        cc.tween(this)
            .delay(3)
            .call(()=>{
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_shenyuantumo_tunshi,true);
            })
            .start();

        for (let index = 0; index < this.fishDeadInfo.bonusInfo.length; index++) {
            let info = this.fishDeadInfo.bonusInfo[index];
            let fish = NormalFishManager.getInstance().getFishByOrdinal(info.id);
            if (fish && cc.isValid(fish.node)) {
                fish.setFishPseudoDead(true,this.skillFish.deadTime);
                this.fishMap.push(fish);
                let dis = 0.7 + 0.3 * Math.random();
                
                let vector_3 = pos.sub(fish.node.position).mul(dis);
                let endPos = vector_3.add(fish.node.position);
                fish.node.angle = -(pos.sub(fish.node.position).signAngle(cc.v2(1.0)) * 180 / Math.PI - 180);
                if(fish.getSpineSwim()){
                    fish.getSpineSwim().timeScale = 6;
                }
                if(fish.getSpineShadow()){
                    fish.getSpineShadow().timeScale = 6;
                }
                cc.tween(fish.node as cc.Node)
                    .to(3.3  , { position : cc.v3(endPos)})
                    .start();
            }
        }
    }

    killFish(){
        this.fishMap.forEach(fish => {
            if(cc.isValid(fish.node)){
                fish.playDeathAnimation();
            }
        });
    }
    //金币文字动画
    showGoldNum(fishDeadInfo:IFishDeadNotice){
        if(!fishDeadInfo||fishDeadInfo.bonusInfo.length <= 0){
            return;
        }
        let pos:cc.Vec2 = new cc.Vec2(RIGHTPOS.x,RIGHTPOS.y);
        pos.x -= 130;
        if(this.direction){
            pos = new cc.Vec2(LEFTPOS.x,LEFTPOS.y);
            pos.x += 130;
        }

        let jieSuan = JiesuanManager.getInstance().getRibbonBySkillFish(this.skillFish.id);
        let jieSuanPos:cc.Vec3 = new cc.Vec3(780,180);
        if (cc.isValid(jieSuan)) {
            let bannerComp = jieSuan.getComponent(JieSuanBanner);
            jieSuanPos = jieSuan.convertToWorldSpaceAR(bannerComp.money.node.position);
        }

        for (let index = 0; index < fishDeadInfo.bonusInfo.length; index++) {
            let bonus = fishDeadInfo.bonusInfo[index].bonus;
            if(fishDeadInfo.bonusInfo[index].type == 0){
                let data:IKillFish = {} as IKillFish;
                data.player = GameScene.getInstance().getPlayerByUid(fishDeadInfo.playerId);
                CoinManager.getInstance().addCoinNumAnima(data).then((node:cc.Node)=>{
                    let coinNumCom = node.getComponent(CoinNum)
                    coinNumCom.initAbyssDemonsInfo(ECoinType.GOLD_COIN,cc.v3(pos),bonus)
                    coinNumCom.showAbyssDemonsJumpAni(pos,jieSuanPos,()=>{
                        PoolManager.getInstance().putNode(node);
                        if(index == 0){
                            JiesuanManager.getInstance().showRibbon(fishDeadInfo,false);
                        }
                    })
                });
            }else{
                JiesuanManager.getInstance().showRibbon(fishDeadInfo);
            }
        }
        this.fishDeadInfo = null;
    }

    sendDataEvent(fishIdList:number[] = null){
        let _fishIdList = fishIdList || [];
        this.playerIdL = [];

        if(GameData.getIsBigFight() && !fishIdList){
            this.playerIdL = BigFightMgr.getInstance().checkIntersection(this.player,GameDefine.HitRangeType.SCREEN,null,null,false);
        }

        if((this.player.getIsPlayerSelf() || (this.player.getAsRobot() && AIPlayerManager.getInstance().controlPower)) && !fishIdList){
            let fishMap = NormalFishManager.getInstance().getFishMap();
            for (let key in fishMap) {
                let fish = fishMap[key];
                if (fish.getFishIsLive()) {
                    if (fish.getCalculationLockPos()) {
                        _fishIdList.push(fish.getFishOrdinal());
                    }
                }
            }
        }else{
            this.playerIdL = [];
        }
            
        let hitFishObj = {
            playerId: this.player.getPlayId(),
            attackNum: this.skillFish.curAttackNum,
            id: this.skillFish.id,
            fishId: _fishIdList,
            hitPlayerId:this.playerIdL
        }
        // console.log("测试点 sendDataEvent");
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }

    clear(){
        this.tweenIndex_1?.stop();
        cc.director.getScheduler().unscheduleAllForTarget(this);
    }
}
