
const { ccclass } = cc._decorator;

@ccclass('LoginProxy')
export class LoginProxy {

    //单例为了 获取缓存的服务器数据
    private static _instance: LoginProxy = null!;

    /**第一次登录 */
    relogin:boolean = false;

    public static getInstance(): LoginProxy {
        if (this._instance == null) {
            this._instance = new LoginProxy();
        }
        return this._instance;
    }

    constructor(){
        this.registListener();
    }

    registListener() {

    }

    /**返回登录界面 */
    async backLoginScene() {

    }

    async loingRecivedMsg (cmd: number, data: any) {

    }

    // 登录请求
    loginRequest(data:any) {

    }

    /**注销登录 */
    loginOut(){

    }
}