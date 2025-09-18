// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class customToggle extends cc.Toggle {

    @property(cc.Node)
    toggleBg:cc.Node = null;

    @property(cc.EditBox)
    targetEditBox:cc.EditBox = null;

    @property(cc.EditBox)
    targetEditBoxs:cc.EditBox[] = [];

    protected onEnable(): void {
        this.node.on(cc.Node.EventType.TOUCH_END,this.toggleCheck,this)
    }

    protected onDisable(): void {
        this.node.off(cc.Node.EventType.TOUCH_END,this.toggleCheck,this);
        
    }
    

    _isCheck: boolean;
    public set isCheck(v : boolean) {
        this._isCheck = v;
        this.toggleBg.active = !this._isCheck;
        this.isChecked = this._isCheck;

    }
    
    
    protected onLoad(): void {
        this.isCheck = false;
    }

    toggleCheck(event){
        // let str = this.targetEditBox.string;
        this.isCheck = !event.target.getComponent(customToggle).isChecked;
        if(this.targetEditBoxs.length > 0){
            this.targetEditBoxs.forEach(editBox=>{
                editBox.inputFlag = this._isCheck ? cc.EditBox.InputFlag.DEFAULT:cc.EditBox.InputFlag.PASSWORD;
            })
            return;
        }
        this.targetEditBox.inputFlag = this._isCheck ? cc.EditBox.InputFlag.DEFAULT:cc.EditBox.InputFlag.PASSWORD;

    }
}
