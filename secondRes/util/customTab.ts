// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class customTab extends BaseComponent {

    @property(String)
    contentStr:string[] = [];

    @property(cc.Label)
    lab:cc.Label = null;

    @property(cc.Node)
    item:cc.Node = null;

    @property(cc.Node)
    container:cc.Node = null;

    @property(cc.Component.EventHandler)
    bindFunc = null;

    selectType = 0;

    getSelectType(){
        return this.selectType;
    }

    onEnable(): void {
        
        this.contentStr.forEach((str,i)=>{
            let node = this.container.getChildByName("toggle"+i);
            if(!node){
                node = cc.instantiate(this.item);
                this.container.addChild(node,99,"toggle"+i);
                this.setNodeString(cc.find("Background/lab",node),str)
                this.setNodeString(cc.find("checkmark/lab",node),str)
                node.active = true;
                node.on('toggle',this.onToggle.bind(this,i),this);
            }
        })
        this.lab.string = this.contentStr[this.selectType];

    }

     onDisable(): void {
        
    }
    
    

    onToggle(index,event){
        this.selectType = index;
        this.lab.string = this.contentStr[index];
        this.container.active = false;
        if(!this.bindFunc) return;
        let _tar = this.bindFunc.target;
        let _script = _tar.getComponent(this.bindFunc._componentName);
        let _flushFunc = _script[this.bindFunc.handler].bind(_script);
        _flushFunc();
    }

    onClickTab(){
        this.container.active = !this.container.active;

    }
}
