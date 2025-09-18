import { ISocket, NetData } from "./NetInterface";

/*
*   WebSocket封装
*   1. 连接/断开相关接口
*   2. 网络异常回调
*   3. 数据发送与接收
*/

export class WebSock implements ISocket {
    private _ws: WebSocket = null!;              // websocket对象

    onConnected: (event:any) => void = null!;
    onMessage: (msg:any) => void = null!;
    onError: (event:any) => void = null!;
    onClosed: (event:any) => void = null!;

    connect(options: any) {
        if (this._ws) {
            if (this._ws.readyState === WebSocket.CONNECTING) {
                // console.log("websocket connecting, wait for a moment...")
                return false;
            }
        }

        // console.log(`websocket connecting+++++ ${options.url}`)
        console.log("socket地址 ", options.url);
        this._ws = new WebSocket(options.url);
        this._ws.binaryType = options.binaryType ? options.binaryType : "arraybuffer";
        this._ws.onmessage = (event) => {
            this.onMessage(event.data);
        };
        this._ws.onopen = this.onConnected;
        this._ws.onerror = this.onError;
        this._ws.onclose = this.onClosed;
        return true;
    }

    send(buffer: NetData) {
        if (this._ws.readyState == WebSocket.OPEN)
        {
            this._ws.send(buffer);
            return true;
        }
        return false;
    }

    close() {
        if(this._ws){
            this._ws.close();
        }
        
    }
}