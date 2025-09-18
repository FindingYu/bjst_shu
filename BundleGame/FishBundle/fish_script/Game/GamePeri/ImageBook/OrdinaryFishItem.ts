import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../Data/GlobalDefine";
import { i18nFont } from "../../../i18n/i18nFont";
import { i18nMgr } from "../../../i18n/i18nMgr";
import GameResManager from "../../Resource/GameResManager";
import { IFishBookInfo } from "./ImageBookUI";

const {ccclass, property} = cc._decorator;

@ccclass
export default class OrdinaryFishItem extends cc.Component {
    /**鱼的名字 */
    @property(cc.Label)
    fishName_l:cc.Label = null;
    /**鱼的倍率 */
    @property(cc.Label)
    ratio_l:cc.Label = null;
    /**鱼的图标 */
    @property(cc.Sprite)
    fishIco:cc.Sprite = null;

    onLoad(){
        this.initI18n();
    }

    initI18n(){
        this.ratio_l.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_PBNUM_40_2);
    }

    init(fishInfo:IFishBookInfo,isSpecialFish:boolean = false){
        if(GlobalCsvData.getInstance().isSpiritFish(fishInfo.id)){
            this.fishName_l.string = i18nMgr._getLabel("ordinaryfish_ffjl");
        }else{
            this.fishName_l.string = fishInfo.name;
        }
        
        if(isSpecialFish){
            this.ratio_l.string = fishInfo.ratioMin + "-" + fishInfo.ratioMax;
        }else{
            this.ratio_l.string = fishInfo.ratioMax + "";
        }
        let illustratedImg = GlobalCsvData.getInstance().getFishInfoById(fishInfo.id).illustratedImg;
        GameResManager.getInstance().loadWheelFishNetRes(illustratedImg).then((res)=>{
            this.fishIco.spriteFrame = res;
        },()=>{
            // console.log("OrdinaryFishItem 鱼图鉴加载失败 ===>>" + fishInfo.id);
        })
    }
}
