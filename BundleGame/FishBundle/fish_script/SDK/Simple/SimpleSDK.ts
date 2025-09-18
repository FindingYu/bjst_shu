
import SimpleIOS from './SimpleIOS'
import SimpleAndroid from './SimpleAndroid'
import SimpleEditor from './SimpleEditor'
import * as SDK from './SimpleInterface'
import SimpleCallback from './SimpleCallback';
import SimpleUtils from './SimpleUtils';
import SimpleAnalytics from './SimpleAnalytics';
import SimpleAd from './SimpleAd';
import SimpleUp from './SimpleUp';
import EventDispatcher from '../../Manager/EventDispatcher';
import { GAME_MSG_TYPE } from '../../Config/MessageType';
const { ccclass, property } = cc._decorator;

@ccclass
export default class SimpleSDK{

    static CONFIG_FILE_NAME: string = "SimpleConf/SimpleSDKConfig"
    public static SDK_VERSION = "cocos-native-v0.2.4";
    public static ATTR_TYPE = "";
    adapter: SDK.SimpleBridge = null;
    staticInfo: SDK.StaticInfo = null;
    simpleAnalytics: SimpleAnalytics = null;
    simpleAd: SimpleAd = null;
    simpleUp: SimpleUp = null;

    attributionInfo: SDK.AttributionInfo = null;
    attributionInfoCallback: (result: SDK.AttributionInfo) => void;

    initFinish: boolean = false;
    initFinishCallback: () => void;

    private static _instance: SimpleSDK = null!; //单例
    public static getInstance(): SimpleSDK {
        if (this._instance == null) {
            this._instance = new SimpleSDK();
        }
        return this._instance;
    }

    constructor() {
        // @ts-ignore
        set_simple_manager(this);
        
        if (cc.sys.os === cc.sys.OS_IOS) {
            this.adapter = new SimpleIOS();
        }
        else if (cc.sys.os === cc.sys.OS_ANDROID) {
            this.adapter = new SimpleAndroid();
        }
        else {
            this.adapter = new SimpleEditor();
        }
        this.simpleAnalytics = new SimpleAnalytics(this.adapter);
        this.simpleAd = new SimpleAd(this.adapter);
        this.simpleUp = new SimpleUp(this.adapter);
        // @ts-ignore
        set_simple_callback(new SimpleCallback());
        
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PAUSE_GAME,this.onHideGame,this)
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_RESTORE_GAME,this.onShowGame,this)

        SimpleUtils.log("sdk setup finish");
        this.startLoadConfig();
    }

    onHideGame() {
        this.adapter.onPause();
    }
    onShowGame() {
        this.adapter.onResume();
    }

    public static instance(): SimpleSDK {
        // @ts-ignore
        return get_simple_manager();
    }

    public static ad_instance(): SimpleAd {
        // @ts-ignore
        return get_simple_ad();
    }

    public static up_instance(): SimpleUp {
        // @ts-ignore
        return get_simple_up();
    }

    public static analytics_instance(): SimpleAnalytics {
        // @ts-ignore
        return get_simple_analytics();
    }

    startLoadConfig() {
        cc.loader.loadRes(SimpleSDK.CONFIG_FILE_NAME, cc.JsonAsset, function (err, res) {
            if (err != null) {
                SimpleUtils.log(JSON.stringify(err));
            }
            SimpleSDK.instance().loadConfigSuccess(res);
        });
    }

    loadConfigSuccess(res) {
        try {
            if (res != null && 'json' in res) {
                this.adapter.initWithConfig(JSON.stringify(res.json));
            }
            else {
                SimpleUtils.log("fail to load json from resources/SimpleSDKConfig.json")
            }
        }
        catch (err) {
            SimpleUtils.log("config load fail" + err.toString());
        }
    }

    initSuccess(e: SDK.InitSuccessResult) {
        this.initFinish = true;
        if (this.initFinishCallback != null) {
            this.initFinishCallback();
        }
    }

    initFailed(e: SDK.SDKError) {
        SimpleUtils.log("call fail");
    }

    getStaticInfo(): SDK.StaticInfo {
        return this.adapter.getStaticInfo();
    }

    //归因回调
    innerAttributionInfoCallback(attributionInfo: SDK.AttributionInfo) {
        this.attributionInfo = attributionInfo;
        if (this.attributionInfoCallback != null) {
            this.attributionInfoCallback(this.attributionInfo);
        }
    }
    //初始化完成通知
    setInitFinishCallback(initFinishCallback: () => void) {
        this.initFinishCallback = initFinishCallback;
        if (this.initFinish) {
            this.initFinishCallback();
        }
    }
    //异步获取
    setAttributionInfoCallback(attributionInfoCallback: (result: SDK.AttributionInfo) => void) {
        this.attributionInfoCallback = attributionInfoCallback;
        if (this.attributionInfo != null) {
            this.attributionInfoCallback(this.attributionInfo);
        }
    }
    //同步获取
    getAttributionInfo() {
        return this.attributionInfo;
    }
}
