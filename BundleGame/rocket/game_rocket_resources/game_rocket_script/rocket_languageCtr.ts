// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class rocket_languageCtr extends cc.Component {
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
