import BasePopup from "../../../Base/BasePopup";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { RES_PATH } from "../../../Data/GlobalDefine";
import { i18nSprite } from "../../../i18n/i18nSprite";
import PopupManager from "../../../Manager/PopupManager";
import TextConversManager from "../../../Manager/TextConversManager";
import { IFukaData } from "./FuKaUI";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FuKaGZUI extends BasePopup {

    @property(cc.Node)
    ItemL:cc.Node = null;
    @property(cc.RichText)
    richText:cc.RichText = null;
    @property(cc.Node)
    title:cc.Node = null;
    @property(cc.Node)
    itemIco:cc.Node = null;

    fukaData:IFukaData = null;
    
    onLoad(){
        this.initI18n();
    }

    initI18n(){
        this.title.getComponent(i18nSprite).setI18nPath(RES_PATH.POPCOMMON_GZSM);
        for (let index = 1; index <= 5; index++) {
            this.itemIco.getChildByName("fk_pic_info0" + index).getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_FUKA_BOSS + index);
        }
    }

    async init(data:any){
        this.fukaData = data;

        for (let index = 1; index <= 5; index++) {
            this.itemIco.getChildByName("fk_pic_info0" + index).getChildByName("luckNum" + index).getComponent(cc.Label).string = i18nMgr._getLabel("fuka_lastprize") + this.getLuckNum(10 + index);
        }
        
        let descConf = await TextConversManager.getInstance().getTextConfById(12);
        this.richText.string = descConf[0];
    }
    
    getLuckNum(roomId:number){
        let roomMix = roomId * 100;
        let num:number = 0;
        let fukaId = 0;
        let curId = this.fukaData.curId;
        if(this.fukaData.state == 2){
            curId++;
        }
        GlobalCsvData.getInstance().fuKaConf.forEach(conf => {
            if(conf.id >= roomMix && conf.id < roomMix + 100 && conf.id >= curId){
                num++;
            }
            fukaId = conf.id;
        });

        if(this.fukaData.curId == fukaId && this.fukaData.state == 3){//任务id为最后一个任务，而且任务完成了
            num = 0;
        }

        return num;
    }

    close(){
        if(!PopupManager.getInstance().checkInterval()) return;

        this.hide();
    }
}
