
import AppPlatform from "./AppPlatform";

import { IProduct } from "../SDK/IAPInterface";


const {ccclass, property} = cc._decorator;

declare global {
    interface Window { GOOGLELOGIN_CALLBACK: any }   // 谷歌登录回调接口
    interface Window { GOOGLECHECKLOGIN_CALLBACK: any }   // 谷歌登录回调接口
    interface Window { GOOGLGETITEM_CALLBACK: any }   // 谷歌获取商品接口
    interface Window { GOOGLGNUYGOODS_CALLBACK: any }   // 谷歌购买商品接口

    interface Window { FBLOGIN_CALLBACK: any }   // FB登录回调接口
    interface Window { FBCHECKLOGIN_CALLBACK: any }   // FB登录回调接口
    interface Window { FBSHARE_CALLBACK: any }   // FB分享回调接口
}

const ApiClass = "org/cocos2dx/javascript/extension/ExtensionApi";

export const AdjustKey = {
    /**注册 */
    Al2atkv : "l2atkv",
    /**次留 */
    Aytop4p : "ytop4p",
    /**三留 */
    A261fea : "261fea",
    /**七留 */
    Afk3dr8 : "fk3dr8",
    /**充值次数 */
    A8zgm57 : "8zgm57",
    /**充值人数 */
    Amchhhx : "mchhhx",
    /**充值1元次数 */
    A6l8glb : "6l8glb",
    /**充值3元次数 */
    A3nhhfy : "3nhhfy",
    /**充值6元次数 */
    Ab0g5gf : "b0g5gf",
    /**充值30元次数 */
    A74buiw : "74buiw",
    /**玩10分钟游戏 */
    Abw153l : "bw153l",
    /**玩30分钟游戏 */
    Aswk1ge : "swk1ge",
    /**玩1小时游戏 */
    Az7g89a : "z7g89a",
    /**玩3小时游戏 */
    A4ppkk9 : "4ppkk9",
    /**福卡抽取_人数 */
    At1vecf : "t1vecf",
    /**福卡抽取3次_人数 */
    Acxdvy6 : "cxdvy6",
    /**福卡抽取5次_人数 */
    As0k7rl : "s0k7rl",
    /**福卡抽取10次_人数 */
    Avxgwt6 : "vxgwt6",
    /**大乱斗人数 */
    Aey44b5 : "ey44b5",
    /**巨龟场人数 */
    A4q3ge0 : "4q3ge0",
    /**章鱼场人数 */
    Arex7c0 : "rex7c0",
    /**人鱼场人数 */
    Azav1k5 : "zav1k5",
    /**白虎场人数 */
    A7gsdt2 : "7gsdt2",
    /**德州场_人数 */
    Awr0pgs : "wr0pgs",
    /**德州1局_人数 */
    A808nn7 : "808nn7",
    /**德州3局_人数 */
    Ahy1uqf : "hy1uqf",
    /**德州5局_人数 */
    Awfxfmh : "wfxfmh",
    /**德州10局_人数 */
    A93xen1 : "93xen1",
    /**任务完成1__人数 */
    Aemvz12 : "emvz12",
    /**任务完成5_人数 */
    Arag1y3 : "rag1y3",
    /**任务完成10_人数 */
    A2t94ec : "2t94ec",
    /**任务完成15_人数 */
    Adn3440 : "dn3440",
    /**收入 */
    Amf79c6 : "mf79c6",
}

@ccclass
export default class XYPlatform extends AppPlatform {
    private productItem:IProduct[] = []
    private attribute:string = ""
    
    init(resolve:any,rejcet:any){

    }

    initIpcfg(resolve:any,rejcet:any){

    }

    // ********************************* up **************************
    //自动登录
    autoLogin():any {

    }

    /**游客登陆 */
    louristLogin() {

    }

    /** 手机登录 */
    phoneLogin(urlParam?:any) {

    }

    /**facebook登录 */
    FbLogin(handler:any){

    }

    /**绑定FB */
    bindingFb(handler:any){

    }

    /**fb分享 */
    fbShare(option:any,handler:any){

    }

    /**googlebook登录 */
    GoogleLogin(handler:any){

    }

    /**注销登录 */
    logout() {

    }

    /**
     * 谷歌评价
     */
    showEvaluate () {
 
    }

    getItem(callBack:Function) {
 
    }

    buyItem(itemId:any,cporderid:any,callBack:Function) {

    }

    /**查找商品价格对应各个国家汇率价格 */
    convertPrize(price: any,callBack?:Function){
   
    }

    adjustEvent(event:string){

    }

    adjustRevenueEvent(event:string,num:number){
       
    }
}