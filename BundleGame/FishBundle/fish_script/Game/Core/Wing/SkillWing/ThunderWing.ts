import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData, { IWingSkillConf } from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { IFishDeadNotice, IKillFish, ISkillWing, IWingSkillInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import CoinManager, { ECoinType } from "../../../Notice/CoinTips/CoinManager";
import { BatteryInfoManager } from "../../Battery/BatteryInfoManager";
import { BatteryManager } from "../../Battery/BatteryManager";
import CommonBattery from "../../Battery/NormalBattery/CommonBattery";
import BigFightMgr from "../../BigFight/BigFightMgr";
import { NormalFishManager } from "../../Fish/NormalFishManager";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import SkillWingMgr, { IAttackFish } from "../SkillWingMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class ThunderWing extends cc.Node implements ISkillWing {
    player:Player = null;
    /**服务器翅膀数据 */
    wingSkillInfo:IWingSkillInfo = null;
    /**翅膀配置 */
    wingSkillConf:IWingSkillConf = null;

    recovery:boolean = null;

    attackFish:Map<number,IAttackFish> = new Map<number,IAttackFish>();
    /**单次攻击次数 */
    attackIdx:number = 0;
    /**暴击文字 */
    hitText:cc.Node = null;
    /**释放技能特效 */
    startNode:cc.Node = null;
    /**当前攻击次数显示 */
    attackNumNode:cc.Node = null;
    /**闪电特效 */
    thunderSpine:cc.Node = null;
    /**闪电池 */
    thunderSpineL:cc.Node[] = [];
    /**攻击坐标 */
    regionArray:cc.Vec2[][] = [];
    /**攻击开始前等待时间 */
    delayTime:number = 0;

    effect1:cc.Node = null;
    effect2:cc.Node = null;
    effect3:cc.Node = null;
    effect4:cc.Node = null;

    init(player:Player,data:IWingSkillInfo,recovery:boolean): void {
        this.player = player;
        this.wingSkillInfo = data;
        this.recovery = recovery;
        this.delayTime = 0.5;
        this.wingSkillConf = GlobalCsvData.getInstance().getWingSkillConfById(data.wingId);

        let regionS = this.wingSkillInfo.regionArray.split(";");
        let regionIdx = 0;
        for (let x = 0; x < this.wingSkillInfo.regionNum.length; x++) {
            this.regionArray[x] = [];
            for (let index = 0; index < this.wingSkillInfo.regionNum[x]; index++) {
                let pos = regionS[regionIdx].split(",");
                this.regionArray[x].push(new cc.Vec2(Number(pos[0]) + 780,Number(pos[1]) + 360));
                regionIdx++;
            }
        }

        if(!recovery){
            this.wingSkillInfo.curAttackNum++;
        }
        this.startUseSkill();

        this.initEffect();
    }

    initEffect(){
        if(!this.player.getIsPlayerSelf()) return;

        this.loadSpine("wing_203402_effect").then((nodeSpine)=>{
            if(!cc.isValid(this)) return;
            
            this.effect1 = nodeSpine.node;
            this.effect1.active = true;

            for (let index = 2; index <= 4; index++) {
                this["effect" + index] = cc.instantiate(this.effect1);
                this.addChild(this["effect" + index]);
            }
            let winSize = cc.view.getDesignResolutionSize();
            let viewSize = cc.view.getVisibleSize();

            this.effect1.setPosition(780,-10);
            this.effect2.setPosition(780,685);
            this.effect3.setPosition(winSize.width/2 - viewSize.width/2 - 10,360);
            this.effect4.setPosition(winSize.width/2 + viewSize.width/2 + 10,360);
            this.effect3.angle = -90
            this.effect4.angle = 90;

            let effectSpine1 = this.effect1.getComponent(sp.Skeleton);
            let effectSpine2 = this.effect2.getComponent(sp.Skeleton);
            let effectSpine3 = this.effect3.getComponent(sp.Skeleton);
            let effectSpine4 = this.effect4.getComponent(sp.Skeleton);

            effectSpine1.setAnimation(0,"cx",false);
            effectSpine2.setAnimation(0,"cx",false);
            effectSpine3.setAnimation(0,"cx",false);
            effectSpine4.setAnimation(0,"cx",false);
            effectSpine1.setCompleteListener((trackEntry) => {
                let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                if(animationName == "cx"){
                    effectSpine1.setAnimation(0,"loop",true);
                    effectSpine2.setAnimation(0,"loop",true);
                    effectSpine3.setAnimation(0,"loop",true);
                    effectSpine4.setAnimation(0,"loop",true);
                }else if(animationName == "xs"){
                    SkillWingMgr.getInstance().delKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId);
                }
            })
        })
    }

    recoveryInit(){
        if(SkillWingMgr.getInstance().getKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId)){
            SkillWingMgr.getInstance().delKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId);
            return;
        }

        if(this.wingSkillInfo.curAttackNum >= this.wingSkillInfo.totalAttackNum){
            this.hitDataEvent(null,++this.wingSkillInfo.totalAttackNum);
            SkillWingMgr.getInstance().delKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId);
            return;
        }

        let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.wingSkillInfo.beginTime)/1000;
        let tatolInterval = 0.1;
        if(this.wingSkillInfo.curAttackNum == 0){
            this.wingSkillInfo.curAttackNum++;
        }

        let lasttime = 0;

        for (let index = 0; index < this.wingSkillInfo.curAttackNum; index++) {
            for (let y = 0; y < this.regionArray[index].length; y++) {
                let _time = 0.2 - y * 0.05;
                if(_time < 0){
                    _time = 0.05;
                }
                tatolInterval += _time;
            }
            //@ts-ignore
            tatolInterval += this.thunderSpine.getComponent(sp.Skeleton)._skeleton.data.animations[0].duration + 0.8 + 0.5;
            lasttime = tatolInterval;
        }

        this.delayTime = deliver - tatolInterval;
        if(this.delayTime < 0){//说明当前阶段没有完
            this.delayTime = -this.delayTime;
            this.wingSkillInfo.curAttackNum++;
        }else{
            for (let index = 0; index < this.wingSkillInfo.totalAttackNum - this.wingSkillInfo.curAttackNum; index++) {
                if(this.regionArray[this.wingSkillInfo.curAttackNum]){
                    let interval = 0;
                    for (let y = 0; y < this.regionArray[this.wingSkillInfo.curAttackNum].length; y++) {
                        let _time = 0.2 - y * 0.05;
                        if(_time < 0){
                            _time = 0.05;
                        }
                        interval += _time;
                    }
                    //@ts-ignore
                    interval += this.thunderSpine.getComponent(sp.Skeleton)._skeleton.data.animations[0].duration + 0.8+ 0.5;
                    this.delayTime -= interval;
                    this.wingSkillInfo.curAttackNum++;
                    if(this.delayTime < 0){
                        this.delayTime = -this.delayTime;
                        break;
                    }
                }
            }

            this.wingSkillInfo.curAttackNum++;
            this.delayTime += 0.5;
        }
    }

    startUseSkill(){
        let battery:CommonBattery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(this.player.getBatteryPosId());
        let pos = this.parent.convertToNodeSpaceAR(battery.getUseSkillWingPos());
        this.startNode = new cc.Node();
        this.startNode.active = false;
        let startSpine = this.startNode.addComponent(sp.Skeleton);
        BatteryManager.getInstance().node.addChild(this.startNode,20);
        if(!this.recovery){
            startSpine.premultipliedAlpha = false;   
            this.startNode.setPosition(pos);
        }else{
            this.startNode.removeFromParent();
        }

        let textP = "/room_txt_ltbj01";
        if(!this.player.getIsPlayerSelf()){
            textP = "/room_txt_ltbj02";
        }
        this.hitText = new cc.Node();
        this.hitText.active = false;
        this.addChild(this.hitText);
        let hitS = this.hitText.addComponent(cc.Sprite);
        i18nMgr._getSprite(RES_PATH.SKILL_WING_HIT_TEXT + this.wingSkillInfo.wingId + textP,(res)=>{
            if(res){
                if(!cc.isValid(this)){
                    return;
                }
                hitS.spriteFrame = res;
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.SERIAL_BOMB_FONT, function(prefab: cc.Prefab){
                    if(!cc.isValid(this)){
                        return;
                    }
                    this.attackNumNode = cc.instantiate(prefab)
                    this.attackNumNode.active = false;
                    let pos = BatteryManager.getInstance().batteryPosArray[this.player.getBatteryPosId()];
                    this.attackNumNode.setPosition(pos.x,pos.y + 100);
                    BatteryManager.getInstance().node.addChild(this.attackNumNode,21);
    
                    this.loadSpine("effect_203402_skills1").then((nodeSpine)=>{
                        this.thunderSpine = nodeSpine.node;
                        this.thunderSpineL.push(this.thunderSpine);
                        SkillWingMgr.getInstance().loadSpine(this.startNode,RES_PATH.SKILL_WING_SPINE + this.wingSkillInfo.wingId + "/effect_jncb_203402").then(()=>{
                            if(this.recovery){
                                this.recoveryInit();
                            }
                            this.playAttackAnima();
                        },()=>{
                            
                        });
                    });
                }.bind(this));
            }
        })
    }
    
    loadSpine(path:string):Promise<sp.Skeleton>{ //BOMB_CRAB_SPIN
        return new Promise((resolve)=>{
            let node = new cc.Node();
            let nodeSpine = node.addComponent(sp.Skeleton);
            this.addChild(node);
            nodeSpine.premultipliedAlpha = false;
            node.active = false;
            SkillWingMgr.getInstance().loadSpine(node,RES_PATH.SKILL_WING_SPINE + this.wingSkillInfo.wingId + "/" + path).then(()=>{
                resolve(nodeSpine);
            },()=>{
            });
        })
    }

    startAttack(){
        let time = 0.2;
        let attackIdx = 0;
        let curAttackNum = this.wingSkillInfo.curAttackNum;

        let attack = ()=>{
            if(!cc.isValid(this)) return;

            let _time = time - attackIdx * 0.05;
            if(_time < 0){
                _time = 0.05;
            }

            cc.tween(this)
                .delay(_time)
                .call(()=>{
                    let idx = attackIdx;
                    if(idx >= this.regionArray[curAttackNum - 1].length){
                        cc.director.getScheduler().unscheduleAllForTarget(this);
                        return;
                    }
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_leiting_leiji + (idx + 1 > 4 ? 4 : idx + 1),false);

                    let thunderNode = this.getThunderSpine();
                    thunderNode.scale = 0.8 + 0.4 * Math.random();
                    thunderNode.setPosition(this.regionArray[curAttackNum - 1][idx]);
                
                    thunderNode.active = true;
                    let skeleton = thunderNode.getComponent(sp.Skeleton);
                    let animaName = "animation" + MathUtil.GetRandomNum(1,3);
                    skeleton.setAnimation(0,animaName,false);
                    skeleton.setCompleteListener((trackEntry) => {
                        let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                        if(animationName == animaName){
                            if(this.thunderSpineL.length > 12){
                                thunderNode.removeFromParent();
                            }else{
                                this.thunderSpineL.push(thunderNode);
                                thunderNode.active = false;
                            }

                            if(idx == this.regionArray[curAttackNum - 1].length - 1){
                                this.wingSkillInfo.curAttackNum++;
                                this.playAttackAnima();
                            }
                        }
                    });

                    cc.tween(thunderNode)
                        .delay(0.2)
                        .call(()=>{
                            this.hitDataEvent(this.regionArray[curAttackNum - 1][idx],curAttackNum);
                        })
                        .start();
                    attackIdx++;
                    attack();
                })
                .start();
        }

        attack();
    }

    playAttackAnima(){
        if(this.wingSkillInfo.curAttackNum >= this.wingSkillInfo.totalAttackNum){//最后一次为结束攻击
            this.hitDataEvent(null,++this.wingSkillInfo.totalAttackNum);
            this.attackNumNode.scale = 1.5;
            this.attackNumNode.stopAllActions();
            cc.tween(this.attackNumNode)
                .to( 0.2 , { scale : 0 })
                .delay(0.5)
                .call(()=>{
                    if(this.player.getIsPlayerSelf()){
                        this.effect1.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                        this.effect2.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                        this.effect3.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                        this.effect4.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                    }else{
                        SkillWingMgr.getInstance().delKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId);
                    }
                })
                .start();
            return ;
        }

        let battery:CommonBattery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(this.player.getBatteryPosId());
        cc.tween(this)
            .delay(this.delayTime)
            .call(()=>{
                if(!cc.isValid(this)||!cc.isValid(this.startNode)) return;
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_leiting_jineng,false);
                
                this.startNode.active = true;
                this.startNode.getComponent(sp.Skeleton).setAnimation(0,"animation",false);
                this.startNode.getComponent(sp.Skeleton).setCompleteListener(()=>{
                    this.startNode.removeFromParent();
                })
                battery.useWingSkill();
            })
            .delay(0.8)
            .call(()=>{
                if(!cc.isValid(this)) return;
                if(this.recovery){
                    this.delayTime = 0.5;
                    this.recovery = false;
                }

                this.startAttack();
            })
            .start();

        
        if(this.wingSkillInfo.curAttackNum == 1||this.recovery){
            cc.tween(this.attackNumNode)
                .delay(this.delayTime)
                .call(()=>{
                    this.attackNumNode.active = true;
                    let num = this.attackNumNode.getChildByName("num");
                    num.getComponent(cc.Label).string = this.wingSkillInfo.curAttackNum.toString();
                    if(this.wingSkillInfo.curAttackNum == 4){
                        num.setPosition(-1.8,3);
                    }else{
                        num.setPosition(0,3);
                    }
                    this.attackNumNode.scale = 1.5;
                })
                .to( 0.1 , { scale : 2 })
                .to( 0.3 , { scale : 0.6 })
                .call(()=>{
                    cc.tween(this.attackNumNode)
                        .repeatForever(
                            cc.tween()
                                .to( 0.5 , { scale : 1 })
                                .to( 0.5 , { scale : 0.6 })
                            )
                        .start();
                })
                .start();
            return ;
        }
        
        
        let attackNumNode = cc.instantiate(this.attackNumNode);
        this.attackNumNode.parent.addChild(attackNumNode,22);
        attackNumNode.opacity = 0;
        cc.tween(attackNumNode)
            .delay(this.delayTime)
            .call(()=>{
                if(!cc.isValid(this)) return;

                attackNumNode.opacity = 255;
                this.attackNumNode.active = true;

                let num = this.attackNumNode.getChildByName("num");
                let cloneNum = attackNumNode.getChildByName("num");
                cloneNum.getComponent(cc.Label).string = num.getComponent(cc.Label).string = this.wingSkillInfo.curAttackNum.toString();
                if(this.wingSkillInfo.curAttackNum == 4){
                    num.setPosition(-1.8,3);
                    cloneNum.setPosition(-1.8,3);
                }else{
                    num.setPosition(0,3);
                    cloneNum.setPosition(0,3);
                }
            })
            .parallel(
                cc.tween().to( 0.3 , { scale : 3 } ),
                cc.tween().to( 0.3 , { opacity : 0 } )
            )
            .call(()=>{
                attackNumNode.removeFromParent();
            })
            .start();
    }

    getThunderSpine():cc.Node{
        if(this.thunderSpineL.length > 0){
            return this.thunderSpineL.pop();
        }else{
            let node = cc.instantiate(this.thunderSpine);
            this.addChild(node);
            return node;
        }
    }

    hitDataEvent(pos:cc.Vec2,curAttackNum:number){
        if(SkillWingMgr.getInstance().getKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId)&&!this.player.getIsPlayerSelf()){
            SkillWingMgr.getInstance().delKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId);
            return;
        }
        let fishId = null;
        let hitPlayerId = [];
        let range = this.wingSkillConf.rangeParameter[0].match(/\[(\S*)\]/)[1]; //[-1,300];[-1,500]2;2
        let rangeType = this.wingSkillConf.rangeType;

        if(GameData.getIsBigFight()&&pos){
            hitPlayerId = BigFightMgr.getInstance().checkIntersection(this.player,GameDefine.HitRangeType.CIRCLE,cc.v3(pos),Number(range));
        }

        if(this.player.getIsPlayerSelf()){
            fishId = SkillWingMgr.getInstance().getFishByRange(cc.v3(pos),Number(range),rangeType).fishIdList;
        }else{
            hitPlayerId = [];
        }
        
        SkillWingMgr.getInstance().hitDataEvent({playerId:this.player.getPlayId(),attackNum:curAttackNum,fishId:fishId,hitPlayerId:hitPlayerId});
    }

    show(data:IAttackFish): void {
        
    }

    hit(data:IFishDeadNotice){
        for (let index = 0; index < data.bonusInfo.length; index++) {
            let fishInfo = data.bonusInfo[index];
            if(fishInfo.multi > 1){
                let pos = null;
                if(fishInfo.type == 1){
                    let player = GameScene.getInstance().getPlayerByUid(fishInfo.id);
                    let hitPlayer = GameScene.getInstance().getPlayerByUid(data.playerId);
                    if(!player||!hitPlayer) break;
                    pos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
                    let destPos = BatteryManager.getInstance().batteryPosArray[hitPlayer.getBatteryPosId()];

                    BigFightMgr.getInstance().showBatteryAttack([fishInfo.id]);

                    /**显示获取金币*/
                    let showCoinData = <IKillFish>{
                        player: player,
                        fishId: fishInfo.id,
                        fishGameId: fishInfo.id,
                        srcPos: pos,
                        destPos: cc.v3(destPos),
                        bonus: fishInfo.bonus,
                        great: fishInfo.great,
                        weaponType : data.weaponType,
                        multi : fishInfo.multi,
                        type : fishInfo.type
                    };
                    CoinManager.getInstance().showCoinAnima(showCoinData,()=>{
                        BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(fishInfo.bonus));
                    },hitPlayer.getIsPlayerSelf() ? ECoinType.GOLD_COIN : ECoinType.SILVER_COIN)
                }else{
                    pos = NormalFishManager.getInstance().getFishByOrdinal(fishInfo.id)?.node.position;
                }
                if(pos){
                    let node = this.hitText;
                    if(this.hitText.active){
                        node = cc.instantiate(this.hitText);
                        this.addChild(node);
                    }

                    node.setPosition(pos.x , pos.y + 30);
                    node.active = true;
                    node.opacity = 255;
                    node.scaleX = 5;
                    node.scaleY = 0.7;
                    cc.tween(node)
                        .to( 0.1 , { scale : 1 } )
                        .delay(1)
                        .parallel(
                            cc.tween().to( 0.3 , { y : node.y + 30 } ),
                            cc.tween().to( 0.1 , { opacity : 0 })
                        )
                        .call(()=>{
                            if(node != this.hitText){
                                node.removeFromParent();
                            }
                        })
                        .start();
                }
            }
        }
    }

    clear(): void {
        this.startNode?.removeFromParent();
        this.attackNumNode?.removeFromParent();
        cc.director.getScheduler().unscheduleAllForTarget(this);
    }
}
