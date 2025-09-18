/**
 * 图片多语言控制组件
 */
const {ccclass, property} = cc._decorator;

@ccclass('zhaoy_languageMsg')
export class zhaoy_languageMsg {
    @property({
        displayName:"语言名",
        tooltip:"语言名"
    })
    languageKey = "";
    @property({
        displayName: "图片名",
        tooltip: "图片名",
    })
    public assetUrl = "";

}

@ccclass
export default class zhaoy_languageImgCtr extends cc.Component {

    @property({
        displayName:"语言列表",
        tooltip:"语言列表",
        type:[zhaoy_languageMsg]
    })
    languageList = []

    protected onEnable(): void {
        cc.game.on("flushLanguage", this.flushLanguage, this);
        this.flushLanguage();
    }
    protected onDisable(): void {
        cc.game.off("flushLanguage", this.flushLanguage, this);
    }
    getLangage(){
        var _lange = window["Util"].getDate("curLanguage");
        if(!_lange){
            _lange = window["net_ctr"].language
        }
        return _lange;
    }
    //获取语言对应的图片
    getImgNameByLangage(langage:string){
        for(let i in this.languageList){
            let _msg = this.languageList[i];
            if(_msg.languageKey == langage){
                return _msg.assetUrl;
            }
        }
    }
    flushLanguage(){
        window["AssetsUtil"].loadBundleImg("game_zhaoy_resources", this.getImgNameByLangage(this.getLangage()), this.node.getComponent(cc.Sprite));
    }
}
