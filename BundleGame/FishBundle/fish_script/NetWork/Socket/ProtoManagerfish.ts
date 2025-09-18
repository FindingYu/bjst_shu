// import ByteArray from "./ByteArray";
// import { RspObject } from "./NetInterface"
// let pbkiller = require("./protobuf/pbkiller");

export class ProtoManager {

    private _builder:any = null;
    
    /*获取单例 */
    private static instance: ProtoManager = null!;
    public static getInstance(): ProtoManager {
        if (!this.instance) {
            this.instance = new ProtoManager();
        }
        return this.instance;
    }

    /**
     * 协议的加载
     * @param proto 协议配置实例
     * @param callFunc 加载结束后的回调
     */
    public loadProto(callFunc?: () => void) {
        // debug(`加载${proto.bundle}文件`);
        // pbkiller.preload(() => {
        //     this._builder = pbkiller.loadAll()
        //     callFunc && callFunc()
        // })
    }


    //统一的组包接口
    encodePack(msgId: number, buffer: Uint8Array, roomId: number = 0): any {
        // return ByteArray.EncodePack(msgId, buffer, roomId);
    }

    //统一的解包接口
    decodePack(buffer: ArrayBuffer): any {
        // return ByteArray.DecodePack(buffer);
    }

    //获取对应协议类型
    public geClassType(msgName: string): any {
        let className = this._builder.proto[msgName];
        if (className) {
            return className;
        }
        // console.error(`not find className: ${msgName} `);
        return null;
    }
}
