/**
 * 语言控制脚本
 */

const {ccclass, property} = cc._decorator;

@ccclass
export default class languageCtr extends cc.Component {

    @property({
        displayName:"初始语言",
        tooltip:"初始语言"
    })
    languageKey = "";

    protected onLoad(): void {
        if(!this.languageKey){
            this.languageKey = this.getComponent(cc.Label).string;
        }
    }
    protected onEnable(): void {
        cc.game.on("flushLanguage", this.flushLanguage, this);
        this.flushLanguage();
    }
    protected onDisable(): void {
        cc.game.off("flushLanguage", this.flushLanguage, this);
    }
    flushLanguage(){
        this.getComponent(cc.Label).string = window["config_ctr"].getLanguageMsg(this.languageKey);
    }
}
