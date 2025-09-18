import { BaseScene } from '../Base/BaseScene';
import AppManager from '../Manager/AppManager';
import PopupManager from '../Manager/PopupManager';
import PersistRootManager from '../PersistNode/PersistRootManager';
// import HallProxy from '../Hall/HallProxy';
import { GameType, ROOM_ID, SqlUtil_Key } from '../Data/GlobalDefine';
import GlobalUserData from '../Data/GlobalUserData';
// import HallManager from '../Hall/HallManager';
// import FreeRedManager from '../Hall/HallLayer/FreeRed/FreeRedManager';
import { FISH_VERSION, LOGIN_TYPE } from '../Config/LoginConfig';
import { SqlUtil } from '../Utils/Encrypt/SqlUtil';
// import NauticalDiaryMgr from '../Hall/HallPop/Gift/NauticalDiary/NauticalDiaryMgr';
import { i18nMgr } from '../i18n/i18nMgr';
import GuidanceManager from '../PersistNode/MemberNode/PlayerGuidance/GuidanceManager';
// import GrowthPlanManager from '../Hall/HallPop/GrowthPlan/GrowthPlanManager';
import GameData from '../Game/Core/Player/GameData';

declare global {
    interface Window { reLogin: boolean; }
    interface Window { loginType: any; }
}
window.reLogin = false
window.loginType = SqlUtil.get(SqlUtil_Key.GAME_LOGIN_TYPE,LOGIN_TYPE.NONE);

const { ccclass, property } = cc._decorator;
@ccclass()
export class LoginScene extends BaseScene {

    @property(cc.Node)
    maskNode:cc.Node = null;

    @property(cc.Label)
    version:cc.Label = null

    isRequestRoom:boolean = false

    onLoad () {
        //绑定按钮事件
        super.onLoad()
        // this.feedBackBtn.setPosition(new cc.Vec2(cc.view.getDesignResolutionSize().width/2 - (cc.view.getDesignResolutionSize().width - cc.view.getVisibleSize().width)/2 - 60, this.feedBackBtn.position.y))
        // HallProxy.getInstance().registListener();

        //隐藏登录按钮 先自动登录
        this.hideAllLoginBtn()
        // this.feedBackBtn.active = false
        window.LauchSuc = true
        
        if(window.reLogin){
            this.setLoginBtnState()
            window.reLogin = false
        }
        else{
            //自动登录
            AppManager.getInstance().platform.autoLogin().then((response:any) => { 
                // console.log("++++自动登录成功+++")
            },(reason:any)=>{
                // console.log(`${reason} 显示登录按钮`)
                this.setLoginBtnState()
            })
        }

        PersistRootManager.getInstance().removeNoticeBar();
        this.version.string = FISH_VERSION;
    }

    start(){
        this.initI18n();
    }

    initI18n(){
        // this.tourist_l.getComponent(i18nSprite).setI18nPath(RES_PATH.LOGIN_TOURIST_L);
        // this.phone_l.getComponent(i18nSprite).setI18nPath(RES_PATH.LOGIN_TXT_WX);
        // this.feedBack.getComponent(i18nSprite).setI18nPath(RES_PATH.LOGIN_BTN_FK);
        // this.phoneLogin_l.getComponent(i18nSprite).setI18nPath(RES_PATH.LOGIN_PHONE_L);
        // if(i18nMgr.getLanguage() == "en"){
        //     this.text3.y += 10;
        // }
        
        // if(window.config.param.channel == LOGIN_CHANNEL.OVERSEAS ||
        //     window.config.param.channel == LOGIN_CHANNEL.XIYOU || 
        //     window.config.param.channel == LOGIN_CHANNEL.IOSOVERSEAS){
        //     this.copyright.active = false;
        // }
    }

    /**设置登录按钮显示状态 */
    setLoginBtnState(){
        if(!cc.isValid(this.node)) return;

        this.hideAllLoginBtn()
    }

    /**游客登录 */
    louristLogin() {
        if(!PopupManager.getInstance().checkInterval()) return;
        // console.log("===游客登录==== 当前时间= " + new Date().getTime());

        window.loginType = LOGIN_TYPE.PC;
        this.hideAllLoginBtn()
        this.clearData();

        AppManager.getInstance().platform.louristLogin(()=>{
            // console.log(`游客登录失败 重新显示登录按钮`)
            this.setLoginBtnState()
        })
    }

    /**微信登录 */
    wxLogin() {
        if(!PopupManager.getInstance().checkInterval()) return;
        // console.log("===微信登录==== 当前时间= " + new Date().getTime());
        
        window.loginType = LOGIN_TYPE.WX;
        this.hideAllLoginBtn()
        this.clearData();

        AppManager.getInstance().platform.WxLogin(()=>{
            // console.log(`微信授权失败 重新显示登录按钮`)
            this.setLoginBtnState()
        })
    }

