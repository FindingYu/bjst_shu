import Player from "../Core/Player/Player"
import { IAttackFish } from "../Core/Wing/SkillWingMgr";

//方向x轴负方向为0，正方向为1  向上 2   向下 3
export enum Dir_Battery {
    DIR_0 = 0,
    DIR_1,
    DIR_2,
    DIR_3
}

export interface ShootInfo {
    shootPos: cc.Vec3,     //炮台位置
    slope: number,      //子弹路径斜率
    direction: Dir_Battery,         //方向x轴负方向为0，正方向为1  向上 2   向下 3
    bulletLevel: number,            //子弹等级
    chips: number,                   //下注筹码 子弹价值
    userId: number,         //userID
    bulletId: number,       //子弹ID
    isRobot: boolean | false,       //是否为机器人
    fishId?: number | 0,       //锁定鱼的ID
    lockFishId?: number | 0,
    lockFish?: any,
    scale?:number | 1,
    paokouPos?:cc.Vec3[]
}

export interface FireInfo {
    firePos?: cc.Vec3;
    direction?: Dir_Battery;
    degree?: number;
    batteryPosId?: number;
    slope?: number;
    lockFishId?: number;
    lockFish?: any;
    bulletId?: number;
    fishId?: number;
}

export interface FLightLine {
    //飞行轨迹的斜率
    k: number | 0,
    //飞行轨迹常量
    b: number | 0,
    //飞行横坐标
    x: number | 0,
    y: number | 0,
    //出发时方向
    //0  x负;
    //1  x正
    //2  发射方向垂直y正
    //3  发射方向垂直y负
    direction: Dir_Battery | Dir_Battery.DIR_0,
    //偏转角度
    degree: number | 0,
    //发射的速度
    speed: number | 26.6,
    //X轴和Y轴增量
    x_add: number | 0,
    y_add: number | 0,
}

export interface ILockData {
    lockedFishOrdinal: number | 0,   //被锁鱼的编号
    lockedFishType: number | 0       //被锁鱼的类型
    lockPay: number | 0,
}

export interface IFishInfo {
    type: number,
    pathId: number,
    id: number,
    birthTime: number,
    frozen_st: number,
    history_frozen: number,
    eclipse: number | 0,
    foodId?: number,
    route?: string | "",
    deadTime?: number | 0,
    immediately?: boolean | false,
    callback?: Function,
    gameItem: FishGameItem,
    guidance: boolean,
    /**鱼的倍率 */
    ratio: number,
}   

//鱼的游戏道具信息
export interface FishGameItem {
    totalBlood: number,
    curBlood: number,
    totalTime: number,
    fishInfo: IFishInfo,
    /**道具Id */
    itemId:number;
}

//路径接口
export interface IFishPath {
    pathId: number,
    pathArray: IFishPathObject[],
    distance?: number,
}

//单段路径接口
export interface IFishPathObject {
    pointArray: cc.Vec3[], //坐标
    animtion_speed: number, //动画速度
    animation_name: string,  //动画名称
    type?: number,  //曲线类型
    speed?: number, //曲线速度
    time?:number, //曲线时间
}

export interface IBullet {
    //子弹发射,
    shoot(info: ShootInfo,isWeapon: boolean): void,
    updateFrame(): void,
    onCollisionEnter(ohther: any): void
}

//路径解析接口
export interface IFishPointPath {
    pathAllPoints: cc.Vec3[],
    animSpeedArray: any[]
}

export interface IFish {
    //击中效果
    playHitAmin(action?: boolean): void,
    //每帧更新鱼函数
    updateFish(dt?: number): void,
    //设置鱼冰冻
    setFishFrozen(dt?: number): void,
}

export interface IMap {
    mapId: number,                           // 地图Id
    duration: number,                        // 持续时间
    removeFish: boolean,                      // 是否赶走上一场的鱼
    preWarning: boolean,                     // 是否提前预警
    preWarningTime: number,               // 提前预警时间
    disableFrozenTime: number,              // 切换场景前多少秒冰冻技能不能使用
    stageFishId: number,                   // 播放Boss出场特效的鱼Id
    createTime: number,                    // 地图创建时间                    
}

export interface IKillFish {
    /**击杀者 */
    player: Player, 
    /**鱼id */
    fishId: number, 
    /**鱼唯一id */
    fishGameId: number,
    /**源位置 */
    srcPos: cc.Vec3,  
    /**目标位置 */
    destPos: cc.Vec3,
    /**鱼金币 */
    bonus: number,  
    /**洪福巨奖抽成 */
    great: number,
    /**武器类型 */
    weaponType: number,
    /**暴击倍率 */
    multi: number,
    /**类型 0-鱼 1-玩家 */
    type: number,
    /**子弹倍率 */
    betNum: number,
}

/**加载状态 */
export enum EState {
    LOADING,
    COMPLET,
    WAIT,
}

export interface IBatteryInfo {
    /**炮台名字 */
    name: string,
    /**炮台id */
    id: number,
    /**剩余天数 */
    remainingDate?: number,
    /**是否拥有 */
    have: boolean,
}

/**炮台加载状态 */
export enum EBatteryState {
    /**空 */
    NONE = 0,
    /**初始化阶段,没有炮 */
    INIT = 1,
    /**准备中,不可以发射 */
    READYING = 2,
    /**开始阶段,可以发射了 */
    READY = 3,
    /**已经发射了 */
    RUNNING = 4,
    /**结束阶段 */
    OVER = 5,
}

