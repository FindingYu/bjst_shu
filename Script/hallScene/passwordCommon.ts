// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class passwordCommon extends BaseComponent {

    @property(cc.EditBox)
    editBoxArr: cc.EditBox[] = [];

    psd = "";

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}
    onDisable(): void {
        this.psd = "";
    }

    start () {

    }

    getPsd(){

        for(let i = 0;i< this.editBoxArr.length;i++){
            this.psd += this.editBoxArr[i].string;
        }

        return this.psd;
    }

    onPsdChange(event){
        console.log("event",event);
        
        for(let i = 0;i< this.editBoxArr.length;i++){
            if(event[i]){
                this.editBoxArr[i].string = event[i];
            }else{
                this.editBoxArr[i].string = "";
            }
        }
    }

    // update (dt) {}
}
