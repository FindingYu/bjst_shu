import { i18nMgr } from "./i18nMgr";
const { ccclass, property, executeInEditMode, disallowMultiple, requireComponent, menu } = cc._decorator;

@ccclass
// @executeInEditMode
@requireComponent(cc.Sprite)
@disallowMultiple
@menu("多语言/i18nSprite")
export class i18nSprite extends cc.Component {

    @property(cc.String)
    private i18n_path: string = "";

    start() {
        i18nMgr._addOrDelSprite(this, true);
        this._resetValue();
    }

    setI18nPath(path:string,cb?:Function){
        this.i18n_path = path;
        this._resetValue(cb);
    }

    _resetValue(cb?:Function) {
        // if(this.i18n_path){
        //     let sprite = this.getComponent(cc.Sprite);
        //     if (cc.isValid(sprite)) {
        //         i18nMgr._getSprite(this.i18n_path, (spriteFrame) => {
        //             if (cc.isValid(sprite)) {
        //                 sprite.spriteFrame = spriteFrame;
        //                 cb && cb(spriteFrame);
        //             }
        //         });
        //     }
        // }
    }

    onDestroy() {
        i18nMgr._addOrDelSprite(this, false);
    }
}
