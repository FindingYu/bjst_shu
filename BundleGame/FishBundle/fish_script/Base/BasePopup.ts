import { AUDIO_RES_PATH } from "../Data/GlobalAudioDefine";
import AudioManager from "../Manager/AudioManager";
import PopupManager, { PopupRequest } from "../Manager/PopupManager";
import { Interface } from "../Utils/Global";

const { ccclass, property } = cc._decorator;

/**
 * 弹窗基类
 */

/**弹窗动画类型 */
 export const enum PopType{
    middle = 0,
    left = 1,
    right = 2,
    up = 3,
    down = 4
}

@ccclass
export default class BasePopup extends cc.Component {

    @property({ type: cc.Node, tooltip: '背景遮罩' })
    public background: cc.Node = null;

    @property({ type: cc.Node, tooltip: '弹窗主体' })
    public main: cc.Node = null;

    /** 用于拦截点击的节点 */
    private blocker: cc.Node = null;

    /** 展示和隐藏动画的时长 */
    public animTime: number = 0.3;

    /** 弹窗选项内容数据 */
    protected options: any = null;

    /** 弹窗流程结束回调（注意：该回调为 PopupManager 专用，重写 hide 函数时记得调用该回调） */
    protected finishCallback: Function = null;

    /**弹窗类型 */
    protected popType:PopType = null

    /**isPopWin:是否是弹出窗，true点击空白处关闭，false点击空白处不关闭*/
    public isPopWin = true

    /**
     * 弹窗已完全展示（子类请重写此函数和主动调用然后以实现自定义逻辑）
     */
    protected onShow(): void {
        if(cc.isValid(this.background) && this.isPopWin){
            this.background.on(cc.Node.EventType.TOUCH_END,()=>{
                PopupManager.getInstance().hideCurrent();
            })
        } 
    }

    /**
     * 弹窗已完全隐藏（子类请重写此函数以实现自定义逻辑）
     * @param force 是否被强制隐藏
     */
    protected onHide(force: boolean = false): void { 
       
    }

    /**
     * 弹窗隐藏后再次展示
     */
    onAgainShow(): void {

    }

    /**
     * 弹窗展示后再次隐藏
     */
    onAgainHide(): void { 
       
    }

    /**
     * 展示弹窗
     * @param options 弹窗选项
     * @param time 动画时长
     */
    public show(popupRequest: PopupRequest,options: any): Promise<void> {
        return new Promise<void>(res => {
            // 储存选项
            this.options = options;
            this.popType = popupRequest.popType || PopType.middle;
            this.isPopWin = popupRequest.isPopWin;
            this.animTime = popupRequest.time
            // 开启节点
            this.node.active = true;
            this.background.active = true;
            this.main.active = true;

            switch (this.popType) {
                case PopType.middle:
                     // 重置节点
                    this.main.scale = 0.5;
                    this.main.opacity = 0;
                    break;
                case PopType.left:
                    this.main.position = cc.v3(-cc.view.getVisibleSize().width/2 - this.main.width/2,0)
                    this.main.opacity = 0;
                    break;
                default:
                    break;
            }

            // 初始化
            this.init(this.options);
            // 更新样式
            this.updateDisplay(this.options);
            this.showAnimation(this.animTime,res);
        });
    }

    /**
     * 弹窗显示动画  子类不能主动调用
     * @param time 时间
     * @param res 回调
     * @returns 
     */
    private showAnimation(time:number,res:Function)
    {
        // 动画时长为 0 时直接展示
        if (time === 0) {
            this.main.opacity = 255;
            this.main.scale = 1;
            // 弹窗已完全展示
            res();
            this.onShow && this.onShow();
            return;
        }
        switch (this.popType) {
            case PopType.middle:
                // 播放弹窗主体动画
                cc.tween(this.main)
                    .parallel(
                        cc.tween().to(time, { scale: 1 }, { easing: 'backOut' }),
                        cc.tween().to(time, { opacity : 255}, { easing: 'backOut'})
                        )
                    .call(() => {
                        // 弹窗已完全展示
                        res();
                        this.onShow && this.onShow();
                    })
                    .start();
                break;
            case PopType.left:
                // 播放弹窗主体动画
                cc.tween(this.main)
                    .parallel(
                        cc.tween().to(time, { position: cc.v3(-cc.view.getVisibleSize().width/2 + this.main.width/2 + Interface.getBangsWidth(),0)}),
                        cc.tween().to(time, { opacity : 255}, { easing: 'backOut'})
                        )
                    .call(() => {
                        // 弹窗已完全展示
                        res();
                        this.onShow && this.onShow();
                    })
                    .start();
                break;
            default:
                break;
        }
    }

