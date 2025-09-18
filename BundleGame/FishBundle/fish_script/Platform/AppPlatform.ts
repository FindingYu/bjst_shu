
import PlatformBase from "./PlatformBase";

declare global {
    interface Window { WX_TYPE_LOGIN: any }                      // 微信登录
    interface Window { WX_TYPE_SHARE: any }                     // 微信分享
    interface Window { APPPLATFORM_CALLBACKHANDLER:any}          // 平台回调Callback表
    interface Window { APPPLATFORM_CALLBACK: any }               // 平台调用接口
    interface Window { APPPLATFORM_CLIPBOARD: any }              // 复制到剪切板
    interface Window { APPPLATFORM_PHOTO_CAMERA: any }           // 打开相册和照相机
    interface Window { APPPLATFORM_SHOCK: any }                  // 手机震动
    interface Window { APPPLATFORM_CHANGE_HSP: any }             // 切换横竖屏
    interface Window { APPPLATFORM_REMOVECACHE: any }            // 清除缓存
    interface Window { APPPLATFORM_GETAPPCACHE: any }            // 获取APP缓存
}

/**
 * 微信
 */
window.WX_TYPE_LOGIN = "wx_type_login";                       // 微信登录
window.WX_TYPE_SHARE = "wx_type_share";                     // 微信分享

/**
 * 其它
 */
window.APPPLATFORM_CLIPBOARD           =       "phone_clipboard";     // 复制剪切板
window.APPPLATFORM_PHOTO_CAMERA        =       "phone_photo_camera";  // 打开相册和相机
window.APPPLATFORM_SHOCK               =       "phone_shock";         // 手机震动
window.APPPLATFORM_CHANGE_HSP          =       "phone_changehsp";     // 切换横竖屏
window.APPPLATFORM_REMOVECACHE         =       "phone_removecache";   // 删除缓存
window.APPPLATFORM_GETAPPCACHE         =       "phone_getappcache";   // 获取缓存大小

/**
 * 保存的回调函数
 */
 window.APPPLATFORM_CALLBACKHANDLER = {}

/**
 * 提供{java | oc}回调
 * @param str
 */
window.APPPLATFORM_CALLBACK = (jsonObj: any) => {
    try {
        // console.log("AppPlatform callback jsonObj type : ", jsonObj["type"]);
        // console.log("AppPlatform callback jsonObj status : ", jsonObj["status"]);
        // console.log("AppPlatform callback jsonObj code : ", jsonObj["code"]);
        var handler = window.APPPLATFORM_CALLBACKHANDLER[jsonObj['type']];
        if (handler) {
            handler(jsonObj);
        }
    } catch (error) {
        // console.log("AppPlatform callbackError");
    }
};

/**
 * 判断是否为安卓还是iOS
 */
var isPlatForm_ANDROID = function () {
    return cc.sys.platform === cc.sys.ANDROID;
}

const ApiClass = "org/cocos2dx/javascript/extension/ExtensionApi";
const ApiPhoneClass = "org/cocos2dx/javascript/utils/PhoneTool";
export default class AppPlatform extends PlatformBase {
    private wxRsp:any = null; //微信授权信息
    private openintallRsp:any = null; //openinstall返回
    private locationRsp:any = null; //百度定位返回
    private syncState:boolean = false;
    private syncCallBack:Function = null;
    private urlParam:any = null;

    init(resolve:any,rejcet:any) {
        // console.log("原生平台")
    }

    initIpcfg(resolve:any,rejcet:any){

    }

    // 微信登录(包含登录逻辑)
    //自动登录
    autoLogin():any{

    }

    /**游客登陆 */
    louristLogin(handler:any) {

    }

    /**微信登录 */
    WxLogin(handler:any){

    }

    /** 手机登录 */
    phoneLogin(urlParam?:any) {

    }
    
    /**绑定微信 */
    bindingWX(){

    }

    /**同步微信 */
    synWX(callBack:Function){

    }

    /**微信支付 */
    WxBuyGoods(option:any){

    }

    MiniBuyGoods(option:any){

    }

    /**
    * 微信授权之后的逻辑
    */
    onLoginResp(jsonObj: any) {

    }

    getAccessToken(code:any) {

    }

    getUserInfo(accessToken:any) {

    }

    /**注销登录 */
    logout() {

    }

    /**微信分享 */
    WxShare(option:any,handler:any){

    }

    /**多app分享 */
    shareText(text:string,packageName?:string){

    }
    /**复制剪切板 */
    getClipboard():any{

    }
    /**
     * 复制剪切板
     */
    clipboard (handler:any, code:any) {

    }

    /**
     * 打开相册
     */
    openPhoto (handler:any, uid:any, bl:any) {

    }

    /**
     * 打开相机
     */
    openCamera (handler:any, uid:any, bl:any) {

    }

    /**
     * 手机震动
     */
    openShock (handler:any) {

    }

    /**
     * 切换横竖屏
     * hsp true:竖屏 false:横屏
     */
    changeHSP (handler:any, hsp:any) {

    }

    /**]
     * 删除缓存
     */
    removeCache (handler:any) {

    }

    /**
     * 获取缓存
     */
    getAppCache (handler:any) {

    }

    /**获取设备id */
    getDeviceId(){
        return this.deviceId
    }

    /**查找商品价格对应各个国家汇率价格 */
    convertPrize(price: any,callBack?:Function){

    }

    /**获取手机通知权限 */
    getIsPermissionOpen():any{
  
    }
    /**打开手机通知权限 */
    openNotice(){
   
    }

    /**打开手机自启动权限 */
    autoLaunch(){
    
    }
}