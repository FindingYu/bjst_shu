/**
 * 判断是否为安卓还是iOS
 */
 var isPlatForm_ANDROID = function () {
    return cc.sys.platform === cc.sys.ANDROID;
}

declare global {
    interface Window { BAIDUSDK_CALLBACK: any }   // 平台调用接口
}

const ApiClass = "org/cocos2dx/javascript/extension/ExtensionApi";
const {ccclass, property} = cc._decorator;
@ccclass
export default class BaiduLocation  {

    /**定位回调 */
    private _locationCallback:Function = null;
    private static _instance: BaiduLocation = null!; //单例

    public static getInstance(): BaiduLocation {
        if (this._instance == null) {
            this._instance = new BaiduLocation();
        }
        return this._instance;
    }

    startLocation(callback:Function) {
        this._locationCallback = callback
        window.BAIDUSDK_CALLBACK = this.locationCallback.bind(this);
        if (isPlatForm_ANDROID()) {
            jsb.reflection.callStaticMethod(ApiClass,"startLocation", "()V");
        } else{
            this._locationCallback && this._locationCallback({"LocType": 61});
            this._locationCallback = null
        }
    }

    stopLocation() {
        if (isPlatForm_ANDROID()) {
            jsb.reflection.callStaticMethod(ApiClass,"stopLocation", "()V");
        } else{
            
        }
    }

    locationCallback(locationData:any) {
        this._locationCallback && this._locationCallback(locationData);
        this._locationCallback = null
    }
}