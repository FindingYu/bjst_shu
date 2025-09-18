import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import GlobalUserData from "../../../Data/GlobalUserData";
import AudioManager from "../../../Manager/AudioManager";
import MathUtil from "../../../Utils/MathUtils";
import { BatteryInfoManager } from "../../Core/Battery/BatteryInfoManager";
import { BatteryManager } from "../../Core/Battery/BatteryManager";
import { NormalFishManager } from "../../Core/Fish/NormalFishManager";
import GameData from "../../Core/Player/GameData";
import { IKillFish } from "../../Define/GameInterface";
import { GameScene } from "../../GameScene";
import GameResManager from "../../Resource/GameResManager";
import CoinManager, { ECoinType } from "../CoinTips/CoinManager";
import ColorWheelManager from "../ColorWheelTips/ColorWheelManager";

const {ccclass, property} = cc._decorator;

const DELAY_TIME = 0.15
@ccclass
export default class JieSuanBanner extends cc.Component {

    //彩带
    @property(cc.Sprite)
    banner:cc.Sprite = null

    //鱼
    @property(cc.Sprite)
    fishIcon1:cc.Sprite = null
    //鱼
    @property(cc.Sprite)
    fishIcon2:cc.Sprite = null
    
    //金币提示 外部有调用到，删除时注意
    @property(cc.Label)
    money: cc.Label = null;

    //金币滚动
    @property(cc.Node)
    jumpMoney: cc.Node = null;

    //金币正在滚动
    private coinJumpMap:number[] = []
    private currentMoney:number = 0;
    private totalMoney:number = 0;
    private coinRecovery:boolean = false;
    private callBack:Function = null;
    private coinJumpTimer:any = null;
    private coinRecoveryTimer:any = null;
    private jumpIdx:number = 0
    private originSize:cc.Size = cc.size(0,0)
    private obj:any = null
    private objTween:cc.Tween = null;
    private totalAllCount:number = 0;
    private showGoldText:boolean = true;
    private jumpMoneyPos:cc.Vec3 = null;
    private playerId:number = null;

