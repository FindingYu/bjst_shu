
import * as SDK from './SimpleInterface';

export default class SimpleAd {
    public static BANNER_TOP = 0;
    public static BANNER_BOTTOM = 1;

    rewardListener: SDK.SimpleRewardListener = null;

    interListener: SDK.SimpleInterListener = null;

    bannerListener: SDK.SimpleBannerListener = null;

    adapter: SDK.SimpleBridge

    constructor(adapter: SDK.SimpleBridge) {
        this.adapter = adapter;
    }

    setRewardListener(rewardListener: SDK.SimpleRewardListener) {
        this.rewardListener = rewardListener;
    }

    getRewardListener(): SDK.SimpleRewardListener {
        return this.rewardListener;
    }

    hasReward() {
        return this.adapter.hasReward();
    }

    showReward(adEntry: string) {
        this.adapter.showReward(adEntry);
    }

    setInterListener(interListener: SDK.SimpleInterListener) {
        this.interListener = interListener;
    }

    getInterListener(): SDK.SimpleInterListener {
        return this.interListener;
    }

    hasInter() {
        return this.adapter.hasInterstitial();
    }

    showInter(adEntry: string) {
        this.adapter.showInterstitial(adEntry);
    }
    setBannerListener(bannerListener: SDK.SimpleBannerListener) {
        this.bannerListener = bannerListener;
    }
    getBannerListener(): SDK.SimpleBannerListener {
        return this.bannerListener;
    }

    showOrReShowBanner(pos: number) {
        this.adapter.showOrReShowBanner(pos);
    }

    hideBanner() {
        this.adapter.hideBanner();
    }

    removeBanner() {
        this.adapter.removeBanner();
    }

    getAdStatus(): {} {
        return this.adapter.getLoadingStatusSummary();
    }
}
