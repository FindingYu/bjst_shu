import { PlayerInfo } from "../Base/BaseStruct";
import { i18nMgr } from "../i18n/i18nMgr";
import PersistRootManager from "../PersistNode/PersistRootManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TCYInterface {

    /**同城游对接 */
    private static _instance: TCYInterface = null!; //单例
    public  initEd:boolean = false;
    // @ts-ignore
    TCYSDK = window.TCYSDK
    appid = "7000597"

    public static getInstance(): TCYInterface {
        if (this._instance == null) {
            this._instance = new TCYInterface();
        }
        return this._instance;
    }

    initGame(callback:Function){
        this.initEd = true

        callback && callback()
    }

    /**在登录成功时候调用*/
    login(){
        if(!this.initEd) return

        this.TCYSDK.start("TCYSDK_LOGIN",{"AppId":this.appid,"ServerId":1});
    }

    /**玩家属性发生修改 */
    synInfo(info:PlayerInfo){
        if(!this.initEd) return

        this.TCYSDK.start("TCYSDK_PUT_ROLE",{
            "AppId":this.appid,
            "ServerId":1,
            "RoleName":info.nickname,
            "GameLevel":info.level,
            "CreateTime":info.createTime
        });
    }

    /**支付 */
    pay(payData:any){
        if(!this.initEd) return

        this.TCYSDK.start("TCYSDK_PAY",JSON.parse(payData),(type:any,data:any) =>{
            if(type === "TCYSDK_PAY_ERROR"){
                //可根据不同返回结果做相应操作
                PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_payfail"))
            }
        });
    }
}