    /**
     * 隐藏弹窗
     * @param time 动画时长
     * @param force 强制隐藏
     */
    public hide(time: number = this.animTime, force: boolean = false): any {
        // 拦截点击事件（避免误操作）
        // console.log("测试点 启动选择器 333");
        if(this.node){
            this.node.active = false;
        }
        // 弹窗已完全隐藏
        // console.log("测试点 启动选择器 888");
        this.onHide && this.onHide(force);
        this.finishCallback && this.finishCallback(force);
        // console.log("测试点 启动选择器 999--");
    }

    /**
     * 弹窗退出动画，子类不能主动调用
     * @param time 时间
     * @param res 回调
     * @param blocker 事件拦截组件
     * @param force 强制隐藏
     */
    private closeAnimation(time:number,res:Function,blocker:cc.Node,force: boolean = false,)
    {
        // 播放背景遮罩动画
        switch (this.popType) {
            case PopType.middle:
                // 播放弹窗主体动画
                // console.log("测试点 启动选择器 aaa");
                // cc.tween(this.main)
                //     .parallel(
                //         cc.tween().to(time, { opacity : 0}, { easing: 'backIn' }),
                //         cc.tween().to(time, { scale: 0.5 }, { easing: 'backIn' })
                //         )
                //     .call(() => {
                        // 取消拦截
                        // console.log("测试点 启动选择器 ccc");
                        blocker.active = false;
                        // 关闭节点
                        this.node.active = false;
                        // 弹窗已完全隐藏（动画完毕）
                        // console.log("测试点 启动选择器 ddd");
                        this.onHide && this.onHide(force);
                        // console.log("测试点 启动选择器 eee");
                        res();
                        // console.log("测试点 启动选择器 fff");
                        // 弹窗完成回调（该回调为 PopupManager 专用）
                        // 注意：重写 hide 函数时记得调用该回调
                        this.finishCallback && this.finishCallback(force);
                        // console.log("测试点 启动选择器 ggg");
                    // })
                    // .start();
                break;
            case PopType.left:
                // 播放弹窗主体动画
                // console.log("测试点 启动选择器 bbb");
                cc.tween(this.main)
                    .parallel(
                        cc.tween().to(time, { position: cc.v3(-cc.view.getVisibleSize().width/2 - this.main.width/2,0)}),
                        cc.tween().to(time, { opacity : 0}, { easing: 'backIn' }),
                        )
                    .call(() => {
                        // 取消拦截
                        // console.log("测试点 启动选择器 hhh");
                        blocker.active = false;
                        // 关闭节点
                        this.node.active = false;
                        // 弹窗已完全隐藏（动画完毕）
                        // console.log("测试点 启动选择器 iii");
                        this.onHide && this.onHide(force);
                        // console.log("测试点 启动选择器 kkk");
                        res();
                        // 弹窗完成回调（该回调为 PopupManager 专用）
                        // 注意：重写 hide 函数时记得调用该回调
                        // console.log("测试点 启动选择器 lll");
                        this.finishCallback && this.finishCallback(force);
                        // console.log("测试点 启动选择器 mmm");
                    })
                    .start();
                break;
            default:
                break;
        }
    }

    /**
     * 初始化（子类请重写此函数以实现自定义逻辑）
     */
    init(options: any): void { }

    /**
     * 更新节点内容样式（子类请重写此函数以实现自定义样式）
     * @param options 弹窗选项
     */
    protected updateDisplay(options: any): void { }

    /**
     * 设置弹窗完成回调（该回调为 PopupManager 专用）
     * @param callback 回调
     */
    public setFinishCallback(callback: Function): void {
        this.finishCallback = callback;
    }

    playAudio(){
        // AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.ui_close,true);
    }
}
