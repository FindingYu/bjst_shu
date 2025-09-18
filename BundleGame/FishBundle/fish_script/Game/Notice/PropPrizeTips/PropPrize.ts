import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM } from "../../../Data/GlobalDefine";
import AudioManager from "../../../Manager/AudioManager";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PoolManager from "../../../Manager/PoolManager";
import MathUtil from "../../../Utils/MathUtils";
import { BatteryManager } from "../../Core/Battery/BatteryManager";
import { GameScene } from "../../GameScene";
import GameResManager from "../../Resource/GameResManager";
import ColorWheelManager from "../ColorWheelTips/ColorWheelManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class PropPrize extends cc.Component {

    @property(cc.Sprite)
    icon: cc.Sprite = null;

    @property(cc.Label)
    count: cc.Label = null;

    @property(cc.Node)
    effect: cc.Node = null;

    @property()
    dropScale:number = 0;

    @property()
    showScale:number = 0;

    private nodeTween:cc.Tween = null;

    onDestroy(){
        this.nodeTween?.stop()
    }
    
    unuse(){
        this.nodeTween?.stop()
    }

    reuse(){
    }

    /**创建奖励道具 */
    showPrize(item :any)
    {
        GameResManager.getInstance().loadPropPrizeRes(item.changeIndex).then((itemImg:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                this.icon.spriteFrame = itemImg;
            }
        },()=>{
            // console.log("[dropPrize] 展示奖励道具图片加载失败  ====>>> " + item.changeIndex);
        });

        this.node.scale = this.showScale
        this.count.string = MathUtil.digitalConversion(Number(item.changeValue));
        this.count.node.active = true
        this.count.node.scale = this.showScale
    }

    /**
     * 展示奖励道具 并播放动画
     */
    dropPrize (items :any,index: number,fish :any,playerId :any,lastCount: boolean = false,jipo: boolean = false,showColorWheel: boolean = true) {
        this.node.scale = 0.0
        let player = GameScene.getInstance().getPlayerByUid(playerId)
        if(player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
        let dropFuc = ()=>{
            if (showColorWheel) {
                if (lastCount) {
                    if(index == items.length - 1){
                        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zhongxingyu_caipan,true);

                        let fishInfo = GlobalCsvData.getInstance().getFishInfoById(fish.getFishType())
                        let fishOrdinalId = fish.getFishOrdinal()
                        ColorWheelManager.getInstance().showDropItemData(items,fishInfo,fishOrdinalId,playerId,jipo)
                    }

                    let itemData = {
                        changeIndex : items[index].changeIndex,
                        changeValue : items[index].changeValue,
                        playerId : player.getPlayId(),
                        showTips : true
                    }
                    EventDispatcher.notify(GAME_MSG_TYPE.EVENT_PROP_CHANGE,itemData);
                }
                player.delItemChange(items[index].changeIndex,items[index].changeValue);
            }else{
                this.playAudio(items[index].changeIndex);

                if (lastCount) {
                    let itemData = {
                        changeIndex : items[index].changeIndex,
                        changeValue : items[index].changeValue,
                        playerId : player.getPlayId(),
                        showTips : true
                    }
                    EventDispatcher.notify(GAME_MSG_TYPE.EVENT_PROP_CHANGE,itemData);
                }
                player.delItemChange(items[index].changeIndex,items[index].changeValue);
            }
            
            PoolManager.getInstance().putNode(this.node);
        }
        GameResManager.getInstance().loadPropPrizeRes(items[index].changeIndex).then((itemImg:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                this.icon.spriteFrame = itemImg;

                if(fish){
                    this.node.position = fish.node.position
                }else{
                    this.node.position = cc.v3(cc.view.getDesignResolutionSize().width/2,cc.view.getDesignResolutionSize().height/2)
                }
                this.count.node.active = false
        
                let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
                let randomPos = cc.v2(0,0)
                let theta = Math.random()*2*Math.PI
                let r = this.node.width*Math.sqrt(Math.random())
                randomPos.x = this.node.position.x + r* Math.cos(theta)
                randomPos.y = this.node.position.y + r* Math.sin(theta)
                let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
                let height = this.node.getContentSize().height*0.5/2 + 46
                player.getBatteryPosId() > 1 ? pos.y -= height : pos.y +=  height;
                player.setItemChange({id:items[index].changeIndex,num:items[index].changeValue});
                
                this.nodeTween?.stop()
                this.nodeTween = cc.tween(this.node).parallel(cc.tween().to(0.24, {scale: this.dropScale}),
                                            cc.tween().to( 0.48,{position: randomPos},{easing:"sineInOut"})).delay(0.8).
                    to(0.48, { position: pos,scale: this.dropScale*0.7 }).delay(0.2).call(()=>{
                        dropFuc()
                }).start();
            }
        },()=>{
            dropFuc()
            // console.error("[dropPrize] 展示奖励道具图片加载失败  ====>>> " + items[index].changeIndex);
        });
    }

    /**
     * 新手引导展示道具
     */
    guidanceDropPrize (items :any,index: number,tatolNum:number,lastCount: boolean = false,startPos?:cc.Vec3,callBack?:Function) {
        GameResManager.getInstance().loadPropPrizeRes(items[index].id).then((itemImg:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                this.icon.spriteFrame = itemImg;
            }
        },()=>{
            // console.error("[dropPrize] 展示奖励道具图片加载失败  ====>>> " + items[index].id);
        });

        this.node.scale = 0.0
        if(startPos){
            this.node.position = startPos
        }else{
            this.node.position = cc.v3(cc.view.getDesignResolutionSize().width/2,cc.view.getDesignResolutionSize().height/2)
        }
        this.count.node.active = false
        this.effect.active = true;

        let player = GameScene.getInstance().getPlayerSelf()
        let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
        let randomPos = cc.v2(0,0)
        let theta = Math.random()*2*Math.PI
        let r = (this.node.width + (tatolNum/10 * 10))*Math.sqrt(Math.random())
        randomPos.x = this.node.position.x + r* Math.cos(theta)
        randomPos.y = this.node.position.y + r* Math.sin(theta)
        let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
        let height = this.node.getContentSize().height*0.5/2 + 46
        player.getBatteryPosId() > 1 ? pos.y -= height : pos.y +=  height;
        player.setItemChange(items[index]);

        this.nodeTween?.stop()
        this.nodeTween = cc.tween(this.node).parallel(cc.tween().to(0.24, {scale: this.dropScale}),
                                    cc.tween().to( 0.48,{position: randomPos},{easing:"sineInOut"})).delay(0.8).
            to(0.48, { position: pos,scale: this.dropScale*0.7 }).delay(0.2).call(()=>{
                if(lastCount){
                    if (startPos) {
                        let itemData = {
                            changeIndex : items[index].id,
                            changeValue : items[index].num,
                            playerId : player.getPlayId(),
                            showTips : true
                        }
                        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_PROP_CHANGE,itemData);
                    }
                    callBack && callBack();
                }
                player.delItemChange(items[index].id,items[index].num);
                this.playAudio(items[index].id);
                PoolManager.getInstance().putNode(this.node);
        }).start();
    }

    playAudio(changeIndex:number){
        if(changeIndex == PLAYER_INFO_ITEM.GOLD) return;
        if(changeIndex == PLAYER_INFO_ITEM.DIAMOND){
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_zuanshi_huishou,true);
        }else{
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_daoju_huishou,true);
        }
    }

    showEffect(isShow:boolean){
        this.effect.active = isShow;
    }
}