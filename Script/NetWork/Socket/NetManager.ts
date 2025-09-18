import { ProtoId, ProtoMap } from "../../Config/ProtoMsgType";
import { NetComponent, NetConnectOptions } from "./NetComponent";
import { CallbackObject } from "./NetInterface";
import { ProtoManager } from "./ProtoManager";
import { WebSock } from "./WebSocket";

/*
*   网络节点管理类
*
*/

export class NetManager {
    private static _instance: NetManager = null!;

    socketTar: NetComponent = null;

    public static getInstance(): NetManager {
        if (this._instance == null) {
            this._instance = new NetManager();
        }
        return this._instance;
    }
    isNetworkConnected(){
        if(this.socketTar){
            return this.socketTar.isNetworkConnected();
        }
        return false;
    }
    //开启心跳
    heartBeat(){
        if(this.socketTar){
            return this.socketTar.starHeartBeat();
        }
    }
    //关闭心跳
    closeBeat(){
        if(this.socketTar){
            return this.socketTar.endHeartBeat();
        }
    }
    // 调用Node连接
    public connect(options: NetConnectOptions, callback: Function = null) {
        console.log("建立socket链接");
        let netNode = new NetComponent();
        netNode.init(new WebSock,null)
        this.socketTar = netNode;
        this.socketTar.connect(options, callback);
    }

    // 发起请求，并在在结果返回时调用指定好的回调函数   //pingpong 是否是一问一答的形式
    public request(protoId: ProtoId, data: any, rspObject?: CallbackObject, pingPong: boolean = true, roomId: number = 0,channelId: number = 0) {
        if(roomId > 0){
            // console.log("房间ID:" + roomId)
        }
        
        if([1001, 6005, 6006, 6007, 6008, 6009, 1009].indexOf(protoId) < 0){
            console.log("发送请求 cmd:" + protoId + "数据 ", JSON.stringify(data));
        }
        if (ProtoMap[protoId]) {
            let request = ProtoMap[protoId].request;
            let protoObj = ProtoManager.getInstance().geClassType(request);
            if(!protoObj){
                console.log("找不到数据格式 ", protoId);
                return;
            }
            if (!data) data = {};
            let buffer = protoObj.encode(data);
            let msgBuff = buffer.toArrayBuffer()
            let Uint8ArrayBuff = new Uint8Array(msgBuff)
            let packBuffer = ProtoManager.getInstance().encodePack(protoId, Uint8ArrayBuff, roomId);
            // console.log("房间id ", roomId);
            if (pingPong) {
                // console.log("NetManager request pingPong",protoId)
                this.socketTar.request(packBuffer, protoId, rspObject);
            } else {
                // console.log("NetManager request send",protoId)
                this.socketTar.send(packBuffer);
            }
        }
    }
    geProtoClassType(msgName: string){
        // 触发消息执行
        let protoObj = ProtoManager.getInstance().geClassType(msgName);
        return protoObj;
    }
    // 删除监听
    public removeRequest(rspCmd: number, rspObject: CallbackObject) {
        if(this.socketTar){
            this.socketTar.removeRequest(rspCmd, rspObject);
        }
    }

    // 调用Node关闭 用于注销
    public closeSocket() {
        if(this.socketTar){
            this.socketTar.closeSocket();
            this.socketTar = null;
        }
        
    }
}