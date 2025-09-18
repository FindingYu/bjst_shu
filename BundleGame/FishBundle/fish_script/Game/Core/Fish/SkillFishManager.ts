import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import GlobalDataCenter from "../../../Data/GlobalDataCenter";
import { BUNDLE_GAME, MAX_ZINDEX, RES_PATH } from "../../../Data/GlobalDefine";
import { BundleMgr } from "../../../Manager/BundleManager";
import { GameInterface } from "../../../Utils/Global";
import GameDefine from "../../Define/GameDefine";
import { IFishInfo, IFishSkillFishInfo, IFishSkillFishOver, IKillFish } from "../../Define/GameInterface";
import { GameProxy } from "../../GameProxy";
import { GameScene } from "../../GameScene";
import ColorWheelManager from "../../Notice/ColorWheelTips/ColorWheelManager";
import { BatteryInfoManager } from "../Battery/BatteryInfoManager";
import { BatteryManager } from "../Battery/BatteryManager";
import SkillBatteryBase from "../Battery/SkillBattery/SkillBatteryBase";
import BulletManager from "../Bullet/BulletManager";
import Player from "../Player/Player";
import { NormalFishManager } from "./NormalFishManager";
import BombFish from "./SkillFIsh/BombFish";
import SerialBombFish from "./SkillFIsh/SerialBombFish";
import PufferFish from "./SkillFIsh/PufferFish";
import SpiritFish from "./SkillFIsh/SpiritFish";
import LightningFish from "./SkillFIsh/LightningFish";
import FortuneCat from "./SkillFIsh/FortuneCat";
import HammerFish from "./SkillFIsh/HammerFish";
import LaserFish from "./SkillFIsh/LaserFish";
import DevourWorld from "./SkillFIsh/DevourWorld";
import JiesuanManager from "../../Notice/JiesuanTips/JiesuanManager";
import BitFish from "./SkillFIsh/BitFish";
import SweepEndBattery from "../Battery/SkillBattery/SweepEndBattery";
import AbyssDemons from "./SkillFIsh/AbyssDemons";
import CrabKing from "./SkillFIsh/CrabKing";
import HolyDragon from "./SkillFIsh/HolyDragon";
import LuckyTurntable from "./SkillFIsh/LuckyTurntable";
import BigWinnerFish from "./SkillFIsh/BigWinnerFish";
import { GameUIManager } from "../../Notice/GameUITips/GameUIManager";
import FlamPhoenix from "./SkillFIsh/FlamPhoenix";
import FireUnicorn from "./SkillFIsh/FireUnicorn";
import RichTree from "./SkillFIsh/RichTree";
import TreasureBowl from "./SkillFIsh/TreasureBowl";
import GodWealth from "./SkillFIsh/GodWealth";
import TaskManager from "../../GamePeri/Task/TaskManager";


const {ccclass,property} = cc._decorator;

@ccclass
export default class SkillFishManager extends cc.Component {

    private static instance: SkillFishManager = null;
    public static getInstance(): SkillFishManager {
        return SkillFishManager.instance;
    }

    /**缓存技能鱼结束数据 */
    private killFishInfo: { [index:number]: IFishSkillFishOver} = {};

    /**技能鱼 */
    private skillFishMap: Map<number,Map<number,any>> = new Map<number,Map<number,any>>() //类型做key

    onLoad(){
        SkillFishManager.instance = this
        
        Object.values(GameDefine.SKILLFISHTYPE).forEach((skillFishType) => {
            this.skillFishMap.set(skillFishType,new Map<number,any>());
        });
    }

    onDestroy(){
        this.clearAllSkillFish();
    }

    clearAllSkillFish(){ //切换后台清理
        this.killFishInfo = {}

        this.skillFishMap.forEach(skillFish => {
            skillFish.forEach(skillFishNode => {
                skillFishNode.clear()
                skillFishNode.destroy()
            });
            skillFish.clear();
        });
    }

    /**
     * 功能鱼信息
     * @param data 
     */
    addFishSkillFishInfo(data:any){
        let fish = NormalFishManager.getInstance().getFishByOrdinal(data.skillFish.id);
        /**恢复对局 功能鱼要自己创建 */
        let player = GameScene.getInstance().getPlayerByUid(data.playerId)
        if(!player){
            // console.log("测试点 没H熬到");
            return;
        }
        if (!cc.isValid(fish)) { 
            let fishInfo = <IFishInfo>{
                type: data.skillFish.fishInfo.fishId,
                pathId: data.skillFish.fishInfo.pathId,
                id: data.skillFish.fishInfo.id,
                birthTime: data.skillFish.fishInfo.createTime,
                frozen_st: data.skillFish.fishInfo.frozenTime,
                history_frozen: data.skillFish.fishInfo.historyFrozen,
                route: data.skillFish.fishInfo.route,
                deadTime: data.skillFish.deadTime,
                ratio: data.skillFish.fishInfo.ratio,
            }
            player.setFishSkillFishInfo(data.skillFish);
            NormalFishManager.getInstance().createFish(fishInfo,true,()=>{
                //console.log("恢复对局 功能鱼要自己创建",data.skillFish.id)
                this.addFishSkillFish(data,true)
            })
        }else{
            player.setFishSkillFishInfo(data.skillFish);
            this.addFishSkillFish(data)
        }
    }

