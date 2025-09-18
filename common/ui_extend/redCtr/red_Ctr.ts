/**
 * 红点控制器
 */

const {ccclass, property} = cc._decorator;

@ccclass
export default class red_Ctr extends cc.Component {

    @property({
        tooltip:"数据获取信号",
        displayName:"激活信号",
    })
    getMsgKey:string = "flushRedPoint";
    @property({
        tooltip:"点位标识",
        displayName:"点位标识",
    })
    pointUuid:string = "";
    @property({
        tooltip:"红点节点",
        displayName:"红点节点",
        type:cc.Node,
    })
    pointNode:cc.Node|null = null;

    onEnable(): void {
        cc.game.on(this.getMsgKey, this.flushRedPoint, this);//刷新红点
        this.node.on("getRedPoint", this.getRedPoint, this);//接收红点数据反馈

    }
    onDisable(): void {
        cc.game.off(this.getMsgKey, this.flushRedPoint, this);
        this.node.off("getRedPoint", this.getRedPoint, this);

    }
    //设置点位标识 (动态赋值的点位，刷新前设置下标识)
    setPointUuid(pointUuid:string){
        this.pointUuid = pointUuid;
    }
    //刷新红点
    flushRedPoint(){
        cc.game.emit("askRedPointMsg", this.pointUuid, this.node);//请求红点数据

    }
    //请求红点数据
    getRedPoint(showFlag:boolean = false){
        this.pointNode.active = showFlag;
    }

}
