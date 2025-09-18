import GlobalUserData from "../Data/GlobalUserData";
import { i18nMgr } from "../i18n/i18nMgr";
import PersistRootManager from "../PersistNode/PersistRootManager";

const {ccclass, property} = cc._decorator;


@ccclass
export default class LXInterface  {

    /**乐信对接 */
    private static _instance: LXInterface = null!; //单例

    /**乐信SDK */
    private _ORANGESDK: any = null!; //单例
    public get ORANGESDK(): any {
        if(!this._ORANGESDK){
            // @ts-ignore
            this._ORANGESDK = new ORANGESDK({});
        }

        return this._ORANGESDK;
    }

    private loginCB:Function = null;

    public static getInstance(): LXInterface {
        if (this._instance == null) {
            this._instance = new LXInterface();
        }
        return this._instance;
    }


    /**初始化单例  注册回调 */
    constructor(){
        this.ORANGESDK.loginCallback = (data)=>{
            // data = {state: '1',info:{}} 
            // state=> 1:成功，2，失败
            // info => 返回的基础信息
            // 登录回调逻辑

            // appid: "2294"
            // id: "3QKOJ5369KKM"
            // openId: "3QKOJ5369KKM"
            // real_name_verified: undefined
            // token: "4b54c93b44d6fa9c540b44d8dd0d3e58"
            // username: "3QKOJ5369KKM"
            if(Number(data.state) == 1){
                let _data = {
                    uid:data.info.openId,
                    nickname:"",
                }
                if(this.loginCB){
                    this.loginCB(_data);
                }
            }else{
                this.initGame();
            }
        }
        this.ORANGESDK.payCallback = (data)=>{
            // 完成支付的回调数据
            // data = {state: 1,info: {orderID:'T1618217716501586011'}} 
            // state=> 1：成功，2，失败
            // info => {orderID:'T1618217716501586011'}

            if(Number(data.state) != 1){
                PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_paytips"));
            }
        }
    }

    /**初始化 appid 在登录成功时候调用*/
    initAppid(){
    }

    /**初始化 获取账号信息  游戏启动时候调用*/
    initGame(cb?:Function){
        if(cb){
            this.loginCB = cb;
        }
        this.ORANGESDK.userLogin()
    }

    /**支付接口 */
    pay(payData:any){
        let payParams = JSON.parse(payData)
        let data = {
            /**区服 Id */
            serverID: '0', 
            /**区服名字 */
            serverNAME: '0',
            /**角色 id */
            roleID: window["net_ctr"].getPlayId(),
            /**角色名字 */
            roleNAME: window["gameData_ctr"].getPlayerInfo().nickName,
            /**商品 id */
            productID: payParams.productID,
            /**商品名字 */
            productNAME: payParams.productNAME,
            /**商品金额 */
            amount: payParams.amount,
            /**游戏订单id */
            cporderID:payParams.cporderID,
            /**拓展参数 */
            extension: payParams.cporderID
           }
        this.ORANGESDK.createOrder(data)
    }

    /**退出游戏 */
    exitGame(){

    }
}