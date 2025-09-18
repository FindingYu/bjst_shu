// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class play_ani_randTime extends cc.Component {

    onLoad(): void {
        this.scheduleOnce(function(){
            this.node.getComponent(cc.Animation).play();  
        }.bind(this), window["Util"].randomNum(1, 50)/100);
          
    }
}
