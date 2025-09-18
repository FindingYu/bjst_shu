import { i18nMgr } from "./i18nMgr";
const { ccclass, property, executeInEditMode, disallowMultiple, requireComponent, menu } = cc._decorator;

@ccclass
// @executeInEditMode
@requireComponent(sp.Skeleton)
@disallowMultiple
@menu("多语言/i18nSpine")
export class i18nSpine extends cc.Component {

    @property(cc.String)
    private i18n_path: string = "";

    start() {
        i18nMgr._addOrDelSpine(this, true);
        this._resetValue();
    }

    setI18nPath(path:string,animaName?:string,isLoop?:boolean){
        this.i18n_path = path;
        this._resetValue(animaName,isLoop);
    }

    _resetValue(animaName?:string,isLoop?:boolean) {
        if(this.i18n_path){
            let skeleton = this.getComponent(sp.Skeleton);
            if (cc.isValid(skeleton)) {
                i18nMgr._getSpine(this.i18n_path, (skeletonData) => {
                    if (cc.isValid(skeleton)) {
                        skeleton.skeletonData = skeletonData;
                        if(animaName){
                            this.node.opacity = 0;
                            this.scheduleOnce(()=>{
                                if (cc.isValid(skeleton)) {
                                    this.node.opacity = 255;
                                    skeleton.setAnimation(0,animaName,isLoop);
                                }
                            },0)
                        }
                    }
                });
            }
        }
    }

    onDestroy() {
        i18nMgr._addOrDelSpine(this, false);
    }
}
