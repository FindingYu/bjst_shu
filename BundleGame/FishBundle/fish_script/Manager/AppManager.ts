
import { LOGIN_CHANNEL, SECRET_KEY } from '../Config/LoginConfig';
import AppPlatform from '../Platform/AppPlatform';
import PlatformBase from '../Platform/PlatformBase';
import WebPlatform from '../Platform/WebPlatform';
import WXPlatform from '../Platform/WXPlatform';
import { SqlUtil } from "../Utils/Encrypt/SqlUtil";
import PersistRootManager from '../PersistNode/PersistRootManager';
import SimplePlatform from '../Platform/SimplePlatform';
import { i18nMgr } from '../i18n/i18nMgr';
import IOSPlatform from '../Platform/IOSPlatform';
import XYPlatform from '../Platform/XYPlatform';
const { ccclass, property } = cc._decorator;

@ccclass
export default class AppManager {

    private initSuc = false  //初始化成功
    private static _instance: AppManager = null!; //单例
    public platform:PlatformBase = null; //跨平台接口

    public static getInstance(): AppManager {
        if (this._instance == null) {
            this._instance = new AppManager();
        }
        return this._instance;
    }

    init() {
        i18nMgr.checkInit();
        
        return new Promise(async (resolve, rejcet) => {
            // console.log("初始化游戏管理器")
            cc.sys.dump()
            //数据存储加密key
            SqlUtil.init(SECRET_KEY.KEY,SECRET_KEY.IV)
            
            //创建平台接口
            this.initPlatform().then(async ()=>{
                if(!this.initSuc){
                    this.initSuc = true
                    cc.game.setFrameRate(60);
                    cc.game.config.showFPS = false;
                    cc.director.getCollisionManager().enabled = true;
                    cc.director.getPhysicsManager().enabled = true;
                    // if(!cc.director.getPhysicsManager().enabledAccumulator){
                        // cc.director.getPhysicsManager().enabledAccumulator = true;
                        // cc.PhysicsManager.FIXED_TIME_STEP = 60;
                    // }

                    //创建webSocket
                    this.initNetNode()
                    
                    //初始化常驻节点
                    await PersistRootManager.getInstance().init()
                }
                resolve(true)
            },(reason:any)=>{
                rejcet("")
            })
        })
    }
// -------------------------------------------------------------------
// 初始化
// -------------------------------------------------------------------
    initNetNode(){

    }

    initPlatform(){
        return new Promise((resolve, rejcet) => {
            if (cc.sys.platform === cc.sys.WECHAT_GAME) {
                this.platform = new WXPlatform()
            } else if (cc.sys.platform === cc.sys.ANDROID ){
                if(window.config.param.channel == LOGIN_CHANNEL.XIYOU){
                    this.platform = new XYPlatform()
                }else if(window.config.param.channel == LOGIN_CHANNEL.OVERSEAS){
                    this.platform = new SimplePlatform()
                }else{
                    this.platform = new AppPlatform()
                }
            } else if (cc.sys.platform === cc.sys.IPHONE || cc.sys.platform === cc.sys.IPAD) {
                this.platform = new IOSPlatform()
            } else {
                this.platform = new WebPlatform()
            }
            this.platform.init(resolve,rejcet)
        })
    }
}