    /**fb登录 */
    fbLogin() {
        if(!PopupManager.getInstance().checkInterval()) return;
        // console.log("===facebook登录==== 当前时间= " + new Date().getTime());
        
        window.loginType = LOGIN_TYPE.FB;
        this.hideAllLoginBtn()
        this.clearData();

        AppManager.getInstance().platform.FbLogin((isSuccess:boolean)=>{
            // console.log(`fb授权失败 重新显示登录按钮`)
            if(!isSuccess){
                this.setLoginBtnState()
            }
        })
    }

    /**google登录 */
    googleLogin() {
        if(!PopupManager.getInstance().checkInterval()) return;
        // console.log("===google play登录==== 当前时间= " + new Date().getTime());
        
        window.loginType = LOGIN_TYPE.GOOGLE;
        this.hideAllLoginBtn()
        this.clearData();

        AppManager.getInstance().platform.GoogleLogin(()=>{
            // console.log(`google授权失败 重新显示登录按钮`)
            this.setLoginBtnState()
        })
    }

    /**手机登录 */
    phoneLogin() {
        if(!PopupManager.getInstance().checkInterval()) return;
        // console.log("===google play登录==== 当前时间= " + new Date().getTime());
        
        window.loginType = LOGIN_TYPE.PHONE;
        this.clearData();

        PopupManager.getInstance().showPhoneLoginUI();
        
    }

    hideAllLoginBtn(){
        // this.loginTouristBtn.active = false
        // this.fbBtn.active = false
        // this.googleBtn.active = false
        // this.WXBtn.active = false
        // this.phoneLoginBtn.active = false
    }

    /**勾选协议 */
    checkUserAgreement(){
        // console.log("===勾选协议===== 当前时间= " + new Date().getTime());
    }

    /**查看用户协议 */
    examineUserAgreement(){
        // console.log("===查看用户协议==== 当前时间= " + new Date().getTime());

        let url1:string = window.config.userServiceUrl;
        if (i18nMgr.getLanguage() != "zh") {
            url1 = url1.slice(0,url1.length - 5) + "-" + i18nMgr.getLanguage() + url1.slice(url1.length - 5);
        }
        cc.sys.openURL(url1);
    }

    /**查看隐私协议 */
    examinePrivacyAgreement(){
        // console.log("===查看隐私协议==== 当前时间= " + new Date().getTime());

        let url:string = window.config.privacyUrl;
        if (i18nMgr.getLanguage() != "zh") {
            url = url.slice(0,url.length - 5) + "-" + i18nMgr.getLanguage() + url.slice(url.length - 5);
        }
        cc.sys.openURL(url);

        // PopupManager.getInstance().showNoticeUI({isShowPolicy:true});
    }

    /**登录返回 */
    async loginResponse(cmd:any,data:any){
        if (typeof data === "number") {
            // console.log("+++++++++++登录界面 登录失败+++++++++++")
            // this.setLoginBtnState()
            this.reconnet();
        }else{
            let startPecent = 30;
            if(data.roomId > 0){
                this.maskNode.active = false;
                GlobalUserData.setGuidanceStep(data.guidance)
                GlobalUserData.setRoomId(data.roomId);
                GameData.setIsBigFight(window["net_ctr"].getRoomType());
                GlobalUserData.gameType = GameType.FISH;
                // HallManager.getInstance().playHallBGM();
                // HallManager.getInstance().loadGameScene(startPecent)
            }
        }
    }
    
    reconnet(){
        if(!cc.isValid(this.node)) return;
        
        this.maskNode.active = true;
        this.scheduleOnce(()=>{
            //自动登录
            AppManager.getInstance().platform.autoLogin().then((response:any) => { 
                // console.log("++++自动登录成功+++")
            });
        },3);
    }
    

    reviceData(cmd:any,data:any){
        if (typeof data === "number") {
            if(window["gameData_ctr"].getPlayerInfo().gold > 200000 && !this.isRequestRoom){
                this.isRequestRoom = true;
                // HallManager.getInstance().requestEnterRoom(ROOM_ID.RED_SILVER_ROOM);
            }
        }
    }

    showFeedBackUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        PopupManager.getInstance().showFeedBackUI();
    }

    /**清理数据 */
    clearData(){
        // console.log("登录清理数据");
        // FreeRedManager.getInstance().clear();
        GlobalUserData.clear();
        // HallManager.getInstance().clear();
        // NauticalDiaryMgr.getInstance().clear();
        GuidanceManager.getInstance().clear();
        // GrowthPlanManager.getInstance().clear();
    }
}