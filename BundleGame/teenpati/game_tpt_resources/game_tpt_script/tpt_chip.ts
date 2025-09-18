// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;
import tptBaseComponent from "./tptBaseComponent";
@ccclass
export default class tpt_chip extends tptBaseComponent {

    
    @property(cc.SpriteFrame)
    chip_sp:cc.SpriteFrame[] = []

    @property(cc.Sprite)
    chip_node:cc.Sprite = null

    onEnable(): void {
        // this.showCard(8,3)
    }

    public updateCoin(index:number){
        this.chip_node.spriteFrame = this.chip_sp[index]
    }

   
    // update (dt) {}
}
