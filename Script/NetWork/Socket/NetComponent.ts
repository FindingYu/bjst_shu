import { ISocket, RequestObject, CallbackObject, NetData, NetCallFunc } from "./NetInterface";
import { ProtoManager } from "./ProtoManager";
import { ProtoId, ProtoMap } from "../../Config/ProtoMsgType";
import { NetManager } from "./NetManager";

/*
*   网络节点基类，以及网络相关接口定义
*   1. 网络连接、断开、请求发送、数据接收等基础功能
*   2. 心跳机制
*   3. 断线重连 + 请求重发
*   4. 调用网络屏蔽层
*/

type ExecuterFunc = (callback: CallbackObject, cmd: number, buffer: NetData) => void;
type VoidFunc = () => void;

export enum NetNodeState {
    Connecting,                 // 连接中
    Working,                    // 可传输数据
    Request,                    // 网络请求
    Answer,                     // 返回(不管成功与否)
    Closed,                     // 已关闭
    None,                       // 未连入互联网
}

export interface NetConnectOptions {
    host?: string,              // 地址
    port?: number,              // 端口
    url?: string,               // url，与地址+端口二选一
}

export class NetComponent {
    protected _connectOptions: NetConnectOptions = null!;
    protected _autoReconnect: number = 0;
    protected _isSocketInit: boolean = false;                               // Socket是否初始化过
    protected _isLoginOut: boolean = false;                                 // 是否注销
    protected _lockReconnect: boolean = false;                              //锁定重连
    protected _state: NetNodeState = NetNodeState.Closed;                   // 节点当前状态
    protected _socket: ISocket = null!;                                     // Socket对象（可能是原生socket、websocket、wx.socket...)

    protected _connectedCallback: Function = null!;                         // 连接完成回调
    protected _callbackExecuter: ExecuterFunc = null!;                      // 回调执行

    protected _keepAliveTimer: any = null;                                  // 心跳定时器
    protected _receiveMsgTimer: any = null;                                 // 接收数据定时器
    protected _reconnectTimer: any = null;                                  // 重连定时器
    protected _heartTime: number = 3000;                                    // 心跳间隔
    protected _receiveTime: number = 9000;                                  // 多久没收到数据断开
    protected _reconnetTimeOut: number = 3000;                              // 重连间隔
    protected _requests: RequestObject[] = [];          // 请求列表
    protected _listener: { [key: number]: CallbackObject[] } = {}           // 监听者列表
    protected _systemTime:number = new Date().getTime()                     //记录切换前后台时间

    protected _backGround = false;

    isRequestDelay:any = false;

    saveNetTime = 0;//记录网络通信时间点

    getIsBackGround(){
        return this._backGround;
    }

    /********************** 网络相关处理 *********************/
    public init(socket: ISocket, execFunc: ExecuterFunc | null) {
        // console.log(`NetNode init socket`);
        this.closeSocket();
        this._socket = socket;
        this._callbackExecuter = execFunc ? execFunc : (callback: CallbackObject, cmd: number, buffer: NetData) => {
            callback.callback.call(callback.target, cmd, buffer);
        }

        // cc.game.on(cc.game.EVENT_HIDE, this.onPauseGame, this);
        // cc.game.on(cc.game.EVENT_SHOW, this.onRestoreGame, this);
    }

    public onPauseGame() {
        console.log("+++++切换后台+++++")
        

    }

