export abstract class SimpleBridge {
    public abstract initWithConfig(fileContent: string): void
    public abstract onResume(): void
    public abstract onPause(): void
    public abstract log(ev: string, params: {}): void
    public abstract getStaticInfo(): StaticInfo
    public abstract hasInterstitial(): boolean
    public abstract showInterstitial(adEntry: string): void
    public abstract hasReward(): boolean
    public abstract showReward(adEntry: string): void
    public abstract showOrReShowBanner(pos: number): void
    public abstract hideBanner(): void
    public abstract removeBanner(): void
    public abstract getLoadingStatusSummary(): {}

    public abstract isLogin(): boolean
    public abstract getGameAccountId(): string
    public abstract logout(): void
    public abstract autoLoginAsync(needPlatform: boolean): void
    public abstract checkLoginAsync(): void
    public abstract loginWithTypeAsync(loginType: string): void
    public abstract bindWithTypeAsync(loginType: string): void
    public abstract unbindWithTypeAsync(loginType: string): void
    public abstract getUserInfoAsync(): void
    public abstract getShopItems(): ShopItemResult
    public abstract getShopItemsAsync(): void
    public abstract startPayment(itemId: string, cpOrderId: string): void
    // public abstract startPaymentForSimpleGame(itemId: string): void
    public abstract consumeItem(gameOrderId: string): void
    public abstract querySubscriptionAsync(): void
    public abstract queryOneTimeItemAsync(): void
    public abstract restorePurchases(): void
}

export interface StaticInfo {
    gameName: string
    pn: string
    appVersion: string
    deviceid: string
    platform: string
    idfa: string
    uid: string
    sessionId: string

    idfv: string
    android_id: string

    band: string
    model: string
    deviceName: string
    systemVersion: string
    network: string
    isVpn: number
    isProxy: number
}

export interface InitSuccessResult {
}

export interface SDKError {

}

export interface AttributionInfo {
    attrid: string,
    network: string
    campaign: string
    adgroup: string
    createive: string
}

export interface SimpleRewardListener {
    onRewardedVideoAdPlayStart(adEntry: string, callbackInfo: {}): void;

    onRewardedVideoAdPlayFailed(adEntry: string, errorInfo: string, callbackInfo: {}): void;

    onRewardedVideoAdClosed(adEntry: string, callbackInfo: {}): void;

    onRewardedVideoAdPlayClicked(adEntry: string, callbackInfo: {}): void;

    onReward(adEntry, callbackInfo: {}): void;
}


export interface SimpleInterListener {

    onInterstitialAdShow(adEntry: string, callbackInfo: {}): void

    onInterstitialAdClose(adEntry: string, callbackInfo: {}): void

    onInterstitialAdClick(adEntry: string, callbackInfo: {}): void
}

export interface SimpleBannerListener {

    onBannerAdShow(placementId: string, callbackInfo: {}): void

    onBannerAdClick(placementId: string, callbackInfo: {}): void

}

// *************** up *******************
export interface State {
    code: number,
    msg: string
}
export interface AutoLoginResult {
    gameId: string,
    gameAccountId: string,
    loginType: string,
    isNew: boolean
}
export interface CheckLoginResult {
    gameId: string,
    gameAccountId: string
}
export interface LoginResult {
    gameAccountId: string
    loginType: string,
    isNew: boolean
}
export interface PlatformAccountInfo {
    platform: string
    hasLinked: boolean
    uniqeId: string
    iconUrl: string
    nickName: string
}
export interface UserInfoResult {
    gameId: string,
    gameAccountId: string
    loginInfo: Array<PlatformAccountInfo>
}
export interface StartPaymentResult {
    gameOrderId: string,
}

export interface ShopItem {
    itemId: string,
    itemType: string,
    price: number,
    currency: string,
    formattedPrice: string
}
export interface ShopItemResult {
    items: Array<ShopItem>
}

export interface UnconsumeItem {
    gameOrderId: string,
    itemId: string,
    createTime: number,
    purchaseTime: number,
    status: number,
}
export interface PurchaseItems {
    unconsumeItems: Array<UnconsumeItem>
}

export interface OneTimeItem {
    itemId: string,
    productId: string,
    purchaseTime: number
}
export interface OneTimeItemList {
    oneTimeItems: Array<OneTimeItem>
}
export interface SubscriptionItem {
    originalTransactionId?: string,
    itemId?: string,
    productId?: string,
    isSubscribed?: boolean,
    purchaseTime?: number,
    expiredTime?: number,
    leftTime?: number,
    isInFree?: boolean,
    isInIntroductory?: boolean,
    isCancel?: boolean,
}
export interface SubscriptionData {
    subscriptionItems: Array<SubscriptionItem>
}

export interface IPurchaseItemsListener {
    getPurchaseItems(purchaseItems: PurchaseItems): void
    getOneTimeItems(oneTimeItemList: OneTimeItemList): void
    getSubscriptionItems(subscriptionData: SubscriptionData): void
}


export class LOGIN_TYPE_HELPER {
    public static getLoginTypeWithSystem() {
        if (cc.sys.os === cc.sys.OS_IOS) {
            return "GAME_CENTTER";
        }
        else return "GOOGLE_PLAY";
    }
}