    /**
     * 添加功能鱼
     * @param data 
     * @param recovery 恢复对局
     */
    addFishSkillFish(data:any,recovery:boolean = false){
        let fishConfig = GlobalCsvData.getInstance().getFishInfoById(data.skillFish.fishId);
        let fishType = GlobalCsvData.getInstance().getFishSkillConfById(data.skillFish.fishId).type;
        /**结算栏位置都在中间 0.没有 1.单个boos头像 2.两个boos头像 */
        if (fishConfig.rewardType > 0 && fishType != GameDefine.SKILLFISHTYPE.FLAME_PHOENIX) {
            JiesuanManager.getInstance().showJieSuanRibbon(data.skillFish,data.playerId)
        }
        
        let fish = NormalFishManager.getInstance().getFishByOrdinal(data.skillFish.id);
        if (!fish) return;

        /**鱼固定不动 显示着 */
        let fishStand = ()=>{
            //console.log("鱼固定不动 显示着")
            fish.setFishPseudoDead(true,data.skillFish.deadTime);
        }
        /**恢复的鱼看不见  */
        let fishHide = () =>{
            if (recovery) {
                //console.log("恢复的鱼看不见")
                fish.node.active = false
                NormalFishManager.getInstance().diedFishByOrdinal(fish, player, false);
            }else{
                //console.log("功能鱼死亡")
                NormalFishManager.getInstance().diedFishByOrdinal(fish, player);
            }
        }

        let player = GameScene.getInstance().getPlayerByUid(data.playerId)
        
        switch (fishType) {
            case GameDefine.SKILLFISHTYPE.CYCLONE_FISH: /**旋风精灵 */
            case GameDefine.SKILLFISHTYPE.LIGHTNING_FISH: /**闪电鱼 */
            case GameDefine.SKILLFISHTYPE.SERIAL_BOMB: /**连环炸弹 */
            case GameDefine.SKILLFISHTYPE.FORTUNE_CAT : /**招财猫 */ 
                fishStand();
                break;
            case GameDefine.SKILLFISHTYPE.ABYSS_DEMONS: /**深渊屠魔 */
            case GameDefine.SKILLFISHTYPE.FIRE_UNICORN:/**烈火麒麟 */
                if(recovery){
                    fish.node.active = false;
                }
                fishStand();
                break;
            case GameDefine.SKILLFISHTYPE.FLAME_PHOENIX: /**赤焰凤凰 */
            case GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE:/**幸运转盘 */
            case GameDefine.SKILLFISHTYPE.CRAB_KING : /**魔窟蟹皇 */
            case GameDefine.SKILLFISHTYPE.HOLY_DRAGON: /**远古圣龙 */
            case GameDefine.SKILLFISHTYPE.GOD_OF_WEALTH: /**财神 */
                if(recovery){
                    fishHide();
                    break;
                }
                fishStand();
                break;
            case GameDefine.SKILLFISHTYPE.DEVOUR_WORLD : /**吞噬天下 */
            case GameDefine.SKILLFISHTYPE.HAMMER_FISH : /**雷神锤 */
            case GameDefine.SKILLFISHTYPE.LASER_FISH: /**激光蟹 */
            case GameDefine.SKILLFISHTYPE.BOMB_FISH: /**炸弹蟹 */
            case GameDefine.SKILLFISHTYPE.BOMB_PUFFER: /**炸弹河豚 */
            case GameDefine.SKILLFISHTYPE.BIT_FISH: /**钻头蟹 */ 
            case GameDefine.SKILLFISHTYPE.SWEEP_END_FIST: /**横扫末日 */ 
            case GameDefine.SKILLFISHTYPE.BIG_WINNER: /**竞猜大赢家 */
                fishHide();
                break
        }

        this.changeBattery(player,data.skillFish,recovery);
        this.addSkillFish(data,recovery)
    }

    showSkillFish(data:any){
        let player = GameScene.getInstance().getPlayerByUid(data.playerId)
        let skillFishInfo = player.getFishSkillFishInfo(data.weaponType);
        if (!skillFishInfo) return

        let fishId = player.getFishSkillFishInfo(data.weaponType)?.fishId;
        let fishType = GlobalCsvData.getInstance().getFishSkillConfById(fishId).type;
        if(fishType !== GameDefine.SKILLFISHTYPE.SWEEP_END_FIST){
            let skillFishNode = this.skillFishMap.get(fishType).get(data.weaponType);
            if(cc.isValid(skillFishNode)){
                skillFishNode.show(data);
            }else{
                // BigFightMgr.getInstance().showBatteryAttack(data);
            }
        }else{
            // BigFightMgr.getInstance().showBatteryAttack(data);
            BatteryManager.getInstance().getBatteryByPosID<SweepEndBattery>(player.getBatteryPosId(),GameDefine.EBatteryType.SWEEPEND)?.updateScore(data);
        }
    }

    /**删除功能鱼 */
    delSkillFish(fishType:number,id:number,isShowRibbon:boolean = true){
        let skillFish = this.skillFishMap.get(fishType).get(id);
        if (cc.isValid(skillFish)) {
            skillFish.clear();
            skillFish.destroy();
        }
        this.skillFishMap.get(fishType).delete(id);

        isShowRibbon && this.proSkillFishOver(this.killFishInfo[id],fishType);
    }