    public onRestoreGame() {
        console.log("+++++切换前台+++++")

    }
    //开启心跳检测
    starHeartBeat(){
        console.log("开启心跳检测");
        window["net_ctr"].askMsg(1001, {});
        window["hearBeat"] && clearInterval(window["hearBeat"]);
        window["hearBeat"] = setInterval(() => {
            window["net_ctr"].askMsg(1001, {});
            // console.log("发送心跳包",new Date().getTime())
        }, 1000);
        this.starNetTest();
    }
    //关闭心跳检测
    endHeartBeat(){
        window["hearBeat"] && clearInterval(window["hearBeat"]);
        this.endNetTest();
    }
    //开启断线检测
    starNetTest(){
        window["netTest"] && clearInterval(window["netTest"]);
        window["netTest"] = setInterval(() => {
            // console.log("测试点 检测网络状态");
            let _curTime = new Date().getTime();
            let _deleTime = _curTime - this.saveNetTime;
            if(_deleTime > 6*1000){
                //6秒没收到消息了，判断网络断开了
                console.log("6秒没收到消息了，判断网络断开了");
                this.reconnet();
            }else{
                //
                // console.log("网络正常");
            }
        }, 6000);
    }
    //关闭心跳检测
    endNetTest(){
        window["netTest"] && clearInterval(window["netTest"]);
    }
    public connect(options: NetConnectOptions, callback: Function, aotuConnect: boolean = false): boolean {
        // NetManager.getInstance().closeSocket();//
        // NetManager.getInstance().closeBeat();//关闭心跳

        // this.closeSocket();
        if (!this._isSocketInit) {
            this.initSocket();
        }
        if(this._socket){
            if (!this._socket.connect(options)) {
                return false;
            }
        }
        
        this._connectOptions = options;
        this._connectedCallback = callback;
        this._state = NetNodeState.Connecting;
        return true;
    }

    protected initSocket() {
        if(this._socket){
            console.log("初始化socket initSocket");
            this._socket.onConnected = (event) => { this.onConnected(event) };
            this._socket.onMessage = (msg) => { this.onMessage(msg) };
            this._socket.onError = (event) => { this.onError(event) };
            this._socket.onClosed = (event) => { this.onClosed(event) };
            this._isSocketInit = true;
            window["maxConnectNum"] = 3;
        }
        
    }

    protected updateNetTips() {

    }

    // 网络连接成功
    protected onConnected(event: any) {
        console.log("网络链接成功");
        this.saveNetTime = new Date().getTime();//记录首次通信时间
        this._isLoginOut = false
        this._state = NetNodeState.Working;
        // 关闭连接或重连中的状态显示
        // 连接成功回调
        if (this._connectedCallback) {
            this._connectedCallback();
        }
    }

    // 接收到一个完整的消息包
    protected onMessage(msg: NetData): void {
        // 进行头部的校验（实际包长与头部长度是否匹配）
        let data: any = ProtoManager.getInstance().decodePack(msg as any);
        if (!data) {
            // console.error(`NetNode checkHead Error`);
            return;
        }
        if(data.errorCode != 1){
            console.log("错误码 ", data.errorCode,window["config_ctr"].getLanguageRometeMsg("tips_ErrorCode_" + data.errorCode));
            window["public_ctr"].showFloatTip(window["config_ctr"].getLanguageRometeMsg("tips_ErrorCode_" + data.errorCode));
            if([100009,100010, 105003].indexOf(data.errorCode) >= 0){
                cc.game.emit("nofindroom");
                cc.game.emit("empty_room", data.errorCode);//房间没了
            }else if(data.errorCode == 100008){
                this.returnLoginAndReConnet();
            }else{
                if([0, 100001, 100002, 100003, 100004, 100005, 100006, 100007, 106002].indexOf(data.errorCode) < 0){
                    
                }

                if(data.errorCode != 106002 && data.errorCode != 100031 && data.errorCode != 100032){
                    // var _tipMsg = window["config_ctr"].getNetLanguageMsg("tips_ErrorCode_" + data.errorCode);
                    var _tipMsg = window["config_ctr"].getLanguageRometeMsg("tips_ErrorCode_" + data.errorCode);
                    
                    if(_tipMsg){
                        window["public_ctr"].showFloatTip(_tipMsg);
                    }
                }

                if(data.errorCode == 100031 || data.errorCode == 100032){
                    cc.game.emit("error_code_tip",{code:data.errorCode})
                }

            }
            return
        }
        this.saveNetTime = new Date().getTime();//记录通信时间
        window["maxConnectNum"] = 3;
        this.notifyMsg(data);
    }

