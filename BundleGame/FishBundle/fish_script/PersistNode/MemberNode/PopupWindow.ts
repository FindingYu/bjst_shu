import { RES_PATH } from "../../Data/GlobalDefine";
import { i18nSprite } from "../../i18n/i18nSprite";
import PopupManager from "../../Manager/PopupManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class PopupWindow extends cc.Component {
    @property(cc.Sprite)
    bgMask: cc.Sprite = null!;

    @property(cc.Node)
    img_Bg:cc.Node = null;
    
    @property(cc.RichText)
    desc:cc.RichText = null;

    @property(cc.Node)
    expandNode:cc.Node = null;

    @property(cc.Node)
    enter:cc.Node = null;

    @property(cc.Node)
    cancle:cc.Node = null;

    @property(cc.Node)
    title_s:cc.Node = null;

    onEnter:Function = null;
    onCancle:Function = null;

    onLoad(){
        this.node.active = false

        this.initI18n();
    }

    initI18n(){
        this.title_s.getComponent(i18nSprite).setI18nPath(RES_PATH.COMMON_TS);
    }

    /**提示回调 */
    showTipsDlg(contents: any, okCallBack?: Function,cancleCallBack?: Function) {
        this.hideOtherPopWin()
        this.desc.string = contents
        this.desc.node.active = true
        this.expandNode.removeAllChildren()
        this.response(okCallBack,cancleCallBack)
    }

    /**退出提示 */
    exitTipsDlg(contents: any, okCallBack?: Function,cancleCallBack?: Function) {
        this.desc.string = contents
        this.desc.node.active = true
        this.expandNode.removeAllChildren()
        this.response(okCallBack,cancleCallBack)
    }

    /**自定义节点提示 */
    showNodeDlg(node:cc.Node,okCallBack?: Function,cancleCallBack?: Function) {
        this.hideOtherPopWin()
        this.desc.node.active = false;
        this.expandNode.removeAllChildren();
        if (cc.isValid(node)){
            this.expandNode.addChild(node);
        }
        this.response(okCallBack,cancleCallBack);
    }

    /**绑定响应 */
    response(okCallBack?: Function,cancleCallBack?: Function){
        this.img_Bg.scale = 0.5;
        this.img_Bg.opacity = 0;
        cc.tween(this.img_Bg)
        .parallel(
            cc.tween().to(0.3, { scale: 1 }, { easing: 'backOut' }),
            cc.tween().to(0.3, { opacity : 255}, { easing: 'backOut'})
            )
        .start();

        let img_BgSize = this.img_Bg.getContentSize()
        if (cancleCallBack) {
            this.enter.active = true
            this.cancle.active = true

            this.enter.position = cc.v3(img_BgSize.width*0.25,this.cancle.position.y)
            this.cancle.position = cc.v3(-img_BgSize.width*0.25,this.enter.position.y)

            this.enter.off("click")
            this.enter.on("click",()=>{
                if(!PopupManager.getInstance().checkInterval()) return;
                this.showOtherPopWin()
                okCallBack && okCallBack()
            });

            this.cancle.off("click")
            this.cancle.on("click",()=>{
                if(!PopupManager.getInstance().checkInterval()) return;
                this.showOtherPopWin()
                cancleCallBack && cancleCallBack()
            });
        }else{
            this.enter.active = true
            this.cancle.active = false
            this.enter.position = cc.v3(0,this.enter.position.y)

            this.enter.off("click")
            this.enter.on("click",()=>{
                if(!PopupManager.getInstance().checkInterval()) return;
                this.showOtherPopWin()
                okCallBack && okCallBack()
            });
        }
    }

    /**显示自己 隐藏其他弹窗的透明层 */
    hideOtherPopWin(){
        if (!this.node.active) {
            this.node.active = true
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
            /**显示上一个弹窗的透密底 */
            let popWIn = PopupManager.getInstance().showQueue[PopupManager.getInstance().showQueue.length - 1];
            if (popWIn && popWIn.popup && cc.isValid(popWIn.popup.background)) {
                popWIn.popup.background.active = true

                popWIn.popup.onAgainShow();
            }
        }
    }
}
