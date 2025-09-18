// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import fishBaseComponent from "./fishBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_fish_main extends fishBaseComponent {
    private static instance: pre_fish_main = null;

    //触摸检测节点
    @property(cc.Node)
    touchNode: cc.Node = null;

    //全屏阻隔事件节点
    @property(cc.Node)
    maskNode: cc.Node = null;

    //全屏灯光遮罩
    @property(cc.Node)
    MaskLight: cc.Node = null;

    private scheduleUpdate: boolean = false;        //是否开启定时器
    private playerArray: Player[] = [];     //玩家
    private batteryRotation: number = 0;    //炮台旋转角度

    schFun:Function = null;

    public static getInstance(): pre_fish_main {
        return pre_fish_main.instance;
    }
    onEnable(): void {
        console.log("加载鱼完成===============================");
    }
    onDisable(): void {
        
    }
}
