import * as SDK from './SimpleInterface'
import SimpleCallback from './SimpleCallback';
import SimpleUtils from './SimpleUtils';

const { ccclass, property } = cc._decorator;

export default class SimpleEditor extends SDK.SimpleBridge {
    private info: SDK.StaticInfo = null;
    gameId: string = ""
    gameAccountId: string = "-1";
    result: SDK.ShopItemResult = null;
    purchaseItems: SDK.PurchaseItems = null;
    subscriptionData: SDK.SubscriptionData = null;
    oneTimeItemList: SDK.OneTimeItemList = null;

    constructor() {
        super();
        let item: SDK.ShopItem = {
            itemId: "itemId1",
            itemType: "consume",
            price: 99,
            currency: "USD",
            formattedPrice: "$0.99"
        }
        let subItem: SDK.ShopItem = {
            itemId: "subitem",
            itemType: "subscription",
            price: 99,
            currency: "USD",
            formattedPrice: "$0.99"
        }
        let arr = []
        arr.push(item);
        arr.push(subItem);
        this.result = {
            items: arr
        }

        this.purchaseItems = {
            unconsumeItems: []
        }
        this.subscriptionData = {
            subscriptionItems: []
        }

        this.oneTimeItemList = {
            oneTimeItems: []
        }
    }

