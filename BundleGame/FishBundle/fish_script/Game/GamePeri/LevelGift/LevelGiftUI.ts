import BasePopup from "../../../Base/BasePopup";
import { PlayerInfo } from "../../../Base/BaseStruct";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { BUNDLE_HALL_LAYER, RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nSprite } from "../../../i18n/i18nSprite";
import { BundleMgr } from "../../../Manager/BundleManager";
import PopupManager from "../../../Manager/PopupManager";
const {ccclass, property} = cc._decorator;

@ccclass
export default class LevelGiftUI extends BasePopup {
    @property(cc.Label)
    level:cc.Label = null;
    @property(cc.Label)
    tips:cc.Label = null;
    @property(cc.Node)
    layout:cc.Node = null;
    @property(cc.Prefab)
    giftItem:cc.Prefab = null;
    @property(cc.Node)
    comform:cc.Node = null;
    @property(cc.Node)
    title_bg:cc.Node = null;
    @property(cc.Node)
    title_level:cc.Node = null;

    init(){
        let playerInfo = GlobalUserData.getPlayerInfo();
        this.level.string = playerInfo.level + "";
        if(playerInfo.level > 9){
            this.title_bg.setPosition(this.title_bg.position.x + 28,0);
        }
        
        this.initLayout(playerInfo);
        this.tips.node.active = true;
        this.comform.on("click",this.close,this);
        this.comform.getChildByName("Label").getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_LEVEL_ENTER);

        this.initI18n()
    }

    initI18n(){
        this.title_level.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_LEVELGIFT_LEVEL);
        this.title_bg.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_LEVELGIFT_BAG);
    }

    initLayout(playerInfo:PlayerInfo){
        let level_reward = GlobalCsvData.getInstance().getLevelConfById(playerInfo.level).reward.split(";");
        for (let index = 0; index < level_reward.length; index++) {
            let node = cc.instantiate(this.giftItem);
            this.layout.addChild(node);
            const element = level_reward[index];
            let itemId = element.match(/\[(\S*)\,/)[1];
            let num = element.match(/\,(\S*)\]/)[1];
            let itemInfo = GlobalCsvData.getInstance().getItemConfById(Number(itemId));
            window["AssetsUtil"].loadBundleImg("FishBundle", itemInfo.icon, null, function(res: cc.SpriteFrame){
                if(cc.isValid(this)){
                    node.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = res;
                    node.getChildByName("num").getComponent(cc.Label).string = "x" + num;
                }
            }.bind(this));
        }
    }

    close(){
        if(!PopupManager.getInstance().checkInterval(true,400)) return;
        this.hide();
    }
}