export interface IBattery {
    state:EBatteryState,
    hide():Promise<any>, //切换炮台 动作隐藏
    show():Promise<any>, //切换炮台 动作显示
    quickHide():void,    //切换炮台 立即隐藏
    quickShow():void,    //切换炮台 立即显示
}

export interface IFishSkillFishInfo {
    /**玩家id */
    playerId?:number
    /**鱼唯一id */
    id:number,
    /**鱼的Id */
    fishId:number,
    /**当前攻击次数 */
    curAttackNum: number,
    /**总攻击次数 */
    totalAttackNum:number,
    /**攻击角度 */
    angle:number,
    /**更新时间 */
    updateTime:number,
    /**状态 */
    state:number,
    /**倍率 */
    ratio:number[],
    /**鱼的信息 */
    fishInfo:any,
    /**区域列表 */
    regionArray:string,
    /**增加时长*/
    addTime:number,
    /**奖励倍数 */
    power:number,
    /**死亡时间 */
    deadTime:number,
    /**区域次数 */
    regionNum:number[],
    /**累计金币 */
    totalGold:number,
    /**子弹倍数 */
    betNum:number,

}

export interface IWingSkillInfo {
    /**玩家id */
    playerId?:number
    /**翅膀Id */
    wingId:number,
    /**当前攻击次数 */
    curAttackNum: number,
    /**总攻击次数 */
    totalAttackNum:number,
    /**更新时间 */
    updateTime:number,
    /**开始时间 */
    beginTime:number,
    /**区域列表 */
    regionArray:string,
    /**累计金币 */
    totalGold:number,
    /**可攻击鱼id */
    fishIds:number[],
    /**区域次数 */
    regionNum:number[],
}

export interface IFishSkillFishOver {
    /**玩家Id */
    playerId                 : 1,
    /**技能鱼唯一Id */           
    skillFishId              : 2,
    /**技能鱼总金额 */
    totalGold                : 3,
    /**保底奖励金额 */
    rewardGold               : 4,
    /**实际总金额 */
    realGold                 : 5,
    /**子弹倍率 */
    betNum:number,
}

export interface IFishDeadNotice {
    /**鱼的金额信息 */    
    bonusInfo               : { id : number , 
                                bonus : number,
                                items : any, 
                                great : number,
                                /**鱼倍率 */
                                multi:number,
                                /**类型 0-鱼 1-玩家 */
                                type:number ,
                                ratio:number,
                                /**子弹倍率 */
                                betNum:number,
                            }[],
    /**武器类型 0-普通子弹 */           
    weaponType              : number,
    /**技能鱼总金额 */
    skillFish               : IFishSkillFishInfo[],
    /**攻击次数 */
    attackNum               : number,
    /**玩家ID */
    playerId                : number,
}

export interface ICoinList{
    /**金币动画 */
    coinAnim:string,
    /**文字字体 */
    coinName:string,
    /**动画类型 */
    type:number,
}

export interface ICoinMoney{
    /**金币数 */
    money:number;
    /**金币是否有效 */
    isValid:boolean;
}

export interface ITaskData{
    /**任务id */
    id:number;
    /**已完成数量 */
    completeNum:number;
    /**完成状态 0-未完成 1-已完成 2-已领取 3-已结束 4-锁定 */
    state:number;
    /**动作已完成数量 */
    completeActionNum?:number;
    /**任务类型 */
    type?:number
}

export interface IUseBox{
    /**玩家Id */
    playerId:number;
    /**宝箱id */
    id:number;
    /**奖品 */
    reward:IRewardInfo[];
}

export interface IRewardInfo{
    /**Id */
    id:number;
    /**数量 */
    num:number;
}

/**翻牌中奖记录 */
export interface IDrawRecord{
    /**玩家Id */
    playerId:number;
    /**玩家昵称 */
    name:string;
    /**牌型 */
    cardType:number;
    /**奖励 */
    reward:number;
    /**获取时间 */
    createTime:number;
}

/**技能翅膀 */
export interface ISkillWing{
    init(player:Player,data:IWingSkillInfo,recovery:boolean): void,
    show(data:IAttackFish): void,
    hit(data:any): void,
    clear(): void,
}

/**行为 */
export enum Behavior_Type {
    Behavior_Stand = 0, //不动
    Behavior_ShootStand = 1, //定点射击
    Behavior_ShootMove = 2 //移动射击
}

/**技能行为类型 */
export enum SkillCDLong_Type {
    SkillBehavior_NONE = 0, //空
    SkillBehavior_Frenzy = 1, //光棱
    SkillBehavior_Lock = 2, //锁定
}

/**技能行为类型 */
export enum SkillCDShort_Type {
    SkillBehavior_NONE = 0, //空
    SkillBehavior_Frozen = 1, //冰冻
    SkillBehavior_Sumon = 2 //召唤
}

/**行为 */
export interface IBehavior{
    /**类型 */
   type:Behavior_Type,
   /**时间 */
   duration:number
   /**射击角度 */
   rotation?:number
   /**发射角度 */
   setUpRotation?:number
}

/**技能行为 */
export interface ISkillCDLongBehavior{
    /**类型 */
   type:SkillCDLong_Type,
   /**时间 */
   startTime:number
   /**cd */
   cd:number
   /**释放 */
   use:boolean
}

/**技能行为 */
export interface ISkillCDShortBehavior{
    /**类型 */
   type:SkillCDShort_Type,
   /**时间 */
   startTime:number
   /**cd */
   cd:number
   /**释放 */
   use:boolean
}