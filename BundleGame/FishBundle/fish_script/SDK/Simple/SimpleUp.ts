import * as SDK from './SimpleInterface';

export default class SimpleUp {

	listener: SDK.IPurchaseItemsListener = null;

	adapter: SDK.SimpleBridge

	constructor(adapter: SDK.SimpleBridge) {
		this.adapter = adapter;
	}

	isLogin():boolean{
		return this.adapter.isLogin();
	}

	getGameAccountId(): string {
		return this.adapter.getGameAccountId();
	}

	logout(): void {
		this.adapter.logout();
	}

	autoLoginAsyncSuccess: (r: SDK.AutoLoginResult) => void
	autoLoginAsyncFail: (s: SDK.State) => void

	autoLoginAsync(needPlatform: boolean, success: (r: SDK.AutoLoginResult) => void, fail: (s: SDK.State) => void) {
		this.autoLoginAsyncSuccess = success;
		this.autoLoginAsyncFail = fail;
		this.adapter.autoLoginAsync(needPlatform);
	}

	checkLoginAsyncSuccess: (r: SDK.CheckLoginResult) => void
	checkLoginAsyncFail: (s: SDK.State) => void

	checkLoginAsync(success: (r: SDK.CheckLoginResult) => void, fail: (s: SDK.State) => void): void {
		this.checkLoginAsyncSuccess = success;
		this.checkLoginAsyncFail = fail;
		this.adapter.checkLoginAsync();
	}

	loginWithTypeAsyncSuccess: (r: SDK.LoginResult) => void
	loginWithTypeAsyncFail: (s: SDK.State) => void

	loginWithTypeAsync(loginType: string, success: (r: SDK.LoginResult) => void, fail: (s: SDK.State) => void): void {
		this.loginWithTypeAsyncSuccess = success;
		this.loginWithTypeAsyncFail = fail;
		this.adapter.loginWithTypeAsync(loginType);
	}

	bindWithTypeAsyncSuccess: (r: SDK.UserInfoResult) => void
	bindWithTypeAsyncFail: (s: SDK.State) => void

	bindWithTypeAsync(loginType: string, success: (r: SDK.UserInfoResult) => void, fail: (s: SDK.State) => void): void {
		this.bindWithTypeAsyncSuccess = success;
		this.bindWithTypeAsyncFail = fail;
		this.adapter.bindWithTypeAsync(loginType);
	}

	unbindWithTypeAsyncSuccess: (r: SDK.UserInfoResult) => void
	unbindWithTypeAsyncFail: (s: SDK.State) => void

	unbindWithTypeAsync(loginType: string, success: (r: SDK.UserInfoResult) => void, fail: (s: SDK.State) => void): void {
		this.unbindWithTypeAsyncSuccess = success;
		this.unbindWithTypeAsyncFail = fail;
		this.adapter.unbindWithTypeAsync(loginType);
	}

	getUserInfoAsyncSuccess: (r: SDK.UserInfoResult) => void
	getUserInfoAsyncFail: (s: SDK.State) => void

	getUserInfoAsync(success: (r: SDK.UserInfoResult) => void, fail: (s: SDK.State) => void): void {
		this.getUserInfoAsyncSuccess = success;
		this.getUserInfoAsyncFail = fail;
		this.adapter.getUserInfoAsync();
	}

	getShopItems(): SDK.ShopItemResult {
		return this.adapter.getShopItems();
	}

	getShopItemsAsyncSuccess: (r: SDK.ShopItemResult) => void
	getShopItemsAsyncFail: (s: SDK.State) => void
	getShopItemsAsync(success: (r: SDK.ShopItemResult) => void, fail: (s: SDK.State) => void): void {
		this.getShopItemsAsyncSuccess = success;
		this.getShopItemsAsyncFail = fail;
		this.adapter.getShopItemsAsync();
	}

	startPaymentSuccess: (r: SDK.StartPaymentResult) => void
	startPaymentFail: (s: SDK.State) => void
	startPayment(itemId: string, cpOrderId: string, success: (r: SDK.StartPaymentResult) => void, fail: (s: SDK.State) => void): void {
		this.startPaymentSuccess = success;
		this.startPaymentFail = fail;
		this.adapter.startPayment(itemId, cpOrderId);
	}

	// startPaymentForSimpleGameSuccess: (r: SDK.StartPaymentResult) => void
	// startPaymentForSimpleGameFail: (s: SDK.State) => void
	// startPaymentForSimpleGame(itemId: string, success: (r: SDK.StartPaymentResult) => void, fail: (s: SDK.State) => void): void {
	// 	this.startPaymentForSimpleGameSuccess = success;
	// 	this.startPaymentForSimpleGameFail = fail;
	// 	this.adapter.startPaymentForSimpleGame(itemId);
	// }

	setIPurchaseItemsListener(listener:SDK.IPurchaseItemsListener)
	{
		this.listener = listener;
	}

	consumeItem(gameOrderId: string): void {
		this.adapter.consumeItem(gameOrderId);
	}

	querySubscriptionAsyncSuccess: (r: SDK.SubscriptionData) => void
	querySubscriptionAsyncFail: (s: SDK.State) => void
	querySubscriptionAsync(success: (r: SDK.SubscriptionData) => void, fail: (s: SDK.State) => void): void {
		this.querySubscriptionAsyncSuccess = success;
		this.querySubscriptionAsyncFail = fail;
		this.adapter.querySubscriptionAsync();
	}

	queryOneTimeItemAsyncSuccess: (r: SDK.OneTimeItemList) => void
	queryOneTimeItemAsyncFail: (s: SDK.State) => void
	queryOneTimeItemAsync(success: (r: SDK.OneTimeItemList) => void, fail: (s: SDK.State) => void): void {
		this.queryOneTimeItemAsyncSuccess = success;
		this.queryOneTimeItemAsyncFail = fail;
		this.adapter.queryOneTimeItemAsync();
	}

    restorePurchases():void{
		this.adapter.restorePurchases();
	}

}
