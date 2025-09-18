
import PlatformBase from "./PlatformBase";


declare global {
    interface Window { IOSLATFORM_CLIPBOARD: any }              // 复制到剪切板
    interface Window { IOSLATFORM_PHOTO_CAMERA: any }           // 打开相册和照相机
    interface Window { IOSLATFORM_SHOCK: any }                  // 手机震动
    interface Window { IOSLATFORM_CHANGE_HSP: any }             // 切换横竖屏
    interface Window { IOSLATFORM_REMOVECACHE: any }            // 清除缓存
    interface Window { IOSLATFORM_GETAPPCACHE: any }            // 获取APP缓存
}

export default class IOSPlatform extends PlatformBase {
    init(resolve:any,rejcet:any) {

    }

    initIpcfg(resolve:any,rejcet:any){

    }

    // 微信登录(包含登录逻辑)
    //自动登录
    autoLogin():any {

    }

    /**游客登陆 */
    louristLogin() {

    }

    getItem(callBack:Function) {

    }

    /**查找商品价格对应各个国家汇率价格 */
    convertPrize(price: any,callBack?:Function){

    }

    WxLogin(handler:any){
       
    }

    /**绑定微信 */
    bindingWX(){
   
    }

    /**微信支付 */
    WxBuyGoods(option:any){
    }

    /**小程序支付 */
    MiniBuyGoods(option:any){
    }

    /**微信分享 */
    WxShare(option:any,handler:any){
       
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
     * 复制剪切板
     */
    clipboard (handler:any, code:any) {

    }

    /**获取设备id */
    getDeviceId(){
        return this.deviceId
    }
}