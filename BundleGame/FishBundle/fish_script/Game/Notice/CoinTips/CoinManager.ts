import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../Data/GlobalDefine";
import AudioManager from "../../../Manager/AudioManager";
import PoolManager from "../../../Manager/PoolManager";
import MathUtil from "../../../Utils/MathUtils";
import { BatteryInfoManager } from "../../Core/Battery/BatteryInfoManager";
import { NormalFishManager } from "../../Core/Fish/NormalFishManager";
import GameData from "../../Core/Player/GameData";
import GameDefine from "../../Define/GameDefine";
import { ICoinList , IKillFish } from "../../Define/GameInterface";
import { GameScene } from "../../GameScene";
import GameResManager from "../../Resource/GameResManager";
import Coin from "./Coin";
import CoinNum from "./CoinNum";

const {ccclass, property} = cc._decorator;

export enum ECoinType{
    /**金币 */
    GOLD_COIN = 0,
    /**银币 */
    SILVER_COIN = 1,
    /**红包 */
    RED_ENVELOPES = 2,
}

@ccclass
export default class CoinManager extends cc.Component {
    /**金币动画 */
    private goldCoinPrefab:cc.Prefab = null;
    /**银币动画 */
    private silverCoinPrefab:cc.Prefab = null;
    /**金币数值动画 */
    private coinNumPrefab:cc.Prefab = null;

    private static instance: CoinManager = null;
    public static getInstance(): CoinManager {
        return CoinManager.instance;
    }
    coinList:ICoinList[] = [] as ICoinList[];


    onLoad(){
        CoinManager.instance = this;
        this.coinList.push({coinAnim:"GoldAnim",coinName:"gold_Num",type:ECoinType.GOLD_COIN});
        this.coinList.push({coinAnim:"SilverAnim",coinName:"silver_Num",type:ECoinType.SILVER_COIN});
        this.coinList.push({coinAnim:"GoldAnim",coinName:"gold_Num",type:ECoinType.RED_ENVELOPES});
    }

    onDestroy(){
        this.goldCoinPrefab && PoolManager.getInstance().clearPool(this.goldCoinPrefab.name);
        this.silverCoinPrefab && PoolManager.getInstance().clearPool(this.silverCoinPrefab.name);
        this.coinNumPrefab && PoolManager.getInstance().clearPool(this.coinNumPrefab.name);
    }
    
    clear(){//切场景时
        cc.director.getScheduler().unscheduleAllForTarget(this);
        let fishChilds = this.node.children;
        for (let index = fishChilds.length - 1; index >= 0; index--) {
            let childNode = fishChilds[index];
            if (cc.isValid(childNode)) {
                PoolManager.getInstance().putNode(childNode)
            }
        }
    }

    /**
     * 更新展示金币
     * @param data 
     * @returns 
     */
    showCoinAnima(data: IKillFish,callBack?:Function,cointype?:any,isself?:boolean){
        if(Number(data.bonus) <= 0){
            callBack && callBack()
            return;
        }
        
        cointype = ECoinType.GOLD_COIN;
        // if(!data.player.getIsPlayerSelf()){
        //     coinType = ECoinType.SILVER_COIN;
        // }

        // if (cointype != undefined) {  //外部传入 用外部的类型
        //     coinType = cointype;
        // }

        let isSelf = data.player.getIsPlayerSelf()
        if (isself) {
            isSelf = isself
        }

        let fishInfo = GlobalCsvData.getInstance().getFishInfoById(data.fishId);
        let coinNum = fishInfo?.coinNum //播放几个金币
        if(data.type == 1){
            coinNum = MathUtil.GetRandomNum(18 , 24);
            let player = GameScene.getInstance().getPlayerByUid(data.fishGameId);
            if(player){
                BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(-data.bonus));
            }
            this.createBatteryCoin(cointype,coinNum,data,callBack,isSelf);
            return;
        }
        if(coinNum <= 0){
            callBack && callBack()
            return;
        }
        //---------------------------------------
        if(fishInfo?.fishType == 1){
            coinNum = 2;
        }
        if(coinNum > 10){
            coinNum = 6;
        }

