import BasePopup from "../../../../Base/BasePopup";
import { ProtoId } from "../../../../Config/ProtoMsgTypefish";
import { BUNDLE_HALL_LAYER, FoodType, RES_PATH } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
// import HeadImg from "../../../../Hall/CustomControl/HeadImg";
// import { EBallType } from "../../../../Hall/HallPop/GamePlay/GamePlayUI/LuckTurnsJoy/LuckTurnsJoyUI";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import { BundleMgr } from "../../../../Manager/BundleManager";
import PopupManager from "../../../../Manager/PopupManager";
import PersistRootManager from "../../../../PersistNode/PersistRootManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { GameProxy } from "../../../GameProxy";
import Player from "../../Player/Player";

const {ccclass, property} = cc._decorator;

@ccclass
export default class CallFood extends BasePopup {
    /**玩家头像 */
    @property(cc.Sprite)
    playerHeadIcon:cc.Sprite = null
    /**玩家姓名 */
    @property(cc.Label)
    playerName: cc.Label = null;
    /**玩家等级 */
    @property(cc.Label)
    playerLevel: cc.Label = null;
    /**玩家vip等级 */
    @property(cc.Sprite)
    vipLevel: cc.Sprite = null;

    @property(cc.Node)
    foodNode:cc.Node[] = []

    @property(cc.Node)
    itemVeiw:cc.Node = null;

    @property(cc.Node)
    tips:cc.Node = null;

    @property(cc.Node)
    chipItem:cc.Node = null

    private player:Player = null;

    onLoad(){
        this.itemVeiw.active = false
        this.tips.active = false

        if(window["config"].closeShare){
            this.chipItem.active = false
        }
    }

    init(player: Player){
        this.player = player

        // this.playerHeadIcon.getComponent(HeadImg).setWXImg(this.player.getPlayIcon(),this.player.getPlayId());
        this.playerName.string = MathUtil.strClamp(player.getPlayName(), 10, "...")
        this.playerLevel.string = "Lv." + player.getPlayerLevel();

        if(player.getVipLevel() > 0){
            let resdir = RES_PATH.VIP_LEVEL_ICO + player.getVipLevel();

            window["AssetsUtil"].loadBundleImg("FishBundle", resdir, null, function(asset: cc.SpriteFrame){
                if (cc.isValid(this.node)) {
                    this.vipLevel.spriteFrame = asset;
                }
            }.bind(this));
        }else{
            this.vipLevel.node.active = false;
        }

        if(GlobalUserData.getActiveFood()){
            if (GlobalUserData.getActiveFood().periods != -1) {
                let itemObj = {
                    type:1, //类型 1-美食
                    playerId:player.getPlayId()
                }
                // 标注点 
                //(ProtoId.FISH_PLAYER_ITEMS,itemObj,{target: this,callback: this.recivedMsg},true,window["net_ctr"].getRoomId());
            }else{
                this.tips.active = true
            }
        }else{
            this.tips.active = true
        }
    }

    recivedMsg(cmd: number, data: any){
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }
        
        if(cmd == ProtoId.FISH_PLAYER_ITEMS){
            this.itemVeiw.active = true
            for (let index = 0; index < this.foodNode.length; index++) {
                let item = this.foodNode[index];
                let icon = item.getChildByName("icon")
                let count = item.getChildByName("count")
                let btn_lbsc = item.getChildByName("btn_lbsc")
                let itemsnum = item.getChildByName("itemsnum")

                let path = RES_PATH.ITEM_ICO_PATH + "icon_" + data.items[index].itemId;

                window["AssetsUtil"].loadBundleImg("FishBundle", path, null, function(res: cc.SpriteFrame){
                    if(cc.isValid(this.node)){
                        icon.getComponent(cc.Sprite).spriteFrame = res;
                    }
                }.bind(this));
                count.getComponent(cc.Label).string = "x" + data.items[index].num

                btn_lbsc.active = data.items[index].num > 0
                itemsnum.active = data.items[index].num <= 0
                btn_lbsc.off("click")
                btn_lbsc.on("click",()=>{
                    let chatObj = {
                        type: GameDefine.ChatType.FOOD,//类型 0-文字 1-快捷语 2-表情 3-语音聊天 4-老板上菜
                        context: this.player.getPlayName() + "|" + this.player.getPlayId() + "|" + data.items[index].itemId
                    } 
                    GameProxy.getInstance().sendDataEvent(ProtoId.FISH_PLAYER_CHAT,chatObj);
                    this.close();
                },this);
            }
        }
    }

    showFood(){
        if(!PopupManager.getInstance().checkInterval()) return;
        
        // PopupManager.getInstance().showLuckTurnsJoyUI({type:EBallType.GOLDEN});
    }

    close(){
        this.hide();
    }
}
