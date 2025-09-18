import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import { BUNDLE_HALL_LAYER, RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
// import FoodManager from "../../../Hall/HallPop/Food/FoodManager";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { BundleMgr } from "../../../Manager/BundleManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import { GameProxy } from "../../GameProxy";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FoodCallItem extends cc.Component {

    @property(cc.Sprite)
    itemIco: cc.Sprite = null;

    @property(cc.Label)
    itemNum: cc.Label = null;

    private foodInfo:any = {num:0,itemId:0}

    setFoodInfo (foodInfo:any) {
        this.foodInfo.num = Number(foodInfo.num);
        this.foodInfo.itemId = foodInfo.itemId;
        let path = RES_PATH.ITEM_ICO_PATH + "icon_" + foodInfo.itemId;
        window["AssetsUtil"].loadBundleImg("FishBundle", path, null, function(res: cc.SpriteFrame){
            if(cc.isValid(this.node)){
                this.itemIco.spriteFrame = res;
            }
        }.bind(this));
        //物品变化 修改保存的美食数据 更新红点
        let activeData = GlobalUserData.getActiveFood()
        for (let index = 0; index < activeData.items.length; index++) {
            if (activeData.items[index].itemId == foodInfo.itemId) {
                activeData.items[index].num = Number(foodInfo.num)
                // FoodManager.getInstance().updateRedDot()
                break
            }
        }

        this.itemNum.string = "x" + this.foodInfo.num
    }

    updateFoodInfo (foodInfo:any) {
        this.setFoodInfo({num:Number(this.foodInfo.num) + Number(foodInfo.num),itemId:foodInfo.itemId})
    }

    useFood(){
        if (this.foodInfo.num <= 0) {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_itemshort"))
        }else{
            GameProxy.getInstance().sendDataEvent(ProtoId.USER_SUMMON, 
                { width: cc.view.getDesignResolutionSize().width, height: cc.view.getDesignResolutionSize().height,foodId:this.foodInfo.itemId });
        }
    }
}
