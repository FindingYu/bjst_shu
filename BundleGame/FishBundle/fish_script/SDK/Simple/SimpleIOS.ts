import * as SDK from './SimpleInterface'

const { ccclass, property } = cc._decorator;

export default class SimpleIOS extends SDK.SimpleBridge {
    
    static bridgeName = "SimpleNativeManager";

    public initWithConfig(fileContent: string): void {
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "init:", fileContent);
    }
    public onResume(): void {
        
    }
    public onPause(): void {
        
    }
    public log(ev: string, params: {}): void {
        let j = {
            "eventName": ev,
            "params": params
        }
        let jStr = JSON.stringify(j);
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "log:", jStr);
    }
    public getStaticInfo(): SDK.StaticInfo {
        // @ts-ignore
        let r = jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "getStaticInfo");
        return JSON.parse(r);
    }
    public hasInterstitial(): boolean {
        // @ts-ignore
        return jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "hasInterstitial");
    }
    public showInterstitial(adEntry: string): void {
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "showInterstitial:", adEntry);
    }
    public hasReward(): boolean {
        // @ts-ignore
        return jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "hasReward");
    }
    public showReward(adEntry: string): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "showReward:", adEntry);
    }
    public showOrReShowBanner(pos: number): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "showOrReShowBanner");
    }
    public hideBanner(): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "hideBanner");
    }
    public removeBanner(): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "removeBanner");
    }
    public getLoadingStatusSummary(): {} {
        // @ts-ignore
        let r = jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "getLoadingStatusSummary");
        return JSON.parse(r);
    }
    public isLogin():boolean{
        // @ts-ignore
        return jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "isLogin");
    }
    public getGameAccountId(): string {
        // @ts-ignore
        let r = jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "getGameAccountId");
        return r;
    }
    public logout(): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "logout");
    }
    public autoLoginAsync(needPlatform: boolean): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "autoLoginAsync:", needPlatform);
    }
    public checkLoginAsync(): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "checkLoginAsync");
    }
    public loginWithTypeAsync(loginType: string): void {
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "loginWithTypeAsync:", loginType);
    }
    public bindWithTypeAsync(loginType: string): void {
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "bindWithTypeAsync:", loginType);
    }
    public unbindWithTypeAsync(loginType: string): void {
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "unbindWithTypeAsync:", loginType);
    }
    public getUserInfoAsync(): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "getUserInfoAsync");
    }
    public getShopItems(): SDK.ShopItemResult {
        // @ts-ignore
        let r = jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "getShopItems");
        return JSON.parse(r);
    }
    public getShopItemsAsync(): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "getShopItemsAsync");
    }
    public startPayment(itemId: string, cpOrderId: string): void {
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "startPayment:cpOrderId:", itemId, cpOrderId);
    }
    // public startPaymentForSimpleGame(itemId: string): void {
    //     jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "startPaymentForSimpleGame:", itemId);
    // }
    public consumeItem(gameOrderId: string): void {
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "consumeItem:", gameOrderId);
    }
    public querySubscriptionAsync(): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "querySubscriptionAsync");
    }
    public queryOneTimeItemAsync(): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "queryOneTimeItemAsync");
    }
    public restorePurchases(): void {
        // @ts-ignore
        jsb.reflection.callStaticMethod(SimpleIOS.bridgeName, "restorePurchases");
    }
}