    notifyMsg(data: any,isconnect:boolean = false) {
        
        // 触发消息执行
        let rspCmd = data.msgType;
        // console.log(`NetNode onMessage rspCmd = ` + rspCmd);
        // console.log("data==========",data)
        let back = ProtoMap[rspCmd as ProtoId].back;
        let protoObj = ProtoManager.getInstance().geClassType(back);
        if(!protoObj){
            console.log("找不到proto格式 ", rspCmd);
            return;
        }
        let rspData = protoObj.decode(new Uint8Array(data.buffer));
        
        //错误码
        let errorCode = data.errorCode
        let isdayin = true
        // console.log(`NetNode onMessage errorCode = ` + errorCode);

        if(rspCmd == 1001){
            
            window["net_ctr"].serverTime = new Date().getTime() - Number(rspData.serverTime)
            // console.log("心跳包",window["net_ctr"].serverTime)
            // console.log("接收心跳包",new Date().getTime())
        }
        if([1001, 6005, 6006, 6007, 6008, 1009,3015].indexOf(rspCmd) < 0){
            
            //屏蔽游戏下注打印
            if(Number(rspCmd) == 3009 || Number(rspCmd) == 3008 || Number(rspCmd) == 3011 || Number(rspCmd) == 3010 || Number(rspCmd) == 3014 || Number(rspCmd) == 3015){
                if(rspData.type == 1 || rspData.type == 7){
                    // console.log("下注下注")
                    isdayin = false
                }
                
            }

            if(Number(rspCmd) == 3007 || Number(rspCmd) == 2001){
                isdayin = false
            }

            if(isdayin){
                console.log("消息应答 rspCmd ", rspCmd);
                console.log("消息应答 内容 ", rspData);

                if(rspCmd == 1003)
                {
                    console.log("请求登录时间",new Date().getTime())
                }
            }
            
        }
        cc.game.emit(rspCmd+"", rspData);
        // 优先触发request队列

        // if(rspCmd == 1001)
        // {
        //     console.log("收到心跳包")
        // }
        
        let target:any = null;//一问一答形式 有可能有注册服务器主动推送监听 会响应两次
        if (this._requests.length > 0) {
            for (let reqIdx in this._requests) {
                let req = this._requests[reqIdx];
                if (req.rspCmd == rspCmd) {
                    if (data.buffer.length > 0) {
                        rspData.isconnect = isconnect;
                        this._callbackExecuter(req.rspObject, rspCmd, rspData);
                        this._requests.splice(parseInt(reqIdx), 1);
                    } else {
                        this._callbackExecuter(req.rspObject, rspCmd, errorCode);
                        this._requests.splice(parseInt(reqIdx), 1);
                    }
                    target = req.rspObject.target;
                    break;
                }
            }
        }
        //处理其他注册的服务器主动推送消息
        let listeners = this._listener[rspCmd];
        if (listeners && !target) {
            for (const rsp of listeners) {
                if (data.buffer.length > 0) {
                    rspData.isconnect = isconnect;
                    this._callbackExecuter(rsp, rspCmd, rspData);
                } else {
                    this._callbackExecuter(rsp, rspCmd, errorCode);
                }
            }
        }
    }

    protected onClosed(event: any) {
        window["DD_LOG"].up_lode()
        console.log("socket关闭============= ", JSON.stringify(event));
        // this.close()
        if(!window["backDeskFlag"]){
            this.reconnet()
        }
        
    }

    protected onError(event: any) {
        console.log("socket错误============= ", JSON.stringify(event));
        this.returnLoginAndReConnet();
    }
    //返回登录页，重新建立socket链接
    returnLoginAndReConnet(){
        if(!this._socket){
            return
        }
        if(window["maxConnectNum"] > 0){
            //还有重连次数
            console.log("还有重连次数，等待自动重连");
        }else{
            //没有重连次数
            window["public_ctr"].showTipWin("账号异常，请重新登陆", function(){
                // 
                window["net_ctr"].isBackLogin = true
                window["gameData_ctr"].setPlayerInfo(null)
                cc.director.loadScene("HallScene");
                
                let _connetType = this.connect(this._connectOptions, this._connectedCallback, true);
                if(_connetType){
                    console.log("成功建立重连 111");
                    //关闭自动连接计时器
                    this.endReConnetTar();
                    // window["net_ctr"].askPlayInfo();
                }
            }.bind(this), null, 1);
        }
    }
    reconnet(){
        // 重连
        // window["AssetsUtil"].showSecondUi("pre_connect");
        //五次重连
        if(window["reConnectTar"]){
            console.log("重连中");
            return;
        }
        window["reConnectTar"] = setInterval(function(){
            window["maxConnectNum"]--;
            if(window["maxConnectNum"] >= 0){
                let _connetType = this.connect(this._connectOptions, this._connectedCallback, true);
                //重连成功
                if(_connetType){
                    // console.log("成功建立重连 333");
                    // window["net_ctr"].askPlayInfo();
                    //关闭自动连接计时器
                    this.endReConnetTar();
                     window["AssetsUtil"].hideSecondUi("pre_connect")
                }
            }else{
                this.endReConnetTar();
                // cc.game.emit("reconnectFail")
            }
        }.bind(this), 1500);
    }