    /**
     * 添加技能鱼
     * @param data 
     * @returns 
     */
    addSkillFish(data: any,recovery:boolean = false){
        let fishId = data.skillFish.fishId;

        let fishType = GlobalCsvData.getInstance().getFishSkillConfById(fishId).type;
        switch (fishType) {
            case GameDefine.SKILLFISHTYPE.CYCLONE_FISH: /**旋风精灵 */
                this.addSpiritFish(data,recovery);
                break;
            case GameDefine.SKILLFISHTYPE.LASER_FISH: /**激光蟹 */
                this.addLaserFish(data,recovery);
                break;
            case GameDefine.SKILLFISHTYPE.BOMB_FISH: /**炸弹蟹 */
                this.addBombFish(data,recovery);
                break;
            case GameDefine.SKILLFISHTYPE.LIGHTNING_FISH: /**闪电鱼 */
                this.addLightningFish(data,recovery);
                break;
            case GameDefine.SKILLFISHTYPE.BOMB_PUFFER: /**炸弹河豚 */
                this.addPufferFish(data,recovery);
                break;
            case GameDefine.SKILLFISHTYPE.BIT_FISH:   /**钻头蟹 */  
                this.addBitFish(data,recovery);
                break;
            case GameDefine.SKILLFISHTYPE.SERIAL_BOMB : /**连环炸弹蟹 */
                this.addSerialBombFish(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.FORTUNE_CAT : /**招财猫 */
                this.addFortuneCat(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.HAMMER_FISH : /**雷神锤 */
                this.addHammerFish(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.DEVOUR_WORLD : /**吞噬天下 */
                this.addDevourWorld(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.ABYSS_DEMONS : /**深渊屠魔 */
                this.addAbyssDemons(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.CRAB_KING : /**魔窟蟹皇 */
                this.addCrabKing(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.HOLY_DRAGON : /**远古圣龙 */
                this.addHolyDragon(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE : /**幸运转盘 */
                this.addLuckyTurntable(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.BIG_WINNER : /**竞猜大赢家 */
                this.addBigWinner(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.FLAME_PHOENIX : /**赤焰凤凰 */
                this.addFlamPhoenix(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.FIRE_UNICORN : /**烈火麒麟 */
                this.addFireUnicorn(data,recovery);
                break
            case GameDefine.SKILLFISHTYPE.GOD_OF_WEALTH: /**财神 */
                this.addGodWealth(data,recovery);
                break;
            default:
                break;
        }


    }

    

    clearAllEff(){
        this.node.removeAllChildren()
    }

    /**
     * @param data 旋风精灵
     */
     addSpiritFish(data: any,recovery:boolean = false){
        let spiritFish = new SpiritFish();
        NormalFishManager.getInstance().node.addChild(spiritFish,-1);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.CYCLONE_FISH).set(data.skillFish.id,spiritFish);
        spiritFish.init(data,recovery);
    }
    
    /**添加炸弹蟹 */
    addBombFish(data: any,recovery:boolean = false){
        let bombFish = new BombFish();
        this.node.addChild(bombFish);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.BOMB_FISH).set(data.skillFish.id,bombFish);
        bombFish.init(data,recovery);
    }

    /**炸弹河豚击杀鱼 */
    addPufferFish(data: any,recovery:boolean = false){
        let pufferFish = new PufferFish();
        this.node.addChild(pufferFish);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.BOMB_PUFFER).set(data.skillFish.id,pufferFish);
        pufferFish.init(data,recovery);
    }
    
    /**激光蟹击杀鱼 */
    addLaserFish(data: any,recovery:boolean = false){
        if(GameScene.getInstance().getPlayerByUid(data.playerId).getBatteryType() != GameDefine.EBatteryType.LASER){
            // console.log("玩家击杀了激光蟹 但炮台类型不为激光蟹 =》》 " + data.playerId);
            return;
        }
        let laserFish = new LaserFish();
        this.node.parent.addChild(laserFish);
        laserFish.setSiblingIndex(ColorWheelManager.getInstance().node.getSiblingIndex() - 1);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.LASER_FISH).set(data.skillFish.id,laserFish);
        laserFish.init(data,recovery);
    }

    /**钻头蟹击杀鱼 */
    addBitFish(data: any,recovery:boolean = false){
        if(GameScene.getInstance().getPlayerByUid(data.playerId).getBatteryType() != GameDefine.EBatteryType.BIT){
            // console.log("玩家击杀了钻头蟹 但炮台类型不为钻头蟹 =》》 " + data.playerId);
            return;
        }
        let bitFish = new BitFish();
        this.node.parent.addChild(bitFish);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.BIT_FISH).set(data.skillFish.id,bitFish);
        bitFish.init(data,recovery);
    }
    
    /**连环炸弹蟹*/
    addSerialBombFish(data :any,recovery:boolean = false){
        let serialBomb = new SerialBombFish();
        this.node.addChild(serialBomb);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.SERIAL_BOMB).set(data.skillFish.id,serialBomb);
        serialBomb.init(data,recovery);
    }

    /** 闪电鱼 */
    addLightningFish(data: any,recovery:boolean = false){
        let lightningFish = new LightningFish();
        this.node.addChild(lightningFish);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.LIGHTNING_FISH).set(data.skillFish.id,lightningFish);
        lightningFish.init(data,recovery);
    }

    /** 招财猫 */
    addFortuneCat(data:any,recovery:boolean = false){
        let fortuneCat = new FortuneCat();
        this.node.addChild(fortuneCat);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.FORTUNE_CAT).set(data.skillFish.id,fortuneCat);
        fortuneCat.init(data,recovery);
    }

    /**雷神锤 */
    addHammerFish(data :any,recovery:boolean = false){
        let hammerFish = new HammerFish();
        this.node.addChild(hammerFish);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.HAMMER_FISH).set(data.skillFish.id,hammerFish);
        hammerFish.init(data,recovery);
    }

    /**吞噬天下 */
    addDevourWorld(data:any,recovery:boolean = false){
        let devourWorld = new DevourWorld();
        this.node.parent.addChild(devourWorld,-1);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.DEVOUR_WORLD).set(data.skillFish.id,devourWorld);
        devourWorld.init(data,recovery);
    }

