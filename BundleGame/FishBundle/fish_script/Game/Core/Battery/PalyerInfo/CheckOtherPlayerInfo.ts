import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { ProtoId } from "../../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_HALL_LAYER, PLAYER_INFO_ITEM, RES_PATH } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
// import HeadImg from "../../../../Hall/CustomControl/HeadImg";
// import RechargeManager from "../../../../Hall/HallPop/Shop/RechargeManager";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import PopupManager from "../../../../Manager/PopupManager";
import PersistRootManager from "../../../../PersistNode/PersistRootManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { GameProxy } from "../../../GameProxy";
import Player from "../../Player/Player";

const {ccclass, property} = cc._decorator;

@ccclass
export default class CheckOtherPlayerInfo extends cc.Component {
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
    /**美食 */
    @property(cc.Node)
    foodBtn:cc.Node = null;
    
    /**玫瑰数量 */
    @property(cc.Button)
    flower:cc.Button = null;
    /**鸡蛋数量 */
    @property(cc.Button)
    egg:cc.Button = null;
    /**鞭炮数量 */
    @property(cc.Button)
    bomb:cc.Button = null;
    /**便便数量 */
    @property(cc.Button)
    shit:cc.Button = null;

    /**玫瑰数量 */
    private flowerNum:number = 0;
    /**鸡蛋数量 */
    private eggNum:number = 0;
    /**鞭炮数量 */
    private bombNum:number = 0;
    /**便便数量 */
    private shitNum:number = 0;

    private player:Player = null;

    onLoad(){
        this.flower.node.on("click",this.onClick,this);
        this.egg.node.on("click",this.onClick,this);
        this.bomb.node.on("click",this.onClick,this);
        this.shit.node.on("click",this.onClick,this);

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_USER_GET_ITEMLIST, this.respones, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_USER_ITEM_COUNT_CHANGE, this.respones, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, this.hideUI, this);

