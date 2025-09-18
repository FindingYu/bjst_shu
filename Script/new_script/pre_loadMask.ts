import BaseComponent from "../../common/baseComponent/BaseComponent";

const { ccclass, property } = cc._decorator;

@ccclass()
export class pre_loadMask extends BaseComponent {
    onEnable(): void {
        cc.game.on("hideLoadMask", this.hideLoadMask, this);
        this.unscheduleAllCallbacks();
        this.scheduleOnce(function(){
            window["public_ctr"].showFloatTip("请求超时");
            window["AssetsUtil"].hidePublicUi("pre_loadMask");
        }.bind(this), 5);
    }
    onDisable(): void {
        cc.game.off("hideLoadMask", this.hideLoadMask, this);
        this.unscheduleAllCallbacks();
    }
    hideLoadMask(){
        window["AssetsUtil"].hidePublicUi("pre_loadMask");
    }
}