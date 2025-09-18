const {ccclass, property} = cc._decorator;

/**全局数据中心 */
@ccclass
export default class GlobalDataCenter {
    private static _instance: GlobalDataCenter = null!; //单例
    private cacheDataMap:{ [key: string]: any } = {}; //保存数据

    public static getInstance(): GlobalDataCenter {
        if (this._instance == null) {
            this._instance = new GlobalDataCenter();
        }
        return this._instance;
    }

    constructor(){
        this.cacheDataMap = {}
    }

    /**
     * 保存数据
     * @param key 
     * @param data 
     */
    cacheData(key:string,data:any){
        this.cacheDataMap[key] = data
    }

    /**
     * 
     * @param key 获取数据
     * @returns 
     */
    getDataByKey(key:string){
        return this.cacheDataMap[key]
    }

    /**
     * 清理某个数据
     * @param key 
     */
    clearDataByKey(key:string){
        if (this.cacheDataMap[key]) {
            delete this.cacheDataMap[key];
        }
    }

    /**
     * 清理所有数据
     */
    clearAllData(){
        this.cacheDataMap = {};
    }
}
