import { PLAYER_INFO_ITEM, RES_PATH } from "../../../../Data/GlobalDefine";
import { i18nMgr } from "../../../../i18n/i18nMgr";

const { ccclass, property } = cc._decorator;

@ccclass
export default class BatterySkillTips extends cc.Component {

    private original:cc.Vec3 = cc.v3(0, 0);

    onLoad() {
        this.node.opacity = 0;
        this.original = this.node.position
    }

    startAction(pos:any,type: any) {
        this.node.position = cc.v3(this.original.x,this.original.y - pos.y) 
        this.node.opacity = 0
        this.node.stopAllActions()

        i18nMgr._getSprite(RES_PATH.GMAM_SKILL_SHOW + type, (spriteFrame) => {
            if (spriteFrame && cc.isValid(this.node)) {
                this.node.getComponent(cc.Sprite).spriteFrame = spriteFrame
                let tweenTo = cc.tween().to(0.3, { position: cc.v3(0, this.node.position.y + 40) });
                let tweenFade = cc.tween().to(0.3, { opacity: 255 });
                cc.tween(this.node).parallel(tweenTo, tweenFade).delay(1.25).to(0.15, { opacity: 0 }).call(() => {
        
                }).start();
            }
        });
    }
}
