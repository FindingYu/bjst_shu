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
export default class FrostWing extends cc.Node implements ISkillWing {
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
    /**龙卷风特效 */
    tornadoSpine:cc.Node = null;
    /**受击特效 */
    attackSpine:cc.Node = null;
    /**受击池 */
    attackSpineL:cc.Node[] = [];
    /**攻击开始前等待时间 */
    delayTime:number = 0;

    effect1:cc.Node = null;

    init(player:Player,data:IWingSkillInfo,recovery:boolean): void {
        this.player = player;
        this.wingSkillInfo = data;
        this.recovery = recovery;
        this.delayTime = 0;
        this.wingSkillConf = GlobalCsvData.getInstance().getWingSkillConfById(data.wingId);

        this.startUseSkill();

        this.initEffect();
    }

    initEffect(){
        if(!this.player.getIsPlayerSelf()) return;

        this.loadSpine(RES_PATH.ICE_EFFECT_QP,false).then((nodeSpine)=>{
            if(!cc.isValid(this)) return;
            
            this.effect1 = nodeSpine.node;
            this.effect1.active = true;
            this.effect1.setPosition(780,360);

            let effectSpine1 = this.effect1.getComponent(sp.Skeleton);
            effectSpine1.setAnimation(0,"ice",false);
            effectSpine1.setCompleteListener((trackEntry) => {
                let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                if(animationName == "ice2"){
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

        let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.wingSkillInfo.beginTime)/1000;
        if(this.wingSkillInfo.curAttackNum < 1){
            this.wingSkillInfo.curAttackNum = 1;
        }

        //@ts-ignore
        let interval = this.tornadoSpine.getComponent(sp.Skeleton)._skeleton.data.animations[0].duration + 0.8;
        let tatolInterval = interval * this.wingSkillInfo.curAttackNum;

        this.delayTime = deliver - tatolInterval;
        if(this.delayTime < 0){//说明当前阶段没有完
            this.delayTime = -this.delayTime;
        }else{
            this.wingSkillInfo.curAttackNum += Math.ceil(this.delayTime/interval);
            this.delayTime = interval - this.delayTime%interval;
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

        let textP = "/room_txt_bybj01";
        if(!this.player.getIsPlayerSelf()){
            textP = "/room_txt_bybj02";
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

                    this.loadSpine("effect_203403_skills_sj").then((nodeSpine)=>{
                        this.attackSpine = nodeSpine.node;
                        this.attackSpineL.push(this.attackSpine);
                        this.loadSpine("effect_203403_skill").then((nodeSpine)=>{
                            this.tornadoSpine = nodeSpine.node;
                            
                            let batteryPos = this.player.getBatteryPosId();
                            if(batteryPos%2 == 0){
                                this.tornadoSpine.scaleX = -1;
                            }
                            if(batteryPos>1){
                                this.tornadoSpine.setPosition(pos.x,pos.y + 50);
                            }else{
                                this.tornadoSpine.setPosition(pos.x,pos.y - 50);
                            }
                            SkillWingMgr.getInstance().loadSpine(this.startNode,RES_PATH.SKILL_WING_SPINE + this.wingSkillInfo.wingId + "/effect_jncb_203403").then(()=>{
                                if(this.recovery){
                                    this.recoveryInit();
                                }
                                this.playAttackAnima();
                            },()=>{
                                
                            });
                        });
                    });
                }.bind(this));
            }
        })
    }
    
    loadSpine(path:string,isWing:boolean = true):Promise<sp.Skeleton>{ //BOMB_CRAB_SPIN
        let _path = RES_PATH.SKILL_WING_SPINE + this.wingSkillInfo.wingId + "/" + path
        if(!isWing){
            _path = path;
        }
        return new Promise((resolve)=>{
            let node = new cc.Node();
            let nodeSpine = node.addComponent(sp.Skeleton);
            this.addChild(node);
            nodeSpine.premultipliedAlpha = false;
            node.active = false;
            SkillWingMgr.getInstance().loadSpine(node,_path).then(()=>{
                resolve(nodeSpine);
            },()=>{
            });
        })
    }

    startAttack(){
        if(this.tornadoSpine.active) return;
        let curAttackNum = this.wingSkillInfo.curAttackNum;

        let animaName = "skill1";
        if(this.player.getBatteryPosId() > 1){
            animaName = "skill2";
        }

        let skeleton = this.tornadoSpine.getComponent(sp.Skeleton);
        skeleton.setAnimation(0,animaName,false);
        this.tornadoSpine.active = true;
        skeleton.setCompleteListener((trackEntry) => {
            let animationName = trackEntry.animation ? trackEntry.animation.name : "";
            if(animationName == animaName){
                this.tornadoSpine.active = false;
                this.playAttackAnima();
            }
        });

        let attackIdx = 0;
        let startHeight = 300;
        let startWight = 300;
        let startPos = this.tornadoSpine.position;
        let attack =()=>{
            if(!cc.isValid(this)||!this.tornadoSpine.active){
                cc.director.getScheduler().unscheduleAllForTarget(this);
                return;
            }

            let pos = null;
            let height = null;
            let wight = null;
            let batteryPos = this.player.getBatteryPosId();
            if(batteryPos%2 == 0){
                height += startHeight + attackIdx * 200;
                wight += startWight + attackIdx * 50;
                if(height > 720){
                    height = 720;
                }
                if(batteryPos > 1){
                    pos = new cc.Vec2(startPos.x + attackIdx * 250 + 50 + wight/2,720 - height/2);//100 : 每0.4秒运动250像素
                }else{
                    pos = new cc.Vec2(startPos.x + attackIdx * 250 + 50 + wight/2,0 + height/2);
                }
                this.hitDataEvent(pos,curAttackNum,height,wight);
            }else{
                height += startHeight + attackIdx * 200;
                wight += startWight + attackIdx * 50;
                if(height > 720){
                    height = 720;
                }
                if(batteryPos > 1){
                    pos = new cc.Vec2(startPos.x - attackIdx * 250 - 50 - wight/2,720 - height/2);
                }else{
                    pos = new cc.Vec2(startPos.x - attackIdx * 250 - 50 + wight/2,0 + height/2);
                }
                this.hitDataEvent(pos,curAttackNum,height,wight);
            }

            attackIdx++;
        }

        cc.tween(this.tornadoSpine)
            .delay(1)
            .call(()=>{
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_bingshuang_fashe,false);
                cc.director.getScheduler().enableForTarget(this);
                cc.director.getScheduler().schedule(attack,this,0.4);
            })
            .start();
    }

