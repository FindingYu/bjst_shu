import { WEB_SOCKET_CONFIG } from "../Config/LoginConfig";
import GlobalUserData from "../Data/GlobalUserData";
import { i18nMgr } from "../i18n/i18nMgr";
import HttpRequest from "../NetWork/Http/HttpRequestfish";
import PersistRootManager from "../PersistNode/PersistRootManager";

const {ccclass, property} = cc._decorator;

export interface IProduct{
    /**当地价格 */
    formattedPrice:string,
    /**价格 */
    price:number
    /**id */
    itemId:number,
}

interface IPostData{
    playerId:string,
    receipt:string,
    boundId:string,
    buyType:string,
    buyId:string
}

@ccclass
export default class IAPInterface  {

    /**ios支付 */
    private static _instance: IAPInterface = null!; //单例
    public  initEd:boolean = false;
    private goodInfo:any = null;
    private productinfocall:Function = null
    private productItem:IProduct[] = []

    private postdata:IPostData = {
        playerId:"",
        receipt:"",
        boundId:"",
        buyType:"",
        buyId:""
    }
    

    public static getInstance(): IAPInterface {
        if (this._instance == null) {
            this._instance = new IAPInterface();
            window["IAPInterface"] = this._instance
        }
        return this._instance;
    }

    init(){
        this.initEd = true
        
        let IAP = jsb.fileUtils.getWritablePath() +  "IAP.json"
        if(jsb.fileUtils.isFileExist(IAP)){
            let IAPstr = jsb.fileUtils.getStringFromFile(IAP)
            let productInfo = IAPstr.split("|")
            //console.log("init " + productInfo[0],productInfo[1],productInfo[2],productInfo[3],productInfo[4]);

            if(productInfo.length > 0){
                let urlhead =  `http://${WEB_SOCKET_CONFIG.host}:${WEB_SOCKET_CONFIG.port}/usercenter/applepay`
                this.postdata.playerId = productInfo[0]
                this.postdata.receipt = productInfo[1]
                this.postdata.boundId = productInfo[2]
                this.postdata.buyType = productInfo[3]
                let index = productInfo[4].search(/\d/);
                this.postdata.buyId = productInfo[4].slice(index)

                HttpRequest.HttpPost(urlhead,this.postdata,"json").then(()=>{
                    jsb.fileUtils.removeFile(IAP)
                },(error:any)=>{
                });
            }
        }
    }

    //内购请求（目前测试：1000000000）
    public BuyProduct(goodInfo: any,eventId: string) {
        if(!this.initEd) return

        if(goodInfo){
            this.goodInfo = JSON.parse(goodInfo)
        }else{
            this.goodInfo = {
                buyType:0,
                buyId:0
            }
        }

        // @ts-ignore
        let appVersionName = jsb.reflection.callStaticMethod("JsObjectCBridge", "getAppVersionName");
        if(appVersionName == window.config.iosRxamineVer){
            jsb.reflection.callStaticMethod("IAPInterface", "BuyProduct:andRxamine:", "fish_" + eventId,"yes");
        }else{
            jsb.reflection.callStaticMethod("IAPInterface", "BuyProduct:andRxamine:", "fish_" + eventId,"no");
        }
    }
 
    //内购商品信息请求
    public RequstProductInfo(eventId: string,callBack:Function) {
        if(!this.initEd) return
        console.log("RequstProductInfo " + eventId);

        if(this.productItem.length > 0){
            callBack && callBack(this.productItem)
        }else{
            if(!this.productinfocall){
                this.productinfocall = callBack
                jsb.reflection.callStaticMethod("IAPInterface", "RequstProductInfo:", eventId);
            }
        }
    }
 
    //app升级或者重装后，对已内购信息恢复请求
    public RestoreBuyProduct(eventId: string) {
        if(!this.initEd) return
        console.log("RestoreBuyProduct " + eventId);
        jsb.reflection.callStaticMethod("IAPInterface", "RestoreBuyProduct:", eventId);
    }
 
    //内购成功xcode回掉
    public BuyProcuctSucessCallBack(receipt: string) {
        let IAPStr = window["net_ctr"].getPlayId() + "|" + receipt + "|" + this.goodInfo.buyType + "|" + this.goodInfo.buyId 
        let productInfo = IAPStr.split("|")
        // console.log("BuyProcuctSucessCallBack " + productInfo[0],productInfo[1],productInfo[2],productInfo[3],productInfo[4]);

        if(productInfo.length > 0){
            let urlhead =  `http://${WEB_SOCKET_CONFIG.host}:${WEB_SOCKET_CONFIG.port}/usercenter/applepay`
            this.postdata.playerId = productInfo[0]
            this.postdata.receipt = productInfo[1]
            this.postdata.boundId = productInfo[2]
            this.postdata.buyType = productInfo[3]
            let index = productInfo[4].search(/\d/);
            this.postdata.buyId = productInfo[4].slice(index)

            HttpRequest.HttpPost(urlhead,this.postdata,"json").then(()=>{
                PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_paymentsuc"));
                let IAP = jsb.fileUtils.getWritablePath() +  "IAP.json"
                if(jsb.fileUtils.isFileExist(IAP)){
                    jsb.fileUtils.removeFile(IAP)
                }
            },(error:any)=>{
                jsb.fileUtils.writeStringToFile(IAPStr,jsb.fileUtils.getWritablePath() + "IAP.json");
            });
        }
    }
 
    //内购失败xcode回掉
    public BuyProcuctFailedCallBack(eventId: string) {
        console.log("BuyProcuctFailedCallBack " + eventId);
        PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_payfail"));
    }

    //内购取消xcode回调
    public BuyProcuctCancleCallBack(eventId: string) {
        console.log("BuyProcuctCancleCallBack " + eventId);
        PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_payfail"));
    }
 
    //商品信息xcode回掉
    public ShowProductList(productInfo: string) {
        console.log("ShowProductList " + productInfo);

        let productInfos = productInfo.split("|")
        for (let i = 0; i < productInfos.length; i++) {
            if (productInfos[i]) {
                let _productInfos = productInfos[i].split(";")
                if(_productInfos.length == 3){
                    let rproductItem = {} as IProduct
                    rproductItem.formattedPrice = _productInfos[0]
                    rproductItem.itemId =  Number(_productInfos[1].split("_")[1])
                    rproductItem.price = Number(_productInfos[2])
                    this.productItem.push(rproductItem)
                }
            }
        }

        this.productItem.sort(function (value1:any, value2:any) {
            return value1.price - value2.price;
        })

        this.productinfocall && this.productinfocall(this.productItem)
    }
 
    //对已购买的商品进行恢复xcode回掉
    public RestoreBuyProductSucessCallBack(eventId: string) {
        console.log("RestoreBuyProductSucessCallBack " + eventId);
        if (eventId=="1000000000") {
            //恢复已购买的商品
        }
    }
}