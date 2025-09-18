/**
 * 判断是否为安卓还是iOS
 */
 var isPlatForm_ANDROID = function () {
    return cc.sys.platform === cc.sys.ANDROID;
}

declare global {
    interface Window { OPENINSTALL_CALLBACKHANDLER:any}          // 平台回调Callback表
    interface Window { OPENINSTALL_CALLBACK: any }               // 平台调用接口

    interface Window { INSTALL_CALLBACK: any }                   // 安装回调
    interface Window { WAKEUP_BACK: any }                        // 链接启动回调
}


window.INSTALL_CALLBACK = "installCallback";                    // 安装回调
window.WAKEUP_BACK = "wakeupCallback";                          // 链接启动回调
window.OPENINSTALL_CALLBACKHANDLER = {}

/**
 * 提供{java | oc}回调
 * @param str
 */
/** */
window.OPENINSTALL_CALLBACK = (jsonObj: any) => {
    try {
        var handler = window.OPENINSTALL_CALLBACKHANDLER[jsonObj['type']];
        if (handler) {
            handler(jsonObj);
        }
    } catch (error) {
        // console.log("OpenInstall callbackError");
    }
};

const {ccclass, property} = cc._decorator;
@ccclass
export default class OpenInstall  {

    /**获取拉起参数，就是用户通过网页直接拉起已经安装的app，获取的参数 */
    private wakeupCallback:Function = null;
    /**获取安装参数，就是用户首次安装打开app获取的参数 */
    private installCallback:Function = null;

    private static _instance: OpenInstall = null!; //单例

    public static getInstance(): OpenInstall {
        if (this._instance == null) {
            this._instance = new OpenInstall();
        }
        return this._instance;
    }

    config(adEnabled:boolean, oaid:String, gaid:String){
        if (isPlatForm_ANDROID()) {
            cc.log("adEnabled = " + adEnabled + ", oaid = " + oaid +", gaid = " + gaid);
                if(null == oaid){
                    oaid = "null";
                }
                if(null == gaid){
                    gaid = "null";
                }
                jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity",
                    "config", "(ZLjava/lang/String;Ljava/lang/String;)V", adEnabled, oaid, gaid);   
        } else {
            //cc.log("此方法仅适用于Android平台");
        }
	}

    /**true表示sdk将会申请权限 用于广告平台，采集imei时  默认传false */
	init(permission:boolean = false){
		if (isPlatForm_ANDROID()) {
			cc.log("permission = " + permission);
			jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity",
                "init", "(Z)V", permission);   
        } else{
            //cc.log("此方法仅适用于Android平台");
        }
	}

    getInstall(callback:Function = null,overtime:number = 10) {
        this.installCallback = callback;
        window.OPENINSTALL_CALLBACKHANDLER[window.INSTALL_CALLBACK] = this._installCallback.bind(this);

        if (isPlatForm_ANDROID()) {
            jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity","getInstall", "(I)V", overtime);
        } else{
            this.installCallback && this.installCallback("");
            this.installCallback = null
        }
    }

    registerWakeUpHandler(callback:Function = null) {
        this.wakeupCallback = callback;
        window.OPENINSTALL_CALLBACKHANDLER[window.WAKEUP_BACK] = this._wakeupCallback.bind(this);

        if (isPlatForm_ANDROID()) {
            jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity","registerWakeup", "()V");
        } else{

        }
    }

    /**注册量统计 如需统计每个渠道的注册量（对评估渠道质量很重要） */
    reportRegister() {
        if (isPlatForm_ANDROID()) {
            jsb.reflection.callStaticMethod("com/fm/openinstall/OpenInstall","reportRegister", "()V");
        } else {

        }
    }

    /**渠道效果统计 主要用来统计终端用户对某些特殊业务的使用效果，如充值金额，分享次数等等 */
    reportEffectPoint(pointId:any, pointValue:any) {
        if (cc.sys.OS_ANDROID == cc.sys.os) {
            jsb.reflection.callStaticMethod("com/fm/openinstall/OpenInstall","reportEffectPoint", "(Ljava/lang/String;J)V", pointId, pointValue);
        } else if(cc.sys.OS_IOS == cc.sys.os){

        }
    }

    _installCallback(appData:any) {
        // console.log(`安装参数 channelCode = ${appData.channelCode}  appData = ${appData.bindData}`);
        this.installCallback && this.installCallback(appData);
        this.installCallback = null
    }

    _wakeupCallback(appData:any) {
        // console.log(`启动参数 channelCode = ${appData.channelCode}  appData = ${appData.bindData}`);
        this.wakeupCallback && this.wakeupCallback(appData);
        this.wakeupCallback = null
    }
}