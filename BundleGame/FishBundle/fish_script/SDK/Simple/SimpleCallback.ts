import * as SDK from './SimpleInterface'
import SimpleSDK from './SimpleSDK'


const { ccclass, property } = cc._decorator;

export default class SimpleCallback extends cc.Component {

    public static instance(): SimpleCallback {
        // @ts-ignore
        return get_simple_callback();
    }

    public sdkInitSuccess(args: string) {
        let re: SDK.InitSuccessResult = {};
        SimpleSDK.instance().initSuccess(re);
    }

    public sdkInitFailed(args: string) {
        let re: SDK.SDKError = {};
        SimpleSDK.instance().initFailed(re);
    }

    public setAttributionInfo(args: string) {
        let ainfo: SDK.AttributionInfo = JSON.parse(args)
        SimpleSDK.instance().innerAttributionInfoCallback(ainfo);
    }

    public onAdImpress(args: string) {
        let dict = JSON.parse(args)
        let unitId = dict["unitId"];
        let callbackInfo = dict["callbackInfo"];
        let l = SimpleSDK.ad_instance().getBannerListener();
        if (l != null) {
            l.onBannerAdShow(unitId, callbackInfo);
        }
    }

    public onAdClick(args: string) {
        let dict = JSON.parse(args)
        let unitId = dict["unitId"];
        let callbackInfo = dict["callbackInfo"];
        let l = SimpleSDK.ad_instance().getBannerListener();
        if (l != null) {
            l.onBannerAdClick(unitId, callbackInfo);
        }
    }

    public onInterstitialAdShow(args: string) {
        let dict = JSON.parse(args)
        let unitId = dict["unitId"];
        let callbackInfo = dict["callbackInfo"];
        let l = SimpleSDK.ad_instance().getInterListener();
        if (l != null) {
            l.onInterstitialAdShow(unitId, callbackInfo);
        }
    }
    public onInterstitialAdClose(args: string) {
        let dict = JSON.parse(args)
        let unitId = dict["unitId"];
        let callbackInfo = dict["callbackInfo"];
        let l = SimpleSDK.ad_instance().getInterListener();
        if (l != null) {
            l.onInterstitialAdClose(unitId, callbackInfo);
        }
    }
    public onInterstitialAdClick(args: string) {
        let dict = JSON.parse(args)
        let unitId = dict["unitId"];
        let callbackInfo = dict["callbackInfo"];
        let l = SimpleSDK.ad_instance().getInterListener();
        if (l != null) {
            l.onInterstitialAdClick(unitId, callbackInfo);
        }
    }

    public onRewardedVideoAdPlayStart(args: string) {
        let dict = JSON.parse(args)
        let unitId = dict["unitId"];
        let callbackInfo = dict["callbackInfo"];
        let l = SimpleSDK.ad_instance().getRewardListener();
        if(l!=null){
            l.onRewardedVideoAdPlayStart(unitId, callbackInfo);
        }
    }
    public onRewardedVideoAdPlayFail(args: string) { 
        let dict = JSON.parse(args)
        let unitId = dict["unitId"];
        let code = dict["code"];
        let message = dict["message"];
        let l = SimpleSDK.ad_instance().getRewardListener();
        if(l!=null){
            l.onRewardedVideoAdPlayFailed(unitId, code, message);
        }
    }
    public onRewardedVideoAdPlayClosed(args: string) {
        let dict = JSON.parse(args)
        let unitId = dict["unitId"];
        let callbackInfo = dict["callbackInfo"];
        let l = SimpleSDK.ad_instance().getRewardListener();
        if(l!=null){
            l.onRewardedVideoAdClosed(unitId, callbackInfo);
        }
     }
    public onRewardedVideoAdPlayClicked(args: string) { 
        let dict = JSON.parse(args)
        let unitId = dict["unitId"];
        let callbackInfo = dict["callbackInfo"];
        let l = SimpleSDK.ad_instance().getRewardListener();
        if(l!=null){
            l.onRewardedVideoAdPlayClicked(unitId, callbackInfo);
        }
    }
    public onReward(args: string) { 
        let dict = JSON.parse(args)
        let unitId = dict["unitId"];
        let callbackInfo = dict["callbackInfo"];
        let l = SimpleSDK.ad_instance().getRewardListener();
        if(l!=null){
            l.onReward(unitId, callbackInfo);
        }
    }

    // up 
    public autoLoginSuccess(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().autoLoginAsyncSuccess(r);
    }

    public autoLoginFail(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().autoLoginAsyncFail(r);
    }

    public checkLoginSuccess(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().checkLoginAsyncSuccess(r);
    }
    
    public checkLoginFail(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().checkLoginAsyncFail(r);
    }

    public loginWithTypeAsyncSuccess(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().loginWithTypeAsyncSuccess(r);
    }
    
    public loginWithTypeAsyncFail(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().loginWithTypeAsyncFail(r);
    }

    public bindWithTypeAsyncSuccess(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().bindWithTypeAsyncSuccess(r);
    }
    
    public bindWithTypeAsyncFail(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().bindWithTypeAsyncFail(r);
    }

    public unbindWithTypeAsyncSuccess(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().unbindWithTypeAsyncSuccess(r);
    }
    
    public unbindWithTypeAsyncFail(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().unbindWithTypeAsyncFail(r);
    }

    public getUserInfoAsyncSuccess(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().getUserInfoAsyncSuccess(r);
    }
    
    public getUserInfoAsyncFail(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().getUserInfoAsyncFail(r);
    }

    public getShopItemsAsyncSuccess(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().getShopItemsAsyncSuccess(r);
    }
    
    public getShopItemsAsyncFail(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().getShopItemsAsyncFail(r);
    }

    public startPaymentSuccess(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().startPaymentSuccess(r);
    }
    
    public startPaymentFail(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().startPaymentFail(r);
    }

    public getPurchaseItems(s:string){
        let r = JSON.parse(s);
        let l = SimpleSDK.up_instance().listener
        if(l!= null){
            l.getPurchaseItems(r);
        }
    }

    //订阅
    public querySubscriptionAsyncSuccess(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().querySubscriptionAsyncSuccess(r);
    }
    public querySubscriptionAsyncFail(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().querySubscriptionAsyncFail(r);
    }

    public getSubscriptionItems(s:string){
        let r = JSON.parse(s);
        let l = SimpleSDK.up_instance().listener
        if(l!= null){
            l.getSubscriptionItems(r);
        }
    }

    //非消耗
    public queryOneTimeItemAsyncSuccess(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().queryOneTimeItemAsyncSuccess(r);
    }
    public queryOneTimeItemAsyncFail(s:string){
        let r = JSON.parse(s);
        SimpleSDK.up_instance().queryOneTimeItemAsyncFail(r);
    }

    public getOneTimeItems(s:string){
        let r = JSON.parse(s);
        let l = SimpleSDK.up_instance().listener
        if(l!= null){
            l.getOneTimeItems(r);
        }
    }

}
