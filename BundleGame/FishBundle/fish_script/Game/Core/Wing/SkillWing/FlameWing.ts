import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData, { IWingSkillConf } from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import MathUtil from "../../../../Utils/MathUtils";
import { IFishDeadNotice, IKillFish, ISkillWing, IWingSkillInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import CoinManager, { ECoinType } from "../../../Notice/CoinTips/CoinManager";
import { BatteryInfoManager } from "../../Battery/BatteryInfoManager";
import { BatteryManager } from "../../Battery/BatteryManager";
import CommonBattery from "../../Battery/NormalBattery/CommonBattery";
import BigFightMgr from "../../BigFight/BigFightMgr";
import { NormalFishManager } from "../../Fish/NormalFishManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import SkillWingMgr, { IAttackFish } from "../SkillWingMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FlameWing extends cc.Node implements ISkillWing {
    player:Player = null;

    wingSkillInfo:IWingSkillInfo = null;

    wingSkillConf:IWingSkillConf = null;

    recovery:boolean = null;

    flameBall:sp.Skeleton = null;

    flameBomb:sp.Skeleton = null;

    attackNumNode:cc.Node = null;

    startNode:cc.Node = null;

    showBomb:cc.Node[] = [];
    bombPool:cc.Node[] = [];

    startPos:cc.Vec3 = null;

    attackFish:Map<number,IAttackFish> = new Map<number,IAttackFish>();

    attackIdx:number = 0;

    hitText:cc.Node = null;

    effect1:cc.Node = null;
    effect2:cc.Node = null;
    effect3:cc.Node = null;
    effect4:cc.Node = null;

    init(player:Player,data:IWingSkillInfo,recovery:boolean): void {
        this.player = player;
        this.wingSkillInfo = data;
        this.recovery = recovery;
        this.wingSkillConf = GlobalCsvData.getInstance().getWingSkillConfById(data.wingId);
        this.startUseSkill();
        this.initEffect();
    }

    initEffect(){
        if(!this.player.getIsPlayerSelf()) return;

        this.loadSpine("wing_203401_effect").then((nodeSpine)=>{
            if(!cc.isValid(this)) return;
            
            this.effect1 = nodeSpine.node;
            this.effect1.active = true;

            for (let index = 2; index <= 4; index++) {
                this["effect" + index] = cc.instantiate(this.effect1);
                this.addChild(this["effect" + index]);
            }
            let winSize = cc.view.getDesignResolutionSize();
            let viewSize = cc.view.getVisibleSize();

            this.effect1.setPosition(780,0);
            this.effect2.setPosition(780,720);
            this.effect3.setPosition(winSize.width/2 - viewSize.width/2,360);
            this.effect4.setPosition(winSize.width/2 + viewSize.width/2 - 5,360);
            this.effect2.scaleY = -1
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

    startUseSkill(){
        let battery:CommonBattery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(this.player.getBatteryPosId());
        let pos = this.parent.convertToNodeSpaceAR(battery.getUseSkillWingPos());
        this.startNode = new cc.Node();
        let startSpine = this.startNode.addComponent(sp.Skeleton);
        BatteryManager.getInstance().node.addChild(this.startNode,20);
        if(!this.recovery){
            startSpine.premultipliedAlpha = false;   
            this.startNode.setPosition(pos);
        }else{
            this.startNode.removeFromParent();
        }

        let textP = "/room_txt_hybj01";
        if(!this.player.getIsPlayerSelf()){
            textP = "/room_txt_hybj02";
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
                    this.attackNumNode.opacity = 0;
                    this.addChild(this.attackNumNode);
    
                    this.loadSpine("effect_203401_skills1").then((nodeSpine)=>{
                        this.flameBall = nodeSpine;
                        this.loadSpine("effect_203401_skills2").then((nodeSpine1)=>{
                            this.flameBomb = nodeSpine1;
                            if(!this.recovery){
                                SkillWingMgr.getInstance().loadSpine(this.startNode,RES_PATH.SKILL_WING_SPINE + this.wingSkillInfo.wingId + "/effect_jncb_203401").then(()=>{
                                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_huoyanzhiyi_jineng,false);
                                    
                                    battery.useWingSkill();
                                    cc.tween(this)
                                        .delay(0.5)
                                        .call(()=>{
                                            if(!cc.isValid(this)) return;

                                            this.startAttack(pos);
                                        })
                                        .start();
                                    startSpine.setAnimation(0,"animation",false);
                                    startSpine.setCompleteListener(()=>{
                                        this.startNode.removeFromParent();
                                    })
                                },()=>{
                                    
                                });
                            }else{
                                this.wingSkillInfo.curAttackNum--;
                                let data = {playerId : this.player.getPlayId(),wingId:this.wingSkillInfo.wingId,attackNum:this.wingSkillInfo.curAttackNum + 1,fishId:this.wingSkillInfo.fishIds};
                                if((Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.wingSkillInfo.updateTime)/1000 > 2.5){
                                    this.attackFish.set(this.wingSkillInfo.curAttackNum + 1,data)
                                    this.wingSkillInfo.curAttackNum++;

                                    if(this.wingSkillInfo.curAttackNum >= this.wingSkillInfo.totalAttackNum) {
                                        SkillWingMgr.getInstance().hitDataEvent({playerId:this.player.getPlayId(),fishId:[],attackNum:100});
                                        SkillWingMgr.getInstance().delKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId);
                                        return;
                                    }
                                    
                                    let fishId = this.wingSkillInfo.fishIds[this.wingSkillInfo.fishIds.length - 1];
                                    let playerL = GameScene.getInstance().getPlayerArray();
                                    let pos = null;
                                    for (let index = 0; index < playerL.length; index++) {
                                        if(playerL[index].getPlayId() == fishId){
                                            pos = BatteryManager.getInstance().batteryPosArray[playerL[index].getBatteryPosId()];
                                            break;
                                        }
                                    }
                                    if(!pos){
                                        pos = NormalFishManager.getInstance().getFishByOrdinal(this.wingSkillInfo.fishIds[this.wingSkillInfo.fishIds.length - 1])?.node.position;
                                    }
                                    if(!pos){
                                        this.wingSkillInfo.curAttackNum = 100;
                                        this.reportDataEvent(null,null);
                                        return;
                                    }
                                    this.startPos = pos;
                                    this.reportDataEvent(pos,100);
                                }else{
                                    this.startPos = new cc.Vec3(MathUtil.GetRandomNum(300,1300),MathUtil.GetRandomNum(200,600));
                                    this.show(data,true)
                                }
                            }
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

    startAttack(stratPos:cc.Vec3){
        let region = this.wingSkillInfo.regionArray.split(";")[0];
        let posL = region.split(",");
        let size = cc.view.getDesignResolutionSize();
        let onePos =   cc.v3(Number(posL[0]) + size.width/2,Number(posL[1]) + size.height/2)

        if(this.player.getBatteryPosId() > 1){
            onePos.y = 720 - onePos.y;
            if(this.player.getBatteryPosId() > 2){
                onePos.x = cc.view.getDesignResolutionSize().width - onePos.x;
            }
        }

        this.startPos = stratPos;
        this.playFlameBall(onePos);
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_huoyanzhiyi_fashe,false);
    }

    playFlameBall(endPos:cc.Vec3,time:number = 0.2,callBack?:Function){
        let nor = endPos.sub(this.startPos).normalize();
        this.flameBall.node.setPosition(this.startPos.add(nor.mul(115)));
        let angle = cc.v2(nor).signAngle(cc.v2(1,0)) * 180/Math.PI;
        this.flameBall.node.active = true;
        this.flameBall.node.opacity = 255;
        
        cc.tween(this.flameBall.node)
            .to(time , { position : endPos })
            .call(()=>{
                this.flameBall.node.opacity = 0;
                this.startPos = endPos;
                this.showNumAnim();
                this.playFlameBomb();
            })
            .delay(0.1)
            .call(()=>{
                if(!callBack){
                    this.reportDataEvent(this.startPos,this.attackIdx);
                }
                callBack && callBack();
            })
            .start();

        this.flameBall.node.angle = -90 - angle;
        this.flameBall.setAnimation(0,"animation",true);
    }

    playFlameBomb(){
        let node:cc.Node = this.flameBomb.node;
        if(this.flameBomb.node.active){
            if(this.bombPool.length > 0){
                node = this.bombPool.pop();  
            }else{
                node = cc.instantiate(this.flameBomb.node);
                node.parent = this;
            }
        }
        node.active = true;
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_huoyanzhiyi_shouji,false);
        let index = this.showBomb.push(node);
        node.setPosition(this.startPos);
        node.getComponent(sp.Skeleton).setAnimation(0,"animation",false);
        node.getComponent(sp.Skeleton).setCompleteListener(()=>{
            if(this.showBomb.length + this.bombPool.length > 4 && node != this.flameBomb.node){
                node.removeFromParent();
            }else{
                this.showBomb.splice(index - 1,1);
                this.bombPool.push(node);
                node.active = false;
            }
        })

        if(this.attackFish.get(this.wingSkillInfo.curAttackNum)){
            if(this.player.getIsPlayerSelf()){
                let fish = this.attackFish.get(this.wingSkillInfo.curAttackNum).fishId[this.attackIdx - 1];
                if(fish){
                    SkillWingMgr.getInstance().hitDataEvent({playerId:this.player.getPlayId(),fishId:[fish],attackNum:this.wingSkillInfo.curAttackNum});
                }
            }
        }
    }
    
    showNumAnim(){
        let attackIdx = this.attackIdx;
        if(this.attackFish.get(this.wingSkillInfo.curAttackNum)){
            
            if(attackIdx >= this.attackFish.get(this.wingSkillInfo.curAttackNum)?.fishId.length){
                this.attackNumNode.setPosition(this.startPos);
                this.attackNumNode.getChildByName("num").getComponent(cc.Label).string = this.wingSkillInfo.curAttackNum.toString()
                this.attackNumNode.scale = 0;
                this.attackNumNode.opacity = 255;

                cc.tween(this.attackNumNode)
                    .to( 0.1 , { opacity : 255 })
                    .to( 0.2 , { scale : 1.7 })
                    .to( 0.3 , { scale : 1 },{easing : "quadOut" })
                    .to( 0.5 , { scale : 1.2 })
                    .to( 0.5 , { scale : 1 })
                    .to( 0.5 , { scale : 1.2 })
                    .call(()=>{
                        this.reportDataEvent(this.startPos,attackIdx);
                    })
                    .parallel(
                        cc.tween().to( 0.1 , { scale : 4 }),
                        cc.tween().to( 0.1 , { opacity : 0 })
                    )
                    .start();
            }
        }  
    }

    reportDataEvent(pos:cc.Vec3,attackIdx:number){
        if(SkillWingMgr.getInstance().getKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId)){
            if(this.player.getIsPlayerSelf()){
                this.effect1.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                this.effect2.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                this.effect3.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                this.effect4.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
            }else{
                SkillWingMgr.getInstance().delKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId);
            }
            return;
        }
        let request = ()=>{
            if(this.wingSkillInfo.curAttackNum >= this.wingSkillInfo.totalAttackNum) {
                SkillWingMgr.getInstance().hitDataEvent({playerId:this.player.getPlayId(),fishId:[],attackNum:100});
                if(this.player.getIsPlayerSelf()){
                    this.effect1.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                    this.effect2.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                    this.effect3.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                    this.effect4.getComponent(sp.Skeleton).setAnimation(0,"xs",false);
                }else{
                    SkillWingMgr.getInstance().delKillWingInfo(this.player.getPlayId(),this.wingSkillInfo.wingId);
                }
                return;
            }
            let range = this.wingSkillConf.rangeParameter[0].match(/\[(\S*)\]/)[1]; //[-1,300];[-1,500]2;2
            let rangeType = this.wingSkillConf.rangeType;
            let fishId = SkillWingMgr.getInstance().getFishByRange(pos,Number(range),rangeType).fishIdList;
            let hitPlayerId = [];

            if(GameData.getIsBigFight()&&pos){
                hitPlayerId = BigFightMgr.getInstance().checkIntersection(this.player,rangeType,pos,Number(range),false);
            }

            SkillWingMgr.getInstance().reportDataEvent({playerId:this.player.getPlayId(),attackNum:this.wingSkillInfo.curAttackNum + 1,fishId:fishId,hitPlayerId:hitPlayerId});
        }
        if(attackIdx >= this.attackFish.get(this.wingSkillInfo.curAttackNum)?.fishId.length){
            let data = this.attackFish.get(this.wingSkillInfo.curAttackNum + 1);
            if(data){
                this.show(data);
            }else{
                request();
            }
        }else{
            if(this.wingSkillInfo.curAttackNum == 0||this.wingSkillInfo.curAttackNum >= this.wingSkillInfo.totalAttackNum){
                request();
            }
        }
    }

    show(data:IAttackFish,isRecovery:boolean = false): void {
        if(data.fishId.length <= 0){
            this.wingSkillInfo.curAttackNum = 100;
            this.reportDataEvent(null,null);
        }

        this.attackFish.set(data.attackNum,data);
        let showAim = (isNotNode:boolean = false)=>{
            if(this.attackIdx < data.fishId.length) {
                let fishId = data.fishId[this.attackIdx];
                let playerL = GameScene.getInstance().getPlayerArray();
                let pos = null;
                for (let index = 0; index < playerL.length; index++) {
                    if(playerL[index].getPlayId() == fishId){
                        pos = BatteryManager.getInstance().batteryPosArray[playerL[index].getBatteryPosId()];
                        break;
                    }
                }
                if(!pos){
                    pos = NormalFishManager.getInstance().getFishByOrdinal(data.fishId[this.attackIdx])?.node.position
                }
                if(pos){
                    let time = (pos.sub(this.startPos).len()/100 * 0.05)
                    this.attackIdx++;
                    this.playFlameBall(pos,time,()=>{showAim()});
                }else{
                    this.attackIdx++;
                    showAim(true);
                }
            }else{
                if(isNotNode){
                    this.showNumAnim();
                }
            }
        }
        if(data.attackNum == this.wingSkillInfo.curAttackNum + 1){
            if(this.wingSkillInfo.curAttackNum > 0 && !isRecovery){
                if(this.attackIdx < this.attackFish.get(this.wingSkillInfo.curAttackNum).fishId.length){
                    return;
                }
            }
            this.wingSkillInfo.curAttackNum++;
            this.attackIdx = 0;
            showAim();
        }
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
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_huoyanzhiyi_baoji,false);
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
    }
}
