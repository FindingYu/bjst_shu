/**
 * 语言控制脚本
 */

const {ccclass, property} = cc._decorator;

@ccclass
export default class languageShowCtr extends cc.Component {

    protected onEnable(): void {
        cc.game.on("flushLanguage", this.flushLanguage, this);
        this.flushLanguage();
    }
    protected onDisable(): void {
        cc.game.off("flushLanguage", this.flushLanguage, this);
    }
    flushLanguage(){
        var _curLanguage = window["config_ctr"].getCurLanguage();
        this.showLanguageNode(_curLanguage);
    }
    showLanguageNode(lan:string){
        for(let i in this.node.children){
            let _node = this.node.children[i];
            if(_node.name == lan){
                _node.active = true;
            }else{
                _node.active = false;
            }
        }
    }
}
