// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import lhBaseComponent from "./lhBaseComponent";
import card_ctr from "./lhcard_ctr";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_lh_rankItem extends lhBaseComponent {
    public flushItem(data:any, index:number){
        if(index > 2){
            this.getNode("icon0").active = false
            this.getNode("icon1").active = false
            this.getNode("icon2").active = false

            this.getNode("nick_lb").color = cc.color(16,148,212)
        }
        else{
            this.getNode("icon0").active = false
            this.getNode("icon1").active = false
            this.getNode("icon2").active = false
            this.getNode("icon" + String(index)).active = true
            if(index == 0){
                this.getNode("nick_lb").color = cc.color(250,5,25)
            }else if(index == 1){
                this.getNode("nick_lb").color = cc.color(250,241,5)
            }else{
                this.getNode("nick_lb").color = cc.color(235,228,9)
            }
            
        }

        if(index%2 == 0){
            this.getNode("bgindex").active = false
        }else{
            this.getNode("bgindex").active = true
        }
        this.getNode("num_lb").getComponent(cc.Label).string = "" + (index+1);
        this.getNode("nick_lb").getComponent(cc.Label).string = data.nickName;
        this.getNode("money_lb").getComponent(cc.Label).string = window["Util"].numToRmb(data.value.toNumber());

    }
}
