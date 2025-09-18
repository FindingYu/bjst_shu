import BasePopup from "../../../Base/BasePopup";
import { BUNDLE_HALL_LAYER, RES_PATH } from "../../../Data/GlobalDefine";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import { BundleMgr } from "../../../Manager/BundleManager";
import PopupManager from "../../../Manager/PopupManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import MathUtil from "../../../Utils/MathUtils";

const {ccclass, property} = cc._decorator;

@ccclass
export default class HongFuRecordUI extends BasePopup {
    // @property(ListView)
    // recordList:ListView = null;
    @property(cc.SpriteFrame)
    rewardTypeBgS:cc.SpriteFrame[] = [];
    @property(cc.Node)
    title:cc.Node = null

    records:any[] = null;

    rewardTypeStr:{[key:number]:string} = null

    init(){
        this.rewardTypeStr = {
            1 : i18nMgr._getLabel("hongfu_hdjl"),
            2 : i18nMgr._getLabel("hongfu_hfzj"),
            3 : i18nMgr._getLabel("hongfu_hfdj"),
            4 : i18nMgr._getLabel("hongfu_hfjj"),
        }
        
        this.requestData();
        this.title.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_HONGFURECORD)
    }

    // roomType                 = 1;                        // 房间类型
    requestData(){

    }

    recivedMsg(cmd: number, data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }
        
        this.records = data.records;
        // optional int32 roomType                 = 1;                        // 房间类型
        // repeated GreatRecord records            = 2;                        // 中奖记录

        // optional int32 playerId                 = 1;                        // 玩家Id
        // optional string name                    = 2;                        // 玩家昵称
        // optional int32 vip                      = 3;                        // vip
        // optional int32 rewardType               = 4;                        // 中奖类型 1-小奖 2-中 3-大 4-巨
        // optional int64 gold                     = 5;                        // 奖励金币
        // optional int64 createTime               = 6;                        // 获取时间
        // optional string icon                    = 7;                        // 玩家头像

        this.initList();

    }


    initList(){
        // this.recordList.numItems = this.records.length;
    }

    renderList(node:cc.Node,idx:number){
        node.active = true;

        let record = this.records[idx];
        let date = new Date(Number(record.createTime));
        let month = (date.getMonth() + 1 < 10 ? "0" + (date.getMonth() + 1) : date.getMonth() + 1);
        let day = date.getDate() < 10 ? "0" + date.getDate() : date.getDate();
        let hours = date.getHours() < 10 ? "0" + date.getHours() : date.getHours();
        let minutes = date.getMinutes() < 10 ? "0" + date.getMinutes() : date.getMinutes();

        node.getChildByName("time").getComponent(cc.Label).string = month + "/" + day + " " + hours + ":" + minutes ;
        node.getChildByName("nameL").getChildByName("name").getComponent(cc.Label).string = MathUtil.strClamp(record.name ,6,"...") ;
        if(record.vip > 0){
            node.getChildByName("vipIco").active = true;
            let resdir = RES_PATH.VIP_LEVEL_ICO + record.vip;
            window["AssetsUtil"].loadBundleImg("FishBundle", resdir, null, function(asset: cc.SpriteFrame){
                if (cc.isValid(this.node)) {
                    node.getChildByName("vipIco").getComponent(cc.Sprite).spriteFrame = asset;
                }
            }.bind(this));
        }else{
            node.getChildByName("vipIco").active = false;
        }
        
        let typeLabel = node.getChildByName("rewardType").getComponent(cc.Label);
        typeLabel.string = this.rewardTypeStr[record.rewardType];
        if(i18nMgr.getLanguage() == "en"){
            typeLabel.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
        }
        node.getChildByName("rewardNum").getComponent(cc.Label).string = MathUtil.digitalConversion(record.gold) ;
        node.getChildByName("rewardNumBg").getComponent(cc.Sprite).spriteFrame = this.rewardTypeBgS[record.rewardType - 1] ;

        // let headIco = node.getChildByName("nameL").getChildByName("mask").getChildByName("headIco");
        // headIco.getComponent(HeadImg).setWXImg(record.icon,record.playerId);
    }

    close(){
        if(!PopupManager.getInstance().checkInterval()) return;

        this.hide();
    }
}  
