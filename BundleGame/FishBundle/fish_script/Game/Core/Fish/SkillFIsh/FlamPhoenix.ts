import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, MAX_ZINDEX, RES_PATH } from "../../../../Data/GlobalDefine";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { IFishDeadNotice, IFishSkillFishInfo, IFishSkillFishOver } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import { MapManager } from "../../../Map/MapManager";
import ShakeAction from "../../../Map/ShakeAction";
import JiesuanManager from "../../../Notice/JiesuanTips/JiesuanManager";
import GameResManager from "../../../Resource/GameResManager";
import { BatteryManager } from "../../Battery/BatteryManager";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass, property} = cc._decorator;

const SPEED = 6;

@ccclass
export default class FlamPhoenix extends SkillFishBase {
    skillFish:IFishSkillFishInfo = null;
    player:Player = null
    flamPhoenix:cc.Node = null;
    attackNum:number = null
    flamPhoenixAttackNum:cc.Node = null;
    flamPhoenixFish:cc.Node =null;
    /**赤焰凤凰文字*/
    flamPhoenix_Text:cc.Node =null;
    /**凤凰火焰攻击 */
    flamPhoenixAttack:cc.Prefab = null;
    /**当前攻击等级 */
    curAttackLevel = 50;
    startX:number = (cc.view.getDesignResolutionSize().width - cc.view.getVisibleSize().width)/2 + 100;
    endX:number = cc.view.getDesignResolutionSize().width - this.startX;
    attackFun:Function = null;
    flamPhoenixAttack_L:Array<cc.Node> = new Array<cc.Node>();
    audioId:number = null;
    lastTime:number = 0;

    init(data:any,recovery:boolean){
        this.skillFish = data.skillFish;
        this.attackNum = data.skillFish.curAttackNum;
        this.player = GameScene.getInstance().getPlayerByUid(data.playerId);
        this.name = "FlamPhoenix";
        SkillFishManager.getInstance().loadSkillBossFire(GameDefine.FISHID.FLAME_PHOENIX);
        this.setLeaveFish(recovery);
    }