    /**深渊屠魔 */
    addAbyssDemons(data:any,recovery:boolean = false){
        let abyssDemons = new AbyssDemons();
        this.node.parent.addChild(abyssDemons,-1);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.ABYSS_DEMONS).set(data.skillFish.id,abyssDemons);
        abyssDemons.init(data,recovery);
    }
    /**魔窟蟹皇 */
    addCrabKing(data:any,recovery:boolean = false){
        let crabKing = new CrabKing();
        this.node.parent.addChild(crabKing);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.CRAB_KING).set(data.skillFish.id,crabKing);
        crabKing.init(data,recovery);
    }
    /**远古圣龙 */
    addHolyDragon(data:any,recovery:boolean = false){
        let holyDragon = new HolyDragon();
        this.node.parent.addChild(holyDragon);
        holyDragon.setSiblingIndex(JiesuanManager.getInstance().node.getSiblingIndex());
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.HOLY_DRAGON).set(data.skillFish.id,holyDragon);
        holyDragon.init(data,recovery);
    }
    /**幸运转盘 */
    addLuckyTurntable(data:any,recovery:boolean = false){
        let luckyTurntable = new LuckyTurntable();
        TaskManager.getInstance().node.addChild(luckyTurntable);
        luckyTurntable.setPosition(this.node.parent.parent.convertToNodeSpaceAR(cc.v2(0,0)));
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE).set(data.skillFish.id,luckyTurntable);
        luckyTurntable.init(data,recovery);
    }

    /**竞猜大赢家 */
    addBigWinner(data:any,recovery:boolean = false){
        let bigwinnerFish = new BigWinnerFish();
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(player.getIsPlayerSelf()){
            GameUIManager.getInstance().node.addChild(bigwinnerFish,MAX_ZINDEX);
        }else{
            this.node.addChild(bigwinnerFish);
        }
        
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.BIG_WINNER).set(data.skillFish.id,bigwinnerFish);
        bigwinnerFish.init(data,recovery);
    }
	/**赤焰凤凰 */
    addFlamPhoenix(data:any,recovery:boolean = false){
        let flamPhoenix = new FlamPhoenix();
        this.node.addChild(flamPhoenix);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.FLAME_PHOENIX).set(data.skillFish.id,flamPhoenix);
        flamPhoenix.init(data,recovery);
    }
    /**烈火麒麟 */
    addFireUnicorn(data:any,recovery:boolean = false){
        let fireUnicorn = new FireUnicorn();
        this.node.addChild(fireUnicorn);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.FIRE_UNICORN).set(data.skillFish.id,fireUnicorn);
        fireUnicorn.init(data,recovery);
    }
    /**发财树 */
    addRichTree(data:IKillFish){
        let richTree = new RichTree();
        this.node.addChild(richTree);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.RICH_TREE).set(data.fishGameId,richTree);
        richTree.init(data);
    }
    /**聚宝盆 */
    addTreasureBowl(data:IKillFish){
        let treasureBowl = new TreasureBowl();
        this.node.addChild(treasureBowl);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.TREASURE_BOWL).set(data.fishGameId,treasureBowl);
        treasureBowl.init(data);
    }
    /**财神 */
    addGodWealth(data:any,recovery:boolean = false){
        let godWealth = new GodWealth();
        this.node.parent.addChild(godWealth,999);
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.GOD_OF_WEALTH).set(data.skillFish.id,godWealth);
        godWealth.init(data,recovery);
    }
    
    /**
     * 
     * @param pos 通用爆炸
     * @param call 
     */
    showCommonBomb(pos:cc.Vec3,call:Function,isXuLi:boolean){
        let bomb = new BombFish();
        this.node.addChild(bomb);
        bomb.shwoBomb(pos,call,isXuLi);
    }

    /**
     * 发送功能鱼击中鱼
     * @param hitFishObj 
     */
    sendDataEvent(hitFishObj:any){
        let _hitFishObj = {
            playerId: hitFishObj.playerId,
            attackNum: hitFishObj.attackNum,
            id: hitFishObj.id,
            fishId:hitFishObj.fishId,
        };
        GameProxy.getInstance().sendDataEvent(ProtoId.FISHSILLFISHHit_NOTICE, _hitFishObj);
    }

    /**技能鱼是否要改变炮台 */
    isChangeBattery(fishId:number):boolean{
        let fishType = GlobalCsvData.getInstance().getFishSkillConfById(fishId).type;
        switch (fishType) {
            case GameDefine.EBatteryType.BIT:
            case GameDefine.EBatteryType.LASER:
            case GameDefine.EBatteryType.SWEEPEND:
                return true;
            default:
                return false;
        }
    }

    /**
     * 玩家炮台变化
     * @param player 
     * @param id 鱼唯一id
     */
     changeBattery(player:Player,skillFish?:IFishSkillFishInfo,recovery:boolean = false){
        if(skillFish){
            if(!this.isChangeBattery(skillFish.fishId)){
                return;
            }
        }
        let type = player.getBatteryType();
        let pos = null
        if(!recovery){
            pos = NormalFishManager.getInstance().getFishByOrdinal(skillFish.id).node.position;
        }
        BatteryManager.getInstance().changeBattery(player,recovery,pos).then((battery)=>{
            if(!battery) return;
            switch (type) {
                case GameDefine.EBatteryType.BIT:
                case GameDefine.EBatteryType.LASER:
                    battery.initSkillFishInfo(skillFish)
                    if(recovery){
                        this.reconnectionSkillBattery(player,skillFish);
                    }else{
                        this.moveSkillBullet(player,skillFish);
                    }
                    break;
                case GameDefine.EBatteryType.SWEEPEND:
                    battery.setSkillFishInfo(skillFish,recovery);
                    break;
                default:
                    break;
            }
        });
    }

    /**
     * 创建特殊子弹
     * @param player 技能鱼所属玩家
     * @param pos 技能鱼位置
     * @param path 子弹预制体路径
     * @param id 技能鱼唯一id
    */
    createSKillBullet(player:Player,path:string,skillFish:IFishSkillFishInfo,pos?:cc.Vec2){
        BulletManager.getInstance().createSKillBullet(player,path,skillFish.id,pos).then((bullet:any)=>{
            if(!pos){
                bullet.node.active = false;
            }
            bullet.initSkillFishInfo(skillFish);
            bullet.setPlayId(player.getPlayId());
            this.moveSkillBullet(player,skillFish);
        });
    }

    /**移动子弹到炮口 */
    moveSkillBullet(player:Player,skillFish:IFishSkillFishInfo){
        let type = player.getBatteryType();
        let battery = BatteryManager.getInstance().getBatteryByPosID<SkillBatteryBase>(player.getBatteryPosId(),type);
        if(battery && battery.state == GameInterface.EBatteryState.READYING){
            let bullet = undefined;
            if(type == GameDefine.EBatteryType.BIT){
                bullet = BulletManager.getInstance().getShootBitBulletArray()[player.getBatteryPosId()];
            }else{
                bullet = BulletManager.getInstance().getShootLaserBulletArray()[player.getBatteryPosId()];
            }
            if(bullet&&bullet.attackNum == GameDefine.ESkillButtleState.STANDBY){
                let end = battery.getPlaceButtlePos();
                bullet.move(end).then(()=>{
                    bullet.node.active = true;
                    bullet.node.removeFromParent();
                    battery.addButtle(bullet.node);
                    battery.state = GameInterface.EBatteryState.READY;
                    bullet.node.angle = 0;
                    bullet.updateState(GameDefine.ESkillButtleState.READY);
                    battery.updateState(skillFish);
                    let data = GlobalDataCenter.getInstance().getDataByKey(ProtoId.FISHSKILLFISH_USE.toFixed() + skillFish.id);
                    if(data){
                        BatteryManager.getInstance().shootSkillButtle(data);
                    }
                });
            }
        }      
    }

    /**更新子弹状态 */
    updateSkillBulletState(player:Player,attackNum?:number,isMust:boolean = false){
        let posId = player.getBatteryPosId();
        let type = player.getBatteryType();
        switch (type) {
            case GameDefine.EBatteryType.BIT:
                let bitBullet = BulletManager.getInstance().getShootBitBulletArray()[posId];
                if(!bitBullet || bitBullet.attackNum == GameDefine.ESkillButtleState.STANDBY){
                    return;
                }
                bitBullet.updateState(attackNum,isMust,()=>{
                    BatteryManager.getInstance().getBatteryByPosID<SkillBatteryBase>(posId,player.getBatteryType()).changeBatteryToCom();
                })
                break;
            case GameDefine.EBatteryType.LASER:
                let laserBullet = BulletManager.getInstance().getShootLaserBulletArray()[posId];
                if(!laserBullet || laserBullet.attackNum == GameDefine.ESkillButtleState.STANDBY){
                    return;
                }
                let state = laserBullet.attackNum;
                if(state == attackNum){
                    return;
                }
                laserBullet.updateState(attackNum);
                if(attackNum == null){
                    BatteryManager.getInstance().getBatteryByPosID<SkillBatteryBase>(posId,player.getBatteryType()).changeBatteryToCom();
                    return;
                }
                laserBullet.checkCollision(player);

                break;
        }
    }

    reconnectionSkillBattery(player:Player,skillFish?:IFishSkillFishInfo){
        let type = player.getBatteryType();
        let posId = player.getBatteryPosId();
        let battery = BatteryManager.getInstance().getBatteryByPosID<SkillBatteryBase>(player.getBatteryPosId(),type);

        let bullet = null;
        if(type == GameDefine.EBatteryType.BIT){
            bullet = BulletManager.getInstance().getShootBitBulletArray()[player.getBatteryPosId()];
        }else if(type == GameDefine.EBatteryType.LASER){
            bullet = BulletManager.getInstance().getShootLaserBulletArray()[player.getBatteryPosId()];
        }

        if(skillFish.state != 0&&!battery.checkDurationTime(skillFish.state)){//重连时间过长
            let attackNum = 2;
            if(type == GameDefine.EBatteryType.LASER){
                bullet && bullet.initSkillFishInfo(skillFish);
                bullet && bullet.updateState(-1);
                return;
            }
            bullet && (bullet.node.active = false);

            let hitFishObj = {
                playerId: player.getPlayId(),
                attackNum: attackNum,
                id: skillFish.id,
                fishId:[]
            }
            // console.log("测试点 reconnectionSkillBattery");
            SkillFishManager.getInstance().sendDataEvent(hitFishObj);
            return;
        }

        battery.setBatteryDegree(skillFish.angle);
        if(bullet){
            if(type == GameDefine.EBatteryType.BIT){
                if(skillFish.state != 0){//子弹已经发射
                    bullet.isRun = true;
                    bullet.node.removeFromParent();
                    BulletManager.getInstance().node.addChild(bullet.node);
                }else{
                    bullet.node.active = true;
                    bullet.node.removeFromParent();
                    battery.addButtle(bullet.node);
                    bullet.updateState(GameDefine.ESkillButtleState.READY);
                }
                bullet.reconnection(player,skillFish,battery.getPlaceButtlePos());
            }else if(type == GameDefine.EBatteryType.LASER){
                bullet.node.stopAllActions();
                bullet.node.removeFromParent();
                battery.addButtle(bullet.node);
                bullet.initSkillFishInfo(skillFish);
                bullet.node.active = true;
                bullet.updateState(GameDefine.ESkillButtleState.READY);
            }
            battery.reconnection(skillFish);

            let data = GlobalDataCenter.getInstance().getDataByKey(ProtoId.FISHSKILLFISH_USE.toFixed() + skillFish.id);
            if(data){
                BatteryManager.getInstance().shootSkillButtle(data);
            }
        }else{
            let path:string = null;
            if(type == GameDefine.EBatteryType.BIT){
                path = RES_PATH.BIT_CRAB;
            }else if(type == GameDefine.EBatteryType.LASER){
                path = RES_PATH.LASER_CRAB
            }
            BulletManager.getInstance().createSKillBullet(player,path,skillFish.id).then((_bullet:any)=>{
                _bullet.setPlayId(player.getPlayId());
                if(type == GameDefine.EBatteryType.BIT){
                    if(skillFish.state != 0){//子弹已经发射
                        _bullet.isRun = true;
                    }else{
                        _bullet.node.removeFromParent();
                        battery.addButtle(_bullet.node);
                        if(posId > 1){
                            _bullet.node.angle = _bullet.node.angle - 180;
                        }
                    }
                    _bullet.updateState(GameDefine.ESkillButtleState.READY)
                    _bullet.reconnection(player,skillFish,battery.getPlaceButtlePos());
                }else if(type == GameDefine.EBatteryType.LASER){
                    _bullet.node.removeFromParent();
                    battery.addButtle(_bullet.node);
                    if(posId > 1){
                        _bullet.node.angle = _bullet.node.angle - 180;
                    }
                    _bullet.initSkillFishInfo(skillFish);
                    _bullet.updateState(GameDefine.ESkillButtleState.READY);
                }
                battery.reconnection(skillFish);
                let data = GlobalDataCenter.getInstance().getDataByKey(ProtoId.FISHSKILLFISH_USE.toFixed() + skillFish.id);
                if(data){
                    BatteryManager.getInstance().shootSkillButtle(data);
                }
            });
        }
    }

    /**
     * 加载spine
     * @param node 
     * @param pathStr 
     * @returns 
     */
    loadSpine(node:cc.Node,pathStr:string):Promise<void>{ //BOMB_CRAB_SPIN
        return new Promise((resolve,rejcet)=>{
            // console.log("测试点 加载spine资源 ", pathStr);
            window["AssetsUtil"].loadBundleSpine("FishBundle", pathStr, function(asset: sp.SkeletonData){
                if (cc.isValid(node)) {
                    node.getComponent(sp.Skeleton).skeletonData = asset;
                    resolve();
                }else{
                    rejcet();
                }
            }.bind(this));
        })
    }
   
    /**
     * 获取保存的技能鱼信息
     */
    delKillFishInfo(id:any){
        delete this.killFishInfo[id];
    }

    /**技能炮台结束 */
    proOtherSkillFishOver(data:IFishSkillFishOver){
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player.getIsPlayerSelf()){
            let posId = player.getBatteryPosId();
            let battery = BatteryManager.getInstance().getBatteryByPosID<SkillBatteryBase>(posId,GameDefine.EBatteryType.BIT);
            if(battery && battery.state == GameInterface.EBatteryState.READY){
                battery.changeBatteryToCom();
            }
        }
    }
    
    /**
     * 技能鱼结束播放彩盘等
     * @param data 技能鱼结束服务器数据
     * @param id 延迟显示的技能鱼唯一id
     */
    proSkillFishOver(data:IFishSkillFishOver,skillfishType?:number){
        // console.log("技能鱼结束通知",skillfishType)
        if(!data){
            // console.log("技能鱼结束没有数据")
            return;
        }
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player){
            return;
        }
        
        let fishId = player.getFishSkillFishInfo(data.skillFishId)?.fishId;
        console.log("技能鱼结束通知",fishId)
        if (fishId) {
            let skillType = skillfishType || GlobalCsvData.getInstance().getFishSkillConfById(fishId).type;
            // console.log("技能鱼结束",skillType)
            if(this.skillFishMap.get(skillType).has(data.skillFishId)){//技能鱼动画还没有播放完
                // console.log("技能鱼动画还没有播放完")
                this.killFishInfo[data.skillFishId] = data;
                if(skillType == GameDefine.SKILLFISHTYPE.FLAME_PHOENIX){//凤凰结束由服务器控制
                    this.skillFishMap.get(skillType).get(data.skillFishId).useOver(data);
                }else if(skillType == GameDefine.SKILLFISHTYPE.BIG_WINNER){
                    if(!player.getIsPlayerSelf()){//自己打死了竞猜大赢家别人的由服务器控制
                        this.delSkillFish(GameDefine.SKILLFISHTYPE.BIG_WINNER,data.skillFishId);
                    }
                }else if(skillType == GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE){
                    if(!player.getIsPlayerSelf()){//幸运大转盘转圈由客户端控制
                        this.delSkillFish(GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE,data.skillFishId);
                    }
                }
                return;
            }
            console.log("技能鱼结束",skillType)
            GameScene.getInstance().getPlayerByUid(data.playerId).delFishSkillFishInfo(data.skillFishId);
            switch (skillType) {
                case GameDefine.SKILLFISHTYPE.LASER_FISH: /**激光蟹 */
                case GameDefine.SKILLFISHTYPE.BOMB_FISH: /**炸弹蟹 */
                case GameDefine.SKILLFISHTYPE.LIGHTNING_FISH: /**闪电鱼 */
                case GameDefine.SKILLFISHTYPE.BOMB_PUFFER: /**炸弹河豚 */
                case GameDefine.SKILLFISHTYPE.SERIAL_BOMB: /**连环炸弹 */
                case GameDefine.SKILLFISHTYPE.BIT_FISH:   /**钻头蟹 */  
                case GameDefine.SKILLFISHTYPE.FORTUNE_CAT : /**招财猫 */
                case GameDefine.SKILLFISHTYPE.HAMMER_FISH : /**雷神锤 */
                    this.showRibbonNoCoin(data,fishId)
                    break
                case GameDefine.SKILLFISHTYPE.CYCLONE_FISH: /**旋风精灵 */
                case GameDefine.SKILLFISHTYPE.ABYSS_DEMONS : /**深渊屠魔 */
                case GameDefine.SKILLFISHTYPE.CRAB_KING : /**魔窟蟹皇 */
                case GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE : /**幸运转盘 */
                case GameDefine.SKILLFISHTYPE.BIG_WINNER : /**竞猜大赢家 */
                case GameDefine.SKILLFISHTYPE.FIRE_UNICORN : /**烈火麒麟 */
                case GameDefine.SKILLFISHTYPE.DEVOUR_WORLD : /**吞噬天下 */
                case GameDefine.SKILLFISHTYPE.HOLY_DRAGON : /**远古圣龙 */
                    this.showRibbonAndCoin(data,fishId)
                    break
                case GameDefine.SKILLFISHTYPE.SWEEP_END_FIST : /**横扫末日 */
                    player.setBatteryType(GameDefine.EBatteryType.COMMOM);
                    BatteryManager.getInstance().changeBattery(player).then(()=>{
                        this.showRibbonNoCoin(data,fishId);
                    })
                    break
                default:
                    break;
            } 
        }
    }

    /**
     *展示转盘 更新总金币
     */
    showRibbonAndCoin(killInfo:IFishSkillFishOver,fishType:any,pos?:cc.Vec3){
        /**如果显示彩带动画 */
        let player = GameScene.getInstance().getPlayerByUid(killInfo.playerId);
        if (cc.isValid(JiesuanManager.getInstance().getRibbonBySkillFish(killInfo.skillFishId))) {
            JiesuanManager.getInstance().retrieveRibbon(killInfo,player,() =>{
                this.updataBatteryInfoGold(killInfo,fishType,killInfo.skillFishId,player,killInfo.totalGold)
            },pos)
        }else{
            this.updataBatteryInfoGold(killInfo,fishType,killInfo.skillFishId,player,killInfo.totalGold)
        }
    }

     /**
     *展示转盘 单次已经更新金币 
     */
    showRibbonNoCoin(killInfo:IFishSkillFishOver,fishType:any,pos?:cc.Vec3){
        let player = GameScene.getInstance().getPlayerByUid(killInfo.playerId);
        if (cc.isValid(JiesuanManager.getInstance().getRibbonBySkillFish(killInfo.skillFishId))) {
            JiesuanManager.getInstance().retrieveRibbon(killInfo,player,() =>{
                this.updataBatteryInfoGold(killInfo,fishType,killInfo.skillFishId,player,killInfo.totalGold)
            },pos)
        }else{
            this.updataBatteryInfoGold(killInfo,fishType,killInfo.skillFishId,player,killInfo.rewardGold)
        }
    }

    /**更新金币 */
    updataBatteryInfoGold(killInfo:IFishSkillFishOver,fishType:any,fishOrdinalId:any,player:any,goldNum:number){
        // console.log(`功能鱼获得总金币=${killInfo.totalGold}  实际增加金额1=${killInfo.realGold} 实际增加金额2=${goldNum} `)
        ColorWheelManager.getInstance().addWheelData(killInfo.totalGold,killInfo.playerId,fishType,fishOrdinalId,null,()=>{
            this.delKillFishInfo(killInfo.skillFishId);

            if (goldNum > 0) {
                BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(goldNum));
            }
        },killInfo.betNum) 
    }

    /**
     * 筛选功能鱼能攻击的鱼
     * @param pos 攻击点位置
     * @param range  攻击范围
     * @param rangeType 攻击类型
     * @returns 
     */
    getFishByRange(pos:cc.Vec3,range:any,rangeType :any,action :boolean = true):number[]{
        return NormalFishManager.getInstance().getFishByRange(pos,range,rangeType,action).fishIdList;
    }

    deleteAttack(id:number,laserId?:number){
        if(laserId){
            this.skillFishMap.get(GameDefine.SKILLFISHTYPE.LASER_FISH).get(laserId)?.deleteAttack(id);
        }else{
            this.skillFishMap.get(GameDefine.SKILLFISHTYPE.LASER_FISH).forEach(skillFishNode => {
                skillFishNode.deleteAttack(id);
            });
        }
    }

    clearAttackNode(laserId:number){
        this.skillFishMap.get(GameDefine.SKILLFISHTYPE.LASER_FISH).get(laserId)?.clear();
        this.delSkillFish(GameDefine.SKILLFISHTYPE.LASER_FISH,laserId);
    }

    getLaserFishById(laserId:number):LaserFish{
        return this.skillFishMap.get(GameDefine.SKILLFISHTYPE.LASER_FISH).get(laserId);
    }
    /**远古圣龙和赤焰凤凰专场有火焰 */
    loadSkillBossFire(fishId:number){
        fishId = GlobalCsvData.getInstance().getFishInfoById(fishId)?.resId;
        let path = null
        if(fishId == GameDefine.FISHID.HOLY_DRAGON){
            path = RES_PATH.HOLY_DRAGON_FIRE;
        }else if(fishId == GameDefine.FISHID.FLAME_PHOENIX){
            path = RES_PATH.FLAM_PHOENIX_FIRE;
        }
        if(!path){
            return;
        }
        if(cc.isValid(this.node.getChildByName("skillBossBg"))){
            if(this.node.getChildByName("skillBossBg").getChildByName("" +fishId)){
                return;
            }
        }
        this.deleteSkillBossFire();
        let skillBossBg:cc.Node = new cc.Node();
        skillBossBg.name = "skillBossBg";
        this.node.addChild(skillBossBg);

        if(fishId == GameDefine.FISHID.FLAME_PHOENIX){
            window["AssetsUtil"].loadBundleImg("FishBundle", RES_PATH.ROOM_BOSS_COMMING, null, function(res: cc.SpriteFrame){
                if(cc.isValid(this.node.getChildByName("skillBossBg"))){
                    let roomBossBg:cc.Node = new cc.Node();
                    roomBossBg.addComponent(cc.Sprite);
                    roomBossBg.getComponent(cc.Sprite).sizeMode = cc.Sprite.SizeMode.CUSTOM;
                    roomBossBg.getComponent(cc.Sprite).spriteFrame = res;
                    
                    roomBossBg.height = 720;
                    roomBossBg.width = cc.view.getDesignResolutionSize().width;
                    roomBossBg.setPosition(780,360);
                    roomBossBg.opacity = 30;
                    skillBossBg.addChild(roomBossBg);
                    cc.tween(roomBossBg)
                        .repeatForever(
                            cc.tween().to( 1 , { opacity : 100} ).to( 1 , { opacity : 30} )
                        )
                        .start();
                }
            }.bind(this));
        }

        let skillBossFire:cc.Node = new cc.Node();
        skillBossFire.name = fishId +"";
        skillBossFire.addComponent(sp.Skeleton);
        skillBossBg.addChild(skillBossFire);
        skillBossFire.setPosition(780,0);
        skillBossFire.getComponent(sp.Skeleton).premultipliedAlpha = false;
        SkillFishManager.getInstance().loadSpine(skillBossFire,path).then(()=>{
            if(cc.isValid(this.node.getChildByName("skillBossBg"))){
                // console.log("测试点 播放动画 111");
                skillBossFire.getComponent(sp.Skeleton).setAnimation(1,"animation",true);
                let skillBossFire_1 = cc.instantiate(skillBossFire);
                skillBossFire_1.scaleY = -1;
                skillBossBg.addChild(skillBossFire_1);
                skillBossFire_1.setPosition(780,720);
                skillBossFire_1.getComponent(sp.Skeleton).setAnimation(1,"animation",true);
            }
        },()=>{
            // console.log("场景火焰加载失败");
        })
    }

    deleteSkillBossFire(isMust:boolean = false){
        if(isMust){
            this.node.getChildByName("skillBossBg")?.removeFromParent();
            return;
        }
        if(this.skillFishMap.get(GameDefine.SKILLFISHTYPE.HOLY_DRAGON).size != 0 || this.skillFishMap.get(GameDefine.SKILLFISHTYPE.FLAME_PHOENIX).size != 0){
            return;
        }
        this.node.getChildByName("skillBossBg")?.removeFromParent();
    }
}
