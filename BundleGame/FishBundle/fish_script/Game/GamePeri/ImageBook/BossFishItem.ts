import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../Data/GlobalDefine";
import { i18nFont } from "../../../i18n/i18nFont";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import GameResManager from "../../Resource/GameResManager";
import { IFishBookInfo } from "./ImageBookUI";

const {ccclass, property} = cc._decorator;

@ccclass
export default class BossFishItem extends cc.Component {
    /**鱼的倍率 */
    @property(cc.Label)
    ratio_l:cc.Label = null;

    onLoad(){
        this.initI18n();
    }

    initI18n(){
        this.ratio_l.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_ITEM_30);
    }

    init(fishInfo:IFishBookInfo,index:number,isRoomBoss:boolean = true,bossFishListLenght?:number){
        let initData = ()=>{
            this.ratio_l.string = fishInfo.ratioMin + "-" + fishInfo.ratioMax + i18nMgr._getLabel("bei");
            // if(!isRoomBoss){
                let roomBossIdx = Math.ceil(bossFishListLenght/2);
                let roomBossheight = (200 + 9) * roomBossIdx;
                this.node.setPosition((index + (roomBossIdx * 3) - bossFishListLenght )%3 * (this.node.width + 4.5) + 10,-Math.floor((index - bossFishListLenght)/3) * (this.node.height + 9) - roomBossheight);
            // }else{
            //     this.node.setPosition(index%2 * (this.node.width + 21) + 10,-Math.floor(index/2) * (this.node.height + 9));
            // }
            this.ratio_l.node.setPosition(this.node.width - 14,this.ratio_l.node.position.y);
            this.node.active = true;
        }
        let fishConf = GlobalCsvData.getInstance().getFishInfoById(fishInfo.id);
        let illustratedImg = fishConf.illustratedImg;
        GameResManager.getInstance().loadfishBookRes(illustratedImg).then((res)=>{
            this.node.getComponent(cc.Sprite).spriteFrame = res;
            initData();
        },()=>{
            initData();
        })

        this.node.getChildByName("name").getComponent(i18nSprite).setI18nPath(RES_PATH.BOOKFISH_TXT + fishConf.resId + "_txt_tujian01");
    }
}
