import BasePopup from "../../../Base/BasePopup";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { RES_PATH, ROOM_ID } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import PopupManager from "../../../Manager/PopupManager";
import TextConversManager from "../../../Manager/TextConversManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class LuckFuKaGZUI extends BasePopup {
    @property(cc.Node)
    fukaDesc:cc.Node = null;
    @property(cc.Node)
    selectNode:cc.Node = null;
    @property(cc.RichText)
    tips:cc.RichText = null;
    @property(cc.Label)
    tipsL:cc.Label = null;
    @property(i18nSprite)
    title_s:i18nSprite = null;
    @property(cc.Node)
    noTipBtn:cc.Node = null;
    @property(cc.Node)
    fukaName:cc.Node = null;

    fkAuto:Set<string> = null;
    isNoTip:boolean = false;

    onLoad(){
        this.fkAuto = new Set<string>(GlobalUserData.getFkAutoGet().split("|"));
    }

    onDestroy(){
        let str = Array.from(this.fkAuto.values()).join("|");
        GlobalUserData.setFkAutoGet(str);
    }

    init(){
        let conf = GlobalCsvData.getInstance().luckFuKaConf;
        this.fukaDesc.children.forEach((node,idx)=>{
            let strCom = node.getComponent(cc.RichText);
            let str = i18nMgr._getLabel("luckfuka_gz_desc3");
            conf.get(idx + 1).reward.forEach((reward)=>{
                str = str.replace("%s",reward.count+"");
            })
            strCom.string = str;
        })

        this.selectNode.children.forEach((node,idx)=>{
            let tick = node.getChildByName("tick");
            tick.active = this.fkAuto.has((idx + 1) + "");
            node.on("click",()=>{
                if(!PopupManager.getInstance().checkInterval()) return;

                tick.active = !tick.active;
                tick.active ? this.fkAuto.add((idx + 1) + "") :   this.fkAuto.delete((idx + 1) + "");

                this.selectNode.children.forEach((select,index)=>{
                    if(select != node){
                        select.getChildByName("tick").active = false;
                        this.fkAuto.delete((index + 1) + "");
                    }
                })
                
            })
        })

        this.fukaName.children.forEach((node,idx)=>{
            node.getComponent(cc.Label).string = TextConversManager.getInstance().getRoomNameById(ROOM_ID.RED_BRONZE_ROOM + idx)[0];
        })

        this.tips.string = i18nMgr._getLabel("luckfuka_gz_txt5");

        this.initi18n();
    }

    initi18n(){
        if(i18nMgr.getLanguage() == "en"){
            this.tipsL.lineHeight = 27;
            this.fukaDesc.children.forEach((node)=>{
                node.getComponent(cc.RichText).lineHeight = 18;
            })
        }

        this.title_s.setI18nPath(RES_PATH.LUCK_FK_GZUI_TITLE);
    }
}
