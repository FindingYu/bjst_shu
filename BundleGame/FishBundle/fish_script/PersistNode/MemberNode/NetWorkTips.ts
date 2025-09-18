import BaseEvent from '../../Base/BaseEvent';
import { GAME_MSG_TYPE } from '../../Config/MessageType';
import { i18nMgr } from '../../i18n/i18nMgr';
import { LoginProxy } from '../../Login/LoginProxy';
import PopupManager from '../../Manager/PopupManager';
import PersistRootManager from '../PersistRootManager';
import PopupWindow from './PopupWindow';
const { ccclass,property } = cc._decorator;

@ccclass()
export class NetWorkTips extends BaseEvent {

    @property(cc.Sprite)
    loadIng: cc.Sprite = null!;

    @property(cc.Sprite)
    midIcon: cc.Sprite = null!;

    @property(cc.Sprite)
    bgMask: cc.Sprite = null!;

    private _showLoadingTimer: any = null;        // 菊花定时器
    private _callBackTimeOut:Function = null;

    onLoad() {
        this.node.active = false
        this.addEventListener(GAME_MSG_TYPE.EVENT_NETWORK_STATE_CHANGE, this.netWorkChange, this);
    }

    userLoginRepeat() {
        PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_accountloginlocat"))
        // console.log("+++++++++账号异地登录+++++++++++")
        LoginProxy.getInstance().backLoginScene()
    }
    
     //网络变化响应
    async netWorkChange(name: string, state:any, callback:any){
 
    }
    
    //正在连接中
    connecting(delayTime:number){
        //2s还没连上就转菊花
        if(!this._showLoadingTimer){
            this._showLoadingTimer = setTimeout(() => {
                this.hideOtherPopWin()
                this.loadIng.node.active = true
                this.midIcon.node.active = this.loadIng.node.active

                clearTimeout(this._showLoadingTimer);
                this._showLoadingTimer = null
            }, delayTime);
        }
    };

    //连接成功
    connected() {
        this.showOtherPopWin()
        if (this._showLoadingTimer) {
            clearTimeout(this._showLoadingTimer);
            this._showLoadingTimer = null
        }
    }

    //连接超时
    async connectClose(callback:any) {
        this._callBackTimeOut = callback
        if (this._showLoadingTimer) {
            clearTimeout(this._showLoadingTimer);
            this._showLoadingTimer = null
        }

        this.showOtherPopWin()
        window["public_ctr"].showTipWin(i18nMgr._getLabel("tipswin_severconnetcfail"), function(){
            this._callBackTimeOut && this._callBackTimeOut()
        }.bind(this), null, 1);

    }

    //断开连接
    async networkDisconnect(callback:any){
        this._callBackTimeOut = callback
        if (this._showLoadingTimer) {
            clearTimeout(this._showLoadingTimer);
            this._showLoadingTimer = null
        }

        this.showOtherPopWin()
        window["public_ctr"].showTipWin(i18nMgr._getLabel("tipswin_connetfail"), function(){
            this._callBackTimeOut && this._callBackTimeOut()
        }.bind(this), null, 1);
    }

    /**显示自己 隐藏其他弹窗的透明层 */
    hideOtherPopWin(){
        if (!this.node.active){
            this.node.active = true
            if(cc.isValid(PersistRootManager.getInstance().popupWinNode) && 
                PersistRootManager.getInstance().popupWinNode.active) {
                PersistRootManager.getInstance().popupWinNode.getComponent(PopupWindow).bgMask.node.active = false
            }
            /**隐藏上一个弹窗的透密底(避免多层叠加会颜色变深) */
            let popWIn = PopupManager.getInstance().showQueue[PopupManager.getInstance().showQueue.length - 1];
            if (popWIn && popWIn.popup && cc.isValid(popWIn.popup?.background)) {
                popWIn.popup.background.active = false

                popWIn.popup.onAgainHide();
            }
        }
    }

    /**隐藏自己 显示其他弹窗的透明层 */
    showOtherPopWin(){
        if (this.node.active) {
            this.node.active = false

            if(cc.isValid(PersistRootManager.getInstance().popupWinNode) && 
                PersistRootManager.getInstance().popupWinNode.active) {
                PersistRootManager.getInstance().popupWinNode.getComponent(PopupWindow).bgMask.node.active = true
            }else{
                /**显示上一个弹窗的透密底 */
                let popWIn = PopupManager.getInstance().showQueue[PopupManager.getInstance().showQueue.length - 1];
                if (popWIn && popWIn.popup && cc.isValid(popWIn.popup.background)) {
                    popWIn.popup.background.active = true

                    popWIn.popup.onAgainShow();
                }
            }
        }
    }
}