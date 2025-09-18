
/**
 * ui动作基础脚本
 */
const {ccclass, property} = cc._decorator;

@ccclass
export default class UiActionComponent extends cc.Component {

    showInAc(callFunc: any = null){
        if(callFunc) callFunc();
    }
    showOutAc(callFunc: any = null) {
        if(callFunc) callFunc();
    }
}
