import { i18nMgr } from "./i18nMgr";
const { ccclass, property, executeInEditMode, disallowMultiple, requireComponent, menu } = cc._decorator;

@ccclass
// @executeInEditMode
@disallowMultiple
@requireComponent(cc.Label)
@menu("多语言/i18nLabel")
export class i18nLabel extends cc.Component {
    @property(cc.String)
    private i18n_key: string = "";
    @property(String)
    private i18n_params: string[] = [];

    private i18n_string:string = null;

    onLoad() {
        i18nMgr._addOrDelLabel(this, true);
        this._resetValue();
    }

    setI18nKey(key:string, params?:string[]){
        this.i18n_key = key;
        this.i18n_params = params;
        this._resetValue();
    }

    _resetValue() {
        if(this.i18n_key){
            let label = this.getComponent(cc.Label);
            if (cc.isValid(this)) {

                if(!this.i18n_string){
                    this.i18n_string = i18nMgr._getLabel(this.i18n_key);
                }
                
                let objLabel = this.i18n_string;
                if(this.i18n_params){
                    for (let i = 0; i < this.i18n_params.length; i++) {
                        objLabel = objLabel.replace("%s", this.i18n_params[i]);
                    }
                }
                
                label.string = objLabel;
            }
        }
    }

    getKey():string{
        return this.i18n_key;
    }

    onDestroy() {
        i18nMgr._addOrDelLabel(this, false);
    }
}