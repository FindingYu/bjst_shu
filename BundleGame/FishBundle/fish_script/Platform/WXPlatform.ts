
import PlatformBase from './PlatformBase';


const { ccclass, property } = cc._decorator;
@ccclass
export default class WXPlatform extends PlatformBase {

    //微信设备系统信息
    private wxSystemInfo:any = null;
    //微信授权按钮
    private wxUserInfoBtn:any = null;

    init(resolve:any,rejcet:any){

    }

    initIpcfg(resolve:any,rejcet:any){

    }

    //自动登录
    autoLogin():any {

    }

    louristLogin() {

    }

    /**微信登录 */
    WxLogin(handler?:any){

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

    //请求登录态，获得openid(账号)和session_key（密码）
    requestSession(code:any){

    }

    //检查登录态过期
    checkSession(callback:Function){

    }

    //获取用户信息
    getWXUserInfo(rsp:any){

    }

    //创建微信授权按钮
    createWXUserInfoButton(callBack:Function){
  
    }

    openSetting(){

    }

    //微信系统信息
    /* brand model pixelRatio screenWidth screenHeight windowWidth windowHeight statusBarHeight SDKVersion language version ......*/
    getWXSystemInfoSync(){

    }

    /**
     * 获取性能等级
     * -Android
     * 设备性能等级，取值为：
     * -2 或 0（该设备无法运行小游戏）
     * -1（性能未知）
     * >=1（设备性能值，该值越高，设备性能越好，目前最高不到50)
     * -IOS
     * 微信不支持IO性能等级
     * iPhone 5s 及以下
     * 设定为超低端机 benchmarkLevel = 5
     * iPhone 6 ～ iPhone SE
     * 设定为超低端机 benchmarkLevel = 15
     * iPhone 7 ~ iPhone X
     * 设定为中端机 benchmarkLevel = 25
     * iPhone XS 及以上
     * 设定为高端机 benchmarkLevel = 40
     * -H5或其他
     * -1（性能未知）
     */
     getBenchmarkLevel(): any {
    
    }

    /**
     * 低端机判断
     */
    checkIsLowPhone () {
     
    }

    //复制剪切板
    clipboard (handler:any, code:any) {
    
    }

    /**查找商品价格对应各个国家汇率价格 */
    convertPrize(price: any,callBack?:Function){

    }
}