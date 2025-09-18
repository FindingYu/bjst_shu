// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class zy_publicMsg_ctr extends cc.Component {

    onEnable(): void {
        this.node.removeAllChildren();
        window["AssetsUtil"].createPrefab("pre_public_msg", this.node, cc.v2(0, 0));
        cc.game.on("playPublicMsg", this.playMoveMsg, this); //播放一条跑马灯信息
    }
    onDisable(): void {
        cc.game.off("playPublicMsg", this.playMoveMsg, this); 
        
    }
    playMoveMsg(msg: string){
        cc.game.emit("hidePublicMsg");
    }
}
