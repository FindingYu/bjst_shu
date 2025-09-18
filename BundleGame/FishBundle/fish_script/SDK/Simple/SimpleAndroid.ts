import * as SDK from './SimpleInterface'

const { ccclass, property } = cc._decorator;

export default class SimpleAndroid extends SDK.SimpleBridge {
    private className: string = "com/simplesdk/simplenativecocosbridge/SimpleNativeCocosBridge";
    public initWithConfig(fileContent: string): void {
        cc.log("ready to call initWithConfig");
        jsb.reflection.callStaticMethod(this.className, "init", "(Ljava/lang/String;)V", fileContent);
    }
    public onResume(): void {
        cc.log("ready to onResume");
        jsb.reflection.callStaticMethod(this.className, "onResume", "()V");
    }
    public onPause(): void {
        cc.log("ready to onPause");
        jsb.reflection.callStaticMethod(this.className, "onPause", "()V");
    }
    public log(ev: string, params: {}): void {
        let j = {
            "eventName": ev,
            "params": params
        }
        jsb.reflection.callStaticMethod(this.className, "log", "(Ljava/lang/String;)V", JSON.stringify(j));
    }
    public getStaticInfo(): SDK.StaticInfo {
        let r = jsb.reflection.callStaticMethod(this.className, "getStaticInfo", "()Ljava/lang/String;");
        return JSON.parse(r);
    }
    public hasInterstitial(): boolean {
        return jsb.reflection.callStaticMethod(this.className, "hasInterstitial", "()Z");
    }
    public showInterstitial(adEntry: string): void {
        jsb.reflection.callStaticMethod(this.className, "showInterstitial", "(Ljava/lang/String;)V", adEntry);
    }
    public hasReward(): boolean {
        return jsb.reflection.callStaticMethod(this.className, "hasReward", "()Z");
    }
    public showReward(adEntry: string): void {
        jsb.reflection.callStaticMethod(this.className, "showReward", "(Ljava/lang/String;)V", adEntry);
    }
    public showOrReShowBanner(pos: number): void {
        jsb.reflection.callStaticMethod(this.className, "showOrReShowBanner", "(I)V", pos);
    }
    public hideBanner(): void {
        jsb.reflection.callStaticMethod(this.className, "hideBanner", "()V");
    }
    public removeBanner(): void {
        jsb.reflection.callStaticMethod(this.className, "removeBanner", "()V");
    }
    public getLoadingStatusSummary(): {} {
        let r = jsb.reflection.callStaticMethod(this.className, "getLoadingStatusSummary", "()Ljava/lang/String;");
        return JSON.parse(r);
    }

    public isLogin():boolean{
        return jsb.reflection.callStaticMethod(this.className, "isLogin", "()Z"); 
    }
    public getGameAccountId(): string {
        return jsb.reflection.callStaticMethod(this.className, "getGameAccountId", "()Ljava/lang/String;");
    }
    public logout(): void {
        jsb.reflection.callStaticMethod(this.className, "logout", "()V");
    }
    public autoLoginAsync(needPlatform: boolean): void {
        jsb.reflection.callStaticMethod(this.className, "autoLoginAsync", "(Z)V", needPlatform);
    }
    public checkLoginAsync(): void {
        jsb.reflection.callStaticMethod(this.className, "checkLoginAsync", "()V");
    }
    public loginWithTypeAsync(loginType: string): void {
        jsb.reflection.callStaticMethod(this.className, "loginWithTypeAsync", "(Ljava/lang/String;)V", loginType);
    }
    public bindWithTypeAsync(loginType: string): void {
        jsb.reflection.callStaticMethod(this.className, "bindWithTypeAsync", "(Ljava/lang/String;)V", loginType);
    }
    public unbindWithTypeAsync(loginType: string): void {
        jsb.reflection.callStaticMethod(this.className, "unbindWithTypeAsync", "(Ljava/lang/String;)V", loginType);
    }
    public getUserInfoAsync(): void {
        jsb.reflection.callStaticMethod(this.className, "getUserInfoAsync", "()V");
    }
    public getShopItems(): SDK.ShopItemResult {
        let r = jsb.reflection.callStaticMethod(this.className, "getShopItems", "()Ljava/lang/String;");
        return JSON.parse(r);
    }
    public getShopItemsAsync(): void {
        jsb.reflection.callStaticMethod(this.className, "getShopItemsAsync", "()V");
    }
    public startPayment(itemId: string, cpOrderId: string): void {
        jsb.reflection.callStaticMethod(this.className, "startPayment", "(Ljava/lang/String;Ljava/lang/String;)V", itemId, cpOrderId);
    }
    // public startPaymentForSimpleGame(itemId: string): void {
    //     jsb.reflection.callStaticMethod(this.className, "startPaymentForSimpleGame", "(Ljava/lang/String;)V", itemId);
    // }
    public consumeItem(gameOrderId: string): void {
        jsb.reflection.callStaticMethod(this.className, "consumeItem", "(Ljava/lang/String;)V", gameOrderId);
    }
    public querySubscriptionAsync(): void {
        jsb.reflection.callStaticMethod(this.className, "querySubscriptionAsync", "()V");
    }
    public queryOneTimeItemAsync(): void {
        jsb.reflection.callStaticMethod(this.className, "queryOneTimeItemAsync", "()V");
    }
    public restorePurchases(): void {
        cc.log("android no need to restore");
    }
}
