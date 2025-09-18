import { RspObject } from "./NetInterface"
/**
 * 字节流工具类
 */

export default class ByteArray {

    /**
     * 组包       
     * 1.buffer-- 待拼接的的protobuffer       
     * 2.msgId-消息类型     消息id
     * 3.roomId-房间id    
     * 最后写入长度返回
     */
    public static EncodePack(msgId: number, buffer: Uint8Array, roomId: number = 0): Uint8Array {
        let offset = 0;
        let uint8Array: Uint8Array = new Uint8Array(10);
        //协议号buffer
        let newUint8Array: Uint8Array = new Uint8Array(2);
        let _protoIdBuffer = new ArrayBuffer(2);
        var dv = new DataView(_protoIdBuffer);
        dv.setUint16(0, msgId, true);
        let uint8Array0 = new Uint8Array(_protoIdBuffer);
        newUint8Array.set(uint8Array0);
        uint8Array.set(newUint8Array, 0);
        offset += uint8Array0.length;
        //房间号buffer
        newUint8Array = new Uint8Array(4);
        let _roomBuffer = new ArrayBuffer(4);
        dv = new DataView(_roomBuffer);
        dv.setUint32(0, roomId, true);
        let uint8Array1 = new Uint8Array(_roomBuffer);
        newUint8Array.set(uint8Array1);
        uint8Array.set(newUint8Array, offset);
        offset += uint8Array1.length;
        //长度buffer
        newUint8Array = new Uint8Array(4);
        let _lenBuffer = new ArrayBuffer(4);
        dv = new DataView(_lenBuffer);
        dv.setUint32(0, buffer.length, true);
        let uint8Array2 = new Uint8Array(_lenBuffer);
        newUint8Array.set(uint8Array2);
        uint8Array.set(uint8Array2, offset);
        let packBuffer = ByteArray.ConnectArrayBuff(uint8Array, buffer);
        return packBuffer;
    }


    /**
     * 解包       
     * 1.buffer-- 待解包的protobuffer          
     * 2.返回 {消息id ，buffer} 
     */
    public static DecodePack(buffer: ArrayBuffer): RspObject{
        let offset = 0;
        let _dataBuffer: ArrayBuffer = null!;
        let dv = new DataView(buffer);
        let _protoId = dv.getInt16(0, true);
        // console.log(`收到消息protoId=${_protoId}`);
        offset += 2;
        let _rspCode = dv.getInt32(offset, true);
        // console.log(`收到消息rspCode=${_rspCode}`);
        offset += 4;
        let _length = dv.getInt32(offset, true);
        // console.log(`收到消息length=${_length}`);
        offset += 4;
        _dataBuffer = buffer.slice(offset, buffer.byteLength);
        return { msgType: _protoId, errorCode: _rspCode,buffer: new Uint8Array(_dataBuffer) } as  RspObject;
    }

    /**
     * 拼接headbuffer , pbBuffer     
     */
    public static ConnectArrayBuff(...arg: any): any {
        var length = 0;
        var buffer = null;
        for (let i = 0; i < arg.length; i++) {
            buffer = arg[i];
            length += buffer.byteLength;
        }
        var joined = new Uint8Array(length);
        var offset = 0;
        for (let i = 0; i < arg.length; i++) {
            buffer = arg[i];
            joined.set(new Uint8Array(buffer), offset);
            offset += buffer.byteLength;
        }
        return joined.buffer;
    }
}