    continueReconnect(){
        window["maxConnectNum"] = 3;
        this.reconnet();
    }
    //关闭重连计时器
    endReConnetTar(){
        if(window["reConnectTar"]){
            clearInterval(window["reConnectTar"]);
            window["reConnectTar"] = null;
        }
    }

    public isNetworkConnected() {
        return this._socket
    }

    public close() {
        this._socket = null;
    }

    public closeSocket() {
        this._socket && this._socket.close();
        this._socket = null;
        this.endHeartBeat();
    }

    // 发起请求，如果当前处于重连中，进入缓存列表等待重连完成后发送
    public send(buf: NetData) {
        this._socket.send(buf);
    }

    // 发起请求，并进入缓存列表
    public request(buf: NetData, rspCmd: number, rspObject?: CallbackObject) {
        this._socket.send(buf);
    }

    // 删除监听
    public removeRequest(rspCmd: number, rspObject: CallbackObject) {
        for (let reqIdx in this._requests) {
            let req = this._requests[reqIdx];
            if (req.rspCmd == rspCmd) {
                if(req.rspObject.target == rspObject.target &&
                    req.rspObject.callback == rspObject.callback){
                    this._requests.splice(parseInt(reqIdx), 1);
                }
            }
        }
    }

    /********************** 回调相关处理 *********************/
    public setResponeHandler(cmd: number, callback: NetCallFunc, target?: any): boolean {
        if (callback == null) {
            // console.error(`NetNode setResponeHandler error ${cmd}`);
            return false;
        }
        this._listener[cmd] = [{ target, callback }];
        return true;
    }

    public addResponeHandler(cmd: number, callback: NetCallFunc, target?: any): boolean {
        if (callback == null) {
            // console.error(`NetNode addResponeHandler error ${cmd}`);
            return false;
        }
        let rspObject = { target, callback };
        if (null == this._listener[cmd]) {
            this._listener[cmd] = [rspObject];
        } else {
            let index = this.getNetListenersIndex(cmd, rspObject);
            if (-1 == index) {
                this._listener[cmd].push(rspObject);
            }
        }
        return true;
    }

    public removeResponeHandler(cmd: number, callback: NetCallFunc, target?: any) {
        if (null != this._listener[cmd] && callback != null) {
            let index = this.getNetListenersIndex(cmd, { target, callback });
            if (-1 != index) {
                this._listener[cmd].splice(index, 1);
            }
        }
    }

    public cleanListeners(cmd: number = -1) {
        if (cmd == -1) {
            this._listener = {}
        } else {
            this._listener[cmd] = null!;
        }
    }

    protected getNetListenersIndex(cmd: number, rspObject: CallbackObject): number {
        let index = -1;
        for (let i = 0; i < this._listener[cmd].length; i++) {
            let iterator = this._listener[cmd][i];
            if (iterator.callback == rspObject.callback
                && iterator.target == rspObject.target) {
                index = i;
                break;
            }
        }
        return index;
    }
    
    clearTimer() {

    }

    /********************** 心跳、超时相关处理 *********************/
    // 发送心跳包发送器
    heartBeat(){

    }

    resetReceiveMsgTimer() {

    }

    resetHearbeatTimer() {

    }

    recvHearbeatData(msg: number, data: any) {
        window["gameData_ctr"].setSystemOffsetMs(Number(data.serverTime) - new Date().getTime());
    }
}