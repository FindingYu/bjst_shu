
import * as SDK from '../SDK/Simple/SimpleInterface'
import SimpleUp from "../SDK/Simple/SimpleUp";
import AppPlatform from "./AppPlatform";

const {ccclass, property} = cc._decorator;

const ApiClass = "org/cocos2dx/javascript/extension/ExtensionApi";

@ccclass
export default class SimplePlatform extends AppPlatform {
    init(resolve:any,rejcet:any){

    }

    initIpcfg(resolve:any,rejcet:any){

    }

    /**归因回调 */
    getAinfo(e: SDK.AttributionInfo) {
        let s = JSON.stringify(e);
        cc.log("get AttributionInfo in demo: " + s);
    }
    // ********************************* ad **************************

    /**判断是否有激励广告 */
    hasReward() {

    }

    showReward() {

    }

    /**判断是否有插屏 */
    hasInterstitial() {
    
    }

    showInterstitial() {
  
    }

    /**在手机上部展示banner */
    showBannerTop() {

    }

    /**在手机下部展示banner */
    showBannerBottom() {
  
    }

    /**隐藏banner广告 */
    hideBanner() {

    }

    /**移除banner广告 */
    removeBanner() {

    }

    printStatus() {

    }

    printStatics() {
  
    }

    logCustom() {

    }

    logPay() {
        // @ts-ignore

    }

    // ********************************* up **************************
    //自动登录
    autoLogin():any {

    }

    /**游客登陆 */
    louristLogin(handler:any) {

    }

    /**facebook登录 */
    FbLogin(handler:any){

    }

    /**绑定FB */
    bindingFb(handler:any){

        
    }

    /**googlebook登录 */
    GoogleLogin(handler:any){
        // console.log("google play登录")

    }

    /**对于一般的普通的休闲游戏，请直接使用`autoLoginAsync`即可 
     * openPlat 传入的参数，控制是否打开Google Play登录
    */
    autoLoginAsync(openPlat:boolean = false) {
        // @ts-ignore

    }

    /** SDK默认会持久化登录态，游戏进入后可以先检查登录态，调用`CheckLogin`检查登录态 */
    checkLogin(callback:Function) {
        // @ts-ignore

    }

    //login
    loginDevice(callback? :Function) { this.loginWithType("DEVICE",callback); }
    loginFacebook(callback? :Function) { this.loginWithType("FACEBOOK",callback); }
    loginPlatform(callback? :Function) { this.loginWithType(SDK.LOGIN_TYPE_HELPER.getLoginTypeWithSystem(),callback); }

    loginWithType(loginType: string,callback? :Function) {

    }

    //bind
    bindDevice() { this.bindWithType("DEVICE"); }
    bindFacebook() { this.bindWithType("FACEBOOK"); }
    bindPlatform() { this.bindWithType(SDK.LOGIN_TYPE_HELPER.getLoginTypeWithSystem()); }

    bindWithType(bindType: string) {

    }

    //unbind
    unbindDevice() { this.unbindWithType("DEVICE"); }
    unbindFacebook() { this.unbindWithType("FACEBOOK"); }
    unbindPlatform() { this.unbindWithType(SDK.LOGIN_TYPE_HELPER.getLoginTypeWithSystem()); }

    unbindWithType(unbindType: string) {

    }

    getUserInfo(callback:Function) {

    }

    logout() {

    }

    getItem(callBack:Function) {

    }

    buyItem(itemId:any,cporderid:any,callBack:Function) {

    }

    querySub() {

    }

    restorePurchases() {

    }

    /**
     * 谷歌评价
     */
    showEvaluate () {

    }
}

/**banner广告的回调实现 */
class DemoBannerListener implements SDK.SimpleBannerListener {
    onBannerAdShow(placementId: string, callbackInfo: {}): void {
        // console.log("demo banner show" + placementId + " " + JSON.stringify(callbackInfo));
    }
    onBannerAdClick(placementId: string, callbackInfo: {}): void {
        // console.log("demo banner click" + placementId + " " + JSON.stringify(callbackInfo));
    }
}

/**插屏广告的回调实现 */
class DemoInterstitialAdListener implements SDK.SimpleInterListener {
    onInterstitialAdShow(adEntry: string, callbackInfo: {}): void {
        // console.log("demo inter show" + adEntry + " " + JSON.stringify(callbackInfo));
    }
    onInterstitialAdClose(adEntry: string, callbackInfo: {}): void {
        // console.log("demo inter close" + adEntry + " " + JSON.stringify(callbackInfo));
    }
    onInterstitialAdClick(adEntry: string, callbackInfo: {}): void {
        // console.log("demo inter click" + adEntry + " " + JSON.stringify(callbackInfo));
    }
}

/**激励广告回调的listener */
class DemoRewardedVideoListener implements SDK.SimpleRewardListener {
    onRewardedVideoAdPlayStart(placementId: string, callbackInfo: {}): void {
        // console.log("demo reward play start " + placementId + " " + JSON.stringify(callbackInfo));
    }
    onRewardedVideoAdPlayFailed(placementId: string, errorInfo: string, callbackInfo: {}): void {
        // console.log("demo reward play fail " + placementId + " " + JSON.stringify(callbackInfo));
    }
    onRewardedVideoAdClosed(placementId: string, callbackInfo: {}): void {
        // console.log("demo reward close " + placementId + " " + JSON.stringify(callbackInfo));
    }
    onRewardedVideoAdPlayClicked(placementId: string, callbackInfo: {}): void {
        // console.log("demo reward play click " + placementId + " " + JSON.stringify(callbackInfo));
    }
    onReward(placementId: string, callbackInfo: {}): void {
        // console.log("demo reward the ad " + placementId + " " + JSON.stringify(callbackInfo));
    }
}

/**支付的回调实现 */
class DemoPurchaseItemsListener implements SDK.IPurchaseItemsListener {
    getPurchaseItems(purchaseItems: SDK.PurchaseItems): void {
        // @ts-ignore
        let up: SimpleUp = get_simple_up();
        purchaseItems.unconsumeItems.forEach(one => {
            // console.log("find purchase item " + JSON.stringify(one) + " and ready to consume it");
            up.consumeItem(one.gameOrderId);
        })
    }

    getOneTimeItems(oneTimeItemList: SDK.OneTimeItemList): void{
        
    }

    getSubscriptionItems(subscriptionData: SDK.SubscriptionData): void {
        // @ts-ignore
        let up: SimpleUp = get_simple_up();
        // console.log("getSubscriptionItems " + JSON.stringify(subscriptionData));
    }
}