    init(skillFish:any,playerId:number){  
        this.money.string = "";
        this.playerId = playerId; 
        if(playerId == window["net_ctr"].getPlayId()){
            this.node.opacity = 255;
            this.jumpMoney.opacity = 255;
			this.money.node.opacity = 255;
        }else{
            this.node.opacity = 100;
            this.jumpMoney.opacity = 100;
			this.money.node.opacity = 100;
        }
        // console.log(`初始化金币数 = ${Number(skillFish.totalGold)} 总攻击次数${skillFish.totalAttackNum} 当前击次数${skillFish.curAttackNum}`)
        this.originSize = this.banner.node.getContentSize()
        this.coinJumpMap = []
        this.currentMoney = Number(skillFish.totalGold)
        this.updataBaneerWidth(this.currentMoney)
        this.totalMoney = 0
        this.jumpIdx = 0
        this.callBack = null
        this.jumpMoney.active = false
        this.coinRecovery = false
        let resId = GlobalCsvData.getInstance().getFishInfoById(skillFish.fishId)?.resId;
        GameResManager.getInstance().loadjieSuanRes(resId).then((res:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                if (this.fishIcon1) {
                    this.fishIcon1.spriteFrame = res
                }

                if (this.fishIcon2) {
                    this.fishIcon2.spriteFrame = res
                }
            }
        })
    }

    onDestroy(){
        this.objTween?.stop()
        this.coinJumpTimer && clearInterval(this.coinJumpTimer);
        this.coinRecoveryTimer && clearInterval(this.coinRecoveryTimer);
    }

    coinJump(){
        if (this.coinJumpMap[this.jumpIdx] && cc.isValid(this.node.parent)) {
            let jumpMoney = cc.instantiate(this.jumpMoney)
            jumpMoney.name = "jumpMoney" + this.jumpIdx
            jumpMoney.active = this.showGoldText;
            this.node.parent.addChild(jumpMoney)
            if(!this.jumpMoneyPos){
                let tempWorldPos = this.node.convertToWorldSpaceAR(this.jumpMoney.position);
                this.jumpMoneyPos = this.node.parent.convertToNodeSpaceAR(tempWorldPos)
            }
            jumpMoney.position =  this.jumpMoneyPos
            let originScale = jumpMoney.scale

            jumpMoney.getComponent(cc.Label).string = "+" + this.coinJumpMap[this.jumpIdx]
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_coin_drop,true);

            cc.tween(this.banner.node).to(0.032,{scale: 1.1}).to(0.032,{scale: 1.0}).start()
            cc.tween(jumpMoney).to(0.032,{scale: 1.2*originScale}).
                to(0.032,{scale: 1.0*originScale}).
                to(DELAY_TIME*3,{position: cc.v3(jumpMoney.position.x,jumpMoney.position.y + 160)}).
                to(DELAY_TIME,{opacity:0, position: cc.v3(jumpMoney.position.x,jumpMoney.position.y + 200)}).call(()=>{
                    if (cc.isValid(this.node)) {
                        if (jumpMoney.name == "jumpMoney" + (this.totalAllCount - 1) && this.coinRecovery) {
                            this.coinJumpTimer && clearInterval(this.coinJumpTimer);
                            this.coinRecoveryTimer && clearInterval(this.coinRecoveryTimer);

                            if(this.totalMoney == this.currentMoney){
                                this.updataBaneerWidth(this.currentMoney)

                                if(this.callBack){
                                    this.callBack && this.callBack()
                                    this.callBack = null
                                }
                            }else{
                                this.coinRecoveryTimer = setInterval(() => {
                                    this.coinNumJump(this.currentMoney, this.totalMoney,()=>{
                                        if(this.callBack){
                                            this.callBack && this.callBack()
                                            this.callBack = null
                                        }
                                    })
                                }, 2000);
                            }
                        }
                    }
                    jumpMoney.destroy()
                }).start()

            let src = this.currentMoney
            this.updataBaneerWidth(this.currentMoney)
            this.currentMoney = MathUtil.floatSubtract(this.currentMoney,Number(this.coinJumpMap[this.jumpIdx]));
            this.jumpIdx += 1
            let dest = this.currentMoney
            // console.log(`当前彩带金币数currentMoney = ${this.currentMoney}`)
            this.coinNumJump(src,dest)
        }
    }

    coinNumJump(src:number,dest:number,callback?:Function){
        this.obj = {a:src}
        this.objTween?.stop()
        this.objTween = cc.tween(this.obj)
            .to(DELAY_TIME, { a: dest } ,
                {progress : (start:any, end:any, current:any, t:any) => {
                    if (cc.isValid(this.node)) {
                        let val =  ((start + (end - start) * t) * 1);
                        if (t >= 1) {
                            val = dest
                        }
                        this.updataBaneerWidth(val)
                        if (t >= 1) {
                            callback && callback()
                        }
                    }
                }})
        .start()
    }

    /**添加跳动数 */
    addRewardJumpData(killInfo:any,callBack?:Function){
        // console.log(`回收彩带金币数totalGold = ${killInfo.totalGold} rewardGold = ${killInfo.rewardGold} `)
        if (Number(killInfo.rewardGold) > 0) {
            this.totalAllCount += 1;
            this.createJumpTimer(Number(killInfo.rewardGold))
        }
        
        this.totalMoney = Number(killInfo.totalGold)
        this.callBack = callBack
        this.coinRecovery = true

        if (this.totalMoney == this.currentMoney ) {
            this.coinJumpTimer && clearInterval(this.coinJumpTimer);
            this.coinRecoveryTimer && clearInterval(this.coinRecoveryTimer);

            this.updataBaneerWidth(this.currentMoney)
            
            if(this.callBack){
                this.callBack && this.callBack()
                this.callBack = null
            }
        }else{
            if(this.totalAllCount == this.jumpIdx){  
                this.coinJumpTimer && clearInterval(this.coinJumpTimer);
                this.coinRecoveryTimer && clearInterval(this.coinRecoveryTimer);

                this.coinRecoveryTimer = setInterval(() => {
                    this.coinNumJump(this.currentMoney,this.totalMoney,()=>{
                        if(this.callBack){
                            this.callBack && this.callBack()
                            this.callBack = null
                        }
                    })
                }, 2000);
            }
        }
    }

    /**
     * 金币移动
     * @param data 
     * @param showGold 是否显示金币
     * @param showGoldText 是否显示金币上飘文字
     */
    showCoinMove(data:any,showGold:boolean,showGoldText:boolean = true){
        // console.log("当前攻击次数",data.attackNum)
        let tempWorldPos = this.node.convertToWorldSpaceAR(this.jumpMoney.position);
        this.jumpMoneyPos = this.node.parent.convertToNodeSpaceAR(tempWorldPos)
        this.showGoldText = showGoldText;
        let player = GameScene.getInstance().getPlayerByUid(data.playerId)
        for (let index = 0; index < data.bonusInfo.length; index++) {
            let info = data.bonusInfo[index];
            let fish = NormalFishManager.getInstance().getFishByOrdinal(info.id);
            if (cc.isValid(fish)||info.type == 1) {
                /**显示获取金币*/
                if (showGold) {
                    if (info.bonus > 0) {
                        let fishId = (info.type == 1 ? info.id : fish.getFishType());
                        let srcPos = null;
                        let moneyPos = this.node.convertToWorldSpaceAR(this.money.node.position);
                        let destPos = ColorWheelManager.getInstance().node.convertToNodeSpaceAR(moneyPos);
                        if(info.type == 1){
                            let _player = GameScene.getInstance().getPlayerByUid(info.id);
                            if(!_player){
                                BatteryInfoManager.getInstance().updateCoinAnima(player.getBatteryPosId(),Number(info.bonus));
                            }
                            let batteryPos = BatteryManager.getInstance().batteryPosArray[_player.getBatteryPosId()];
                            srcPos = cc.v2(batteryPos.x , batteryPos.y + (_player.getBatteryPosId() > 1 ? -60 : 60));
                        }else{
                            srcPos = fish.node.getPosition();
                        }
                        
                        let showCoinData = <IKillFish>{
                            player: player,
                            fishId: fishId,
                            fishGameId: info.id,
                            srcPos: srcPos,
                            destPos: destPos,
                            bonus: info.bonus,
                            great: info.great,
                            weaponType : data.weaponType,
                            type : info.type
                        };
                        
                        this.totalAllCount += 1;
                        CoinManager.getInstance().showCoinAnima(showCoinData,()=>{
                            if(cc.isValid(this.node)){
                                this.createJumpTimer(Number(info.bonus))
                            }
                        },ECoinType.GOLD_COIN,true) 
                        
                        if(info.type == 0){
                            ColorWheelManager.getInstance().addWheelData(info.bonus,player.getPlayId(),fish.getFishType(),fish.getFishOrdinal(),null,null,info.betNum);
                        }
                    }
                }else{
                    if (info.bonus > 0) {
                        this.totalAllCount += 1;
                        this.createJumpTimer(Number(info.bonus))
                    }
                }

                if(info.type == 0&&fish.getFishIsLive()){
                    /**鱼死亡 */
                    NormalFishManager.getInstance().diedFishByOrdinal(fish, player);
                }
            }else{
                if (info.bonus > 0) {
                    this.totalAllCount += 1;
                    this.createJumpTimer(Number(info.bonus))
                }
            }
        }
    }

    createJumpTimer(bonus:number){
        bonus = Math.ceil(bonus);
        this.coinJumpMap.push(bonus)
        if (!this.coinJumpTimer) {
            this.coinJumpTimer = setInterval(() => {
                if (cc.isValid(this.node)) {
                    this.coinJump()
                }
            }, DELAY_TIME*1000);
        }
    }

    getBannerSize(): cc.Size{
        return this.fishIcon1.node.getContentSize()
    }

    updataBaneerWidth(currentMoney:number){
        this.money.string = Math.ceil(currentMoney).toString()
        // @ts-ignore
        // this.money._forceUpdateRenderData();
        let width = this.money.node.getContentSize().width + 20 + 12 + this.fishIcon1.node.getContentSize().width/2
        this.banner.node.width = Math.max(this.originSize.width,width)
        this.fishIcon1.node.x = -this.banner.node.width/2
        if (cc.isValid(this.fishIcon2)) {
            this.fishIcon2.node.x = this.banner.node.width/2
        }
        this.originSize = this.banner.node.getContentSize()
    }
}