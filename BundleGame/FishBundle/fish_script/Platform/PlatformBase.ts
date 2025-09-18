// import { NetConnectOptions } from "../NetWork/Socket/NetComponent";
import PersistRootManager from "../PersistNode/PersistRootManager";

const { ccclass, property } = cc._decorator;

@ccclass("PlatformBase")
export default class PlatformBase {
    /**上次登录类型 */
    protected loginType:number = 0;
    protected bangdingState:boolean = false;
    // protected option:NetConnectOptions = null; //服务器配置
    protected loginToken:string = "";
    protected wxLoginHander:any = null; //微信登录回调
    protected louristLoginAccount:string = null
    protected fbLoginHander:any = null; //facebook登录回调
    protected gLoginHander:any = null; //googlebook登录回调
    protected deLoginHander:any = null; //device登录回调
    protected deviceId:string = "";
    protected deviceName:string = "";
    public currencySymbol:string = ""; //货币符号
    public currencyExchangeRate:number = 0; //货币汇率
    public AdjustAdid:string = "" //获取设备标识符
    public get in_json():any {
        return ""
    };

    public init?(resolve:any,rejcet:any): void; //初始化
    public initIpcfg?(resolve:any,rejcet:any): void; //初始化ip
    
    public louristLogin?(handler?:any): void; //游客登录
    public WxLogin?(handler?:any): void; //微信登录
    public FbLogin?(handler?:any): void; //facebook登录
    public GoogleLogin?(handler?:any): void; //googlebook登录
    public phoneLogin?(urlParam?:any): void; //手机登录
    
    public autoLogin?():Promise<any>; //自动登录

    public logout?():void; //注销

    public bindingWX?(): void; //绑定微信
    public synWX?(callBack:Function):void; //同步微信

    public WxBuyGoods?(option:any): void; //微信支付
    public MiniBuyGoods?(option?:any): void; //小程序支付

    public WxShare?(option:any,handler:any): void; //微信分享

    public clipboard?(handler:any, code:any): void; //复制剪切板
    public openShock?(handler:any): void; //手机震动
    public changeHSP?(handler:any, hsp:any): void;//切换横竖屏
    public openPhoto?(handler:any, uid:any, bl:any): void;//打开相册
    public openCamera?(handler:any, uid:any, bl:any): void;//打开相机
    public getDeviceId?(): string;  //获取设备id

    public getItem?(callBack:Function): any;  //获取物品信息
    public buyItem?(itemId:any,cporderid:any,callBack:Function): void;  //购买物品
    public showEvaluate?(): any;  //谷歌评价
    public bindingFb?(handler:any): void; //绑定fb
    public fbShare?(option:any,handler:any): void; //fb分享
    public adjustEvent?(event:string): void;
    public adjustRevenueEvent?(event:string,num:number): void;

    public convertPrize?(price: any,callBack?:Function): void
    /**多app分享 */
    public shareText?(text:string,packageName?:string): void
    /**复制剪切板 */
    public getClipboard?(): string{
        return "";
    }
    /**获取手机通知权限 */
    public getIsPermissionOpen?():boolean{
        return null;
    }
    /**打开手机通知权限 */
    public openNotice?():void{
    }
    /**打开手机自启动权限 */
    public autoLaunch?():void{
    }
    
    getAdjustAdid(){
        return this.AdjustAdid;
    }
}