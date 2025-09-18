// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import { NetManager } from "../NetWork/Socket/NetManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewClass extends cc.Component {

    @property(cc.Label)
    tip: cc.Label = null;

    // LIFE-CYCLE CALLBACKS:

    onLoad () {
        cc.game.on("reconnectFail",this.reconnectFail,this)
    }

    protected onDestroy(): void {
        cc.game.off("reconnectFail",this.reconnectFail,this)
        
    }

    start () {

    }

    // update (dt) {}

    protected onDisable(): void {
        cc.find("reconnectBtn",this.node).active = false;
    }

    reconnectFail(){
        cc.find("reconnectBtn",this.node).active = true;
    }

    onclickBtn(event,customEventData){
        switch(customEventData){
            case "reconnect":
                if(NetManager.getInstance().socketTar){                    
                    NetManager.getInstance().socketTar.continueReconnect();
                }else{
                    //返回大厅
                    window["AssetsUtil"].hideAllSecondUi();
                }
                break;
        }
    }
}
