/**
 * 加载页
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_loadRes extends BaseComponent {

    onEnable(): void {
       cc.game.on("finishLoad", this.finishLoad, this);
    }
    onDisable(): void {
        cc.game.off("finishLoad", this.finishLoad, this);
    }
    finishLoad(){
        // cc.director.loadScene("HallScene");
        // cc.director.loadScene("HallScene")
        console.log("加载页面资源加载完成。准备开始加载config")
        window["AssetsUtil"].showSecondUi("pre_loadRes1")
        //重写log方法
        this.refunction();
    }

    refunction(){
        const originalLog = console.log;
        console.log = (...args: any[]) => {
        const timestamp = this.formatDate(new Date());
        originalLog(`[INFO] ${timestamp} -`, ...args);
        };
    }
}