    /**赤焰凤凰离场 */
    setLeaveFish(recovery:boolean = false){
        if(!recovery){
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chiyanfenghuang_siwang,true);
            let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFish.id);
            //播放死亡动画
            let norVec = this.degreesToVectors(-(fish.node.angle + 180)).normalize().mul(1760);
            let endPos = (fish.node as cc.Node).position.add(norVec);
            if(fish.getSpineSwim()){
                fish.getSpineSwim().timeScale = 1;
            }
            if(fish.getSpineShadow()){
                fish.getSpineShadow().timeScale = 1;
            }
            cc.tween(fish.node)
                .to( 1.5 , { position : endPos } )
                .call(()=>{
                    fish.node.active = true;
                    fish.node.angle = -90;
                    fish.node.setPosition(780,-500);
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chiyanfenghuang_feizou,true);
                    cc.tween(fish.node)
                        .to( 1 , { y : 1220 } )
                        .call(()=>{
                            fish.node.active = false;
                            NormalFishManager.getInstance().diedFishByOrdinal(fish, this.player);
                            this.loadFlamPhoenixSkill();
                        })
                        .start();
                        })
                .start();
            // this.loadFlamPhoenix()
        }else{
            this.loadFlamPhoenixSkill(recovery);
        }
    }

    /**已知角度求向量 对比向量为（0,1） */
    degreesToVectors(degree):cc.Vec3 {
        let radian = cc.misc.degreesToRadians(degree);// 将角度转换为弧度
        let comVec = cc.v2(1, 0);    // 一个水平向右的对比向量
        let dirVec = comVec.rotate(-radian);    // 将对比向量旋转给定的弧度返回一个新的向量
        return cc.v3(dirVec);
    }

    loadFlamPhoenix(){
        this.flamPhoenix = new cc.Node();
        this.flamPhoenix.addComponent(sp.Skeleton);
        this.addChild(this.flamPhoenix);
        this.flamPhoenix.setPosition(780,-500);
        this.flamPhoenix.angle = -90;
        this.flamPhoenix.getComponent(sp.Skeleton).premultipliedAlpha = false;

        let res = GameResManager.getInstance().getSpineDataInMap(GlobalCsvData.getInstance().getFishInfoById(this.skillFish.fishId).resId);
        this.flamPhoenix.getComponent(sp.Skeleton).skeletonData = res
        this.flamPhoenix.getComponent(sp.Skeleton).setAnimation(1,"act",true);
    }
    /**加载攻击时的凤凰 */
    loadFlamPhoenixSkill(recovery:boolean = false){
        this.flamPhoenixFish = new cc.Node();
        this.flamPhoenixFish.addComponent(sp.Skeleton);
        this.addChild(this.flamPhoenixFish);
        this.flamPhoenixFish.setPosition(780,1220);
        this.flamPhoenixFish.getComponent(sp.Skeleton).premultipliedAlpha = false;
        SkillFishManager.getInstance().loadSpine(this.flamPhoenixFish,RES_PATH.FLAM_PHOENIX_SKILL).then(()=>{
            if(cc.isValid(this)){
                this.flamPhoenixFish.getComponent(sp.Skeleton).setAnimation(1,"attack",true);
                if(recovery){
                    this.flamPhoenixFish.setPosition(780,460);
                    this.flamPhoenixFish.getComponent(sp.Skeleton).timeScale = 1.2;
                    this.showFlamPhoenixAttackNum(this.skillFish.curAttackNum,recovery);
                    JiesuanManager.getInstance().showJieSuanRibbon(this.skillFish,this.player.getPlayId())
                }else{
                    AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chiyanfenghuang_feizou,true);
                    cc.tween(this.flamPhoenixFish)
                        .to( 2 , { y : 430 })
                        .call(()=>{
                            this.flamPhoenixFish.getComponent(sp.Skeleton).timeScale = 1.2;
                            this.showFlamPhoenixAttackNum(this.skillFish.curAttackNum);
                            JiesuanManager.getInstance().showJieSuanRibbon(this.skillFish,this.player.getPlayId(),0.15)
                        })
                        .start();
                }
            }
        },()=>{ 
            // console.log("赤焰凤凰加载失败");
        })
    }

    loadFlamPhoenixAttack():Promise<cc.Node>{
        if(!cc.isValid(this)){
            return;
        }
        if(this.flamPhoenixAttack){
            let node = this.flamPhoenixAttack_L.pop();
            if(!cc.isValid(node)&&cc.isValid(this)){
                node = cc.instantiate(this.flamPhoenixAttack);
                this.addChild(node,-1);   
            }
            node.active = false;
            return Promise.resolve(node);
        }
        return new Promise<cc.Node>((resolve, reject) => {
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.FLAM_PHOENIX_ATTACK, function(res: cc.Prefab){
                if(cc.isValid(this)){
                    this.flamPhoenixAttack = res;
                    let node = cc.instantiate(res);
                    this.addChild(node,-1);
                    node.active = false;
                    resolve(node);
                }
            }.bind(this));
        })
    }
    /**加载超级连击，百战百胜文字 */
    loadFlamPhoenixText(recovery:boolean = false){
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.FLAM_PHOENIX_TEXT, function(res: cc.Prefab){
            if(cc.isValid(this)){
                this.flamPhoenix_Text = cc.instantiate(res);
                this.flamPhoenix_Text.getChildByName("lianji").getComponent(i18nSprite).setI18nPath(RES_PATH.FLAM_PHOENIX_LJ);
                this.flamPhoenix_Text.getChildByName("chaoji").getComponent(i18nSprite).setI18nPath(RES_PATH.FLAM_PHOENIX_CJ);
                this.flamPhoenix_Text.getChildByName("cjlianji").getComponent(i18nSprite).setI18nPath(RES_PATH.FLAM_PHOENIX_CJLJ);
                this.flamPhoenix_Text.getChildByName("baizbais").getComponent(i18nSprite).setI18nPath(RES_PATH.FLAM_PHOENIX_BZBS);
                this.addChild(this.flamPhoenix_Text,900);
                this.flamPhoenix_Text.setPosition(780,310);
                this.switchText(this.skillFish.curAttackNum,recovery);
            }
        }.bind(this));
    }

    switchText(num:number,recovery:boolean = false){
        if(!cc.isValid(this.flamPhoenix_Text)) return;
        if(num < 50){
            if(recovery){
                this.flamPhoenix_Text.getChildByName("lianji").setPosition(0,0);
                this.flamPhoenix_Text.getChildByName("lianji").scale = 1;
            }else{
                this.curAttackLevel = 50;
                this.flamPhoenix_Text.getChildByName("lianji").scale = 3;
                this.flamPhoenix_Text.getChildByName("lianji").opacity = 170;
                cc.tween(this.flamPhoenix_Text.getChildByName("lianji"))
                    .to(0.1 , { scale : 0.9 })
                    .to(0.05 , { scale : 1.1 })
                    .to(0.05 , { scale : 1 })
                    .start();
                cc.tween(this.flamPhoenix_Text.getChildByName("lianji"))
                    .to(0.15 , { opacity : 255 })
                    .start();
            }
            
        }else if(num < 100){
            let posX = 139;
            if(i18nMgr.getLanguage() == "en"){
                posX = 175;
            }
            if(recovery){
                this.flamPhoenix_Text.getChildByName("chaoji").setPosition(-posX,0);
                this.flamPhoenix_Text.getChildByName("cjlianji").setPosition(posX,0);
            }else{
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chiyanfenghuang_wenzi,true);
                this.curAttackLevel = 100;
                cc.tween(this.flamPhoenix_Text.getChildByName("chaoji"))
                    .to(0.2 , { x : -posX })
                    .start();
                cc.tween(this.flamPhoenix_Text.getChildByName("cjlianji"))
                    .to(0.2 , { x : posX })
                    .start();
                cc.tween(this.flamPhoenix_Text.getChildByName("lianji"))
                    .to(0.2 , { scale : 0 })
                    .start();
            }
            
        }else{
            if(recovery){
                this.flamPhoenix_Text.getChildByName("baizbais").setPosition(0,0);
            }else{
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chiyanfenghuang_wenzi,true);
                this.curAttackLevel = 1000;
                this.flamPhoenix_Text.getChildByName("lianji").active = false;
                
                this.flamPhoenix_Text.getChildByName("baizbais").scale = 3;
                this.flamPhoenix_Text.getChildByName("baizbais").opacity = 150;
                cc.tween(this.flamPhoenix_Text.getChildByName("baizbais"))
                    .to(0.2 , { y : 0 } )
                    .call(()=>{
                        cc.tween(this.flamPhoenix_Text.getChildByName("chaoji"))
                            .to(0.2 , { y : -500 })
                            .start();
                        cc.tween(this.flamPhoenix_Text.getChildByName("cjlianji"))
                            .to(0.2 , { y : -500 })
                            .start();
                    })
                    .start();
                cc.tween(this.flamPhoenix_Text.getChildByName("baizbais"))
                    .to(0.2 , { scale : 1 } )
                    .start();
                cc.tween(this.flamPhoenix_Text.getChildByName("baizbais"))
                    .to(0.2 , { opacity : 255 } )
                    .start();
            }
        }
    }

    /**显示攻击次数 */
    showFlamPhoenixAttackNum(num:number,recovery:boolean = false){
        let anima = ()=>{
            this.flamPhoenixAttackNum.scale = 1;
            cc.tween(this.flamPhoenixAttackNum)
              .to( 0.1 , { scale : 1.25 } )
              .to( 0.1 , { scale : 1 } )
              .start();
        }

        if(this.flamPhoenixAttackNum){
            this.flamPhoenixAttackNum.getComponent(cc.Label).string = num + "";
            anima();
        }else{
            window["AssetsUtil"].loadBundleFont("FishBundle", RES_PATH.FONT_FLAMPHOENIX, function(asset: cc.Font){
                if(cc.isValid(this.flamPhoenixAttackNum)){
                    return;
                }
                this.loadFlamPhoenixText(recovery);
                this.flamPhoenixAttackNum = new cc.Node();
                this.parent.parent.addChild(this.flamPhoenixAttackNum , MAX_ZINDEX);
                this.flamPhoenixAttackNum.setPosition(780,615);
                this.flamPhoenixAttackNum.addComponent(cc.Label);
                if (cc.isValid(this)) {
                    let label = this.flamPhoenixAttackNum.getComponent(cc.Label);
                    label.lineHeight = 100;
                    label.spacingX = -15;
                    label.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
                    label.verticalAlign = cc.Label.VerticalAlign.TOP;
                    label.fontSize = 1;
                    label.font = asset;
                    this.flamPhoenixAttackNum.getComponent(cc.Label).string = "" + num;
                    this.flamPhoenixAttackNum.scale = 0;
                    this.startAttack();
                    if(recovery){
                        this.flamPhoenixAttackNum.scale = 1;
                    }else{
                        cc.tween(this.flamPhoenixAttackNum)
                            .to( 0.1 , { scale : 1.2 } )
                            .to( 0.05 , { scale : 0.9 } )
                            .to( 0.05 , { scale : 1 })
                            .start();
                    }
                    
                }
            }.bind(this));
        }
    }

    async startAttack(){
        if(!this.audioId){
            this.audioId = await AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chiyanfenghuang_beijing_xunhuan,true,true);
        }
        
        this.attackFun = ()=>{
            EventDispatcher.notify(GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE, {playerId:this.player.getPlayId()});

            let num = MathUtil.GetRandomNum(1,2);
            num = 1;
            for (let index = 0; index < num; index++) {
                let pos = cc.v2(MathUtil.GetRandomNum(this.startX,this.endX),MathUtil.GetRandomNum(80,660))
                this.loadFlamPhoenixAttack().then((node:cc.Node)=>{
                    node.setPosition(pos);
                    if(pos.x < 780){
                        node.scaleX = -1;
                    }else{
                        node.scaleX = 1;
                    }
                    node.getChildByName("fire").scale = MathUtil.GetRandomNum(3,4.5);
                    node.getChildByName("boom").scale = (node.getChildByName("fire").scale % 3)/2  + 1;
                    node.active = true;
                    if(Math.random() <= 0.7 && (new Date().getTime()/1000) - this.lastTime > 0.3){
                        this.lastTime = new Date().getTime()/1000;
                        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chiyanfenghuang_jineng_huoqiu,true);
                    }
                    let animaState:any = node.getComponent(cc.Animation).playAdditive();
                    animaState.on(cc.Animation.EventType.FINISHED,()=>{
                        node.getChildByName("boom").active = true;
                        node.getChildByName("boom").getComponent(sp.Skeleton).setAnimation(0,"animation",false);
                        node.getChildByName("boom").getComponent(sp.Skeleton).setCompleteListener(()=>{
                            this.sendDataEvent(pos);
                            node.active = false;
                            this.flamPhoenixAttack_L.push(node);
                        })
                    });
                },()=>{
                });
            }
        }
        cc.director.getScheduler().enableForTarget(this);
        cc.director.getScheduler().schedule(this.attackFun,this,0.05);
    }

    sendDataEvent(pos?:cc.Vec2){
        let fishIdList = null;
        let playerIdL = [];

        if(pos&&GameData.getIsBigFight()){
            playerIdL = BigFightMgr.getInstance().checkIntersection(this.player,GameDefine.HitRangeType.CIRCLE,cc.v3(pos),Number(GameDefine.HitRangeType.CIRCLE));
        }

        if(this.player.getIsPlayerSelf() || (this.player.getAsRobot() && AIPlayerManager.getInstance().controlPower))
        {
            if(pos){
                let range = 100;
                let rangeType = GameDefine.HitRangeType.CIRCLE;//圆
                
                fishIdList = SkillFishManager.getInstance().getFishByRange(cc.v3(pos),range,rangeType);
            }
            
            let hitFishObj = {
                playerId: this.player.getPlayId(),
                attackNum: 1,
                id: this.skillFish.id,
                fishId: fishIdList,
                hitPlayerId:playerIdL
            }
            // console.log("测试点 百战百胜 ", hitFishObj);
            SkillFishManager.getInstance().sendDataEvent(hitFishObj);
        }
    }

    show(data:IFishDeadNotice){
        if(data.attackNum <= 0){
            return;
        }
        super.show(data);
        for (let index = 1; index <= data.attackNum - this.attackNum; index++) {
            this.attackNum += 1;
            MapManager.getInstance().node.getComponent(ShakeAction).startShake1(1);
            this.showFlamPhoenixAttackNum(this.attackNum)
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chiyanfenghuang_shuzi,true);
            if(this.attackNum >= this.curAttackLevel){
                this.switchText(this.attackNum);
            }
        }
    }   

    useOver(data:IFishSkillFishOver){
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chiyanfenghuang_beijing_jieshu,true);
        cc.director.getScheduler().unscheduleAllForTarget(this);
        cc.tween(this.flamPhoenixFish)
            .to( 2 , { y : 1220 })
            .call(()=>{
                SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.FLAME_PHOENIX,this.skillFish.id);
                let resId = GlobalCsvData.getInstance().getFishInfoById(MapManager.getInstance().getCurMapInfo().stageFishId)?.resId;
                if(resId != GameDefine.FISHID.FLAME_PHOENIX){
                    SkillFishManager.getInstance().deleteSkillBossFire(true);
                }
            })
            .start();
        if(this.curAttackLevel >= 100 ){
            this.flamPhoenix_Text.getChildByName("chaoji").active = false;
            this.flamPhoenix_Text.getChildByName("cjlianji").active = false;
            this.flamPhoenix_Text.getChildByName("lianji").active = false;
        }else if(this.curAttackLevel >= 50){
            this.flamPhoenix_Text.getChildByName("baizbais").active = false;
            this.flamPhoenix_Text.getChildByName("lianji").active = false;
        }else{
            this.flamPhoenix_Text.getChildByName("chaoji").active = false;
            this.flamPhoenix_Text.getChildByName("cjlianji").active = false;
            this.flamPhoenix_Text.getChildByName("baizbais").active = false;
        }
        cc.tween(this.flamPhoenixAttackNum)
            .to( 1.5 , { y : 480 })
            .call(()=>{
                let ribbon = JiesuanManager.getInstance().getRibbonBySkillFish(this.skillFish.id);
                if(cc.isValid(ribbon)){
                    let flamPhoenixAttackNumWord = this.flamPhoenixAttackNum.parent.convertToWorldSpaceAR(this.flamPhoenixAttackNum.position);
                    let flamPhoenixAttackNumNode = ribbon.convertToNodeSpaceAR(flamPhoenixAttackNumWord);
                    this.flamPhoenixAttackNum.removeFromParent();
                    ribbon.addChild(this.flamPhoenixAttackNum);
                    this.flamPhoenixAttackNum.setPosition(flamPhoenixAttackNumNode);
                    let flamPhoenix_TextWord = this.flamPhoenix_Text.parent.convertToWorldSpaceAR(this.flamPhoenix_Text.position);
                    let flamPhoenix_TextNode = ribbon.convertToNodeSpaceAR(flamPhoenix_TextWord);
                    this.flamPhoenix_Text.removeFromParent();
                    ribbon.addChild(this.flamPhoenix_Text);
                    this.flamPhoenix_Text.setPosition(flamPhoenix_TextNode);
                    let batteryPos = BatteryManager.getInstance().batteryPosArray[this.player.getBatteryPosId()];
                    let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
                    this.player.getBatteryPosId() > 1 ? pos.y -=  420 : pos.y +=  100;
                    SkillFishManager.getInstance().showRibbonAndCoin(data,this.skillFish.fishId,pos);
                }
            })
            .start();
    }

    clear(){
        if(this.audioId){
            AudioManager.getInstance().stopEffect(this.audioId);
        }
        for (let index = 0; index < this.flamPhoenixAttack_L.length; index++) {
            const element = this.flamPhoenixAttack_L[index];
            element.removeFromParent();
        }
        if(cc.isValid(this.flamPhoenixAttackNum) && this.flamPhoenixAttackNum.parent == this.parent.parent){
            this.flamPhoenixAttackNum.removeFromParent();
        }
        cc.director.getScheduler().unscheduleAllForTarget(this);

        if (cc.isValid(this.flamPhoenix) && this.flamPhoenix.getComponent(sp.Skeleton).skeletonData) {
            GameResManager.getInstance().setSpineDataToPool(GlobalCsvData.getInstance().getFishInfoById(this.skillFish.fishId).resId,this.flamPhoenix.getComponent(sp.Skeleton).skeletonData)
        }
    }
}
