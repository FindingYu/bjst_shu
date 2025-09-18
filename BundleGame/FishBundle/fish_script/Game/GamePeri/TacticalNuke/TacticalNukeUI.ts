import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import { PLAYER_INFO_ITEM } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import AudioManager from "../../../Manager/AudioManager";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import { GameProxy } from "../../GameProxy";
import PropPrizeManager from "../../Notice/PropPrizeTips/PropPrizeManager";
import NukeItem from "./NukeItem/NukeItem";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TacticalNukeUI extends cc.Component {

    /**是否显示 */
    isShow:boolean = false;

    /**普通核弹数量 */
    @property(cc.Button)
    normalBomb:cc.Button = null;
    /**稀有核弹数量 */
    @property(cc.Button)
    scarceBomb:cc.Button = null;
    /**史诗核弹数量 */
    @property(cc.Button)
    epicBomb:cc.Button = null;
    /**传说核弹数量 */
    @property(cc.Button)
    legendBomb:cc.Button = null;

    onLoad(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_USER_GET_ITEMLIST, this.respones, this);

    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_USER_GET_ITEMLIST, this);
   
    }

    recivedMsg(cmd: number, data: any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }

        if(cmd == ProtoId.USER_ITEM_COMPOSE){
            this.setBombNum(data.userItem.itemId,Number(data.userItem.num),Number(data.userItem.useCount))
            let items:any[] = []
            for (let index = 0; index < data.reward.length; index++) {
                let itemData = {
                    changeIndex : data.reward[index].id,
                    changeValue : data.reward[index].num,
                }
                items.push(itemData)
            }

            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_daoju_diaoluo,true);
            for (let index = 0; index < items.length; index++) {
                if(items[index].changeIndex < PLAYER_INFO_ITEM.NORMOLBOMB || items[index].changeIndex > PLAYER_INFO_ITEM.LEGENDBOMB) return;
                PropPrizeManager.getInstance().dropItemPrize(items,index,null,window["net_ctr"].getPlayId(),false,false)
            }
        }
    }
    
    respones(eventName:string,data:any){
        if (eventName == GAME_MSG_TYPE.EVENT_USER_GET_ITEMLIST) {
            for (let index = 0; index < data.itemList.length; index++) {
                /**更新核弹数量 */
                this.setBombNum(data.itemList[index].itemId,Number(data.itemList[index].num),Number(data.itemList[index].useCount))
            }
        }
    }

    /**更新核弹数量 */
    updateBombNum(type: any, num: number) {
        switch (type) {
            case PLAYER_INFO_ITEM.NORMOLBOMB:
                this.normalBomb.getComponent(NukeItem).updateNum(num);
                break;
            case PLAYER_INFO_ITEM.SCARCEBOMB:
                this.scarceBomb.getComponent(NukeItem).updateNum(num);
                break;
            case PLAYER_INFO_ITEM.EPICBOMB:
                this.epicBomb.getComponent(NukeItem).updateNum(num);
                break;
            case PLAYER_INFO_ITEM.LEGENDBOMB:
                this.legendBomb.getComponent(NukeItem).updateNum(num);
                break;
        }
    }
    
    /**设置核弹数量 */
    setBombNum(type: any, num: number, useCount:any) {
        switch (type) {
            case PLAYER_INFO_ITEM.NORMOLBOMB:
                this.normalBomb.getComponent(NukeItem).setNum(num,useCount);
                break;
            case PLAYER_INFO_ITEM.SCARCEBOMB:
                this.scarceBomb.getComponent(NukeItem).setNum(num,useCount);
                break;
            case PLAYER_INFO_ITEM.EPICBOMB:
                this.epicBomb.getComponent(NukeItem).setNum(num,useCount);
                break;
            case PLAYER_INFO_ITEM.LEGENDBOMB:
                this.legendBomb.getComponent(NukeItem).setNum(num,useCount);
                break;
        }
    }

    switchTacticalNukeUI(){
        if(this.isShow){
            cc.tween(this.node)
                .to(0.2 , { x : 0} )
                .call(()=>{
                    this.node.active = false;
                })
                .start();
            this.isShow = false;
        }else{
            this.getBombInfo()
            this.node.active = true;
            cc.tween(this.node)
                .to(0.2 , { x : this.node.width + 44} )
                .start();
            this.isShow = true;
        }
    }

    getBombInfo(){
        let data = {
            type : 5, // 道具类型 2-普通 3-炮台 4-翅膀 5-核弹
        }
        
        GameProxy.getInstance().sendDataEvent(ProtoId.USER_GET_ITEMLIST,data);
    }

    getIsNoShow(){
        return !this.isShow && this.node.x == 0;
    }

    showBombRankUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        PopupManager.getInstance().showBombRankUI();
    }
}
