
import PlatformBase from './PlatformBase';
const { ccclass, property } = cc._decorator;

@ccclass
export default class WebPlatform extends PlatformBase {

    private urlParam:any = null;
    private _in_json: any = {};
    public get in_json(): any {
        if(Object.keys(this._in_json).length <= 0){
            if(this.urlParam && this.urlParam.in_param){
                const jsonString = window.atob(this.urlParam.in_param);
                this._in_json = JSON.parse(jsonString);
            }
        }
        return this._in_json;
    }

    init(resolve:any,rejcet:any){

    }

    initIpcfg(resolve:any,rejcet:any){

    }

    /**解析浏览器带的参数 */
    getUrlParam(callback:Function) {

    }

    //自动登录
    autoLogin():any {

    }

    /**游客登录 */
    louristLogin() {

    }

    /** 手机登录 */
    phoneLogin(urlParam?:any) {

    }

    /**注销登录 */
    logout() {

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

    //复制剪切板
    clipboard (handler:any, code:any) {

    }
    /**获取设备id */
    getDeviceId(){
        return ""
    }

    /**查找商品价格对应各个国家汇率价格 */
    convertPrize(price: any,callBack?:Function){

    }
}