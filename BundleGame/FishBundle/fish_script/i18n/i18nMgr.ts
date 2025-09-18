import { BUNDLE_GAME, BUNDLE_HALL_LAYER, BUNDLE_HALL_POP, I18nResPath } from "../Data/GlobalDefine";
import { BundleMgr, LoadResCompletedCallBack } from "../Manager/BundleManager";
import { i18nFont } from "./i18nFont";
import { i18nLabel } from "./i18nLabel";
import { i18nSpine } from "./i18nSpine";
import { i18nSprite } from "./i18nSprite";

export class i18nMgr {
    private static language = "";     // 当前语言
    private static labelArr: i18nLabel[] = [];        // i18nLabel 列表
    private static labelData: { [key: string]: string } = {};   // 文字配置
    private static spriteArr: i18nSprite[] = [];       // i18nSprite 列表
    private static fontArr: i18nFont[] = [];       // i18nFont 列表
    private static spineArr: i18nSpine[] = [];       // i18nSpine 列表

    static checkInit() {
        // console.log("language: ",cc.sys.language,cc.sys.languageCode)
        // let language = cc.sys.language
        // if(cc.sys.language == "zh"){
        //     if (cc.sys.languageCode.indexOf("tw") !== -1 || cc.sys.languageCode.indexOf("hk") !== -1 || cc.sys.languageCode.indexOf("mo") !== -1) {
        //         language = "tw" //繁体中文
        //     } else {
        //         language = "zh" //简体中文
        //     }
        // }

        // /**配置有当前语言版本 没有就默认 */
        // if(window.config && window.config.language && window.config.language.indexOf(language) == -1){
        //     let _language = window.config.language.split("|")
        //     if(_language[1]){
        //         language = _language[1]
        //     }
        // }

        // /**没有配置 至少默认简体中文 */
        // if(!language){
        //     language = "zh"
        // }

        this.setLanguage("tw");
    }

    /**
     * 设置语言
     */
    public static setLanguage(language: string) {
        if (this.language === language) {
            return;
        }
        this.language = language;
        this.reloadLabel();
        this.reloadSprite();
        this.reloadSpine();
        this.reloadFont();
    }

    /**
     * 获取语言
     */
    public static getLanguage():string{
        if (!this.language) {
            this.checkInit()
        }
        return this.language;
    }

    public static getBundleName(){
        return this.language + "Bundle"
    }

    public static loadI18nRes(name: string, url: string, type: typeof cc.Asset | null, loadCompleted: LoadResCompletedCallBack){
        if(I18nResPath.includes(url)){
            if(name == BUNDLE_HALL_LAYER){
                url = "HallLayer/" + url;
            }else if(name == BUNDLE_HALL_POP){
                url = "HallPop/" + url;
            }else if(name == BUNDLE_GAME){
                url = "Game/" + url;
            }
    
            if(type == cc.SpriteFrame){
                this._getSprite(url,(res)=>{
                    loadCompleted(!res,res);
                });
            }else if(type == sp.SkeletonData){
                this._getSpine(url,(res)=>{
                    loadCompleted(!res,res);
                });
            }

            return true;
        }
        return false;
    }

    /**
     * 添加或移除 i18nLabel
     */
    public static _addOrDelLabel(label: i18nLabel, isAdd: boolean) {
        if (isAdd) {
            this.labelArr.push(label);
        } else {
            let index = this.labelArr.indexOf(label);
            if (index !== -1) {
                this.labelArr.splice(index, 1);
            }
        }
    }

    public static _getLabel(opt: string): string {
        this.checkInit();
        return this.labelData[opt] || "";
    }


    /**
     * 添加或移除 i18nSprite
     */
    public static _addOrDelSprite(sprite: i18nSprite, isAdd: boolean) {
        if (isAdd) {
            this.spriteArr.push(sprite);
        } else {
            let index = this.spriteArr.indexOf(sprite);
            if (index !== -1) {
                this.spriteArr.splice(index, 1);
            }
        }
    }

    public static _getSprite(path: string, cb: (spriteFrame: cc.SpriteFrame) => void) {
        this.checkInit();
        window["AssetsUtil"].loadBundleImg("FishBundle", path, null, function(res: cc.SpriteFrame){
            cb(res);
        });

    }

    /**
     * 添加或移除 i18nFont
     */
     public static _addOrDelFont(font: i18nFont, isAdd: boolean) {
        if (isAdd) {
            this.fontArr.push(font);
        } else {
            let index = this.fontArr.indexOf(font);
            if (index !== -1) {
                this.fontArr.splice(index, 1);
            }
        }
    }

    public static _getFont(path: string, cb: (font: cc.Font) => void) {
        this.checkInit();
        window["AssetsUtil"].loadBundleFont("FishBundle", path, null, function(res: cc.Font){
            cb(res);
        });
    }

    /**
     * 添加或移除 i18nSpine
     */
     public static _addOrDelSpine(spine: i18nSpine, isAdd: boolean) {
        if (isAdd) {
            this.spineArr.push(spine);
        } else {
            let index = this.spineArr.indexOf(spine);
            if (index !== -1) {
                this.spineArr.splice(index, 1);
            }
        }
    }

    public static _getSpine(path: string, cb: (spine: sp.SkeletonData) => void) {
        this.checkInit();
        console.log("测试点 加载spine资源666 ", path);
        window["AssetsUtil"].loadBundleSpine("FishBundle", path, function(res:sp.SkeletonData){
            cb(res);
        });
    }

    private static reloadLabel() {
        let _path ="tw_fish_language";
        var _self = this;
        console.log("测试点 加载spine资源777 ", _path);
        window["AssetsUtil"].loadBundleJson("FishBundle", _path, function(data: any){
            _self.labelData = data;
            for (let one of _self.labelArr) {
                one._resetValue();
            }
        });
    }

    private static reloadSprite() {
        for (let one of this.spriteArr) {
            one._resetValue();
        }
    }

    private static reloadSpine() {
        for (let one of this.spineArr) {
            one._resetValue();
        }
    }

    private static reloadFont() {
        for (let one of this.fontArr) {
            one._resetValue();
        }
    }
}