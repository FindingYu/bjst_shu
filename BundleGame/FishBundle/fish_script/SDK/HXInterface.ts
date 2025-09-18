import { md5 } from "../Utils/Encrypt/Md5";
import UrlParseUtil from "../Utils/UrlParseUtil";
const {ccclass, property} = cc._decorator;


@ccclass
export default class HXInterface  {

    /**尚游对接 */
    private static _instance: HXInterface = null!; //单例

    private initGameCallback:Function = null;
    public  initEd:boolean = false;
    public  payparam:string = ""
    // @ts-ignore
    gp = window.gp
    msgChannel = this.gp?.msgChannel;
    appid = "50020"
    key = "XXxgEWAWmc8wJgL0"

    public static getInstance(): HXInterface {
        if (this._instance == null) {
            this._instance = new HXInterface();
        }
        return this._instance;
    }

    /**初始化单例  注册回调 */
    constructor(){
        if(this.msgChannel){
            this.msgChannel.setRecvCallback((cmd:any,param1:any,param2:any) =>{
                console.log("java cmd:"+cmd);
                if(cmd == "initGameParams"){  //初始化获取玩家信息
                    try {
                        /**{"uid":1013437679,"chn":"10007","nickname":"Gddz51273065" ,"headurl":htt p://ddzfs.hxddz.syyx.com/files/head/679/1013437679.jpg,"payparam":""} */
                        let param = JSON.parse(decodeURIComponent(param1));
                          console.log("param: ", param);
                        if(param.payparam){
                            this.payparam = param.payparam;
                        }
    
                        let params = new Object();
                        params["uid"] = param["uid"].toString()
                        params["nickname"] = param["nickname"]
                        params["headurl"] = param["headurl"]
                        this.initGameCallback && this.initGameCallback(params)
                    } catch (error) {
                        console.log("initGameParams params error...");
                    }
                }
            })
        }
    }

    /**初始化 appid 在登录成功时候调用*/
    initAppid(){
        if(!this.initEd) return //尚游渠道

        this.gp.initAppId(this.appid)
        this.report(1,"")
    }

    /**初始化 获取账号信息  游戏启动时候调用*/
    initGame(callback:Function,mode:number = 0){
        this.initEd = true
        this.initGameCallback = callback
        
        let webparams:any = UrlParseUtil.getRequest();
        if(webparams["platform"]){
            //测试
            let param = JSON.parse(decodeURIComponent("%7B%22uid%22%3A13420268%2C%22nickname%22%3A%22%E6%89%93%E5%9C%B0%E4%B8%BB%22%2C%22headurl%22%3A%22https%3A%5C%2F%5C%2Fddzfshxddz.syyx.com%5C%2Ffiles%5C%2Fhead%5C%2F268%5C%2F13420268.jpg%22%2C%22payparam%22%3A%22%7B%5C%22ad_code%5C%22%3A%5C%220%5C%22%2C%5C%22ad_id%5C%22%3A%5C%220%5C%22%2C%5C%22ddz_third_account%5C%22%3A%5C%22149876940%5C%22%2C%5C%22pk_id%5C%22%3A%5C%2202%5C%22%2C%5C%22role_id%5C%22%3A%5C%2213420268%5C%22%2C%5C%22s_id%5C%22%3A%5C%221%5C%22%2C%5C%22sign%5C%22%3A%5C%228131792c7043ff47bf43260be8981a0e%5C%22%2C%5C%22user_type%5C%22%3A%5C%221%5C%22%2C%5C%22ver%5C%22%3A%5C%221005%5C%22%7D%5Cn%22%2C%22sex%22%3A1%7D"));
            console.log("param: ", param);
            if(param.payparam){
                this.payparam = param.payparam;
            }

            let params = new Object();
            if(webparams["uid"]){
                params["uid"] = webparams["uid"]
                params["nickname"] = webparams["nickname"]
                params["headurl"] = webparams["headurl"]
            }else{
                params["uid"] = param["uid"].toString()
                params["nickname"] = param["nickname"]
                params["headurl"] = param["headurl"]
            }
            this.initGameCallback && this.initGameCallback(params)
        }else{
            //正式
            let data = {"libVer":this.gp.version,"mode":mode,"cpver":100};
            this.msgChannel.send2("init",encodeURI(this.gp.objToJson(data)),"");
        }
    }

    /**支付接口 */
    pay(payData:any){
        if(!this.initEd) return //尚游渠道
       
        let payParams = JSON.parse(payData)
        let data = {"mainpaytype":payParams.mainpaytype,"orderid":payParams.orderid,"goodsdes":payParams.goodsdes,"price":payParams.price,"extra":payParams.extra};
        this.msgChannel.send2("pay",encodeURI(this.gp.objToJson(data)),"");
    }

    /**退出游戏 */
    exitGame(){
        if(!this.initEd) return //尚游渠道

        this.msgChannel.send2("closeGame","","");
        this.report(2,"")
    }

    /** 游戏数据上报 */
    reportData(type:any,progress:any){
        if(!this.initEd) return //尚游渠道
        
        let payparam = JSON.parse(this.payparam)
        let params = new Object();
        params["type"] = type.toString()
        params["progress"] = progress.toString()
        params["sign"] = md5(`app_id=${this.appid}&role_id=${payparam["role_id"]}&type=${type}&progress=${progress}&key=${this.key}`).toLowerCase()

        this.report(3,encodeURI(this.gp.objToJson(params))) 
    }

    /**上报 
     * actionid==3 时 Actionparam 说的 json 字符串格式说明
    */
    report(actionid:number,actionparam:string){
        if(!this.initEd) return //尚游渠道
        
        this.gp.report(this.appid,actionid,actionparam,this.payparam)
    }
}