    playAttackAnima(){
        this.wingSkillInfo.curAttackNum++;
        if(this.wingSkillInfo.curAttackNum > this.wingSkillInfo.totalAttackNum){//最后一次为结束攻击
            this.hitDataEvent(null,++this.wingSkillInfo.totalAttackNum,null,null);
            this.attackNumNode.scale = 1.5;
            this.attackNumNode.stopAllActions();
            cc.tween(this.attackNumNode)
                .to( 0.2 , { scale : 0 })
                .call(()=>{
                    if(this.player.getIsPlayerSelf()){
                        this.effect1.getComponent(sp.Skeleton).setAnimation(0,"ice2",false);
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
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_bingshuang_jineng,false);
                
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
                    this.delayTime = 0;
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
                    this.attackNumNode.scale = 1.5;
                    let num = this.attackNumNode.getChildByName("num");
                    num.getComponent(cc.Label).string = this.wingSkillInfo.curAttackNum.toString();
                    if(this.wingSkillInfo.curAttackNum == 4){
                        num.setPosition(-1.8,3);
                    }else{
                        num.setPosition(0,3);
                    }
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

    getAttackSpine():cc.Node{
        if(this.attackSpineL.length > 0){
            return this.attackSpineL.pop();
        }else{
            let node = cc.instantiate(this.attackSpine);
            this.addChild(node);
            return node;
        }
    }

    hitDataEvent(pos:cc.Vec2,curAttackNum:number,height:number,wight:number){
        if(SkillWingMgr.getInstance().getKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId)&&!this.player.getIsPlayerSelf()){
            SkillWingMgr.getInstance().delKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId);
            return;
        }
        if(curAttackNum > this.wingSkillInfo.totalAttackNum) {
            SkillWingMgr.getInstance().hitDataEvent({playerId:this.player.getPlayId(),fishId:[],attackNum:100});
            if(this.player.getIsPlayerSelf()){
                this.effect1.getComponent(sp.Skeleton).setAnimation(0,"ice2",false);
            }else{
                SkillWingMgr.getInstance().delKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId);
            }
            return;
        }
        let fishIdList = [];
        let fishPosList = [];
        let range = "" + wight + "," + height; //[-1,300];[-1,500]2;2
        let fishInfo = SkillWingMgr.getInstance().getFishByRange(cc.v3(pos),range,GameDefine.HitRangeType.RECT);
        fishIdList = fishInfo.fishIdList;
        fishPosList = fishInfo.fishPosList;
        let hitPlayerId = [];

        if(GameData.getIsBigFight()&&pos){
            let _range = range.split(",")
            let bRange:cc.Vec2[] = [];
            bRange.push(cc.v2(pos.x - Number(_range[0])/2,pos.y + Number(_range[1])/2))
            bRange.push(cc.v2(pos.x + Number(_range[0])/2,pos.y + Number(_range[1])/2))
            bRange.push(cc.v2(pos.x + Number(_range[0])/2,pos.y - Number(_range[1])/2))
            bRange.push(cc.v2(pos.x - Number(_range[0])/2,pos.y - Number(_range[1])/2))
        
            hitPlayerId = BigFightMgr.getInstance().checkIntersection(this.player,GameDefine.HitRangeType.RECT,null,bRange);
        }
        if(this.player.getIsPlayerSelf()){
            SkillWingMgr.getInstance().hitDataEvent({playerId:this.player.getPlayId(),attackNum:curAttackNum,fishId:fishIdList,hitPlayerId:hitPlayerId});
        }else{
            SkillWingMgr.getInstance().hitDataEvent({playerId:this.player.getPlayId(),attackNum:curAttackNum,fishId:[],hitPlayerId:[]});
        }

        this.playAttackPos(fishPosList)
    }

    playAttackPos(fishPosList:cc.Vec2[]){
        for (let index = 0; index < fishPosList.length; index++) {
            const pos = fishPosList[index];
            let node = this.getAttackSpine();
            node.scale = 0.5 + Math.random() * 0.5;
            node.angle = MathUtil.GetRandomNum(0,360);
            node.active = true;
            node.setPosition(pos);
            node.getComponent(sp.Skeleton).setAnimation(0,"animation",false);
            node.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                if(animationName == "animation"){
                    node.active = false;
                    if(this.attackSpineL.length > 15){
                        node.removeFromParent();
                    }else{
                        this.attackSpineL.push(node);
                    }
                }
            });
        }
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