    public initWithConfig(fileContent: string): void {
        let j = JSON.parse(fileContent)
        this.gameId = j["gameName"];
        let e: SDK.StaticInfo = {
            gameName: j["gameName"],
            // pn: "com.simplesdk.test",
            pn: "com.goldminer.digcoin",
            appVersion: "15",
            deviceid: "test_deviceid",
            platform: "editor",

            idfa: "idfa1",
            uid: "uid1",
            sessionId: "sessionId",

            idfv: "idfv1",
            android_id: "android_id1",

            band: "band1",
            model: "model1",
            deviceName: "devicename1",
            systemVersion: "systemVersion",
            network: "none",
            isVpn: 0,
            isProxy: 0,
        }
        this.info = e;

        let ainfo: SDK.AttributionInfo = {
            attrid: "attrid",
            network: "unity",
            campaign: "",
            adgroup: "",
            createive: ""
        }
        SimpleCallback.instance().setAttributionInfo(JSON.stringify(ainfo));

        SimpleCallback.instance().sdkInitSuccess("{}");
    }
    public onResume(): void {
        SimpleUtils.log("onResume");
    }
    public onPause(): void {
        SimpleUtils.log("onPause");
    }
    public log(ev: string, params: {}): void {
        SimpleUtils.log("send log with " + ev + " " + JSON.stringify(params));
    }
    public getStaticInfo(): SDK.StaticInfo {
        return this.info;
    }
    public hasInterstitial(): boolean {
        return true;
    }
    public showInterstitial(adEntry: string): void {
        SimpleUtils.log("showInterstitial");
        SimpleCallback.instance().onInterstitialAdShow("{\"unitId\":\"test\", \"callbackInfo\":\"{}\"}");
        SimpleCallback.instance().onInterstitialAdClose("{\"unitId\":\"test\", \"callbackInfo\":\"{}\"}");
    }
    public hasReward(): boolean {
        return true;
    }
    public showReward(adEntry: string): void {
        SimpleUtils.log("showReward");
        SimpleCallback.instance().onRewardedVideoAdPlayStart("{\"unitId\":\"test\", \"callbackInfo\":\"{}\"}");
        SimpleCallback.instance().onRewardedVideoAdPlayClosed("{\"unitId\":\"test\", \"callbackInfo\":\"{}\"}");
    }
    public showOrReShowBanner(pos: number): void {
        SimpleUtils.log("showOrReShowBanner");
    }
    public hideBanner(): void {
        SimpleUtils.log("hideBanner");
    }
    public removeBanner(): void {
        SimpleUtils.log("removeBanner");
    }
    public getLoadingStatusSummary(): {} {
        SimpleUtils.log("getLoadingStatusSummary");
        return { "a": "b" };
    }
    public isLogin(): boolean {
        return this.gameAccountId != "-1";
    }
    public getGameAccountId(): string {
        return this.gameAccountId;
    }
    public logout(): void {
        this.gameAccountId = "-1";
    }
    public autoLoginAsync(needPlatform: boolean): void {
        this.gameAccountId = "22345678";
        let r: SDK.AutoLoginResult = {
            gameId: this.gameId,
            gameAccountId: this.gameAccountId,
            loginType: "editorMock",
            isNew: true
        }
        SimpleCallback.instance().autoLoginSuccess(JSON.stringify(r));
    }
    public checkLoginAsync(): void {
        this.gameAccountId = "22345678";
        let r: SDK.CheckLoginResult = {
            gameId: this.gameId,
            gameAccountId: this.gameAccountId
        }
        SimpleCallback.instance().checkLoginSuccess(JSON.stringify(r));
    }
    public loginWithTypeAsync(loginType: string): void {
        this.gameAccountId = "321654987";
        let r: SDK.LoginResult = {
            gameAccountId: this.gameAccountId,
            isNew: true,
            loginType: loginType
        }
        SimpleCallback.instance().loginWithTypeAsyncSuccess(JSON.stringify(r));
    }
    public bindWithTypeAsync(loginType: string): void {

        let l: Array<SDK.PlatformAccountInfo> = [];
        let o: SDK.PlatformAccountInfo = {
            platform: "DEVICE",
            hasLinked: true,
            uniqeId: "test_deviceid",
            iconUrl: "http://www.baidu.com",
            nickName: "guest",
        }
        l.push(o);
        let r: SDK.UserInfoResult = {
            gameId: this.gameId,
            gameAccountId: this.gameAccountId,
            loginInfo: l,
        }
        SimpleCallback.instance().bindWithTypeAsyncSuccess(JSON.stringify(r));
    }
    public unbindWithTypeAsync(loginType: string): void {
        let l: Array<SDK.PlatformAccountInfo> = [];
        let o: SDK.PlatformAccountInfo = {
            platform: "DEVICE",
            hasLinked: true,
            uniqeId: "test_deviceid",
            iconUrl: "http://www.baidu.com",
            nickName: "guest",
        }
        l.push(o);
        let r: SDK.UserInfoResult = {
            gameId: this.gameId,
            gameAccountId: this.gameAccountId,
            loginInfo: l,
        }
        SimpleCallback.instance().unbindWithTypeAsyncSuccess(JSON.stringify(r));
    }
    public getUserInfoAsync(): void {
        let l: Array<SDK.PlatformAccountInfo> = [];
        let o: SDK.PlatformAccountInfo = {
            platform: "DEVICE",
            hasLinked: true,
            uniqeId: "test_deviceid",
            iconUrl: "http://www.baidu.com",
            nickName: "guest",
        }
        l.push(o);
        let r: SDK.UserInfoResult = {
            gameId: this.gameId,
            gameAccountId: this.gameAccountId,
            loginInfo: l,
        }
        SimpleCallback.instance().getUserInfoAsyncSuccess(JSON.stringify(r));
    }
    public getShopItems(): SDK.ShopItemResult {
        return this.result;
    }
    public getShopItemsAsync(): void {
        SimpleCallback.instance().getShopItemsAsyncSuccess(JSON.stringify(this.result));
    }
    public startPayment(itemId: string, cpOrderId: string): void {
        if (this.gameAccountId != "-1") {
            let id = Math.floor(Math.random() * 10000000).toString();
            let r: SDK.StartPaymentResult = {
                gameOrderId: id
            }
            let t = SimpleUtils.getTimestamp() * 1000
            SimpleCallback.instance().startPaymentSuccess(JSON.stringify(r));
            if (itemId == "itemId1") {
                //内购
                let tsString = Date.now().toString();
                let one: SDK.UnconsumeItem = {
                    gameOrderId: id,
                    itemId: itemId,
                    createTime: t,
                    purchaseTime: t,
                    status: 1,
                }
                this.purchaseItems.unconsumeItems.push(one);

                let self = this;
                setTimeout(
                    () => {
                        SimpleCallback.instance().getPurchaseItems(JSON.stringify(self.purchaseItems));
                    }
                    , 2000)
            }
            else {
                let one: SDK.SubscriptionItem = {
                    itemId: itemId,
                    productId: itemId,
                    originalTransactionId: "111",
                    isSubscribed: true,
                    purchaseTime: t,
                    expiredTime: t + 3600 * 1000,
                    leftTime: 3600 * 1000,
                    isInFree: false,
                    isInIntroductory: false,
                    isCancel: false,
                }
                this.subscriptionData.subscriptionItems.push(one);

                let self = this;
                setTimeout(
                    () => {
                        SimpleCallback.instance().getSubscriptionItems(JSON.stringify(self.subscriptionData));
                    }
                    , 2000)
            }

        }
        else {
            let s: SDK.State = {
                code: 111,
                msg: "user not login"
            }
            SimpleCallback.instance().startPaymentFail(JSON.stringify(s));
        }

    }
    // public startPaymentForSimpleGame(itemId: string): void {
    //     if (this.isLogin()) {
    //         this.startPayment(itemId, "");
    //     }
    //     else {
    //         this.gameAccountId = "321654987";
    //         this.startPayment(itemId, "");
    //     }
    // }
    public consumeItem(gameOrderId: string): void {
        let pickIndex = -1;
        for (let i = 0; i < this.purchaseItems.unconsumeItems.length; i++) {
            if (this.purchaseItems.unconsumeItems[i].gameOrderId == gameOrderId) {
                pickIndex = i;
                break;
            }
        }
        this.purchaseItems.unconsumeItems.splice(pickIndex, 1);
    }
    public querySubscriptionAsync(): void {
        SimpleCallback.instance().querySubscriptionAsyncSuccess(JSON.stringify(this.subscriptionData));
    }
    public queryOneTimeItemAsync(): void {
        SimpleCallback.instance().queryOneTimeItemAsyncSuccess(JSON.stringify(this.subscriptionData));
    }
    public restorePurchases(): void {
        SimpleUtils.log("restore purchase");
    }
}