        if(coinNum > 6){
            coinNum = 4;
        }
        //---------------------------------------
        if (fishInfo?.fishDish > 1) { //有彩盘的都不显示鱼金币数
            if(GameData.getIsGoldRoom()){
                cointype = ECoinType.RED_ENVELOPES;
            }
            this.createCoin(cointype,coinNum,data,callBack,isSelf);
        }else{
            let ratio = null;
            let skillInfo = data.player.getFishSkillFishInfo(data.weaponType);
            if(skillInfo){
                let fishId = skillInfo.fishId;
                if(GlobalCsvData.getInstance().getFishSkillConfById(fishId)?.type == GameDefine.SKILLFISHTYPE.BOMB_PUFFER){
                    ratio = skillInfo.ratio[0] || null;
                }
            }else{
                ratio = data.multi;
                if(ratio && ratio < 2){
                    ratio = null;
                }
            }
            
            this.createCoinNum(cointype,coinNum,data,Number(data.bonus),ratio,callBack,isSelf);
        }
    }

    /**
     * 创建炮台金币动画接口
     * @param type 金币类型
     * @param num 金币个数
     * @param data 源数据 
     * @param callBack 结束回调
     */
     createBatteryCoin(type:ECoinType,num:number,data:IKillFish,callBack?:Function,isSelf:boolean = false){
        let bombNode = NormalFishManager.getInstance().getBombEffect();
        this.node.addChild(bombNode);
        bombNode.position = data.srcPos
        bombNode.zIndex = 0;
        bombNode.getComponent(sp.Skeleton).setAnimation(0, `jb2`, false);
        bombNode.getComponent(sp.Skeleton).setCompleteListener(() => {
            PoolManager.getInstance().putNode(bombNode);
        })
        if(data.srcPos.y > 360){
            data.srcPos.y -= 20;
        }
        this.createCoin(type,num,data,callBack,isSelf);
    }
    /**
     * 创建纯金币动画接口
     * @param type 金币类型
     * @param num 金币个数
     * @param data 源数据 
     * @param callBack 结束回调
     */
    createCoin(type:ECoinType,num:number,data:IKillFish,callBack?:Function,isSelf:boolean = false){
        if(isSelf&&this.checkInterval()&&type != ECoinType.RED_ENVELOPES){
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_coin_drop,true);
        }
        let idx = 0;
        let scheduleCall = ()=>{ 
            if(!cc.isValid(this.node)){
                return;
            }
            let off = 30;
            if(num > 5){
                off = 20;
            }
            if(num > 10){
                off = 10;
            }
            if(num > 15){
                off = 5;
            }
            
            let startPos = data.srcPos.x - (num/2 * (10 + 22.5));
            let pos = cc.v3(startPos + idx * (10 + 45),data.srcPos.y);
            // let pos = new cc.Vec3(MathUtil.GetRandomNum(data.srcPos.x - off * (num - 2),data.srcPos.x + off * (num - 2)),MathUtil.GetRandomNum(data.srcPos.y - 20,data.srcPos.y + 20));
            this.loadCoin(type,data,pos,data.destPos,idx == num - 1,callBack);
            idx += 1;
            if(idx > num - 1){
                this.unschedule(scheduleCall);
            }
        }

        if(type == ECoinType.RED_ENVELOPES){
            for (let index = 0; index < num; index++) {
                scheduleCall();
            }
        }else{
            this.schedule(scheduleCall, 0.15);
        }
    }

    async loadCoin(type:ECoinType,data:IKillFish,startPos:cc.Vec3,endPos:cc.Vec3,isLast:boolean,callBack?:Function){
        let coinNode = null
        if (type == ECoinType.GOLD_COIN || type == ECoinType.RED_ENVELOPES) {
            this.goldCoinPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.goldCoinPrefab,RES_PATH.GOLD_COIN_PREFEB)
            coinNode = PoolManager.getInstance().getNode(this.goldCoinPrefab,Coin);
        }else if (type == ECoinType.SILVER_COIN) {
            this.silverCoinPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.silverCoinPrefab,RES_PATH.SILVER_COIN_PREFEB)
            coinNode = PoolManager.getInstance().getNode(this.silverCoinPrefab,Coin);
        }
        if (coinNode && cc.isValid(this.node)) {
            coinNode.active = false;
            coinNode.setPosition(startPos);
            this.node.addChild(coinNode);
            if(isLast){
                coinNode.getComponent(Coin).init(this.coinList[type],endPos,()=>{
                    PoolManager.getInstance().putNode(coinNode);
                    callBack && callBack()
                },data.player);
            }else{
                coinNode.getComponent(Coin).init(this.coinList[type],endPos,()=>{
                    PoolManager.getInstance().putNode(coinNode);
                },data.player);
            }
        }
    }

    /**
     * 创建带金币的金额显示的金币动画接口
     * @param type 金币类型
     * @param num 金币个数
     * @param goldNum 金币的金额
     * @param ratio 金币的倍率
     * @param callBack 结束回调
     */
    createCoinNum(type:ECoinType,num:number,data:IKillFish,goldNum:number,ratio?:number,callBack?:Function,isSelf:boolean = false){
        this.addCoinNumAnima(data).then((node:cc.Node)=>{
            if(!node) return;
            let coinNumCom = node.getComponent(CoinNum)
            coinNumCom.initCommonInfo(type,data.srcPos,goldNum,ratio)
            coinNumCom.showCommonJumpAni(()=>{
                PoolManager.getInstance().putNode(node);
                if(GameData.getIsGoldRoom()){
                    type = ECoinType.RED_ENVELOPES;
                }
                this.createCoin(type,num,data,callBack,isSelf);
            })
        })
    }

    addCoinNumAnima(data:IKillFish):Promise<cc.Node>{
        return new Promise<cc.Node>(async (resolve)=>{
            if(!cc.isValid(this.node)){
                resolve(null);
                return;
            }
            this.coinNumPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.coinNumPrefab,RES_PATH.GOLD_NUM_PREFEB)
            if(cc.isValid(this.node)){
                let goldNumN = PoolManager.getInstance().getNode(this.coinNumPrefab,CoinNum);
                this.node.addChild(goldNumN);
                goldNumN.getComponent(CoinNum).init(data.player)
                resolve(goldNumN)
            }
        })
    }

    timeTemp = 0
    /**
     * 多少秒内不能重复播放声音
     * @param time 间隔时间默认200毫秒
     * @returns 
     */
    checkInterval(time:number = 1000){
        let LOWEST = time;
        let curTime = new Date().getTime();
        if (curTime >= this.timeTemp + LOWEST){
            this.timeTemp = curTime;
            return true;
        }

        return false;
    }

    /**检测是否包含我自己的金币 */
    checkMyselfCoin(){
        for (let index = 0; index < this.node.children.length; index++) {
            let coinNode = this.node.children[index];
            if((coinNode.getComponent(Coin) && coinNode.getComponent(Coin).getIsSelf()) || 
                (coinNode.getComponent(CoinNum) && coinNode.getComponent(CoinNum).getIsSelf()) ){
                return true
            }
        }

        return false
    }
}
