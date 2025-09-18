// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class customBar extends BaseComponent {

    @property(cc.Node)
    barMask: cc.Node = null;
    @property(cc.Node)
    bar: cc.Node = null;

    @property(cc.Node)
    progressLabNode: cc.Node = null;

    
    private _progress: number = 0;
    public set progress(v : number) {
        this._progress = v;
        this.barMask.width = this.bar.width*this._progress;
    }

    private _progressLab: string = "";
    public set progressLab(v : string) {
        this._progressLab = v;
        this.setNodeString(this.progressLabNode,v);
    }
    

    // LIFE-CYCLE CALLBACKS:
    onEnable(): void {
        this.barMask.width = this.barMask.width*this._progress;
        if(this.progressLabNode){
            this.setNodeString(this.progressLabNode,this._progressLab);
        }
    }


}
