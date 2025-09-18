import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import { PLAYER_INFO_ITEM } from "../../../Data/GlobalDefine";
import AudioManager from "../../../Manager/AudioManager";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PoolManager from "../../../Manager/PoolManager";
import MathUtil from "../../../Utils/MathUtils";
import { BatteryManager } from "../../Core/Battery/BatteryManager";
import { GameScene } from "../../GameScene";
import PropPrize from "./PropPrize";

const {ccclass, property} = cc._decorator;

@ccclass
export default class PropPrizeManager extends cc.Component {

    //奖励节点
    @property(cc.Prefab)
    itemPrefab: cc.Prefab = null;

    private static instance: PropPrizeManager = null!;
    public static getInstance(): PropPrizeManager {
        return PropPrizeManager.instance;
    }

    onLoad(){
        PropPrizeManager.instance = this;
    }

    onDestroy(){
        this.itemPrefab && PoolManager.getInstance().clearPool(this.itemPrefab.name);
    }

    clearAllProp(){
        this.node.children.forEach((childNode)=>{
            childNode.destroy();
        })
    }

    /**
     * 掉落奖励道具
     */
    dropItemPrize(items :any,index: any,fish :any,playerId :any,jipo: boolean = false,showColorWheel: boolean = true,isShowEffect = true){
        for (let count = 0; count < Math.min(items[index].changeValue,5); count++) {
            let item = PoolManager.getInstance().getNode(this.itemPrefab,PropPrize);
            let itemComp = item.getComponent(PropPrize)
            this.node.addChild(item)
            itemComp.showEffect(isShowEffect);
            itemComp.dropPrize(items,index,fish,playerId,count == Math.min(items[index].changeValue,5) - 1,jipo,showColorWheel) 
        }
    }

    isGold(changeIndex:number){
        return changeIndex == PLAYER_INFO_ITEM.GOLD || changeIndex == PLAYER_INFO_ITEM.DIAMOND;
    }

    /**新手引导掉落道具 */
    guidanceDropItemPrize(reward :any,pos?:cc.Vec3,callBack?:Function){
        let tatolNum = 0;
        let propPrizeNum:number[] = [];//每种奖励道具展示个数
        for (let index = 0; index < reward.length; index++) {
            let num = Number(reward[index].num);
            if(num > 5){
                propPrizeNum.push(MathUtil.GetRandomNum(5,Math.min(num,10)));
            }else{
                propPrizeNum.push(num);
            }
            tatolNum += propPrizeNum[propPrizeNum.length - 1];
        }
        for (let index = 0; index < reward.length; index++) {
            for (let i = 0; i < propPrizeNum[index]; i++) {
                let item = PoolManager.getInstance().getNode(this.itemPrefab,PropPrize);
                let itemComp = item.getComponent(PropPrize)
                this.node.addChild(item)
                itemComp.guidanceDropPrize(reward,index,tatolNum,i == propPrizeNum[index] - 1,pos,callBack) 
             }
        }
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_daoju_diaoluo,true);
    }

     /**
     * 福卡场掉落奖励道具
     */
    dropFKItemPrize(items :any,index:any,hitId:number,playerId :any){
        let _player = GameScene.getInstance().getPlayerByUid(hitId);
        if(_player){
            let batteryPos = BatteryManager.getInstance().batteryPosArray[_player.getBatteryPosId()];
            let srcPos = cc.v2(batteryPos.x , batteryPos.y + (_player.getBatteryPosId() > 1 ? -60 : 60));

            this.dropItemPrize(items,index,{node:{position:srcPos}},playerId,false,false,false)
            let itemData = {
                changeIndex : items[index].changeIndex,
                changeValue : -items[index].changeValue,
                playerId : hitId,
            }
            EventDispatcher.notify(GAME_MSG_TYPE.EVENT_PROP_CHANGE,itemData);
        }else{
            let itemData = {
                changeIndex : items[index].changeIndex,
                changeValue : items[index].changeValue,
                playerId : playerId,
            }
            EventDispatcher.notify(GAME_MSG_TYPE.EVENT_PROP_CHANGE,itemData);
        }
    }

    /**创建道具 */
    async showItemPrize(item :any){
        let dropItem = PoolManager.getInstance().getNode(this.itemPrefab);
        let itemComp = dropItem.getComponent(PropPrize)
        itemComp.showPrize(item) 

        return dropItem
    }
}