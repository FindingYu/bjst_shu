import GlobalCsvData, { ERoomType } from "../../../Data/GlobalCsvDatafish";
import { SqlUtil_Key } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { SqlUtil } from "../../../Utils/Encrypt/SqlUtil";

const { ccclass, property } = cc._decorator;

export interface ILockSelelct{
    /**选中的鱼类型 */
    fishType:number[],
    /**选择的鱼 */
    fishLockId:number[],
    /**是否选中子弹数量 */
    isBulletNum:boolean,
    /**是否选中中大奖时停止 */
    isBigReward:boolean,
    /**子弹数量 */
    bulletNum:number,
    /** 发射子弹数 */
    shootbulletNum?:number,
    /**中大奖数量 */
    bigReward:number,
    /**中大奖数量 */
    bigRewardNum?:number,
    /**选择的模式 1-锁定 2-定向 */
    modelType:number,
    /**是否开启 */
    isOpen:boolean,
    isLockOpen:boolean,
    /**是否从内存读取 */
    isGet:boolean,
    /**开启狂暴 */
    isFrenzy:boolean,
    /**自动方向 */
    autoPos?:cc.Vec3,
}

@ccclass()
export default class GameData {
    public static gmSummonFishId: string = "";          //GM工具召唤鱼id

    /**鸿福巨奖进度 */
    public static greatProgress:number = 0;
    /**是不是大乱斗 */
    private static isBigFight: boolean = false;
    /**是不是真金 */
    private static isGoldRoom: boolean = false;
    /**是不是钻石福卡*/
    private static isDiamondsRoom: boolean = false;
    /**幕布揭开 */
    public static isShowGame: boolean = false;
    /**是不是经典场*/
    private static isClassicRoom: boolean = false;
    /**升炮的当前炮数*/
    private static curBullet:number = 0;
    /**升炮的当前炮id*/
    private static curBulletId:number = -1;
    /**引导导致禁止开炮*/
    private static guideLimitHit:number[] = [];
    /**機台台號(1~300)*/
    static machineNo:number = 0;

    
    
    private static lockSelectInfo:ILockSelelct = {
        fishType:[],
        fishLockId:[],
        isBulletNum:false,
        isBigReward:false,
        bulletNum:10,
        shootbulletNum:0,
        bigReward:10,
        modelType:1,
        isGet:false,
        isOpen:false,
        isFrenzy:false,
        bigRewardNum:0
    }

    private static _coinRate: number = 1;
    public static get coinRate(): number {
        return GameData._coinRate;
    }

    public static initData() {
        this.setGmSummonFishId("");
        this.initCurBullet();
        this.guideLimitHit.length = 0;
    }

    public static initCurBullet(){
        if(GameData.curBullet == 0){
            var _per = window["config_ctr"].getFishRoomMsg().cannon.split(";")[0];
            this.setCurBullet(_per);
        }
    }

    public static setGmSummonFishId(id:any){
        this.gmSummonFishId = id
    }

    public static getGmSummonFishId(){
        return this.gmSummonFishId
    }

    public static setIsBigFight(roomId:number){
        this.setIsGoldRoom(roomId);
        this.setIsDiamondsRoom(roomId);
        this.setIsClassicRoom(roomId);
        if(roomId == -1){
            this.setCurBullet(0);
        }
        this.getLockSelectInfo();
        this.lockSelectInfo.isGet = true;
        this.lockSelectInfo.isOpen = false;
        this.lockSelectInfo.isFrenzy = false;
        this.lockSelectInfo.shootbulletNum = 0;
        this.lockSelectInfo.bigRewardNum = 0;
        this.lockSelectInfo.autoPos = null;
    }

    public static getIsBigFight():boolean{
        return this.isBigFight
    }

    public static setIsGoldRoom(roomId:number){
        this.isGoldRoom = window["config_ctr"].getFishRoomMsgById(roomId)?.roomType == ERoomType.GOLD;
    }
    /**是不是红包场 */
    public static getIsGoldRoom():boolean{
        return this.isGoldRoom
    }

    public static setIsDiamondsRoom(roomId:number){
        this.isDiamondsRoom = window["config_ctr"].getFishRoomMsgById(roomId)?.roomType == ERoomType.DIAMONDS;
    }

    /**是不是赏金场 */
    public static getIsDiamondsRoom():boolean{
        return this.isDiamondsRoom
    }

    public static setIsClassicRoom(roomId:number){
        this.isClassicRoom = window["config_ctr"].getFishRoomMsgById(roomId)?.roomType == ERoomType.CLASSIC || window["config_ctr"].getFishRoomMsgById(roomId)?.roomType == ERoomType.RICH;
    }

    public static getIsClassicRoom():boolean{
        return this.isClassicRoom
    }

    public static setCurBullet(curBullet:number){
        this.curBullet = curBullet;
    }

    public static getCurBullet():number{
        if(this.curBullet == 0){
            GameData.initCurBullet();
        }
        return this.curBullet
    }

    public static setCurBulletId(curBulletId:number){
        this.curBulletId = curBulletId;
    }

    public static getCurBulletId():number{
        return this.curBulletId
    }

    public static setGuideLimitHit(guideId:number){
        this.guideLimitHit.push(guideId);
    }

    public static getGuideLimitHit():number[]{
        return this.guideLimitHit
    }

    public static delGuideLimitHit(guideId:number){
        for (let index = 0; index < this.guideLimitHit.length; index++) {
            const element = this.guideLimitHit[index];
            if(element == guideId){
                this.guideLimitHit.splice(index,1);
            }
        }
    }

    public static setLockSelectInfo(lockSelectInfo:any){
        this.lockSelectInfo = lockSelectInfo;
        // SqlUtil.set(SqlUtil_Key.GAME_LOCK_SELECT,lockSelectInfo) 
        window["Util"].saveDate("lockSelectInfo", JSON.stringify(lockSelectInfo));
    }
    public static initLockSelectInfo(){
        // console.log("测试点 初始化锁定信息 111");
        let _msg = window["Util"].getDate("lockSelectInfo");
        if(_msg){
            _msg = JSON.parse(_msg);
            this.lockSelectInfo = _msg;
            // console.log("测试点 初始化锁定信息 222 ", _msg);
            return _msg;
        }
    }
    public static clearLockData(){
        window["Util"].clearDate("lockSelectInfo");
    }
    public static getLockSelectInfo():ILockSelelct{
        // if(!this.lockSelectInfo.isGet){
        //     let info = SqlUtil.get(SqlUtil_Key.GAME_LOCK_SELECT,null);
        //     if(info){
        //         this.lockSelectInfo = info;
        //     }else{

        //     }
        // }
        
        return this.lockSelectInfo
    }

    public static subBulletNum(){
        let lockSelect = this.getLockSelectInfo();
        if(lockSelect.isOpen && lockSelect.isBulletNum){
            // console.log("测试点 isOpen 777 ");
            lockSelect.shootbulletNum--;
        }
    }

    public static getCoinRateByNum(num:number,toFixedNum:number = 2){
        return Number((Number(num) / 100).toFixed(toFixedNum));
    }
}
