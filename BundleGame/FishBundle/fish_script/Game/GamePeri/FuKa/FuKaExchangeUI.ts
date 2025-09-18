import BasePopup from "../../../Base/BasePopup";
import { LOGIN_CHANNEL } from "../../../Config/LoginConfig";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { BUNDLE_HALL_LAYER, OPEN_UI_ID, PLAYER_INFO_ITEM, Region_Conf, RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nFont } from "../../../i18n/i18nFont";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import { BundleMgr } from "../../../Manager/BundleManager";
import PopupManager from "../../../Manager/PopupManager";
import TextConversManager from "../../../Manager/TextConversManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import MathUtil from "../../../Utils/MathUtils";
import { getCountDown } from "../../../Utils/TimeUtil";
import { IFukaData } from "./FuKaUI";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FuKaExchangeUI extends BasePopup {
    @property(cc.Label)
    time:cc.Label = null;
    @property(cc.Label)
    fukaNum:cc.Label = null;
    @property(cc.Node)
    itemS:cc.Node = null;
    @property(cc.Node)
    itemL:cc.Node = null;

    fukaData:IFukaData = null;
    scheduleIdx:Function = null;

    exchangeIdL:{id:number,vip:number,num:number,itemId:number,purchaseDemand:number,idx:number,limited:number}[] = [];
    couponConf:any = null;

    start(){
        this.initI18n();
        this.requestData();
    }

    initI18n(){
        for (let index = 0; index < 4; index++) {
            this.main.getChildByName("itemS").getChildByName("vip" + index).getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_FUKA_GETPRIZEVIP);
        }

        for (let index = 0; index < 4; index++) {
            this.main.getChildByName("itemL").getChildByName("item" + index + "Num").getComponent(i18nFont).setI18nPath(RES_PATH.FONT_ACTIVITY_BTN_60);
        }

        this.main.getChildByName("tips1").getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_FUKA_TITLE02);
        this.main.getChildByName("tips2").getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_FUKA_WENZI02);
    }

    onDestroy(){
        
    }

    requestData(){

    }

    // optional int32 type                     = 1[default=0];             // 类型 0-获取数据 1-抽奖 2-兑换
    // optional int32 exchangeId               = 2;                        // 福卡兑换商品Id
    sendDataEvent(event,idx:any){

    }

    respones(protoId:number,data:IFukaData){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            if(data != 100008){
                PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            }
            return;
        }
        

        if(data.type == 3){
            return;
        }

        this.fukaData = data;
        
        if(data.type == 2){
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("exchange_payment_suc"))

            this.fukaNum.string = this.fukaData.total + "" ;
            PopupManager.getInstance().showPrizeUI(data.reward);

            this.showTips(data.reward[0]?.id);
        }

        this.updateItem();

        this.fukaData.total = MathUtil.goldtoFixed(this.fukaData.total);
        this.fukaNum.string = this.fukaData.total + "";
        this.updateTime();
    }

    showTips(id:number){
        if(id == PLAYER_INFO_ITEM.PHONEHF_10 || id == PLAYER_INFO_ITEM.PHONEHF_20){
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_hfdxcall"),null,1.5);
        }else if(id == PLAYER_INFO_ITEM.JDCARD_10){
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_jdksendtip"),null,1.5);
        }        
    }

    init(data:IFukaData){
        this.fukaData = data;
        this.updateTime();
        let idx = 0;
        let rewardKey = Region_Conf[GlobalUserData.getRegion()]?.rewardKey;
        this.couponConf = GlobalCsvData.getInstance().fuKaPayExchangeConf;

        if(window["config"].param.channel == LOGIN_CHANNEL.TEST ||!rewardKey){
            rewardKey = "rewardPHP";
        }

        this.couponConf.forEach((conf)=>{
            if(idx <= 3){
                let reward = conf[rewardKey];
                let itemId = reward[0].id;
                let itemNum = reward[0].count;
                let itemInfo = GlobalCsvData.getInstance().getItemConfById(itemId);
                let nameConfg = TextConversManager.getInstance().getItemNameById(itemId)[0];
                let rewardNum = conf.payItem[0].count;
                let _idx = idx;
                this.exchangeIdL.push({id:conf.id,vip:conf.vip,num:rewardNum,itemId:itemId,purchaseDemand:conf.purchaseDemand,idx:idx,limited:conf.times});
                window["AssetsUtil"].loadBundleImg("FishBundle", itemInfo.icon, null, function(res: cc.SpriteFrame){
                    if(cc.isValid(this.node)){
                        this.itemS.getChildByName("item" + _idx + "Ico").getComponent(cc.Sprite).spriteFrame = res;
                    }
                }.bind(this));
                if(conf.vip > 0){
                    this.itemS.getChildByName("vip" + idx).active = true;
                }
                this.itemL.getChildByName("item" + idx + "Num").getComponent(cc.Label).string = rewardNum + "";
                let itemName = nameConfg;
                if(itemId == PLAYER_INFO_ITEM.GOLD || itemId == PLAYER_INFO_ITEM.DIAMOND || itemId == PLAYER_INFO_ITEM.GOLD_PHP){
                    itemName = MathUtil.goldZhuangH(itemNum) + itemName;
                }else{
                    itemName += "X" + MathUtil.goldZhuangH(itemNum);
                }
                this.itemL.getChildByName("item" + idx + "Name").getComponent(cc.Label).string = itemName;
                idx++;
            }
        })

        this.updateItem();
    }

    updateTime(){
        if(!this.fukaData) return;
        if(this.scheduleIdx) return;

        this.scheduleIdx = ()=>{
            if(!cc.isValid(this.node) || this.fukaData.endTime == null) return;
            if(!this.fukaData||this.fukaData.state == 3){
                this.time.node.active = false;
                cc.director.getScheduler().unschedule(this.scheduleIdx,this);
            }
            let countDown = getCountDown(Number(this.fukaData.endTime),Number(window["gameData_ctr"].getSystemOffsetMs()));
            this.time.string = cc.js.formatStr(i18nMgr._getLabel("fuka_lasttime"),countDown.d,countDown.h)
        };
        this.scheduleIdx();
        this.schedule(this.scheduleIdx,1);
    }

    updateItem(){
        if(!this.fukaData) return;

        for (let index = 0; index < this.exchangeIdL.length; index++) {
            let item = this.exchangeIdL[index];
            let conf = this.couponConf.get(item.id);
            let limitN =  this.itemL.getChildByName("limit" + item.idx);
            if(conf && Number(conf.times) > 0){
                let find = false;
                for (let x = 0; x < this.fukaData.limit.length; x++) {
                    let reward = this.fukaData.limit[x];
                    if(item.id == reward.id){
                        item.limited  = Number(conf.times) - reward.num;
                        if(item.limited  < 0){
                            item.limited  = 0;
                        }
                        limitN.getComponent(cc.Label).string = i18nMgr._getLabel("exchanger_tips13") + item.limited  + "/" + conf.times;
                        find = true;
                        break;
                    }
                }
                if(!find){
                    limitN.getComponent(cc.Label).string = i18nMgr._getLabel("exchanger_tips13") + conf.times + "/" + conf.times;
                }
            }
        }
    }

    async getExchangeTip(funId:number){
        if(!this.fukaData) return;

        if(funId == -1){
            return true;
        }

        for (let index = 0; index < this.fukaData.demand.length; index++) {
            const element = this.fukaData.demand[index];
            if(element == funId){
                return true
            }
        }   

        let popupWinNode = await PersistRootManager.getInstance().showPopWinUI();
        let str = "";
        if(funId != 1){
            str += i18nMgr._getLabel("nautical_buy");
        }

        str += i18nMgr._getLabel("gift_name_" + funId) + "," + i18nMgr._getLabel("exchanger_tips9");
        popupWinNode.showTipsDlg(str,()=>{
            if(funId == 1){
                funId = OPEN_UI_ID.SPECIAL_GIFT;
            }
            PopupManager.getInstance().showPopById(funId);
        })

        return false;
    }

    onAgainShow(){

    }

    checkIsPay(itemId:number){
        return itemId == PLAYER_INFO_ITEM.GOLD_PHP;
    }

    close(){
        if(!PopupManager.getInstance().checkInterval()) return;

        this.hide();
    }
}
