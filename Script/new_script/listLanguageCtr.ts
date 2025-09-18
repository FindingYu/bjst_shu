// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class listLanguageCtr extends cc.Component {

    @property({
        displayName:"初始语言",
        tooltip:"初始语言"
    })
    languageKey = "";
    @property({
        displayName:"显示内容",
        tooltip:"显示内容",
        type:[cc.String]
    })
    msgList: String[] = [];
    protected onLoad(): void {
        this.flushLanguage();
    }
    protected onEnable(): void {
        cc.game.on("flushLanguage", this.flushLanguage, this);
        this.flushLanguage();
    }
    protected onDisable(): void {
        cc.game.off("flushLanguage", this.flushLanguage, this);
    }
    flushLanguage(){
        var _str = "";
        for(let i in this.msgList){
            let _msg = this.msgList[i];
            _str +=window["config_ctr"].getLanguageMsg(_msg);
        }
        this.getComponent(cc.Label).string = _str;
    }
}
