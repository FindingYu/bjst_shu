
import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import AudioManager from "../../../../Manager/AudioManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import MathUtil from "../../../../Utils/MathUtils";

const {ccclass, property} = cc._decorator;

@ccclass
export default class ChatFood extends cc.Component {

    @property(cc.Label)
    label: cc.Label = null;

    @property(cc.Sprite)
    icon: cc.Sprite = null;

    @property(cc.Node)
    title:cc.Node = null

    private nodeTween:any = null;

    start() {
        this.title.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_FOOD_SHANGCAI);
    }

    setInfo(context:any,scaley:any){
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_laobanshangcai_kuaidianla,true);

        this.node.active = true
        this.node.setScale(0.1,0.1*scaley)

        let _content = context.split("|")
        this.label.string = _content[0]

        let path = RES_PATH.ITEM_ICO_PATH + "icon_" + _content[2];

        window["AssetsUtil"].loadBundleImg("FishBundle", path, null, function(res: cc.SpriteFrame){
            if(cc.isValid(this.node)){
                this.icon.getComponent(cc.Sprite).spriteFrame = res;
            }
        }.bind(this));

        this.nodeTween?.stop()
        this.nodeTween = cc.tween(this.node).to(0.3, { scaleX: 1.0,scaleY: scaley}).delay(3.0).call(()=>{
            this.node.active = false
            setTimeout(()=>{
                EventDispatcher.notify(GAME_MSG_TYPE.EVENT_FOOD_TYPE, {playerId:_content[1],itemId:_content[2]});
            },MathUtil.GetRandomNum(2000,4000));
        }).start();
    }
}
