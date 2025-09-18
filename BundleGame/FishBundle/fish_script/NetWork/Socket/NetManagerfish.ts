

/*
*   网络节点管理类
*
*/

export class jdNetManagerd {

    // protected _channels: { [key: number]: NetComponent } = {};

    public static getInstance() {

    }

    // 添加Node，返回ChannelID
    public setNetNode(newNode: any, channelId: number = 0) {
        // this._channels[channelId] = newNode;
    }

    public getNetNode(channelId: number = 0) {
        // return this._channels[channelId];
    }
    public removeResponeHandler(cmd:any, callFunc:any, scri:any){

    }
    public addResponeHandler(cmd:any, callFunc:any, scri:any){

    }
    // 移除Node
    public removeNetNode(channelId: number) {
        // delete this._channels[channelId];
    }

    // 调用Node连接
    public connect(options: any, callback: Function = null, channelId: number = 0): boolean {
        // if (this._channels[channelId]) {
        //     return this._channels[channelId].connect(options, callback);
        // }
        return false;
    }

    // 发起请求，并在在结果返回时调用指定好的回调函数   //pingpong 是否是一问一答的形式
    public request(protoId: any, data: any, rspObject?: any, pingPong: boolean = true, roomId: number = 0,channelId: number = 0) {

    }

    // 删除监听
    public removeRequest(rspCmd: number, rspObject: any,channelId: number = 0) {
        // if (this._channels[channelId]) {
        //     this._channels[channelId].removeRequest(rspCmd, rspObject);
        // }
    }

    // 调用Node关闭 用于注销
    public closeSocket(channelId: number = 0) {
        // if (this._channels[channelId]) {
        //     return this._channels[channelId].closeSocket();
        // }
    }
}