        this.init();
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_USER_GET_ITEMLIST, this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_USER_ITEM_COUNT_CHANGE, this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);
    }

    respones(eventName:string,data:any){
        if (eventName == GAME_MSG_TYPE.EVENT_USER_GET_ITEMLIST) {
            for (let index = 0; index < data.itemList.length; index++) {
                this.setItemNum(data.itemList[index].itemId,Number(data.itemList[index].num))
            }
        }else if(eventName == GAME_MSG_TYPE.EVENT_USER_ITEM_COUNT_CHANGE){
            this.updateItemNum(data.changeIndex,parseInt(data.changeValue))
        }
    }

    hideUI(eventName:string,data:{pos:cc.Vec2}){
        if(this.node?.active){
            let localPos = this.node.convertToNodeSpaceAR(data.pos);
            if(Math.abs(localPos.x) > this.node.width/2 || Math.abs(localPos.y) > this.node.height/2){
                this.node.active = false;
            }
        }
    }

    init(){
        // this.foodBtn.active = GlobalUserData.getActiveFood().periods > 0;
    }

    setPlayerInfo(player: Player){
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

        let data = {
            type : 6, // 道具类型 2-普通 3-炮台 4-翅膀 5-核弹
        }
        GameProxy.getInstance().sendDataEvent(ProtoId.USER_GET_ITEMLIST,data);
    }

    
    /**更新核弹数量 */
    updateItemNum(type: any, num: number) {
        switch (type) {
            case PLAYER_INFO_ITEM.FLOWER:
                this.flowerNum += num
                this.setNum(this.flower,this.flowerNum,type)
                break;
            case PLAYER_INFO_ITEM.ROTTEN_EGG:
                this.eggNum += num
                this.setNum(this.egg,this.eggNum,type)
                break;
            case PLAYER_INFO_ITEM.FIRE_CRACKERS:
                this.bombNum += num
                this.setNum(this.bomb,this.bombNum,type)
                break;
            case PLAYER_INFO_ITEM.SHIT:
                this.shitNum += num
                this.setNum(this.shit,this.shitNum,type)
                break;
        }
    }

    /**设置道具数量 */
    setItemNum(type: any, num: number) {
        switch (type) {
            case PLAYER_INFO_ITEM.FLOWER:
                this.flowerNum = num
                this.setNum(this.flower,this.flowerNum,type)
                break;
            case PLAYER_INFO_ITEM.ROTTEN_EGG:
                this.eggNum = num
                this.setNum(this.egg,this.eggNum,type)
                break;
            case PLAYER_INFO_ITEM.FIRE_CRACKERS:
                this.bombNum = num
                this.setNum(this.bomb,this.bombNum,type)
                break;
            case PLAYER_INFO_ITEM.SHIT:
                this.shitNum = num
                this.setNum(this.shit,this.shitNum,type)
                break;
        }
    }

    setNum(bombNode:cc.Button,num:number,type:any)
    {   
        let Smll_Bg = bombNode.node.getChildByName("Smll_Bg")
        let itemsnum = bombNode.node.getChildByName("itemsnum")
        Smll_Bg.active = false
        itemsnum.active = false
        if(num <= 0){
            itemsnum.active = true
            let itemBuyConf = GlobalCsvData.getInstance().getItemBuyConfById(type);
            let icon = itemsnum.getChildByName("icon")
            let Num = itemsnum.getChildByName("num")
            let path = RES_PATH.ITEM_ICO_PATH + "icon_" + itemBuyConf.payItem;

            window["AssetsUtil"].loadBundleImg("FishBundle", path, null, function(res: cc.SpriteFrame){
                if(cc.isValid(this.node)){
                    icon.getComponent(cc.Sprite).spriteFrame = res;
                }
            }.bind(this));
            Num.getComponent(cc.Label).string = MathUtil.goldZhuangH(itemBuyConf.payNum)  
        }else{
            Smll_Bg.active = true
            let Num = Smll_Bg.getChildByName("Num")
            Num.getComponent(cc.Label).string = num.toString()
            // @ts-ignore
            Num.getComponent(cc.Label)._forceUpdateRenderData();
            let width = Num.getContentSize().width + 6
            Smll_Bg.setContentSize(cc.size( width,Smll_Bg.getContentSize().height))
            Num.position = cc.v3(- width/2,0)
        }
    }

    callFood(){
        this.node.active = false
        PopupManager.getInstance().callFoodUI(this.player)
    }

    useItem(itemId:any){
        let chatObj = {
            type: GameDefine.ChatType.EXPRESSION,//类型 0-文字 1-快捷语 2-表情 3-语音聊天 4-老板上菜
            context: this.player.getPlayId().toString(),
            itemId: itemId 
        } 
        this.node.active = false
        GameProxy.getInstance().sendDataEvent(ProtoId.FISH_PLAYER_CHAT,chatObj);
    }
    
    onClick(button:cc.Button){
        if (button == this.flower) {
            if (this.flowerNum <= 0) {
                this.checkDimond(PLAYER_INFO_ITEM.FLOWER)
            }else{
                this.useItem(PLAYER_INFO_ITEM.FLOWER)
            }
        }else if (button == this.egg) {
            if (this.eggNum <= 0) {
                this.checkDimond(PLAYER_INFO_ITEM.ROTTEN_EGG)
            }else{
                this.useItem(PLAYER_INFO_ITEM.ROTTEN_EGG)
            }
        }else if (button == this.bomb) {
            if (this.bombNum <= 0) {
                this.checkDimond(PLAYER_INFO_ITEM.FIRE_CRACKERS)
            }else{
                this.useItem(PLAYER_INFO_ITEM.FIRE_CRACKERS)
            }
        }else if (button == this.shit) {
            if (this.shitNum <= 0) {
                this.checkDimond(PLAYER_INFO_ITEM.SHIT)
            }else{
                this.useItem(PLAYER_INFO_ITEM.SHIT)
            }
        }
    }

    /**检测购买货币 */
    checkDimond(id:any){
        let itemBuyConf = GlobalCsvData.getInstance().getItemBuyConfById(id);
        if(itemBuyConf.payItem == PLAYER_INFO_ITEM.DIAMOND){
            if (GlobalUserData.getPlayerInfo().diamond < itemBuyConf.payNum) {
                // RechargeManager.getInstance().automaticDimond(itemBuyConf.payNum)
            }else{
                this.lackSkillItem(id)
            }
        }
    }

    lackSkillItem(id:number){
        let itemBuyConf = GlobalCsvData.getInstance().getItemBuyConfById(id);
        if(GlobalUserData.getPlayerInfo().vip >= itemBuyConf.limitVip){
            this.useItem(id)
        }else{
            PersistRootManager.getInstance().showTips(cc.js.formatStr(i18nMgr._getLabel("tips_viplimituse"), itemBuyConf.limitVip));
        }
    }
}
