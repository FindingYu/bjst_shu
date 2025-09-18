import { i18nMgr } from "./i18nMgr";
const { ccclass, property, executeInEditMode, disallowMultiple, requireComponent, menu } = cc._decorator;

@ccclass
// @executeInEditMode
@requireComponent(cc.Label)
@disallowMultiple
@menu("多语言/i18nFont")
export class i18nFont extends cc.Component {

    @property(cc.String)
    private i18n_path: string = "";

    start() {
        i18nMgr._addOrDelFont(this, true);
        this._resetValue();
    }

    setI18nPath(path:string,cb?:Function){
        this.i18n_path = path;
        this._resetValue(cb);
    }

    _resetValue(cb?:Function) {
        if(this.i18n_path){
            let lable = this.getComponent(cc.Label);
            if (cc.isValid(lable)) {
                i18nMgr._getFont(this.i18n_path, (font) => {
                    if (cc.isValid(lable)) {
                        lable.font = font;

                        cb && cb();
                    }
                });
            }
        }
    }

    onDestroy() {
        i18nMgr._addOrDelFont(this, false);
    }
}
