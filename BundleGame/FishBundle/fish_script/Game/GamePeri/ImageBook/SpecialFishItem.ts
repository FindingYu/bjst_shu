import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import TextConversManager from "../../../Manager/TextConversManager";
import GameDefine from "../../Define/GameDefine";
import { IFishBookInfo } from "./ImageBookUI";
import OrdinaryFishItem from "./OrdinaryFishItem";

const {ccclass, property} = cc._decorator;

@ccclass
export default class SpecialFishItem extends cc.Component {
    @property(OrdinaryFishItem)
    ordinaryFishItem:OrdinaryFishItem = null;
    @property(cc.Label)
    desc:cc.Label = null;

    init(fishInfo:IFishBookInfo){
        this.ordinaryFishItem.init(fishInfo,true);
        let fishConfig = GlobalCsvData.getInstance().getFishInfoById(fishInfo.id);
        let id = fishConfig.resId;
        if(GlobalCsvData.getInstance().isSpiritFish(fishConfig.id)){
            id = GameDefine.FISHID.CYCLONE_FISH;
        }
        let LanguageConf = TextConversManager.getInstance().getFishDescById(id);
        this.desc.string = LanguageConf[0]
    }
}
