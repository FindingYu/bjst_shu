import GameDefine from "../Game/Define/GameDefine";
import { i18nMgr } from "../i18n/i18nMgr";
import ConfigManager from "../Manager/ConfigManager";
import TextConversManager from "../Manager/TextConversManager";
import MathUtil from "../Utils/MathUtils";
import { PLAYER_INFO_ITEM, ROOM_ID } from "./GlobalDefine";
import GlobalUserData from "./GlobalUserData";

const { ccclass } = cc._decorator;

/**房间状态 */
export const enum ERoomState {
    /**为解锁 */
    LOCK = 0,
    /**已解锁 */
    UNLOCK = 1,
}

/**鱼来了提示*/
export const enum EFishComing {
    /**普通鱼 */
    FISH_COMING = 1,
    /**boss来袭 */
    BOSS_COMING = 2,
}

/**图鉴类型*/
export const enum EImageBook {
    /**普通鱼 */
    COMING_FISH = 0,
    /**特殊鱼 */
    SPECIAL_FISH = 1,
    /**boss鱼 */
    BOOS_FISH = 2,
}


/**鱼类型 */
export const enum EFishType {
    /**普通鱼 */
    COMING_FISH = 1,
    /**赏金鱼 */
    REWARD_FISH = 2,
    /**功能鱼 */
    SKILL_FISH = 3,
    /**赏金boss */
    REWARD_BOSS = 4,
    /**房间boss */
    ROOM_BOSS = 5,
    /**功能boss */
    SKILL_BOSS = 6,
    /**特殊boss */
    SPECIAL_BOSS = 7,
}

/**房间类型 */
export const enum ERoomType {
    /**新手场 */
    NEW = 0,
    /**经典场 */
    CLASSIC = 1,
    /**富豪场 */
    RICH = 2,
    /**大乱斗 */
    BIGFIGHT = 3,
    /**福卡大乱斗 */
    FK_BIGFIGHT = 4,
    /**红包场 */
    GOLD = 5,
    /**赏金场 */
    DIAMONDS = 6,
}

export interface IRoom {
    /**洪福巨奖 */
    luckreward: {
        /**是否显示 */
        isActive: boolean,
        /**数量 */
        count: number
    },
    /**房间图片URL */
    imgUrl: string,
    /**房间ID */
    id: number,
    /**房间名字 */
    name: string,
    /**房间类型 0.新手引导房间 1.经典场房间 2.豪华场房间  3.大乱斗房间 4.福卡大乱斗房间*/
    roomType: number,
    /**房间炮倍 */
    cannon: any,
    /**房间炮倍对应炮台 */
    battery: any,
    /** 炮倍系数根据系数和玩家带有的鱼币数计算进入房间默认炮倍*/
    gunCoefficient: number,
    /**进入等级 */
    lvMin: number,
    /**进入金币最低限制-1表示无限制 */
    goldMin: number,
    /**进入金币最高限制-1表示无限制 */
    goldMax: number,
    /**load大鱼 */
    loadingBig: number,
    /**loading小鱼 */
    loadingSmall: number[],
    /**房间召唤鱼数量上限 */
    fish_call_max: number
    /**房间状态 */
    state: ERoomState,
    /**游戏中背景音乐 */
    bgMusic: string,
    /**游戏中场景背景图片 */
    bgImg:string,
    /**房间选择界面下鱼 */
    roomExFishList:number[],
    /**房间详情界面的展示鱼 */
    roomFishList:number[],
    /**房间详细界面下方 */
    showFishList:number[],
    /**房间鱼图鉴（鱼ID） */
    roomFish:Array<number[]>,
    /**房间选座开关 */
    roomChoose:number,
    /**房间选座所需VIP等级 */
    roomChooseVip:number,
    /**房间召唤鱼数量上限 */
    fishCallMax:number,
    /**房间首次进入奖励 */
    firstEnter:number,
    /**房间内游戏名 */
    gameName:string,
    /**复仇礼包id */
    avengeGift:number[],
    /**强制进入下一个房间金币-1表示不强制跳 */
    goldMust:number,
    /**默认特惠礼包id */
    giftPrefer:number,
    /**默认连购礼包id */
    giftContinue:number,
    /**破产退场倒计时 */
    bankruptQuit:number,
    /**进房间vip等级限制 */
    vipLevel:number,
    /**房间道具配置 */
    propsUse:number[],
    /**技能翅膀倍率-1 不使用 */
    wingMulti:number,
    /**掉落美食概率 100表示100% */
    dropFood:number,
    /**房间入口显示的item */
    produceShow:number[],
    /**房间是否可以使用核弹 1 可以 0 不可以 */
    bombUse:number,
    /**自动升级炮台次数 */
    autoBattery:number,
}


export interface IMarquee {
    /**编号 */
    id:number                ,
    /**备注 */
    name:string              ,
    /**轮播次数 */
    announcementTimes:number ,
    /**公告内容 */
    announcementTxt:string   ,
    /**延迟时间（秒） */
    delayTime:number         ,
}

export interface IFishCfg {
    /**鱼的名字 */
    name: string,
    /**鱼的ID */
    ID: number,
    /**鱼的描述 */
    desc: string,
    /**最低倍数 */
    mixMultiple: number,
    /**最高倍数 */
    maxMultiple: number,
    /**鱼的类型 */
    fishType: EFishType,
}

export interface IMapConf{
    /**编号 */
    id:number,
    /**描述 */
    name:string,
    /**对应房间id */
    roomId:number,
    /**播放BOSS出场特效的鱼ID */
    stageFishId:number,
    /**BOSS类型（1.专属BOSS 2.技能BOSS） */
    bossType:number,
    /**背景资源(专属BOSS地图命名：bg+房间ID+“_2” 技能boss地图命名：bg+地图ID+“_Bossid" */
    bgRes:string,
    /**背景音乐 */
    bgMusic:string,
}
//捕鱼设置配置
export interface IFishSetting{
    /**鱼Id */
    id:number,
    /**名称 */
    name:string,
    /**资源id */
    resId:number,
    /**鱼图标 */
    icon:number,
    /**鱼类型
    1.普通鱼
    2.赏金鱼
    3.功能鱼
    4.赏金boss
    5.房间boss
    6.功能boss
    7.特殊boss
    99.玩家鱼 */
    fishType:number,
    /**倍率下限 显示用 */
    ratioMin:number,
    /**倍率上限 显示用 */
    ratioMax:number,
    /**显示层级 数字小在下面 */
    showLayer:number,
    /**是否显示阴影 */
    shadow:number,
    /**阴影偏移 */
    shadowOffset:number,
    /**显示阴影配置机型 0所有 1中端 2高端 */
    shadowType:number,
    /**缩放 控制鱼大小 */
    resScale:number,
    /**死亡后是否获得鱼币 0没有 1有 */
    giveFishCoins:number,
    /**死亡特效 0.没有 1,小型 2，中型 3，大型 */
    deathEffect:number,
    /**鱼死亡 震屏 */
    deadShake:number,
    /**鱼死亡 击退距离 */
    deadMove:number,
    /**鱼死亡 击退时间 */
    deadMoveTime:number,
    /**死亡加速 */
    deadSpeed:number,
    /**鱼死亡语音资源 资源1;资源2; 多个随机一个播放 */
    musicRes:string[],
    /**鱼死亡语音 播放触发概率 */
    musicRate:number,
    /**掉落金币数量 显示用 */
    coinNum:number,
    /**鱼盘彩盘 1.无彩盘 2.数字+条幅 3.固定数字+鱼 4.跳动数字+鱼 */
    fishDish:number,
    /**结算栏位置都在中间 0.没有 1.单个boos头像 2.两个boos头像 */
    rewardType:number,
    /**鱼预警 1鱼来了 2赏金boss来袭 */
    warning:number,
    /**鱼宽高 */
    radius:number[],
    /**中心锁定点 */
    lockMiddle:cc.Vec3,
    /**碰撞偏移 */
    colliderOffset:cc.Vec3,
    /**碰撞区域 */
    colliderPoints:cc.Vec2[],
    /**图鉴图片 */
    illustratedImg:string,
    /**彩盘图片 */
    killImg:string,
    /**最低起跳倍率 */
    ratioJump:number,
    /**鱼描述图鉴用 */
    desc:string,
    /**鱼展示的星星数 */
    bigWinStar:number[],
    /**开始时间 */
    showBegin:string,
    /**结束时间 */
    showEnd:string,
}

export interface IItemConf{
    /**编号 */
    id:number            ,  
    /**名称 */ 
    name:string          ,
    /**物品描述 支持变色 */ 
    text:string          ,
    /**物品图标 */ 
    icon:string          ,
    /**物品类型 1基础物品 2技能道具 3炮台 4翅膀 5材料 6符 */
    type:number          ,
    /**背包显示 0否 1显示 */ 
    show:number          ,
    /**个数为0时是否 0否 1显示 */ 
    showCondition:number ,
    /**显示排序 数字小排到前面 */ 
    showOrder:number     ,
    /**道具获得途径 0无用1兑换（直接打开兑换窗口）2界面（打开获得界面）3使用/合成4兑换按钮5航海日记6出售 */ 
    way:number           ,
    /**当way为2时 对应打开界面的编号 */ 
    wayId:string[]        ,
    /**道具获得途径描述 */ 
    wayText:string       ,
    /**合成的目标id;需要当前道具的数量 不需要的配0 */ 
    wayNumber:string       ,
    /**持续时间 */ 
    time:number          ,
    /**关联装扮id 物品关联到炮台表或翅膀表的id */ 
    attireId:number      ,
}

export interface IBatteryConf{
    /**编号 */
    id:number           ,
    /**名称 */
    name:string         ,
    /**炮台基础射速 次/秒 */
    fireSpeed:number    ,
    /**光棱射速 次/秒 */
    fireViolent:number  ,
    /**炮台资源 */
    gunImg:string       ,
    /**炮台底座资源 */
    baseImg:string      ,
    /**普通子弹速度 */
    bulletSpeed:number  ,
    /**光棱子弹速度 */
    bulletViolent:number,
    /**子弹图片资源 */
    bulletImg:string    ,
    /**渔网图片 */
    netImg:string       ,
    /**鱼网半径偏移(像素) */
    netRadius:number    ,
    /**气泡颜色 */
    bubbleColor:string,
    /**炮偏移 */
    gunOffset:cc.Vec3    ,
    /**炮口超出实际框高度(像素) */
    gunHeight:number  ,
    /**子弹相对炮口位置(像素) */
    bulletPos:cc.Vec3[]    ,
    /**炮台资源(背包) */
    gunImgPackage:string    ,
    /**炮台缩放 */
    batteryScale:number    ,
    /**是否可以装备翅膀 */
    installWing:number,
}

export interface IWingConf{
    /**编号 */
    id:number     ,
    /**名称 */
    name:string   ,
    /**翅膀资源 */
    wingImg:string,
    /**彩盘资源 */
    killImg:string,
}

export interface IShopConf{
    /**商品id */
    id:number     ,
    /**名称 */
    name:string   ,
    /**商品类型(分页用) 1点券；2金币；3钻石 */
    type:number,
    /**物品id（道具id） */
    reward:number,
    /**物品数量 */
    rewardNumber:number,
    /**付费道具 1表示RMB 物品id表示道具 */
    payItem:number,
    /**支付数量 */
    payNumber:number,
    /**首冲双倍 1表示有首冲双倍 0表示没有 */
    doubleNum:number,
    /**额外数量显示用 -1表示无加成 type为2时，表示百分比 type为其他表示个数 */
    added:number,
    /**vip经验 */
    vipExp:number,
    /**显示商店 */
    show:number,
    /**多倍倍数 */
    mulNum:number,
    /**多倍购买次数（-1表示不限次数） */
    mulTimes:number , 
    /**档位对应赐福令数量 */
    blessingValue:number,
    /**VIP购买等级 */
    vipShop:number,
    /**奖励 */
    rewardEx:IReward[],
}

export interface ISkillConf{
    /**编号 */
    id:number     ,
    /**名称 */
    name:string   ,
    /**持续时间 */
    duration:number,
    /**冷却时间 */
    coolDown:number,
}

export interface IFishSkillConf{
    /**编号 */
    id:number     ,
    /**名称 */
    name:string   ,
    /**功能鱼类型 */
    type:number,
    /**技能待机持续时间(s) */
    awaitTime:number,
    /**持续时间 */
    duration:number,
    /** 禁止主动退出 0：允许退出 1：禁止自己 2：禁止所有玩家*/
    prohibitQuit:number,
    /** 攻击阶段数量*/
    attackNum:number,
    /** 释放技能期间禁止开炮 0：允许开炮 1：禁止开炮*/
    prohibitHit:number,
    /** 可击杀鱼类型*/
    canKillFish:number,
    /**范围类型 0-无效 1-圆形 2-矩形 3-全屏 */
    rangeType:string[],
    /**范围参数1 类型为圆形：半径 类型为矩形：长宽 其他无效 */
    rangeParameter:string[],
    /**根据权重随机倍率配置 */
    ratio:string[]
}

export interface IBombSkillConf{
    /**编号 */
    id:number     ,
    /**释放准备时间秒 */
    obtainTime:number   ,
    /**范围半径 */
    range:number,
    /**最大同时发射核弹数 */
    maxNum:number,
}

export interface IFishRouteConf{
    /**id */
    id:number     ,
    /**生存时间 */
    totalTime:number     ,
    /**鱼线 */
    routeArray:string     ,
}

export interface IGameLuckyConf{
    /**id */
    id:number     ,
    /**球类型：1铜2银3金 */
    ball:number     ,
    /**1奖励区；2道具；3稀有道具 配置顺序左到右 */
    type:number     ,
    /**获得的奖励 */
    reward:IReward     ,
}

// ActiveConfigConf activeConfig
export interface IActiveConfigConf{
    /**金猪 */
    pig:IReward[]     ,
    /**神秘转转乐转动 */
    activeLuckAround:IReward     ,
    /**神龙转盘购买 */
    activeDragon:string     ,
    /**神龙转盘每次购买赠送 */
    activeDragonValue:string ,
    /**神秘商店刷新价钱 */
    shopSecret:string     ,
    /**炮神转盘抽1次 */
    gunDisc1:string     ,
    /**炮神转盘抽10次 */
    gunDisc10:string     ,
    /**幸运转转乐道具 */
    gameLuckyItem:string     ,
    /**幸运转转乐道具购买价钱 */
    gameLuckyValue:string     ,
    /**时来运转1次 */
    gameTime1:IReward     ,
    /**时来运转10次 */
    gameTime10:IReward     ,
    /**翻牌有礼道具 */
    gameDrawItem:string     ,
    /**翻牌有礼道具购买价钱 */
    gameDrawValue:string     ,
    /**翻牌有礼翻牌次数限定 */
    gameDrawTimes:number ,
    /**金手指道具 */
    gameFingerItem:string     ,
    /**金手指道具购买价钱 */
    gameFingerValue:string     ,
    /**神秘商店展示物品 */
    shopSecretShow:string     ,
    /**时来运转清台奖励 */
    gameTimeLast:IReward     ,
    /**金手指清台奖励 */
    gameFingerLast:IReward     ,
    /**"福卡兑换比例5000表示1福卡兑换5000"*/
    fuKa:number,
    /**邮件最大封数 */
    emailNum:number,
    /**邮件保留时间（天） */
    emailDay:number,
    /**限制鱼类型 */
    freeDrawFish:string,
    /**限制鱼数量 */
    freeDrawNum:number,
    /**"奖池比例100表示100%" */
    freeDrawRatio:number,
    /**分享 */
    share:string,
    /**邀请等级限制 */
    foodLevel:number,
    /**购买技能等级 */
    skillLevel:number,
    /**实名奖励内容 */
    certification:string,
    /**每日笔记道具 */
    shipLogEveryday:IReward;
    /**升级1经验对应钻石 */
    shipLogLv:number,
    /** 惊喜礼包用宝箱id,需要笔记数*/
    shipSurpriseGift:IReward,
    /**每日刷新次数 */
    shipRefreshTimes:number,
    /**刷新消耗 */
    shipRefreshValue:string[],
    /**月卡直接获得[钻石月卡物品，数量]|[金币月卡物品，数量] */
    month:IReward[],
    /**核弹礼盒加层百分比 */
    bombGold:number,
    /**聊天等级限制 */
    chatLv:number,
    /**payPlus折扣 */
    payPlusDiscount:number,
    /**payMarks折扣 */
    payMarksDiscount:number,
    /**银河支付折扣 */
    rPayDiscount:number,
    /**兑换在线时长 */
    exchangeTime:number,
    /**兑换等级 */
    exchangeLv:number,
    /**兑换vip等级 */
    exchangeVip:number,
    /**广告用户兑换等级 */
    exchangeLvAd:number
    /**天命赐福神龙宝藏次数 */
    blessingDragon:number,
    /**天命赐福每日次数 */
    blessingEveryday:number,
    /**天命赐福必得稀有次数 */
    blessingRare:number,
    /**天命赐福每日抢购赐福令数量 */
    blessingBuy:number,
    /**自动开炮时间 */
    automaticFireTime:number,
    /**限时特惠礼包1 */
    gift1:number,
    /**限时特惠礼包2 */
    gift12:number,
    /**福卡兑换金币数 */
    exchangeFuKaGold:number,
    /** 领取月签到所需vip等级*/
    SignVip:number,
    /** 手机绑定*/
    bindReward:IReward[],
    /** 分享*/
    inviteReward:IReward[],
    /** 绑定邀请*/
    beInviteReward:IReward[],
    /**1（子弹速度翻倍）0，消耗翻倍 */
    frenzyType:number,
    /**新手保护充值门槛 */
    protectValue:number,
    /**快3开启vip等级 */
    quick3Vip:number,
    /*红包商城VIP可见* */
    vipShop:number,
    /**一键升级每次购买数 */
    vipUp:number,
    /**邀请返现比例 */
    inviteRate:number,
    /**快3投注档位 */
    quick3Level:number[],
    /**周卡奖励列表 */
    weekReward:IReward[][],
}

export interface ITextConf{
    /**id */
    id:number     ,
    /**备注 */
    name:string     ,
    /**公告内容 */
    announcement:string     ,
}

export interface IGiftConf{
    /**id */
    id:number     ,
    /**名称 */
    name:string     ,
    /**礼包类型 1首冲 2特惠礼包 3VIP等级礼包 4VIP礼包 5幸运礼包 9破产礼包 */
    type:number     ,
    /**奖励 [id,数量];[id,数量] */
    reward:IReward[]     ,
    /**转动道具id */
    boxId:number     ,
    /**付费道具 1表示人民币 物品id为道具 */
    payItem:number     ,
    /**数量 */
    value:number     ,
    /**原价（数量）-1表示无效 */
    originValue:number     ,
    /**倍数 不需要显示配-1 */
    power:number     ,
    /**优惠 不需要配-1 100表示100% */
    preferential:number     ,
    /**限购次数 -1表示不限购 */
    limitTimes:number     ,
    /**限购周期（天）-1 终身限购 1-7限购天数 7-本周 30-本月 */
    limitDay:number     ,
    /**公用次数礼包id 限购次数-1时，无效 */
    limitGift:number[]     ,
    /**排序 界面显示用 */
    order:number     ,
    /**是否随vip等级显示 */
    vipShow:number[],
}

export interface IBoxConf{
    /**id */
    id:number     ,
    /**宝箱名称 */
    name:string     ,
    /**最高开出 */
    max:number     ,
    /**金币 */
    coin:string     ,
    /**奖励道具 */
    reward:IReward[]     ,
    /**宝箱icon */
    icon:string     ,
    /**动画名字 */
    animate:string     ,
    /**起跳值 */
    valueJump:number   ,
}

export interface IItemBuyConf{
    /**id */
    id:number     ,
    /**每次购买数量 每次点加号增加数量 */
    num:number     ,
    /**付费道具 */
    payItem:number     ,
    /**付费数量 */
    payNum:number     ,
    /**vip等级限制 */
    limitVip:number     ,
    /**最大数量限制 */
    limitNum:number     ,
    /**类型1购买2出售*/
    type:number ,
}

export interface IGreatAwardConf{
    /**房间id */
    id:number     ,
    /**进度条满值上限 */
    progressValue:number     ,
    /**奖池保底总值 */
    floorValue:number     ,
    /**奖池比例 */
    jackpotProp:number[] ,
    /**填入自己进度条万分比 */
    rewardProgress:number     ,
    /**填充奖池万分比 */
    rewardJackpot:number     ,
}

export interface IVipConf{
    /**id */
    id:number,
    /**翅膀Id */
    wingId:number,
}

export interface IRewardEx{
    /**id */
    id:number,
    /**个数下限 */
    countMin:number,
    /**个数上限 */
    countMax:number,
}

export interface IReward{
    /**id */
    id:number,
    /**个数 */
    count:number,
}

export interface IBonus{
    /**加层 */
    added:number,
    /**权重 */
    rate:number,
}

export interface ITaskEveryDayConf{
    /**id */
    id:number,
    /**任务类型（1.杀鱼获得金币；2.杀任意鱼；3.限制炮倍杀任意鱼；4.发射子弹数量；5.使用道具；6.击杀XX鱼；7.击杀奖金鱼；8.分享） */
    targetType:number,
    /**目标 */
    target:number,
    /**奖励[物品ID，数量] */
    reward:IReward[],
    /**任务名称 */
    name:string,
    /**任务描述 */
    text:string,
    /**任务条件（炮倍、任务鱼ID、道具id）0表示任意条件 */
    condition:any[],
    /**引导去完成-1不显示 */
    openUI:number,
}

export interface ITaskNewHandConf{
    /**id */
    id:number,
    /**任务类型（1.杀鱼获得金币；2.杀任意鱼；3.限制炮倍杀任意鱼；4.发射子弹数量；5.使用道具；6.击杀XX鱼；7.击杀奖金鱼；8.分享） */
    targetType:number,
    /**目标 */
    target:number,
    /**奖励[物品ID，数量] */
    reward:IReward[],
    /**任务描述 */
    text:string,
    /**任务条件（炮倍、任务鱼ID、道具id）0表示任意条件 */
    condition:number[],
}

export interface ITaskRewardConf{
    /**id */
    id:number,
    /**奖励类型 1：每日 2：每周 */
    type:number,
    /**活跃条件 */
    condition:number,
    /**奖励 */
    reward:number,
}
/**转盘点券配置 */
export interface IDiscCouponConf{
    /**id */
    id:number,
    /**名称 */
    name:string,
    /**转动道具id */
    payItem:number,
    /**数量 */
    value:number,
    /**转盘项[道具id,数量,权重];[道具id,数量,权重] */
    repurchaseValue:string,
    /**转盘项对应 [图标名,缩放比例];[图标名,缩放比例] */
    icon:string,
}

/**等级配置 */
export interface ILevelConf{
    /**id */
    id:number,
    /**所需经验（每级单独） */
    exp:number,
    /**奖励物品（[物品,数量];[物品,数量]） */
    reward:string,
}

/**游戏时来运转 */
export interface IGameTimeConf{
    /**id */
    id:number,
    /**库存数量 */
    num:number,
    /**转运台物品配置 id,数量 */
    reward:string,
    /**大奖标记 1表示大奖需要轮转 0表示不需要轮转 */
    sign:number,
    /**缩放比例 */
    scale:string,
}

/**游戏翻牌有礼任务数据 */
export interface IGameDrawTaskConf{
    /**id */
    id:number,
    /**任务类型（1.杀鱼获得金币；6.击杀XX鱼） */
    targetType:number,
    /**任务目标 */
    target:number,
    /**任务描述 */
    text:string,
    /**任务条件 */
    condition:string,
    /**奖励[物品ID，数量] */
    reward:string,
}

/**游戏翻牌有礼数据 */
export interface IGameDrawConf{
    /**抽卡配置（卡片编号，权重） */
    cards:string,
    /**牌组奖励对应奖励说明的6档 */
    deckReward:string,
    /**王炸奖励奖池比例（百分比） */
    kingPercent:number,
}

/**神龙宝藏 */
export interface IActiveDragonConf{
    /**编号33为神龙大奖，其他编号为位置 */
    id:number,
    /**物品,数量，不填表示按钮位置 */
    reward:string,
    /**缩放比例 */
    scale:number,
}

/**金手指 */
export interface IGameFingerConf{
    /**大奖奖池百分比 */
    bigBoxPercent:number,
    /**其他宝箱奖金额度 */
    box:string,
}

/**福卡 */
export interface IFuKaConf{
    /**福卡id */
    id:number,
    /**需要发射数 */
    needShoot:number,
    /**发射数对应的标准炮倍 */
    gunShoot:number,
    /**抽取内容配置[物品id,数量,权重] */
    reward:string,
}

/**物品兑换表 */
export interface IFuKaExchangeConf{
    /**兑换id */
    id:number,
    /**兑换商店分类 1：福卡兑换 */
    shopType:number,
    /**需要货币 [id,数量] */
    payItem:IReward[],
    /**vip等级限制 */
    vip:number,
    /**购买需求充值功能 -1表示无需求 1表示充值1次 其它表示功能id */
    purchaseDemand:number,
    /**限购次数 */
    times:number
}

/**物品兑换表 */
export interface IFuKaPayExchangeConf extends IFuKaExchangeConf{
    /**兑换物品 [id,数量] */
    rewardPHP:IReward[],
}

/**免费抽奖 */
export interface IFreeDrawConf{
    /**编号 */
    id:number,
    /**档位名字 */
    name:string,
    /**开启奖金池 */
    condition:number,
    /**抽奖内容 [id,数量,权重] */
    reward:IReward[],
}

/**美食排行 */
export interface IFoodRankConf{
    /**编号 */
    id:number,
    /**一期奖励 */
    reward:IReward[][],
}

/**美食邀请 */
export interface IFoodInvite{
    /**编号 */
    id:number,
    /**个数 */
    num:number,
    /**道具奖励 */
    reward:IReward[],
    /**宝箱 */
    rewardBox:IReward[],
}

/**美食兑换 */
export interface IFoodConvert{
    /**兑换id */
    id:number,
    /**物品,数量 */
    reward:IReward[],
    /**兑换物品 */
    rewardBase:IReward[],
    /**"兑换勋章[id,下限,上限,跳动值]" */
    rewardMedal:IRewardEx[],
    /**vip等级限制 */
    vip:number
}

/**签到配置天 */
export interface ISignDayConf{
    /**id */
    id:number,
    /**单双周 */
    week:number,
    /**"第几天 */
    day:number,
    /**物品,数量 */
    reward:IReward[],
}

/**签到配置月 */
export interface ISignMonthConf{
    /**id */
    id:number,
    /**"第几天 */
    day:number,
    /**物品,数量 */
    reward:IReward[],
}

/**免费鱼币 */
export interface IFreeCoinConf{
    /**ID(排序)*/
    id:number,
    /**"名称 */
    name:string,
    /**图标 */
    icon:string,
    /**描述 */
    describe:string,
    /**按钮类型
        1：打开对应功能
        2：进入游戏
        3：直接领取 */
    goType:number,
    /**配置功能编号 */
    function:number,
}

/**免费鱼币 */
export interface IVipDiscConf{
    /**转盘id*/
    id:number,
    /**"VIP等级要求 */
    vipLevel:number,
    /**限购次数 */
    limitTimes:number,
    /**转盘项[道具id,数量,权重];[道具id,数量,权重] */
    repurchaseValue:IReward[],
}

/**新手成长任务 */
export interface INewGrowTaskConf{
     /**任务id */
     id:number,
     /**"天数 */
     day:number,
     /**任务类型（1.杀鱼获得金币；2.杀任意鱼；3.限制炮倍杀任意鱼；4.发射子弹数量；5.使用道具；6.击杀XX鱼；7.击杀奖金鱼；8.分享） */
     targetType:number,
     /**任务目标 */
     target:number,
     /**奖励[物品ID，数量] */
     reward:IReward[],
     /**活跃度 */
     activity:number,
     /**任务描述 */
     text:string,
     /**任务条件 */
     condition:string,
}

/**新手成长奖励 */
export interface INewGrowRewardConf{
    /**任务id */
    id:number,
    /**奖励[物品ID，数量] */
    reward:IReward[],
    /**需要活跃度 -1表示展示用 */
    need:number,
}

/**活动中心 */
export interface IActiveCenterConf {
    /**id */
    id:number,
    /**名称 */
    name:string,
    /**活动类型 1：神秘商店 2：炮神转盘 3：图片跳转活动（游戏内玩法） */
    type:number,
    /**活动开始时间 YYYY-MM-DD */
    beginTime:string,
    /**活动结束时间 YYYY-MM-DD */
    endTime:string,
    /**跳转房间 0：当前页面，无跳转  其他：房间id */
    room:number,
}

/**神秘商店配置 */
export interface IShopSecretConf {
    /**id */
    id:number,
    /**1表示稀有 0表示普通 */
    unusual:number,
    /**内容id（道具id） */
    reward:number,
    /**数量 */
    rewardNum:number,
    /**付费道具 1表示RMB 物品id表示道具 */
    payItem:number,
    /**数量 */
    payNum:number,
}

/**排行榜 */
export interface IRankListConf {
    /**排名 */
    id:number,
    /**富豪榜奖励[物品,数量] */
    rewardRich:IReward[],
    /**富豪周榜奖励[物品,数量] */
    rewardBomb:IReward[],
    /**普通核弹奖励[物品，数量] */
    rewardBomb1:IReward[],
    /**稀有核弹奖励[物品，数量] */
    rewardBomb2:IReward[],
    /**史诗奖励[物品，数量] */
    rewardBomb3:IReward[],
    /**传说核弹奖励[物品，数量] */
    rewardBomb4:IReward[],
    /**排行榜奖励[物品,数量] */
    rewardRoomPK:IReward[],
    /**房间1排行榜奖励[物品,数量] */
    rewardRoom1:IReward[],
    /**房间2排行榜奖励[物品,数量] */
    rewardRoom2:IReward[],
    /**房间3排行榜奖励[物品,数量] */
    rewardRoom3:IReward[],
    /**房间4排行榜奖励[物品,数量] */
    rewardRoom4:IReward[],
    /**房间5排行榜奖励[物品,数量] */
    rewardRoom5:IReward[],
    /**房间6排行榜奖励[物品,数量] */
    rewardRoom6:IReward[],
    /**真金1排行榜奖励[物品,数量] */
    rewardGold1:IReward[],
    /**真金2排行榜奖励[物品,数量] */
    rewardGold2:IReward[],
    /**真金3排行榜奖励[物品,数量] */
    rewardGold3:IReward[],
}

/**我要奖券 */
export interface IFreeExchangeConf{
    /**ID(排序)*/
    id:number,
    /**"名称 */
    name:string,
    /**图标 */
    icon:string,
    /**描述 */
    desc:string,
    /**按钮类型
        1：打开对应功能
        2：进入游戏
        3：直接领取 */
    goType:number,
    /**配置功能编号 */
    func:number,
}

/**大厅兑换配置 */
export interface IShopExchange{
    /**兑换id */
    id:number,
    /**兑换商店分类 1：福卡兑换2：兑换券 */
    shopType:number,
    /**需要货币 [id,数量] */
    payItem:IReward[],
    /**vip等级限制 */
    vip:number,
    /**库存上限-1无限制 */
    stockMax:number,
    /**今日限购-1表示无限制 */
    stockToday:number,
    /**优惠折扣-1表示无折扣 */
    preferential:number,
    /**原价 -1表示无折扣 */
    original:number,
    /**永久限购 */
    limited:number,
    /**购买需求充值功能 -1表示无需求 1表示充值1次 其它表示功能id */
    purchaseDemand:number,
    /**是否受今日总队和次数限制 */
    countLimit:number,
    /**兑换物品图标 */
    icon:string,
    /**显示免费 */
    shopFree:number,
    /**1：兑福卡2：兑道具3: 兑核弹 */
    type:number,
    /**是否引导 */
    guide:number,
}

/**大厅兑换配置 */
export interface IShopExchangeOverseasConf extends IShopExchange{
    /**兑换物品 [id,数量] */
    rewardPHP:IReward[],
}

/**新手引导配置 */
export interface IGuidanceConf{
    /**引导id */
    id:number,
    /**类型（1 请求奖励，2 打死鱼，3 切地图，9 完成）*/
    type:number,
    /**reward */
    reward:string,
    /**置灰 */
    gray:number,
    /**使用道具 */
    propId:string,
    /**生成鱼 */
    fishInfo:string,
    /**旁白引导 */
    introduceB:string[],
    /**旁白居中显示 */
    introduceA:string[],
    /**延时 */
    delay:number,
    /**音效 */
    sound:string,
    /**备注 */
    desc:string
}

/**大厅游戏翻牌有礼数据 */
export interface IActivityDrawConf{
    /**抽卡配置（卡片编号，权重） */
    cards:string,
    /**牌组奖励对应奖励说明的6档 */
    deckReward:string,
    /**王炸奖励奖池比例（百分比） */
    kingPercent:number,
    /**自动增加的金币上限 */
    auto_coin_max:number,
    /**每分钟自动增加的奖池鱼币数量 */
    autoCoin:number,
    /**充值额度,翻牌数配置的总数 */
    rechargeCounts:string
}

/**触发引导配置 */
export interface IGuidanceTriggerConf{
    /**引导id */
    id:number,
    /**旁白引导 */
    introduceB:string[],
    /**延时时间 */
    delay:number,
    /**音效 */
    sound:string,
    /**备注 */
    desc:string,
    /**本地记录key */
    key:string,
    /**旁白文字显示次数 */
    showtimes:number
}

/**航海日记任务配置 */
export interface IShipLogTaskConf{
    /**索引编号 */
    id:number,
    /**任务类型（1.杀鱼获得金币；2.杀任意鱼；3.限制炮倍杀任意鱼；4.发射子弹数量；5.使用道具；6.击杀XX鱼；7.击杀奖金鱼；8.分享；9.幸运碰碰乐游戏；10.幸运碰碰乐赚钱；11.时来运转游戏；13.翻牌有礼游戏；15.金手指游戏；16金手指游戏赚钱；17.每日登陆；18.转盘券转动；19.购买礼包；20.鸿福巨奖；21.神秘商店购买；22神秘商店刷新；23.累计捕鱼时间；24.累计充值金额；26.击杀功能鱼；27.击杀boss鱼；28.兑换商店兑换；29.打鱼累计消耗；30.参与一起来捕鱼玩法；31.美食兑换；32.美食邀请）33.开炮数（受炮倍影响）34.今日充值金额；35.进入房间；36.参与神秘宝藏） */
    targetType:number,
    /**任务目标 */
    target:number,
    /**任务条件（炮倍、任务鱼ID、道具id）0表示任意条件；配多个表示任意一个都可以 */
    condition:number[],
    /**奖励[物品ID，数量] */
    reward:IReward,
    /**任务描述 */
    text:string,
    /**配置功能编号 */
    function:number,
}

/**航海日记等级配置 */
export interface IShipLogLvConf{
    /**等级 */
    id:number,
    /**等级 */
    lvUp:number,
    /**普通礼盒奖励 */
    giftBoxCommon:IReward[],
    /**豪华礼盒奖励 */
    giftBoxLuxury:IReward[],
    /**大奖标记 */
    giftBig:number,
    /**升级付费道具1表示人民币物品id为道具 */
    payItem:number,
    /**数量 */
    payValue:number,
}

/**航海日记礼包配置 */
export interface IShipLogGiftConf{
    /**编号 */
    id:number,
    /**名称 */
    name:string,
    /**文字描述 */
    text:string,
    /**奖励内容和等级 */
    reward:{id:number,num:number,lv:number}[],
    /**特殊奖励 */
    rewardSpec:IReward[],
    /**付费道具1表示人民币物品id为道具 */
    payItem:number,
    /**数量 */
    payValue:number,
    /**原价 */
    originValue:number,
}


export interface IWingSkillConf{
    /**翅膀id */
    id:number, 
    /**翅膀名称 */
    name:string, 
    /**翅膀技能类型 */
    type:number, 
    /**翅膀能量值 对应房间 */
    energy:number, 
    /**技能待机持续时间(s) */
    obtainTime:number, 
    /**技能持续的时间(s) */
    triggerTime:number, 
    /**禁止主动退出 0：允许 1:禁止自己 2:禁止所有 */
    disableGameExit:number, 
    /**释放技能期间禁止开炮 0：允许 1:禁止 */
    disableFire:number, 
    /**保底奖励倍数 对应房间 */
    ratioLow:number[], 
    /**范围类型 0：无效 1：圆形 2：矩形 3：全屏 */
    rangeType:number, 
    /**范围参数1 类型为圆形：半径 类型为矩形：长宽 其他无效 */
    rangeParameter:string[], 
}

export interface IActiveItemConf{
    /**id/日期 */
    id:number, 
    /**vip0[道具,数量] */
    vip0:IReward, 
    /**vip1[道具,数量] */
    vip1:IReward, 
    /**vip2[道具,数量] */
    vip2:IReward, 
    /**vip3[道具,数量] */
    vip3:IReward, 
    /**vip4[道具,数量] */
    vip4:IReward, 
    /**vip5[道具,数量] */
    vip5:IReward, 
    /**vip6[道具,数量] */
    vip6:IReward, 
    /**vip7[道具,数量] */
    vip7:IReward, 
    /**vip8[道具,数量] */
    vip8:IReward, 
    /**vip9[道具,数量] */
    vip9:IReward, 
}

export interface IHappyFishConf{
    /**任务id */
    id:number,
    /**任务分类 1、欢乐捕鱼 2、累积开炮 3、道具消耗 4、充值福利*/
    type:number,
    /**任务名称 */
    name:string,
    /**任务类型 */
    targetType:number,
    /**任务目标 */
    target:number,
    /**任务条件 */
    condition:string,
    /**奖励 */
    reward:number[]
    /**VIP等级限制 */
    vip:number,
}

export interface IOnlineConf{
    /**id */
    id:number, 
    /**时间（秒）-1表示次日 */
    time:number, 
    /**奖励内容 */
    reward:IReward[], 
    /**类型1、新手在线奖励（一次性）2、每日在线奖励 */
    type:number, 
}

export interface IGiftFestivalConf{
    /**id */
    id:number, 
    /**名称 */
    name:string, 
    /**开始时间 */
    start:string, 
    /**结束时间 */
    end:string, 
    /**实际结束时间 */
    endTrue:string, 
}

export interface IEverydayAroundConf{
    /**转盘id */
    id:number, 
    /**每日限购次数 */
    countDay:number, 
    /**购买价格消耗 */
    payValue:IReward, 
    /**各个档位及权重 */
    weight:string, 
    /**基础金币 */
    base:number,
    /**是否随vip等级显示 */
    vipShow:number[],
}

export interface IActiveLuckAroundConf{
    /**每日限购次数 */
    countDay:number, 
    /**锁定价格消耗 */
    lock:IReward, 
    /**每日免费抽奖次数 */
    freeTime:number, 
}

export interface ILanguageConf{
    /**id */
    id:string, 
    /**中文简体 */
    zh:string[],
    /**中文繁体 */
    tw:string[],
    /**英文 */
    en:string[],
}

export interface IBetTypeConf{
    /**投注id */
    id:number, 
    /**赔率 */
    rate:IReward, 
    /**最小投注额 */
    minPay:number, 
    /**最大投注额 */
    manPay:number, 
    /**玩法id */
    gameId:number, 
}

export interface IBetListConf{
    /**玩法id */
    id:number, 
    /**状态0关闭 1开启 2暂停投 */
    state:number, 
    /**频率 */
    frequency:number[], 
    /**参数 */
    param:number[], 
    /**消耗道具 */
    useItem:number, 
    /**档位等级 */
    level:number[],
}

export interface IPigConf{
    /**投注id */
    id:number, 
    /**下限 */
    floor:number, 
    /**上限 */
    upper:number, 
    /**增加 */
    add:number, 
    /**加满 */
    addFull:number, 
    /**最大 */
    max:number, 
}

export interface IActiveGodConf{
    /**id */
    id:number, 
    /**奖项内容[id,数量] */
    item:IReward, 
    /**权重 */
    weight:number, 
    /**稀有标记 */
    rare:number, 
}

export interface IActiveGodSourceConf{
    /**id */
    id:number,  
    /**按钮类型
        1：打开对应功能
        2：进入游戏
        3：直接领取 */
    goType:number, 
    /**配置功能编号 */
    function:number, 
}

/**开炮抽福卡 */
export interface ILuckFuKaConf{
    /**id */
    id:number, 
    /**需要发射数*/
    needShoot:number, 
    /**发射数对应的标准炮倍 */
    gunShoot:number, 
    /**抽取内容配置[物品id,数量,权重] */
    reward:IReward[], 
}

/**升级炮倍配置 */
export interface IBatteryLevelConf{
    /**id */
    id:number, 
    /**房间id*/
    roomId:number, 
    /**所需经验（炮数） */
    exp:number, 
    /**抽取内容配置[物品id,数量,权重] */
    reward:IReward[], 
    /**达到vip直接解锁 */
    vip:number, 
}

/**美食掉落配置 */
export interface IFoodDropConf{
    /**期数 */
    sign:number, 
    /**掉落鱼的类型*/
    dropType:number, 
    /**掉落时间 */
    time:IReward[], 
}

/**邀请奖励 */
export interface IInviteBonusConf{
    /**id */
    id:number, 
    /**邀请人数*/
    type:number, 
    /**奖励物品及数量 */
    reward:IReward, 
}

/**三日恭迎礼 */
export interface IThreeDaysConf{
    /**奖励排序 */
    id:number, 
    /**奖励物品及数量 */
    reward:IReward[], 
    /**vip双倍 */
    vip:number
}

@ccclass('GlobalCsvData')
export default class GlobalCsvData {
    private static instance:GlobalCsvData = null;

    public static getInstance(): GlobalCsvData {
        if (this.instance == null) {
            this.instance = new GlobalCsvData();
        }
        return this.instance;
    }

    /**商城是否显示红包 */
    private _isShowPacket: boolean = false;
    public get isShowPacket(): boolean {
        return this._isShowPacket;
    }

    /**商城是否显示多倍 */
    private _isShowMulNum: boolean = false;
    public get isShowMulNum(): boolean {
        return this._isShowMulNum;
    }

    /**房间信息列表 */
    private _roomList: Map<number, IRoom> = new Map<number, IRoom>();
    public get roomList(): Map<number, IRoom> {
        return this._roomList;
    }

    /**走马灯配置 */
    private _marqueeList: Map<number, IMarquee> = new Map<number, IMarquee>();
    public get marqueeList(): Map<number, IMarquee> {
        return this._marqueeList;
    }
    /**地图资源配置 */
    private _mapConfList: Map<number, IMapConf> = new Map<number, IMapConf>();
    public get mapConfList(): Map<number, IMapConf> {
        return this._mapConfList;
    }
    /**捕鱼设置配置 */
    private _fishSettingList: Map<number, IFishSetting> = new Map<number, IFishSetting>();
    public get fishSettingList(): Map<number, IFishSetting> {
        return this._fishSettingList;
    }
    /**物品配置 */
    private _itemConf: Map<number, IItemConf> = new Map<number, IItemConf>();
    public get itemConf(): Map<number, IItemConf> {
        return this._itemConf;
    }
    /**炮台配置 */
    private _batteryConf: Map<number, IBatteryConf> = new Map<number, IBatteryConf>();
    public get batteryConf(): Map<number, IBatteryConf> {
        return this._batteryConf;
    }
    /**翅膀配置 */
    private _wingConf: Map<number, IWingConf> = new Map<number, IWingConf>();
    public get wingConf(): Map<number, IWingConf> {
        return this._wingConf;
    }
    /**技能配置 */
    private _skillConf: Map<number, ISkillConf> = new Map<number, ISkillConf>();
    public get skillConf(): Map<number, ISkillConf> {
        return this._skillConf;
    }
    /**技能鱼配置 */
    private _fishSkillConf: Map<number, IFishSkillConf> = new Map<number, IFishSkillConf>();
    public get fishSkillConf(): Map<number, IFishSkillConf> {
        return this._fishSkillConf;
    }

    /**核弹配置 */
    private _bombSkillConf: Map<number, IBombSkillConf> = new Map<number, IBombSkillConf>();
    public get bombSkillConf(): Map<number, IBombSkillConf> {
        return this._bombSkillConf;
    }

    /**捕鱼鱼线配置 */
    private _fishRouteConf: Map<number, IFishRouteConf> = new Map<number, IFishRouteConf>();
    public get fishRouteConf(): Map<number, IFishRouteConf> {
        return this._fishRouteConf;
    }

    /**商店配置 */
    private _shopConf: Map<number, IShopConf> = new Map<number, IShopConf>();
    public get shopConf(): Map<number, IShopConf> {
        return this._shopConf;
    }

    /**每日任务配置 */
    private _taskEveryDayConf: Map<number, ITaskEveryDayConf> = new Map<number, ITaskEveryDayConf>();
    public get taskEveryDayConf(): Map<number, ITaskEveryDayConf> {
        return this._taskEveryDayConf;
    }

    /**新手任务配置 */
    private _taskNewHandConf: Map<number, ITaskNewHandConf> = new Map<number, ITaskNewHandConf>();
    public get taskNewHandConf(): Map<number, ITaskNewHandConf> {
        return this._taskNewHandConf;
    }

    /**循环任务配置 */
    private _taskRoundConf: Map<number, ITaskNewHandConf> = new Map<number, ITaskNewHandConf>();
    public get taskRoundConf(): Map<number, ITaskNewHandConf> {
        return this._taskRoundConf;
    }

    /**奖励任务配置 */
    private _taskRewardConf: ITaskRewardConf[] = [];
    public get taskRewardConf(): ITaskRewardConf[] {
        return this._taskRewardConf;
    }
    
    /**幸运碰碰乐 */
    private _gameLckyConf: Map<number, IGameLuckyConf> = new Map<number, IGameLuckyConf>();
    public get gameLckyConf(): Map<number, IGameLuckyConf> {
        return this._gameLckyConf;
    }

    /**活动配置表 */
    private _activeConfigConf:IActiveConfigConf = {} as IActiveConfigConf ;
    public get activeConfigConf(): IActiveConfigConf {
        return this._activeConfigConf;
    }

    /**规则富文本 */
    private _textConf: Map<number, ITextConf> = new Map<number, ITextConf>();
    public get textConf(): Map<number, ITextConf> {
        return this._textConf;
    }

    /**礼包配置 */
    private _giftConf: Map<number, IGiftConf> = new Map<number, IGiftConf>();
    public get giftConf(): Map<number, IGiftConf> {
        return this._giftConf;
    }

    /**宝箱配置 */
    private _boxConf: Map<number, IBoxConf> = new Map<number, IBoxConf>();
    public get boxConf(): Map<number, IBoxConf> {
        return this._boxConf;
    }

    /**道具购买 */
    private _itemBuyConf: Map<number, IItemBuyConf> = new Map<number, IItemBuyConf>();
    public get itemBuyConf(): Map<number, IItemBuyConf> {
        return this._itemBuyConf;
    }
    
    /**转盘点券配置 */
    private _discCouponConf: Map<number, IDiscCouponConf> = new Map<number, IDiscCouponConf>();
    public get discCouponConf(): Map<number, IDiscCouponConf> {
        return this._discCouponConf;
    }
    
    private _levelConf: Map<number, ILevelConf> = new Map<number, ILevelConf>();
    /**等级配置 */
    public get levelConf(): Map<number, ILevelConf> {
        return this._levelConf;
    }

    private _gameTimeConf: Map<number, IGameTimeConf> = new Map<number, IGameTimeConf>();
    /**游戏时来运转 */
    public get gameTimeConf(): Map<number, IGameTimeConf> {
        return this._gameTimeConf;
    }

    private _greatAwardConf: Map<number, IGreatAwardConf> = new Map<number, IGreatAwardConf>();
    /**等级配置 */
    public get greatAwardConf(): Map<number, IGreatAwardConf> {
        return this._greatAwardConf;
    }
    
    private _vipConf: Map<number, IVipConf> = new Map<number, IVipConf>();
    /**vip配置 */
    public get vipConf(): Map<number, IVipConf> {
        return this._vipConf;
    }

    private _gameDrawTaskConf: Map<number, IGameDrawTaskConf> = new Map<number, IGameDrawTaskConf>();
    /**翻牌有礼 */
    public get gameDrawTaskConf(): Map<number, IGameDrawTaskConf> {
        return this._gameDrawTaskConf;
    }

    private _gameDrawConf: IGameDrawConf = {} as IGameDrawConf;
    /**翻牌有礼奖励说明数据 */
    public get gameDrawConf(): IGameDrawConf {
        return this._gameDrawConf;
    }

    private _activeDragonConf: Map<number, IActiveDragonConf> = new Map<number, IActiveDragonConf>();
    /**神龙宝藏 */
    public get activeDragonConf(): Map<number, IActiveDragonConf> {
        return this._activeDragonConf;
    }

    private _gameFingerConf: IGameFingerConf = {} as IGameFingerConf;
    /**金手指 */
    public get gameFingerConf(): IGameFingerConf {
        return this._gameFingerConf;
    }

    private _fuKaConf: Map<number, IFuKaConf> = new Map<number, IFuKaConf>();
    /**福卡 */
    public get fuKaConf(): Map<number, IFuKaConf> {
        return this._fuKaConf;
    }

    private _fuKaPayExchangeConf: Map<number, IFuKaPayExchangeConf> = new Map<number, IFuKaPayExchangeConf>();
    /**物品兑换表 */
    public get fuKaPayExchangeConf(): Map<number, IFuKaPayExchangeConf> {
        return this._fuKaPayExchangeConf;
    }

    private _freeDrawConf: Map<number, IFreeDrawConf> = new Map<number, IFreeDrawConf>();
    /**免费抽奖 */
    public get freeDrawConf(): Map<number, IFreeDrawConf> {
        return this._freeDrawConf;
    }

    private _foodRankConf: Map<number, IFoodRankConf> = new Map<number, IFoodRankConf>();
    /**美食排行 */
    public get foodRankConf(): Map<number, IFoodRankConf> {
        return this._foodRankConf;
    }

    private _foodInviteConf: Map<number, IFoodInvite> = new Map<number, IFoodInvite>();
    /**美食排行 */
    public get foodInviteConf(): Map<number, IFoodInvite> {
        return this._foodInviteConf;
    }

    private _foodConvertConf: Map<number, IFoodConvert[]> = new Map<number, IFoodConvert[]>();
    /**美食排行 */
    public get foodConvertConf(): Map<number, IFoodConvert[]> {
        return this._foodConvertConf;
    }

    private _signDayConf: Map<number, ISignDayConf[]> = new Map<number, ISignDayConf[]>();
    /**签到配置天 */
    public get signDayConf(): Map<number, ISignDayConf[]> {
        return this._signDayConf;
    }
    
    private _signMonthConf: Map<number, ISignMonthConf> = new Map<number, ISignMonthConf>();
    /**签到配置月 */
    public get signMonthConf(): Map<number, ISignMonthConf> {
        return this._signMonthConf;
    }

    private _freeCoinConf: Map<number, IFreeCoinConf> = new Map<number, IFreeCoinConf>();
    /**免费鱼币 */
    public get freeCoinConf(): Map<number, IFreeCoinConf> {
        return this._freeCoinConf;
    }
    private _vipDiscConf: Map<number, IVipDiscConf> = new Map<number, IVipDiscConf>();
    /**vip转盘 */
    public get vipDiscConf(): Map<number, IVipDiscConf> {
        return this._vipDiscConf;
    }
    
    private _newGrowTaskConf: Map<number, INewGrowTaskConf> = new Map<number, INewGrowTaskConf>();
    /**新手成长配置 */
    public get newGrowTaskConf(): Map<number, INewGrowTaskConf> {
        return this._newGrowTaskConf;
    }

    private _newGrowRewardConf: Map<number, INewGrowRewardConf> = new Map<number, INewGrowRewardConf>();
    /**新手成长奖励配置 */
    public get newGrowRewardConf(): Map<number, INewGrowRewardConf> {
        return this._newGrowRewardConf;
    }

    private _activeCenterConf: Map<number, IActiveCenterConf> = new Map<number, IActiveCenterConf>();
    /**活动中心配置 */
    public get activeCenterConf(): Map<number, IActiveCenterConf> {
        return this._activeCenterConf;
    }

    private _shopSecretConf: Map<number, IShopSecretConf> = new Map<number, IShopSecretConf>();
    /**神秘商店配置 */
    public get shopSecretConf(): Map<number, IShopSecretConf> {
        return this._shopSecretConf;
    }

    private _rankListConf: Map<number, IRankListConf> = new Map<number, IRankListConf>();
    /**排行榜 */
    public get rankListConf(): Map<number, IRankListConf> {
        return this._rankListConf;
    }

    private _freeExchangeConf: Map<number, IFreeExchangeConf> = new Map<number, IFreeExchangeConf>();
    /**我要奖券 */
    public get freeExchangeConf(): Map<number, IFreeExchangeConf> {
        return this._freeExchangeConf;
    }

    private _shopExchangeOverseas: Map<number, IShopExchangeOverseasConf> = new Map<number, IShopExchangeOverseasConf>();
    /**大厅物品兑换表 */
    public get shopExchangeOverseas(): Map<number, IShopExchangeOverseasConf> {
        return this._shopExchangeOverseas;
    }

    private _guidanceConf: Map<number, IGuidanceConf> = new Map<number, IGuidanceConf>();
    /**新手引导 */
    public get guidanceConf(): Map<number, IGuidanceConf> {
        return this._guidanceConf;
    }

    private _activityDrawConf: IActivityDrawConf = {} as IActivityDrawConf;
    /**大厅翻牌有礼奖励说明数据 */
    public get activityDrawConf(): IActivityDrawConf {
        return this._activityDrawConf;
    }


    private _guidanceTriggerConf: Map<number, IGuidanceTriggerConf> = new Map<number, IGuidanceTriggerConf>();
    /**触发引导 */
    public get guidanceTriggerConf(): Map<number, IGuidanceTriggerConf> {
        return this._guidanceTriggerConf;
    }

    private _shipLogTaskConf: Map<number, IShipLogTaskConf> = new Map<number, IShipLogTaskConf>();
    /**航海日记任务配置 */
    public get shipLogTaskConf(): Map<number, IShipLogTaskConf> {
        return this._shipLogTaskConf;
    }

    _shipLogLvConf: Map<number, IShipLogLvConf> = new Map<number, IShipLogLvConf>();
    /**航海日记等级配置 */
    public get shipLogLvConf(): Map<number, IShipLogLvConf> {
        return this._shipLogLvConf;
    }

    private _shipLogGiftConf: Map<number, IShipLogGiftConf> = new Map<number, IShipLogGiftConf>();
    /**航海日记礼包配置 */
    public get shipLogGiftConf(): Map<number, IShipLogGiftConf> {
        return this._shipLogGiftConf;
    }

    private _wingSkillConf: Map<number, IWingSkillConf> = new Map<number, IWingSkillConf>();
    /**技能翅膀 */
    public get wingSkillConf(): Map<number, IWingSkillConf> {
        return this._wingSkillConf;
    }
    
    private _activeItemConf: Map<number, IActiveItemConf> = new Map<number, IActiveItemConf>();
    /**道具大放送 */
    public get activeItemConf(): Map<number, IActiveItemConf> {
        return this._activeItemConf;
    }

    private _happyFishConf: Map<number, IHappyFishConf> = new Map<number, IHappyFishConf>();
    /**欢乐捕鱼 */
    public get happyFishConf(): Map<number, IHappyFishConf> {
        return this._happyFishConf;
    }

    private _onlineConf: Map<number, IOnlineConf> = new Map<number, IOnlineConf>();
    /**在线礼包 */
    public get onlineConf(): Map<number, IOnlineConf> {
        return this._onlineConf;
    }
    
    private _giftFestivalConf: Map<number, IGiftFestivalConf> = new Map<number, IGiftFestivalConf>();
    /**节日礼包时间 */
    public get giftFestivalConf(): Map<number, IGiftFestivalConf> {
        return this._giftFestivalConf;
    }

    private _everydayAroundConf: Map<number, IEverydayAroundConf> = new Map<number, IEverydayAroundConf>();
    /**幸运转转乐 */
    public get everydayAroundConf(): Map<number, IEverydayAroundConf> {
        return this._everydayAroundConf;
    }

    private _activeLuckAroundConf: IActiveLuckAroundConf = {} as IActiveLuckAroundConf;
    /**神秘宝藏 */
    public get activeLuckAroundConf(): IActiveLuckAroundConf {
        return this._activeLuckAroundConf;
    }

    private _languageConf: Map<string, ILanguageConf> = new Map<string, ILanguageConf>();
    /**多语言 */
    public get languageConf(): Map<string, ILanguageConf> {
        return this._languageConf;
    }

    private _betTypeConf: Map<number, IBetTypeConf> = new Map<number, IBetTypeConf>();
    /**投注配置表 */
    public get betTypeConf(): Map<number, IBetTypeConf> {
        return this._betTypeConf;
    }

    private _pigConf: Map<number, IPigConf> = new Map<number, IPigConf>();
    /**金猪 */
    public get pigConf(): Map<number, IPigConf> {
        return this._pigConf;
    }

    private _activeGodConf: Map<number, IActiveGodConf> = new Map<number, IActiveGodConf>();
    /**天命赐福 */
    public get activeGodConf(): Map<number, IActiveGodConf> {
        return this._activeGodConf;
    }

    private _activeGodSourceConf: Map<number, IActiveGodSourceConf> = new Map<number, IActiveGodSourceConf>();
    /**天命赐福获取途径 */
    public get activeGodSourceConf(): Map<number, IActiveGodSourceConf> {
        return this._activeGodSourceConf;
    }

    private _luckFuKaConf: Map<number, ILuckFuKaConf> = new Map<number, ILuckFuKaConf>();
    /**开炮抽福卡 */
    public get luckFuKaConf(): Map<number, ILuckFuKaConf> {
        return this._luckFuKaConf;
    }

    private _batteryLevelConf: Map<number, IBatteryLevelConf> = new Map<number, IBatteryLevelConf>();
    /**升级炮倍配置 */
    public get batteryLevelConf(): Map<number, IBatteryLevelConf> {
        return this._batteryLevelConf;
    }

    private _foodDropConf: Map<number, IFoodDropConf> = new Map<number, IFoodDropConf>();
    /**美食掉落配置 */
    public get foodDropConf(): Map<number, IFoodDropConf> {
        return this._foodDropConf;
    }

    private _betListConf: Map<number, IBetListConf> = new Map<number, IBetListConf>();
    /**投注类型配置表 */
    public get betListConf(): Map<number, IBetListConf> {
        return this._betListConf;
    }

    private _inviteBonusConf: Map<number, IInviteBonusConf> = new Map<number, IInviteBonusConf>();
    /**邀请奖励 */
    public get inviteBonusConf(): Map<number, IInviteBonusConf> {
        return this._inviteBonusConf;
    }

    private _threeDaysConf: Map<number, IThreeDaysConf> = new Map<number, IThreeDaysConf>();
    /**三日恭迎礼 */
    public get threeDaysConf(): Map<number, IThreeDaysConf> {
        return this._threeDaysConf;
    }

    analysisFishRouteConf(callBack:Function){
        if(this._fishRouteConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("FishLineRoute").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const route = JSON.parse(response[index]);
                    let routeConf = {} as IFishRouteConf;
                    routeConf.id = route.id;
                    routeConf.totalTime = route.totalTime;
                    routeConf.routeArray = route.routeArray;
                    this._fishRouteConf.set(routeConf.id,routeConf)
                }

                callBack && callBack()
            })
        }
    }

    analysisRoomSettingConf(callBack:Function){
        if(this._roomList.size > 0){
            callBack && callBack()
        }else{
            let analysisRoom = (response:any)=>{
                response.sort((a:any,b:any)=>{
                    let _a = JSON.parse(a);
                    let _b = JSON.parse(b);
        
                    return _a.id - _b.id;
                })
        
                for (let index = 0; index < response.length; index++) {
                    const roomInfo = JSON.parse(response[index]);
                    let room = {} as IRoom;
                    room.imgUrl = roomInfo.imgUrl;
                    room.id = roomInfo.id;
                    room.name = roomInfo.name;
                    room.roomType = roomInfo.roomType;
                    room.gunCoefficient = roomInfo.gunCoefficient;
                    room.lvMin = roomInfo.lvMin;
                    room.goldMin = roomInfo.goldMin;
                    room.goldMax = roomInfo.goldMax;
                    room.loadingBig = Number(roomInfo.loadingBig);
        
                    room.loadingSmall = []
                    if(roomInfo.loadingSmall != ""){
                        roomInfo.loadingSmall.split(";").forEach(element => {
                            room.loadingSmall.push(Number.parseInt(element));
                        });
                    }
                    
                    room.fish_call_max = roomInfo.fish_call_max;
                    room.state = roomInfo.state;
                    room.bgMusic = roomInfo.bgMusic;
                    room.bgImg = roomInfo.bgImg;
                    room.cannon = [];
                    room.roomExFishList = [];
                    room.roomFishList = [];
                    room.showFishList = [];
                    room.roomFish = [];
                    if(roomInfo.cannon != ""){
                        roomInfo.cannon.split(";").forEach(element => {
                            room.cannon.push(Number.parseInt(element));
                        });
                    }
        
                    room.cannon.sort((a,b)=>{
                        return a - b;
                    });
                    room.battery = this.getNumberList(roomInfo.battery);
        
                    if(roomInfo.roomFishId != ""){
                        roomInfo.roomFishId.split(";").forEach(element => {
                            room.roomFishList.push(Number.parseInt(element));
                        });
                    }
                    if(roomInfo.showFishId != ""){
                        roomInfo.showFishId.split(";").forEach(element => {
                            room.showFishList.push(Number.parseInt(element));
                        });
                    }
                    if(roomInfo.roomFish != ""){
                        roomInfo.roomFish.split("|").forEach(fishIdString => {
                            let fishIdList:number[] = [];
                            fishIdString.split(";").forEach((fishId)=>{
                                fishIdList.push(Number(fishId));
                            })
                            room.roomFish.push(fishIdList);
                        });
                    }
                    room.roomChoose = roomInfo.roomChoose;
                    room.roomChooseVip = roomInfo.roomChooseVip;
                    room.firstEnter = roomInfo.firstEnter;
                    room.fishCallMax = roomInfo.fishCallMax;
                    room.gameName = roomInfo.gameName;
                    room.avengeGift = this.getNumberList(roomInfo.avengeGift);
                    room.goldMust = roomInfo.goldMust;
                    room.giftPrefer = roomInfo.giftPrefer;
                    room.giftContinue = roomInfo.giftContinue;
                    room.bankruptQuit = roomInfo.bankruptQuit;
                    room.vipLevel = roomInfo.vipLevel;
                    room.propsUse = this.getNumberList(roomInfo.propsUse);
                    room.wingMulti = roomInfo.wingMulti;
                    room.dropFood = roomInfo.dropFood;
                    room.produceShow = this.getNumberList(roomInfo.produceShow);
                    room.bombUse = roomInfo.bombUse;
                    room.autoBattery = roomInfo.autoBattery;
                    
                    this._roomList.set(room.id,room)
                }
            }

            ConfigManager.getInstance().getConfigJson("RoomSettingConf").then((response:any)=>{
                analysisRoom(response);
                callBack && callBack()
            })
        }
    }

    analysisMarqueeSettingConf(callBack:Function){
        if(this._marqueeList.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("MarqueeSettingConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const marqueeInfo = JSON.parse(response[index]);
                    let marqueeItem = {} as IMarquee;
                    marqueeItem.id = marqueeInfo.id;
                    marqueeItem.name = marqueeInfo.name;
                    marqueeItem.delayTime = marqueeInfo.delayTime;
                    marqueeItem.announcementTimes = marqueeInfo.announcementTimes;
                    marqueeItem.announcementTxt = marqueeInfo.announcementTxt;
                    this._marqueeList.set(marqueeItem.id,marqueeItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisMapConfData(callBack:Function){
        if(this._mapConfList.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("MapConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const mapConfInfo = JSON.parse(response[index]);
                    let mapConfItem = {} as IMapConf;
                    mapConfItem.id = mapConfInfo.id;
                    mapConfItem.name = mapConfInfo.name;
                    mapConfItem.roomId = mapConfInfo.roomId;
                    mapConfItem.stageFishId = mapConfInfo.stageFishId;
                    mapConfItem.bossType = mapConfInfo.bossType;
                    mapConfItem.bgRes = mapConfInfo.bgRes;
                    mapConfItem.bgMusic = mapConfInfo.bgMusic;
                    this._mapConfList.set(mapConfItem.id,mapConfItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisFishSetting(callBack:Function){
        if(this._fishSettingList.size > 0)
        {
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("FishSettingConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const mapConfInfo = JSON.parse(response[index]);
                    let fishSettingItem = {} as IFishSetting;
                    fishSettingItem.id = mapConfInfo.id;
                    fishSettingItem.name = mapConfInfo.name;
                    fishSettingItem.resId = mapConfInfo.resId;
                    fishSettingItem.icon = mapConfInfo.icon;
                    fishSettingItem.fishType = mapConfInfo.fishType;
                    fishSettingItem.ratioMin = mapConfInfo.ratioMin;
                    fishSettingItem.ratioMax = mapConfInfo.ratioMax;
                    fishSettingItem.showLayer = mapConfInfo.showLayer;
                    fishSettingItem.shadow = mapConfInfo.shadow;
                    fishSettingItem.shadowOffset = mapConfInfo.shadowOffset;
                    fishSettingItem.shadowType = mapConfInfo.shadowType;
                    fishSettingItem.resScale = mapConfInfo.resScale;
                    fishSettingItem.giveFishCoins = mapConfInfo.giveFishCoins;
                    fishSettingItem.deathEffect = mapConfInfo.deathEffect;
                    fishSettingItem.deadShake = mapConfInfo.deadShake;
                    fishSettingItem.deadMove = mapConfInfo.deadMoveDistance;
                    fishSettingItem.deadMoveTime = mapConfInfo.deadMoveTime;
                    fishSettingItem.deadSpeed = mapConfInfo.deadSpeed;
                    fishSettingItem.musicRate = mapConfInfo.musicRate;
                    fishSettingItem.coinNum = mapConfInfo.coinNum;
                    fishSettingItem.fishDish = mapConfInfo.fishDish;
                    fishSettingItem.rewardType = mapConfInfo.rewardType;
                    fishSettingItem.warning = mapConfInfo.warning;
                    fishSettingItem.showBegin = mapConfInfo.showBegin;
                    fishSettingItem.showEnd = mapConfInfo.showEnd;
    
                    fishSettingItem.musicRes = [];
                    if (mapConfInfo.musicRes != "") {
                        let musicRes = mapConfInfo.musicRes.split(";");
                        for (let i = 0; i < musicRes.length; i++) {
                            fishSettingItem.musicRes.push(musicRes[i]);
                        }
                    }
    
                    fishSettingItem.radius = []
                    if (mapConfInfo.radius != "") {
                        let radius = mapConfInfo.radius.split(";");
                        for (let i = 0; i < radius.length; i++) {
                            fishSettingItem.radius.push(parseFloat(radius[i]));
                        }
                    }
    
                    if (mapConfInfo.lockMiddle != "") {
                        let lockMiddles = mapConfInfo.lockMiddle.split(";")
                        if (lockMiddles.length == 2) {
                            fishSettingItem.lockMiddle = cc.v3(parseFloat(lockMiddles[0]), parseFloat(lockMiddles[1]));
                        }
                    }
    
                    if (mapConfInfo.colliderOffset != "") {
                        let colliderOffsets = mapConfInfo.colliderOffset.split(";")
                        if (colliderOffsets.length == 2) {
                            fishSettingItem.colliderOffset = cc.v3(parseFloat(colliderOffsets[0]), parseFloat(colliderOffsets[1]));
                        }
                    }
                    
                    fishSettingItem.colliderPoints = []
                    if (mapConfInfo.colliderPoints != "") {
                        let colliderPoints = mapConfInfo.colliderPoints.split("|");
                        for (let i = 0; i < colliderPoints.length; i++) {
                            let colliderPoint = colliderPoints[i].split(";");
                            fishSettingItem.colliderPoints.push(cc.v2(parseFloat(colliderPoint[0]), parseFloat(colliderPoint[1])));
                        }
                    }
                    
                    fishSettingItem.illustratedImg = mapConfInfo.illustratedImg;
                    fishSettingItem.killImg = mapConfInfo.killImg;
                    fishSettingItem.ratioJump = mapConfInfo.ratioJump;
                    fishSettingItem.desc = mapConfInfo.desc;
                    fishSettingItem.bigWinStar = [];
                    this.getSplit(mapConfInfo.bigWinStar,fishSettingItem.bigWinStar);
                    
                    this._fishSettingList.set(fishSettingItem.id,fishSettingItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisItemConf(callBack:Function){
        if(this._itemConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ItemConf").then((response:any)=>{
                this.sortResponse(response,"showOrder")
    
                for (let index = 0; index < response.length; index++) {
                    const mapConfInfo = JSON.parse(response[index]) 
                    let ItemConfItem = {} as IItemConf;
                    ItemConfItem.id = mapConfInfo.id;
                    ItemConfItem.name = mapConfInfo.name;
                    ItemConfItem.text = mapConfInfo.text;
                    ItemConfItem.icon = mapConfInfo.icon;
                    ItemConfItem.type = mapConfInfo.type;
                    ItemConfItem.show = mapConfInfo.show;
                    ItemConfItem.showCondition = mapConfInfo.showCondition;
                    ItemConfItem.showOrder = mapConfInfo.showOrder;
                    ItemConfItem.way = mapConfInfo.way;
                    ItemConfItem.wayId = mapConfInfo.wayId.split(";");
                    ItemConfItem.wayText = mapConfInfo.wayText;
                    ItemConfItem.wayNumber = mapConfInfo.wayNumber;
                    ItemConfItem.time = mapConfInfo.time;
                    ItemConfItem.attireId = mapConfInfo.attireId;
    
                    this._itemConf.set(ItemConfItem.id,ItemConfItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisBatteryConf(callBack:Function){
        if(this._batteryConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("BatteryConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const mapConfInfo = JSON.parse(response[index]);
                    let BatteryConfItem = {} as IBatteryConf;
                    BatteryConfItem.id = mapConfInfo.id;
                    BatteryConfItem.name = mapConfInfo.name;
                    BatteryConfItem.fireSpeed = mapConfInfo.fireSpeed;
                    BatteryConfItem.fireViolent = mapConfInfo.fireViolent;
                    BatteryConfItem.gunImg = mapConfInfo.gunImg;
                    BatteryConfItem.baseImg = mapConfInfo.baseImg;
                    BatteryConfItem.bulletSpeed = mapConfInfo.bulletSpeed;
                    BatteryConfItem.bulletViolent = mapConfInfo.bulletViolent;
                    BatteryConfItem.bulletImg = mapConfInfo.bulletImg;
                    BatteryConfItem.netImg = mapConfInfo.netImg;
                    BatteryConfItem.netRadius = mapConfInfo.netRadius;
                    BatteryConfItem.bubbleColor = mapConfInfo.bubbleColor;
                    BatteryConfItem.gunImgPackage = mapConfInfo.gunImgPackage;
                    BatteryConfItem.batteryScale = mapConfInfo.scale;
                    if (mapConfInfo.gunOffset != "") {
                        let offset = mapConfInfo.gunOffset.split(";");
                        BatteryConfItem.gunOffset = cc.v3(offset[0],offset[1])
                    }
    
                    BatteryConfItem.gunHeight = mapConfInfo.gunHeight;
                    BatteryConfItem.bulletPos = []
                    if (mapConfInfo.bulletPos != "") {
                        let posV = mapConfInfo.bulletPos.split("|");
                        for (let i = 0; i < posV.length; i++) {
                            let pos = posV[i].split(";");
                            BatteryConfItem.bulletPos.push(cc.v3(pos[0],pos[1]))
                        }
                    }
                    BatteryConfItem.installWing = mapConfInfo.installWing;
                    
                    this._batteryConf.set(BatteryConfItem.id,BatteryConfItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisWingConf(callBack:Function){
        if(this._wingConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("WingConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const mapConfInfo = JSON.parse(response[index]);
                    let WingConfItem = {} as IWingConf;
                    WingConfItem.id = mapConfInfo.id;
                    WingConfItem.name = mapConfInfo.name;
                    WingConfItem.wingImg = mapConfInfo.wingImg;
                    WingConfItem.killImg = mapConfInfo.killImg;
        
                    this._wingConf.set(WingConfItem.id,WingConfItem)
                }

                callBack && callBack()
            })
        }
    }

    analyShopConf(callBack:Function){
        if(this._shopConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ShopConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const shopInfo = JSON.parse(response[index]);
                    let shopConfItem = {} as IShopConf;
                    shopConfItem.id = shopInfo.id,
                    shopConfItem.name = shopInfo.name,
                    shopConfItem.type = shopInfo.type,
                    shopConfItem.reward = shopInfo.reward,
                    shopConfItem.rewardNumber = shopInfo.rewardNumber,//没用
                    shopConfItem.payItem = shopInfo.payItem,
                    shopConfItem.payNumber = shopInfo.payNumber,
                    shopConfItem.doubleNum = shopInfo.doubleNum,
                    shopConfItem.added = shopInfo.added,
                    shopConfItem.vipExp = shopInfo.vipExp,
                    shopConfItem.show = shopInfo.show,
                    shopConfItem.mulNum = shopInfo.mulNum,
                    shopConfItem.mulTimes = shopInfo.mulTimes,
                    shopConfItem.blessingValue = shopInfo.blessingValue,
                    shopConfItem.vipShop = shopInfo.vipShop,
                    shopConfItem.rewardEx = [];
                    this.getReward(shopInfo.rewardEx,shopConfItem.rewardEx);
    
                    this._shopConf.set(shopConfItem.id,shopConfItem);
                    if(shopConfItem.type == 4){//红包
                        this._isShowPacket = true;
                    }
                    if(shopConfItem.mulNum > 1 && shopConfItem.mulTimes > 0){
                        this._isShowMulNum = true;
                    }
                }

                callBack && callBack()
            })
        }
    }

    analyTaskEveryDayConf(callBack:Function){
        if(this._taskEveryDayConf.size){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("TaskEveryDayConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const taskEveryDayInfo = JSON.parse(response[index]);
                    let taskEveryDayInfoItem = {} as ITaskEveryDayConf;
                    taskEveryDayInfoItem.id = taskEveryDayInfo.id,
                    taskEveryDayInfoItem.targetType = taskEveryDayInfo.targetType,
                    taskEveryDayInfoItem.target = taskEveryDayInfo.target,
                    taskEveryDayInfoItem.reward = []
                    if (taskEveryDayInfo.reward != ""){
                        let reward = taskEveryDayInfo.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                if(_rewards.length == 2){
                                    let rewardItem = {} as IReward
                                    rewardItem.id = Number(_rewards[0])
                                    rewardItem.count = Number(_rewards[1])
                                    taskEveryDayInfoItem.reward.push(rewardItem)
                                }
                            }
                        }
                    }
                    
                    taskEveryDayInfoItem.name = taskEveryDayInfo.name,
                    taskEveryDayInfoItem.text = taskEveryDayInfo.text,
                    taskEveryDayInfoItem.openUI = taskEveryDayInfo.openUI,
                    
                    taskEveryDayInfoItem.condition = []
                    if (taskEveryDayInfo.condition != ""){
                        let conditions = taskEveryDayInfo.condition.split(";")
                        for (let i = 0; i < conditions.length; i++) {
                            taskEveryDayInfoItem.condition.push(conditions[i])
                        }
                    }
    
                    this._taskEveryDayConf.set(taskEveryDayInfoItem.id,taskEveryDayInfoItem)
                }

                callBack && callBack()
            })
        }
    }

    analyTaskNewHandConf(callBack:Function){
        if(this._taskNewHandConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("TaskNewConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const taskNewHandInfo = JSON.parse(response[index]);
                    let taskNewHandInfoItem = {} as ITaskNewHandConf;
                    taskNewHandInfoItem.id = taskNewHandInfo.id,
                    taskNewHandInfoItem.targetType = taskNewHandInfo.targetType,
                    taskNewHandInfoItem.target = taskNewHandInfo.target,
                    taskNewHandInfoItem.reward = []
                    if (taskNewHandInfo.reward != ""){
                        let reward = taskNewHandInfo.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                if(_rewards.length == 2){
                                    let rewardItem = {} as IReward
                                    rewardItem.id = Number(_rewards[0])
                                    rewardItem.count = Number(_rewards[1])
                                    taskNewHandInfoItem.reward.push(rewardItem)
                                }
                            }
                        }
                    }
                    taskNewHandInfoItem.text = taskNewHandInfo.text,
                    taskNewHandInfoItem.condition = []
                    if (taskNewHandInfo.condition != ""){
                        let conditions = taskNewHandInfo.condition.split(":")
                        for (let i = 0; i < conditions.length; i++) {
                            taskNewHandInfoItem.condition.push(Number(conditions[i]))
                        }
                    }
                    
                    this._taskNewHandConf.set(taskNewHandInfoItem.id,taskNewHandInfoItem)
                }
                
                callBack && callBack()
            })
        }
    }

    analyTaskRoundConf(callBack:Function){
        if(this._taskRoundConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("TaskRoundConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const taskRounddInfo = JSON.parse(response[index]);
                    let taskRoundInfoItem = {} as ITaskNewHandConf;
                    taskRoundInfoItem.id = taskRounddInfo.id,
                    taskRoundInfoItem.targetType = taskRounddInfo.targetType,
                    taskRoundInfoItem.target = taskRounddInfo.target,
                    taskRoundInfoItem.reward = []
                    if (taskRounddInfo.reward != ""){
                        let reward = taskRounddInfo.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                if(_rewards.length == 2){
                                    let rewardItem = {} as IReward
                                    rewardItem.id = Number(_rewards[0])
                                    rewardItem.count = Number(_rewards[1])
                                    taskRoundInfoItem.reward.push(rewardItem)
                                }
                            }
                        }
                    }
                    taskRoundInfoItem.text = taskRounddInfo.text,
                    taskRoundInfoItem.condition = []
                    if (taskRounddInfo.condition != ""){
                        let conditions = taskRounddInfo.condition.split(":")
                        for (let i = 0; i < conditions.length; i++) {
                            taskRoundInfoItem.condition.push(Number(conditions[i]))
                        }
                    }
                    
                    this._taskRoundConf.set(taskRoundInfoItem.id,taskRoundInfoItem)
                }
                
                callBack && callBack()
            })
        }
    }

    analyTaskRewardConf(callBack:Function){
        if(this._taskRewardConf.length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("TaskRewardConf").then((response:any)=>{
                response.sort((a:any,b:any)=> a.id - b.id)
    
                for (let index = 0; index < response.length; index++) {
                    const taskRewardInfo = JSON.parse(response[index]);
                    let taskRewardInfoItem = {} as ITaskRewardConf;
                    taskRewardInfoItem.id = taskRewardInfo.id,
                    taskRewardInfoItem.type = taskRewardInfo.type,
                    taskRewardInfoItem.reward = Number(taskRewardInfo.reward)
                    taskRewardInfoItem.condition = Number(taskRewardInfo.condition)
    
                    this._taskRewardConf.push(taskRewardInfoItem)
                }
                this._taskRewardConf.sort((a, b) => { return a.condition - b.condition });

                callBack && callBack()
            })
        }
    }

    analysisGiftConf(callBack:Function){
        if(this._giftConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("GiftConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const confItem = JSON.parse(response[index]);
                    let conf = {} as IGiftConf;
                    conf.id = confItem.id;
                    conf.name = confItem.name;
                    conf.type = confItem.type;
                    conf.reward = []
                    if (confItem.reward){
                        let reward = confItem.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                if(_rewards.length == 2){
                                    let rewardItem = {} as IReward
                                    rewardItem.id = Number(_rewards[0])
                                    rewardItem.count = Number(_rewards[1])
                                    conf.reward.push(rewardItem)
                                }
                            }
                        }
                    }

                    conf.boxId = confItem.boxId;
                    conf.payItem = confItem.payItem;
                    conf.value = confItem.value;
                    conf.originValue = confItem.originValue;
                    conf.power = confItem.power;
                    conf.preferential = confItem.preferential;
                    conf.limitTimes = confItem.limitTimes;
                    conf.limitDay = confItem.limitDay;
                    conf.limitGift = [];
                    if (confItem.limitGift) {
                        let limitGifts = confItem.limitGift.split(";")
                        for (let i = 0; i < limitGifts.length; i++) {
                            if (limitGifts[i]) {
                                conf.limitGift.push(Number(limitGifts[i]))
                            }
                        }
                    }
                    conf.order = confItem.order;
                    conf.vipShow = this.getNumberList(confItem.vipShow);
                    this._giftConf.set(conf.id,conf)
                }

                callBack && callBack()
            })
        }
    }

    analysisBoxConf(callBack:Function){
        if(this._boxConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("BoxConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const confItem = JSON.parse(response[index]);
                    let conf = {} as IBoxConf;
                    conf.id = confItem.id;
                    conf.name = confItem.name;
                    conf.max = confItem.max;
                    conf.coin = confItem.coin;
                    conf.reward = [];
                    this.getReward(confItem.reward,conf.reward);
                    conf.icon = confItem.icon;
                    conf.animate = confItem.animate;
                    conf.valueJump = confItem.valueJump;

                    this._boxConf.set(conf.id,conf);
                }

                callBack && callBack()
            })
        }
    }

    analysisItemBuyConf(callBack:Function){
        if(this._itemBuyConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ItemBuyConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const confItem = JSON.parse(response[index]);
                    let conf = {} as IItemBuyConf;
                    conf.id = confItem.id;
                    conf.num = confItem.num;
                    conf.payItem = confItem.payItem;
                    conf.payNum = confItem.payNum;
                    conf.limitVip = confItem.limitVip;
                    conf.limitNum = confItem.limitNum;
                    conf.type = confItem.type;
                    this._itemBuyConf.set(conf.id,conf);
                }

                callBack && callBack()
            })
        }
    }

    analysisGameLuckyConf(callBack:Function){
        if(this._gameLckyConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("GameLuckyConf").then((response:any)=>{
                response.sort((a:any,b:any)=>{
                    a.id - b.id
                })
    
                for (let index = 0; index < response.length; index++) {
                    const confItem = JSON.parse(response[index]);
                    let conf = {} as IGameLuckyConf;
                    conf.id = confItem.id;
                    conf.ball = confItem.ball;
                    conf.type = confItem.type;
                    conf.reward = {} as IReward;
                    this.getReward(confItem.reward,conf.reward,false);
                    this._gameLckyConf.set(conf.id,conf)
                }

                callBack && callBack()
            })
        }
    }
    
    analysisActiveConfig(callBack:Function){
        if(Object.keys(this._activeConfigConf).length > 0){
            callBack && callBack()
            return;
        }
        ConfigManager.getInstance().getConfigJson("ActiveConfigConf").then((response:any)=>{
            const activeConfig = JSON.parse(response[0]) 
            this._activeConfigConf.pig = []
            this.getReward(activeConfig.big,this._activeConfigConf.pig,true);
            this._activeConfigConf.activeLuckAround = {} as IReward;
            this.getReward(activeConfig.activeLuckAround,this._activeConfigConf.activeLuckAround,false);
            this._activeConfigConf.activeDragon = activeConfig.activeDragon;
            this._activeConfigConf.activeDragonValue = activeConfig.activeDragonValue;
            this._activeConfigConf.shopSecret = activeConfig.shopSecret;
            this._activeConfigConf.gunDisc1 = activeConfig.gunDisc1;
            this._activeConfigConf.gunDisc10 = activeConfig.gunDisc10;
            this._activeConfigConf.gameLuckyItem = activeConfig.gameLuckyItem;
            this._activeConfigConf.gameLuckyValue = activeConfig.gameLuckyValue;
            this._activeConfigConf.gameTime1 = {} as IReward;
            this.getReward(activeConfig.gameTime1,this._activeConfigConf.gameTime1,false);
            this._activeConfigConf.gameTime10 = {} as IReward;
            this.getReward(activeConfig.gameTime10,this._activeConfigConf.gameTime10,false);
            this._activeConfigConf.gameDrawItem = activeConfig.gameDrawItem;
            this._activeConfigConf.gameDrawValue = activeConfig.gameDrawValue;
            this._activeConfigConf.gameDrawTimes = activeConfig.gameDrawTimes;
            this._activeConfigConf.gameFingerItem = activeConfig.gameFingerItem;
            this._activeConfigConf.gameFingerValue = activeConfig.gameFingerValue;
            this._activeConfigConf.shopSecretShow = activeConfig.shopSecretShow;
            this._activeConfigConf.gameTimeLast = {} as IReward;
            this.getReward(activeConfig.gameTimeLast,this._activeConfigConf.gameTimeLast,false);
            this._activeConfigConf.gameFingerLast = {} as IReward;
            this.getReward(activeConfig.gameFingerLast,this._activeConfigConf.gameFingerLast,false);
            this._activeConfigConf.fuKa = activeConfig.fuKa;
            this._activeConfigConf.emailNum = activeConfig.emailNum;
            this._activeConfigConf.emailDay = activeConfig.emailDay;
            this._activeConfigConf.freeDrawFish = activeConfig.freeDrawFish;
            this._activeConfigConf.freeDrawNum = activeConfig.freeDrawNum;
            this._activeConfigConf.freeDrawRatio = activeConfig.freeDrawRatio;
            this._activeConfigConf.share = activeConfig.share;
            this._activeConfigConf.foodLevel = activeConfig.foodLevel;
            this._activeConfigConf.skillLevel = activeConfig.skillLevel;
            this._activeConfigConf.certification = activeConfig.certification;
            this._activeConfigConf.shipLogEveryday = {} as IReward;
            this.getReward(activeConfig.shipLogEveryday,this._activeConfigConf.shipLogEveryday,false);
            this._activeConfigConf.shipLogLv = activeConfig.shipLogLv;
            this._activeConfigConf.shipSurpriseGift = {} as IReward;
            this.getReward(activeConfig.shipSurpriseGift,this._activeConfigConf.shipSurpriseGift,false);
            this._activeConfigConf.shipRefreshTimes = activeConfig.shipRefreshTimes;
            this._activeConfigConf.shipRefreshValue = activeConfig.shipRefreshValue.split(";");
            this._activeConfigConf.month = [];
            let itemStr = activeConfig.month.split("|");
            this.getReward(itemStr[0],this._activeConfigConf.month,true);
            this.getReward(itemStr[1],this._activeConfigConf.month,true);
            this._activeConfigConf.bombGold = activeConfig.bombGold;
            this._activeConfigConf.chatLv = activeConfig.chatLv;
            this._activeConfigConf.payPlusDiscount = activeConfig.payPlusDiscount;
            this._activeConfigConf.payMarksDiscount = activeConfig.payMarksDiscount;
            this._activeConfigConf.rPayDiscount = activeConfig.rPayDiscount;
            this._activeConfigConf.exchangeTime = activeConfig.exchangeTime;
            this._activeConfigConf.exchangeLv = activeConfig.exchangeLv;
            this._activeConfigConf.exchangeVip = activeConfig.exchangeVip;
            this._activeConfigConf.exchangeLvAd = activeConfig.exchangeLvAd;
            this._activeConfigConf.blessingDragon = activeConfig.blessingDragon;
            this._activeConfigConf.blessingEveryday = activeConfig.blessingEveryday;
            this._activeConfigConf.blessingRare = activeConfig.blessingRare;
            this._activeConfigConf.blessingBuy = activeConfig.blessingBuy;
            this._activeConfigConf.automaticFireTime = activeConfig.automaticFireTime;  
            this._activeConfigConf.gift1 = activeConfig.gift1;  
            this._activeConfigConf.gift12 = activeConfig.gift12;  
            this._activeConfigConf.exchangeFuKaGold = activeConfig.exchangeFuKaGold;  
            this._activeConfigConf.SignVip = activeConfig.SignVip;
            this._activeConfigConf.bindReward = []
            this.getReward(activeConfig.bindReward,this._activeConfigConf.bindReward);
            this._activeConfigConf.inviteReward = []
            this.getReward(activeConfig.inviteReward,this._activeConfigConf.inviteReward);
            this._activeConfigConf.beInviteReward = []
            this.getReward(activeConfig.beInviteReward,this._activeConfigConf.beInviteReward);
            this._activeConfigConf.frenzyType = activeConfig.frenzyType;
            this._activeConfigConf.protectValue = activeConfig.protectValue;
            this._activeConfigConf.quick3Vip = activeConfig.quick3Vip;
            this._activeConfigConf.vipShop = activeConfig.vipShop;
            this._activeConfigConf.vipUp = activeConfig.vipUp,
            this._activeConfigConf.inviteRate = activeConfig.inviteRate,
            this._activeConfigConf.quick3Level = [];
            this._activeConfigConf.weekReward = [];
            let week = activeConfig.weekReward.split("|");
            for (let index = 0; index < week.length; index++) {
                this._activeConfigConf.weekReward[index] = []
                this.getReward(week[index],this._activeConfigConf.weekReward[index]);
            }
            this.getSplit(activeConfig.quick3Level,this._activeConfigConf.quick3Level);
            
            callBack && callBack()
        })
    }

    analysisTextConf(callBack:Function){
        if(this._textConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("TextConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as ITextConf;
                    item.id = conf.id;
                    item.name = conf.name;
                    item.announcement = conf.announcement;
                    this._textConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisSkillConf(callBack:Function){
        if(this._skillConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("SkillConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const skillConf = JSON.parse(response[index]);
                    let SkillConfItem = {} as ISkillConf;
                    SkillConfItem.id = skillConf.id;
                    SkillConfItem.name = skillConf.name;
                    SkillConfItem.coolDown = skillConf.coolDown;
                    SkillConfItem.duration = skillConf.duration;
                    if(SkillConfItem.id == PLAYER_INFO_ITEM.LOCK || SkillConfItem.id == PLAYER_INFO_ITEM.FRENZY){
                        SkillConfItem.duration = 999999999;//
                    }
    
                    this._skillConf.set(SkillConfItem.id,SkillConfItem)
                }

                callBack && callBack()
            })
        }
    }
    
    analysisIFishSkillConf(callBack:Function){
        if(this._fishSkillConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("FishSkillConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const skillConf = JSON.parse(response[index]);
                    let fishSkillConfItem = {} as IFishSkillConf;
                    fishSkillConfItem.id = skillConf.id;
                    fishSkillConfItem.name = skillConf.name;
                    fishSkillConfItem.type = skillConf.type;
                    fishSkillConfItem.awaitTime = skillConf.awaitTime;
                    fishSkillConfItem.duration = skillConf.duration;
                    fishSkillConfItem.prohibitQuit = skillConf.prohibitQuit;
                    fishSkillConfItem.attackNum = skillConf.attackNum;
                    fishSkillConfItem.prohibitHit = skillConf.prohibitHit;
                    fishSkillConfItem.canKillFish = Number(skillConf.canKillFish);
                
                    fishSkillConfItem.rangeType = skillConf.rangeType.split(";");//2;2
                    fishSkillConfItem.rangeParameter = skillConf.rangeParameter.split(";"); //[-1,300];[-1,500]
    
                    this._fishSkillConf.set(fishSkillConfItem.id,fishSkillConfItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisIBombConf(callBack:Function){
        if(this._bombSkillConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("BombConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const bombConf = JSON.parse(response[index]);
                    let bombSkillConfItem = {} as IBombSkillConf;
                    bombSkillConfItem.id = bombConf.id;
                    bombSkillConfItem.obtainTime = bombConf.obtainTime;
                    bombSkillConfItem.range = bombConf.range;
                    bombSkillConfItem.maxNum = bombConf.maxNum
        
                    this._bombSkillConf.set(bombSkillConfItem.id,bombSkillConfItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisDiscCouponConf(callBack:Function){
        if(this._discCouponConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("DiscCouponConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const confItem = JSON.parse(response[index]);
                    let conf = {} as IDiscCouponConf;
                    conf.id = confItem.id;
                    conf.name = confItem.name;
                    conf.payItem = confItem.payItem;
                    conf.value = confItem.value;
                    conf.repurchaseValue = confItem.repurchaseValue;
                    conf.icon = confItem.icon;
                    this._discCouponConf.set(conf.id,conf);
                }
                
                callBack && callBack()
            })
        }
    }

    analysisLevelConf(callBack:Function){
        if(this._levelConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("LevelConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const confItem = JSON.parse(response[index]);
                    let conf = {} as ILevelConf;
                    conf.id = confItem.id;
                    conf.exp = confItem.exp;
                    conf.reward = confItem.reward;
                    this._levelConf.set(conf.id,conf);
                }
                
                callBack && callBack()
            })
        }
    }

    analysisGameTimeConf(callBack:Function){
        if(this._gameTimeConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("GameTimeConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const gameTimeConf = JSON.parse(response[index]);
                    let gameTimeItem = {} as IGameTimeConf;
                    gameTimeItem.id = gameTimeConf.id;
                    gameTimeItem.num = gameTimeConf.num;
                    gameTimeItem.reward = gameTimeConf.reward;
                    gameTimeItem.sign = gameTimeConf.sign;
                    gameTimeItem.scale = gameTimeConf.scale;
                    
                    this._gameTimeConf.set(gameTimeItem.id,gameTimeItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisGreatAwardConf(callBack:Function){
        if(this._greatAwardConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("GreatAwardConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const confItem = JSON.parse(response[index]);
                    let conf = {} as IGreatAwardConf;
                    conf.id = confItem.id;
                    conf.progressValue = confItem.progressValue;
                    conf.floorValue = confItem.floorValue;
                    conf.rewardProgress = confItem.rewardProgress;
                    conf.rewardJackpot = confItem.rewardJackpot;
                    
                    conf.jackpotProp = [];
                    if (confItem.jackpotProp) {
                        let jackpotProps = confItem.jackpotProp.split(";")
                        for (let i = 0; i < jackpotProps.length; i++) {
                            if (jackpotProps[i]) {
                                conf.jackpotProp.push(Number(jackpotProps[i]))
                            }
                        }
                    }

                    this._greatAwardConf.set(conf.id,conf);
                }

                callBack && callBack()
            })
        }
    }

    analysisVipConf(callBack:Function){
        if(this._vipConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("VipConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const confItem = JSON.parse(response[index]);
                    let conf = {} as IVipConf;
                    conf.id = confItem.id;
                    conf.wingId = confItem.wingId,
                    
                    this._vipConf.set(conf.id,conf);
                }

                callBack && callBack()
            })
        }
    }

    analysisGameDrawTaskConf(callBack:Function){
        if(this._gameDrawTaskConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("GameDrawTaskConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const gameDrawTaskConf = JSON.parse(response[index]);
                    let gameDrawTaskItem = {} as IGameDrawTaskConf;
                    gameDrawTaskItem.id = gameDrawTaskConf.id;
                    gameDrawTaskItem.targetType = gameDrawTaskConf.targetType;
                    gameDrawTaskItem.target = gameDrawTaskConf.target;
                    gameDrawTaskItem.reward = gameDrawTaskConf.reward;
                    gameDrawTaskItem.text = gameDrawTaskConf.text;
                    gameDrawTaskItem.condition = gameDrawTaskConf.condition;
                    
                    this.gameDrawTaskConf.set(gameDrawTaskItem.id,gameDrawTaskItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisGameDrawConf(callBack:Function){
        if(Object.keys(this._gameDrawConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("GameDrawConf").then((response:any)=>{
                const gameDrawConConf = JSON.parse(response[0]);
                this.gameDrawConf.cards = gameDrawConConf.cards;
                this.gameDrawConf.deckReward = gameDrawConConf.deckReward;
                this.gameDrawConf.kingPercent = gameDrawConConf.kingPercent;

                callBack && callBack()
            })
        }
    }

    analysisActivityDrawConf(callBack:Function){
        if(Object.keys(this._activityDrawConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveDrawConf").then((response:any)=>{
                const activityDrawConf = JSON.parse(response[0]);
                this._activityDrawConf.cards = activityDrawConf.cards;
                this._activityDrawConf.deckReward = activityDrawConf.deckReward;
                this._activityDrawConf.kingPercent = activityDrawConf.kingPercent;
                this._activityDrawConf.auto_coin_max = activityDrawConf.auto_coin_max;
                this._activityDrawConf.autoCoin = activityDrawConf.autoCoin;
                this._activityDrawConf.rechargeCounts = activityDrawConf.rechargeCounts;

                callBack && callBack()
            })
        }
    }
    
    analysisActiveDragonConf(callBack:Function){
        if(this._activeDragonConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveDragonConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let activeDragonItem= {} as IActiveDragonConf;
                    activeDragonItem.id = conf.id;
                    activeDragonItem.reward = conf.reward;
                    activeDragonItem.scale = conf.scale;
                        
                    this.activeDragonConf.set(activeDragonItem.id,activeDragonItem)
                }
                

                callBack && callBack()
            })
        }
    }

    analysisGameFingerConf(callBack:Function){
        if(Object.keys(this._gameFingerConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("GameFingerConf").then((response:any)=>{
                const conf = JSON.parse(response[0]);
                this.gameFingerConf.bigBoxPercent = conf.bigBoxPercent;
                this.gameFingerConf.box = conf.box;

                callBack && callBack()
            })
        }
    }
    
    analysisFuKaConf(callBack:Function){
        if(this._fuKaConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("FuKaConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let fuKaItem= {} as IFuKaConf;
                    fuKaItem.id = conf.id;
                    fuKaItem.needShoot = conf.needShoot;
                    fuKaItem.gunShoot = conf.gunShoot;
                    fuKaItem.reward = conf.reward;

                    this._fuKaConf.set(fuKaItem.id,fuKaItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisShopExchangeConf(callBack:Function){
        if(this._fuKaPayExchangeConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ShopFokkaPayConf").then((response:any)=>{
                this.sortResponse(response,"id");
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let shopExchangeItem= {} as any;
                    shopExchangeItem.id = conf.id;
                    shopExchangeItem.shopType = conf.shopType;
                    shopExchangeItem.vip = conf.vip;
                    shopExchangeItem.purchaseDemand = conf.purchaseDemand;
                    shopExchangeItem.times = conf.times;

                    shopExchangeItem.rewardPHP = [];
                    this.getReward(conf.rewardPHP,shopExchangeItem.rewardPHP);
                    
                    
                    shopExchangeItem.payItem = [];
                    this.getReward(conf.payItem,shopExchangeItem.payItem);

                    this._fuKaPayExchangeConf.set(shopExchangeItem.id,shopExchangeItem);
                }

                callBack && callBack()
            })
        }
    }

    analysisFreeDrawConf(callBack:Function){
        if(this._freeDrawConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("FreeDraw").then((response:any)=>{
                this.sortResponse(response,"id");
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item= {} as IFreeDrawConf;
                    item.id = conf.id;
                    item.name = conf.name;
                    item.condition = conf.condition;

                    item.reward = [];
                    if (conf.reward != ""){
                        let reward = conf.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            let rewards = reward[i].match(/\[(\S*)\]/);
                            let _rewards = rewards[1].split(",")
                            let rewardItem = {} as IReward
                            rewardItem.id = Number(_rewards[0])
                            rewardItem.count = Number(_rewards[1])
                            item.reward.push(rewardItem)
                        }
                    }

                    this._freeDrawConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisFoodRankConf(callBack:Function){
        if(this._foodRankConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveFoodRank").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item= {} as IFoodRankConf;
                    item.id = conf.id;
                   
                    item.reward = [];

                    if (conf.reward1 != ""){
                        item.reward[1] = []
                        let reward = conf.reward1.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            let rewards = reward[i].match(/\[(\S*)\]/);
                            let _rewards = rewards[1].split(",")
                            let rewardItem = {} as IReward
                            rewardItem.id = Number(_rewards[0])
                            rewardItem.count = Number(_rewards[1])
                            item.reward[1].push(rewardItem)
                        }
                    }

                    if (conf.reward2 != ""){
                        item.reward[2] = []
                        let reward = conf.reward2.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            let rewards = reward[i].match(/\[(\S*)\]/);
                            let _rewards = rewards[1].split(",")
                            let rewardItem = {} as IReward
                            rewardItem.id = Number(_rewards[0])
                            rewardItem.count = Number(_rewards[1])
                            item.reward[2].push(rewardItem)
                        }
                    }

                    if (conf.reward3 != ""){
                        item.reward[3] = []
                        let reward = conf.reward3.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            let rewards = reward[i].match(/\[(\S*)\]/);
                            let _rewards = rewards[1].split(",")
                            let rewardItem = {} as IReward
                            rewardItem.id = Number(_rewards[0])
                            rewardItem.count = Number(_rewards[1])
                            item.reward[3].push(rewardItem)
                        }
                    }

                    this._foodRankConf.set(item.id,item)
                }
                callBack && callBack()
            })
        }
    }

    analysisFoodInviteConf(callBack:Function){
        if(this._foodInviteConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveFoodInvite").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item= {} as IFoodInvite;
                    item.id = conf.id;
                    item.num = conf.num;

                    item.reward = [];
                    if (conf.reward != ""){
                        let reward = conf.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            let rewards = reward[i].match(/\[(\S*)\]/);
                            let _rewards = rewards[1].split(",")
                            let rewardItem = {} as IReward
                            rewardItem.id = Number(_rewards[0])
                            rewardItem.count = Number(_rewards[1])
                            item.reward.push(rewardItem)
                        }
                    }

                    item.rewardBox = [];
                    if (conf.rewardBox != ""){
                        let reward = conf.rewardBox.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            let rewards = reward[i].match(/\[(\S*)\]/);
                            if(rewards[1]){
                                let _rewards = rewards[1].split(",")
                                let rewardItem = {} as IReward
                                rewardItem.id = Number(_rewards[0])
                                rewardItem.count = Number(_rewards[1])
                                item.rewardBox.push(rewardItem)
                            }
                        }
                    }

                    this._foodInviteConf.set(item.id,item)
                }
                callBack && callBack()
            })
        }
    }

    analysisFoodConvertConf(callBack:Function){
        if(this._foodConvertConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveFoodConvert").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);

                    let foodConvert:IFoodConvert[] = this._foodConvertConf.get(conf.sign)
                    if (!foodConvert){
                        foodConvert = []
                        this._foodConvertConf.set(conf.sign,foodConvert)
                    }

                    let item= {} as IFoodConvert;
                    item.id = conf.id
                    item.reward = [];
                    if (conf.reward != ""){
                        let reward = conf.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            let rewards = reward[i].match(/\[(\S*)\]/);
                            let _rewards = rewards[1].split(",")
                            let rewardItem = {} as IReward
                            rewardItem.id = Number(_rewards[0])
                            rewardItem.count = Number(_rewards[1])
                            item.reward.push(rewardItem)
                        }
                    }

                    item.rewardBase = [];
                    if (conf.rewardBase != ""){
                        let reward = conf.rewardBase.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            let rewards = reward[i].match(/\[(\S*)\]/);
                            if(rewards[1]){
                                let _rewards = rewards[1].split(",")
                                let rewardItem = {} as IReward
                                rewardItem.id = Number(_rewards[0])
                                rewardItem.count = Number(_rewards[1])
                                item.rewardBase.push(rewardItem)
                            }
                        }
                    }

                    item.rewardMedal = [];
                    if (conf.rewardMedal != ""){
                        let reward = conf.rewardMedal.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            let rewards = reward[i].match(/\[(\S*)\]/);
                            if(rewards[1]){
                                let _rewards = rewards[1].split(",")
                                let rewardItem = {} as IRewardEx
                                rewardItem.id = Number(_rewards[0])
                                rewardItem.countMin = Number(_rewards[1])
                                rewardItem.countMax = Number(_rewards[2])
                                item.rewardMedal.push(rewardItem)
                            }
                        }
                    }
                    item.vip = conf.vip
                    
                    foodConvert.push(item)
                }
                callBack && callBack()
            })
        }
    }

    analysisSignDayConf(callBack:Function){
        if(this._signDayConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("SignDayConf").then((response:any)=>{
                this.sortResponse(response,"id");

                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item= {} as ISignDayConf;
                    item.id = conf.id;
                    item.week = conf.week;
                    item.day = conf.day;
                    item.reward = [];
                    if (conf.reward != ""){
                        let reward = conf.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                if(_rewards.length == 2){
                                    let rewardItem = {} as IReward
                                    rewardItem.id = Number(_rewards[0])
                                    rewardItem.count = Number(_rewards[1])
                                    item.reward.push(rewardItem)
                                }
                            }
                        }
                    }

                    if(!this._signDayConf.has(item.week)){
                        this._signDayConf.set(item.week,[]);
                    }
                    this._signDayConf.get(item.week).push(item);
                }

                callBack && callBack()
            })
        }
    }

    analysisSignMonthConf(callBack:Function){
        if(this._signMonthConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("SignMonthConf").then((response:any)=>{
                this.sortResponse(response,"id");

                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item= {} as ISignMonthConf;
                    item.id = conf.id;
                    item.day = conf.day;
                    item.reward = [];
                    if (conf.reward != ""){
                        let reward = conf.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                if(_rewards.length == 2){
                                    let rewardItem = {} as IReward
                                    rewardItem.id = Number(_rewards[0])
                                    rewardItem.count = Number(_rewards[1])
                                    item.reward.push(rewardItem)
                                }
                            }
                        }
                    }

                    this._signMonthConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisFreeCoinConf(callBack:Function){
        if(this._freeCoinConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("FreeCoinConf").then((response:any)=>{
                this.sortResponse(response,"id");
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let Item= {} as IFreeCoinConf;
                    Item.id = conf.id;
                    Item.name = conf.name;
                    Item.icon = conf.icon;
                    Item.describe = conf.describe;
                    Item.goType = conf.goType;
                    Item.function = conf.function;

                    this._freeCoinConf.set(Item.id,Item)
                }

                callBack && callBack()
            })
        }
    }

    analysisVipDiscConf(callBack:Function){
        if(this._vipDiscConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("VipDiscConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item= {} as IVipDiscConf;
                    item.id = conf.id;
                    item.vipLevel = conf.vipLevel;
                    item.limitTimes = conf.limitTimes;
                    item.repurchaseValue = [];
                    if (conf.repurchaseValue != ""){
                        let reward = conf.repurchaseValue.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                let rewardItem = {} as IReward
                                rewardItem.id = Number(_rewards[0])
                                rewardItem.count = Number(_rewards[1])
                                item.repurchaseValue.push(rewardItem)
                            }
                        }
                    }
                    
                    this._vipDiscConf.set(item.vipLevel,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisNewGrowTaskConf(callBack:Function){
        if(this._newGrowTaskConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("NewGrowTaskConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as INewGrowTaskConf;

                    item.id = conf.id;
                    item.day = conf.day;
                    item.targetType = conf.targetType;
                    item.target = conf.target;
                    item.activity = conf.activity;
                    item.text = conf.text;
                    item.condition = conf.condition;

                    item.reward = [];
                    if (conf.reward != ""){
                        let reward = conf.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                if(_rewards.length == 2){
                                    let rewardItem = {} as IReward
                                    rewardItem.id = Number(_rewards[0])
                                    rewardItem.count = Number(_rewards[1])
                                    item.reward.push(rewardItem)
                                }
                            }
                        }
                    }

                    this._newGrowTaskConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisNewGrowRewardConf(callBack:Function){
        if(this._newGrowRewardConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("NewGrowConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as INewGrowRewardConf;

                    item.id = conf.id;
                    item.need = conf.need;

                    item.reward = [];
                    if (conf.reward != ""){
                        let reward = conf.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                if(_rewards.length == 2){
                                    let rewardItem = {} as IReward
                                    rewardItem.id = Number(_rewards[0])
                                    rewardItem.count = Number(_rewards[1])
                                    item.reward.push(rewardItem)
                                }
                            }
                        }
                    }

                    this._newGrowRewardConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisActiveCenterConf(callBack:Function){
        if(this._activeCenterConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveCenterConf").then((response:any)=>{
                response.sort((a:any,b:any)=>{
                    let _a = JSON.parse(a);
                    let _b = JSON.parse(b);
                    return _a.id - _b.id;
                })

                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IActiveCenterConf;

                    item.id = conf.id;
                    item.name = conf.name;
                    item.type = conf.type;
                    item.beginTime = conf.beginTime;
                    item.endTime = conf.endTime;
                    item.room = conf.room;

                    this._activeCenterConf.set(item.type,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisShopSecretConf(callBack:Function){
        if(this._shopSecretConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ShopSecretConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IShopSecretConf;

                    item.id = conf.id;
                    item.unusual = conf.unusual;
                    item.reward = conf.reward;
                    item.rewardNum = conf.rewardNum;
                    item.payItem = conf.payItem;
                    item.payNum = conf.payNum;

                    this._shopSecretConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisRankListConf(callBack:Function){
        if(this._rankListConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("RankListConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IRankListConf;

                    item.id = conf.id;

                    item.rewardRich = [];
                    this.getReward(conf.rewardRich,item.rewardRich);

                    item.rewardBomb = [];
                    this.getReward(conf.rewardBomb,item.rewardBomb);

                    /**核弹榜 */
                    for (let m = 1; m <= 4; m++) {
                        let key = "rewardBomb" + m
                        item[key] = [];
                        this.getReward(conf[key],item[key]);
                    }
                    
                    item.rewardRoomPK = [];
                    this.getReward(conf.rewardRoomPK,item.rewardRoomPK);

                    /**捕鱼房间排行榜 */
                    for (let i = 1; i <= 6; i++) {
                        let key = "rewardRoom" + i
                        item[key] = [];
                        this.getReward(conf[key],item[key]);
                    }

                    /**真金房间排行榜 */
                    for (let i = 1; i <= 3; i++) {
                        let key = "rewardGold" + i
                        item[key] = [];
                        this.getReward(conf[key],item[key]);
                    }

                    this._rankListConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisFreeExchangeConf(callBack:Function){
        if(this._freeExchangeConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("FreeExchangeConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let Item= {} as IFreeExchangeConf;
                    Item.id = conf.id;
                    Item.name = conf.name;
                    Item.icon = conf.icon;
                    Item.desc = conf.desc;
                    Item.goType = conf.goType;
                    Item.func = conf.func;

                    this._freeExchangeConf.set(Item.id,Item)
                }

                callBack && callBack()
            })
        }
    }

    analysisShopExchangeCouponConf(callBack:Function,isOverseas:boolean = false){
        if(isOverseas && this._shopExchangeOverseas.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ShopExchangeOverseasConf").then((response:any)=>{
                // this.sortResponse(response,"vip");
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let shopExchangeItem = {} as any;
                    shopExchangeItem.id = conf.id;
                    shopExchangeItem.shopType = conf.shopType;
                    shopExchangeItem.vip = conf.vip;
                    shopExchangeItem.stockToday = conf.stockToday;
                    if(isOverseas){
                        shopExchangeItem.rewardPHP = [];
                        this.getReward(conf.rewardPHP,shopExchangeItem.rewardPHP);
                    }else{
                        shopExchangeItem.reward = [];
                        this.getReward(conf.reward,shopExchangeItem.reward);
                    }

                    shopExchangeItem.payItem = [];
                    this.getReward(conf.payItem,shopExchangeItem.payItem);

                    shopExchangeItem.stockMax = conf.stockMax;
                    shopExchangeItem.preferential = conf.preferential;
                    shopExchangeItem.original = conf.original;
                    shopExchangeItem.limited = conf.limited;
                    shopExchangeItem.purchaseDemand = conf.purchaseDemand;
                    shopExchangeItem.countLimit = conf.countLimit;
                    shopExchangeItem.icon = conf.icon;
                    shopExchangeItem.shopFree = conf.shopFree;
                    shopExchangeItem.type = conf.type;
                    shopExchangeItem.guide = conf.guide;
                    this._shopExchangeOverseas.set(shopExchangeItem.id,shopExchangeItem);
                }

                callBack && callBack()
            })
        }
    }

    analysisGuidanceConf(callBack:Function){
        if(this._guidanceConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("GuidanceConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let guidanceItem = {} as IGuidanceConf;
                    guidanceItem.id = conf.id;
                    guidanceItem.type = conf.type;
                    guidanceItem.reward = conf.reward;
                    guidanceItem.gray = conf.gray;
                    guidanceItem.propId = conf.propId;
                    guidanceItem.fishInfo = conf.fishInfo;
                    
                    guidanceItem.introduceB = []
                    if (conf.introduceB != ""){
                        let introduceB = conf.introduceB.split(";")
                        for (let i = 0; i < introduceB.length; i++) {
                            if (introduceB[i]) {
                                guidanceItem.introduceB.push(introduceB[i])
                            }
                        }
                    }

                    guidanceItem.introduceA = []
                    if (conf.introduceA != ""){
                        let introduceA = conf.introduceA.split(";")
                        for (let i = 0; i < introduceA.length; i++) {
                            if (introduceA[i]) {
                                guidanceItem.introduceA.push(introduceA[i])
                            }
                        }
                    }
                    guidanceItem.delay = conf.delay;
                    guidanceItem.sound = conf.sound;
                    guidanceItem.desc = conf.desc;


                    this._guidanceConf.set(guidanceItem.id,guidanceItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisGuidanceTriggerConf(callBack:Function){
        if(this._guidanceTriggerConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("GuidanceTriggerConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let guidanceItem = {} as IGuidanceTriggerConf;
                    guidanceItem.id = conf.id;
                    
                    guidanceItem.introduceB = []
                    if (conf.introduceB != ""){
                        let introduceB = conf.introduceB.split(";")
                        for (let i = 0; i < introduceB.length; i++) {
                            if (introduceB[i]) {
                                guidanceItem.introduceB.push(introduceB[i])
                            }
                        }
                    }

                    guidanceItem.delay = conf.delay;
                    guidanceItem.sound = conf.sound;
                    guidanceItem.desc = conf.desc;
                    guidanceItem.key = conf.key;
                    guidanceItem.showtimes = conf.showtimes;

                    this._guidanceTriggerConf.set(guidanceItem.id,guidanceItem)
                }

                callBack && callBack()
            })
        }
    }

    analysisShipLogTaskConf(callBack:Function){
        if(this._shipLogTaskConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ShipLogTaskConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let shipLogTaskConf = {} as IShipLogTaskConf;
                    shipLogTaskConf.condition = []
                    if (conf.condition != ""){
                        let conditions = conf.condition.split(";")
                        for (let i = 0; i < conditions.length; i++) {
                            shipLogTaskConf.condition.push(Number(conditions[i]))
                        }
                    }
                    shipLogTaskConf.function = conf.function;
                    shipLogTaskConf.id = conf.id;
                    shipLogTaskConf.target = conf.target;
                    shipLogTaskConf.targetType = conf.targetType;
                    shipLogTaskConf.text = conf.text;
                    shipLogTaskConf.reward = {} as IReward;
                    this.getReward(conf.reward,shipLogTaskConf.reward,false);

                    this._shipLogTaskConf.set(shipLogTaskConf.id,shipLogTaskConf)
                }

                callBack && callBack()
            })
        }
    }

    analysisShipLogLvConf(callBack:Function){
        if(this._shipLogLvConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ShipLogLvConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let shipLogLvConf = {} as IShipLogLvConf;
                    shipLogLvConf.giftBig = conf.giftBig;
                    shipLogLvConf.id = conf.id;
                    shipLogLvConf.lvUp = conf.lvUp;
                    shipLogLvConf.payItem = conf.payItem;
                    shipLogLvConf.payValue = conf.payValue;
                    shipLogLvConf.giftBoxCommon = [];
                    shipLogLvConf.giftBoxLuxury = [];
                    this.getReward(conf.giftBoxCommon,shipLogLvConf.giftBoxCommon);
                    this.getReward(conf.giftBoxLuxury,shipLogLvConf.giftBoxLuxury);

                    this._shipLogLvConf.set(shipLogLvConf.id,shipLogLvConf)
                }

                callBack && callBack()
            })
        }
    }

    analysisShipLogGiftConf(callBack:Function){
        if(this._shipLogGiftConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ShipLogGiftConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IShipLogGiftConf;
                    item.text = conf.text;
                    item.id = conf.id;
                    item.name = conf.name;
                    item.payItem = conf.payItem;
                    item.payValue = conf.payValue;
                    item.originValue = conf.originValue;
                    item.reward = [];
                    if (conf.reward != ""){
                        let reward = conf.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                let rewardItem = {id:0,num:0,lv:0}
                                rewardItem.id = Number(_rewards[0])
                                rewardItem.num = Number(_rewards[1])
                                rewardItem.lv = Number(_rewards[2])
                                item.reward.push(rewardItem)
                            }
                        }
                    }
                    item.rewardSpec = [];
                    this.getReward(conf.rewardSpec,item.rewardSpec);

                    this._shipLogGiftConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisWingSkillConf(callBack:Function){
        if(this.wingSkillConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("WingSkillConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IWingSkillConf;
                    item.id = conf.id;
                    item.name = conf.name;
                    item.type = conf.type;
                    item.energy = conf.energy.split(";");
                    item.obtainTime = conf.obtainTime;
                    item.triggerTime = conf.triggerTime;
                    item.disableGameExit = conf.disableGameExit;
                    item.disableFire = conf.disableFire;
                    item.rangeType = conf.rangeType;
                    item.rangeParameter = conf.rangeParameter.split(";");

                    this.wingSkillConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisActiveItemConf(callBack:Function){
        if(this._activeItemConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveItemConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IActiveItemConf;
                    item.id = conf.id;
                    for (let index = 0; index <= 9; index++) {
                        item["vip" + index] = [];
                        this.getReward(conf["vip" + index],item["vip" + index],false);
                    }

                    this._activeItemConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisOnlineConf(callBack:Function){
        if(this._onlineConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("OnlineConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IOnlineConf;
                    item.id = conf.id;
                    item.reward = [];
                    this.getReward(conf.reward,item.reward,true);
                    item.time = conf.time;
                    item.type = conf.type;

                    this._onlineConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisGiftFestivalConf(callBack:Function){
        if(this._giftFestivalConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("GiftFestivalConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IGiftFestivalConf;
                    item.id = conf.id;
                    item.name = conf.name;
                    item.start = conf.start;
                    item.end = conf.end;
                    item.endTrue = conf.endTrue;
                    
                    this._giftFestivalConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisHappyFishConf(callBack:Function){
        if(this._happyFishConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveHappyFishingConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IHappyFishConf;
                    item.id = conf.id
                    item.type = conf.type
                    item.name = conf.name
                    item.targetType = conf.targetType
                    item.target = conf.target
                    item.condition = conf.condition
                    item.vip = conf.vip
                    
                    item.reward = [];
                    if (conf.reward != ""){
                        let reward = conf.reward.split(";")
                        for (let i = 0; i < reward.length; i++) {
                            if (reward[i]) {
                                let rewards = reward[i].match(/\[(\S*)\]/);
                                let _rewards = rewards[1].split(",")
                                for (let index = 0; index < _rewards.length; index++) {
                                    item.reward.push(_rewards[index])
                                }
                            }
                        }
                    }
                    
                    this._happyFishConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisEverydayAroundConf(callBack:Function){
        if(this._everydayAroundConf.size > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("EverydayAroundConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IEverydayAroundConf;
                    item.id = conf.id;
                    item.countDay = conf.countDay;
                    item.weight = conf.weight;
                    item.base = conf.base;
                    item.payValue = {} as IReward;
                    this.getReward(conf.payValue,item.payValue,false);
                    item.vipShow = this.getNumberList(conf.vipShow);
                    this._everydayAroundConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisActLuckAroundConf(callBack:Function){
        if(Object.keys(this._activeLuckAroundConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveLuckAroundConf").then((response:any)=>{
                const conf = JSON.parse(response[0]) 
                this._activeLuckAroundConf.countDay = conf.countDay;
                this._activeLuckAroundConf.freeTime = conf.freeTime;
                this._activeLuckAroundConf.lock = {} as IReward;
                this.getReward(conf.lock,this._activeLuckAroundConf.lock,false);

                callBack && callBack()
            })
        }
    }

    analysislanguageConf(callBack:Function){
        if(Object.keys(this._languageConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("LanguageConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as ILanguageConf;
                    item.id = conf.id;
                    item.zh = [];
                    if (conf.zh != "" && conf.zh != undefined){
                        let zh = conf.zh.split(";")
                        for (let i = 0; i < zh.length; i++) {
                            if (zh[i]) {
                                item.zh.push(zh[i])
                            }
                        }
                    }

                    item.tw = [];
                    if (conf.tw != "" && conf.tw != undefined){
                        let tw = conf.tw.split(";")
                        for (let i = 0; i < tw.length; i++) {
                            if (tw[i]) {
                                item.tw.push(tw[i])
                            }
                        }
                    }

                    item.en = [];
                    if (conf.en != "" && conf.en != undefined){
                        let en = conf.en.split(";")
                        for (let i = 0; i < en.length; i++) {
                            if (en[i]) {
                                item.en.push(en[i])
                            }
                        }
                    }
                   
                    this._languageConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisBetTypeConf(callBack:Function){
        if(Object.keys(this._betTypeConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("BetTypeConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IBetTypeConf;
                    item.id = conf.id;
                    item.rate = conf.rate;
                    item.minPay = conf.minPay;
                    item.minPay = conf.minPay;
                    item.gameId = conf.gameId;
                    this._betTypeConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisPigConf(callBack:Function){
        if(Object.keys(this._pigConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("PigConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IPigConf;
                    item.id = conf.id;
                    item.floor = conf.floor;
                    item.upper = conf.upper;
                    item.add = conf.add;
                    item.addFull = conf.addFull;
                    item.max = conf.max;
                    this._pigConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisActiveGodConf(callBack:Function){
        if(Object.keys(this._activeGodConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveBlessingConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IActiveGodConf;
                    item.id = conf.id;
                    item.item = {} as IReward;
                    this.getReward(conf.item,item.item,false);
                    item.weight = conf.weight;
                    item.rare = conf.rare;
                    this._activeGodConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }
    
    analysisActiveGodSourceConf(callBack:Function){
        if(Object.keys(this._activeGodSourceConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveBlessingSourceConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IActiveGodSourceConf;
                    item.id = conf.id;
                    item.goType = conf.goType;
                    item.function = conf.function;
                    this._activeGodSourceConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisLuckFuKaConf(callBack:Function){
        if(Object.keys(this._luckFuKaConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("DiamondFuKaConf").then((response:any)=>{
                this.sortResponse(response,"id");
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as ILuckFuKaConf;
                    item.id = conf.id;
                    item.needShoot = conf.needShoot;
                    item.gunShoot = conf.gunShoot;
                    item.reward = [];
                    this.getReward(conf.reward,item.reward);
                    this._luckFuKaConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }
    
    analysisBatteryLevelConf(callBack:Function){
        if(Object.keys(this._batteryLevelConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("BatteryLevelConf").then((response:any)=>{
                this.sortResponse(response,"id");
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IBatteryLevelConf;
                    item.id = conf.id;
                    item.roomId = conf.roomId;
                    item.exp = conf.exp;
                    item.reward = [];
                    this.getReward(conf.reward,item.reward);
                    item.vip = conf.vip;
                    this._batteryLevelConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisFoodDropConf(callBack:Function){
        if(Object.keys(this._foodDropConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ActiveFoodDrop").then((response:any)=>{
                this.sortResponse(response,"sign");
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IFoodDropConf;
                    item.sign = conf.sign;
                    item.dropType = conf.dropType;
                    item.time = [];
                    this.getReward(conf.time,item.time);
                    this._foodDropConf.set(item.sign,item)
                }

                callBack && callBack()
            })
        }
    }
    
    analysisBetListConf(callBack:Function){
        if(Object.keys(this._betListConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("BetListConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IBetListConf;
                    item.id = conf.id;
                    item.state = conf.state;
                    item.frequency = conf.frequency;
                    this._betListConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    analysisInviteBonusConf(callBack:Function){
        if(Object.keys(this._inviteBonusConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("InviteRewardConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IInviteBonusConf;
                    item.id = conf.id;
                    item.type = conf.type;
                    item.reward = {} as IReward;
                    this.getReward(conf.reward,item.reward,false);
                    this._inviteBonusConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }
    
    analysisThreeDaysConf(callBack:Function){
        if(Object.keys(this._threeDaysConf).length > 0){
            callBack && callBack()
        }else{
            ConfigManager.getInstance().getConfigJson("ThreeDaysConf").then((response:any)=>{
                for (let index = 0; index < response.length; index++) {
                    const conf = JSON.parse(response[index]);
                    let item = {} as IThreeDaysConf;
                    item.id = conf.id;
                    item.reward = [];
                    this.getReward(conf.reward,item.reward,true);
                    item.vip = conf.vip;
                    this._threeDaysConf.set(item.id,item)
                }

                callBack && callBack()
            })
        }
    }

    sortResponse(response:any,property:any){
        response.sort((a,b)=>{
            return JSON.parse(a)[property] - JSON.parse(b)[property];
        })
    }

    getReward(getData:string,setData:any,isList:boolean = true){
        if(!getData){
            return;
        }
        if(getData == "") return;

        let reward = getData.split(";");
        if(reward.length <= 0){
            reward.push(getData);
        }
        for (let i = 0; i < reward.length; i++) {
            if (reward[i]) {
                let rewards = reward[i].match(/\[(\S*)\]/);
                let _rewards = rewards[1].split(",")
                if(_rewards.length >= 2){
                    if(!isList){
                        setData.id = Number(_rewards[0])
                        setData.count = Number(_rewards[1])
                        return;
                    }else{
                        let rewardItem = {} as IReward
                        rewardItem.id = Number(_rewards[0])
                        rewardItem.count = Number(_rewards[1])
                        setData.push(rewardItem)
                    }
                }
            }
        }
    }

    getSplit(getData:string,setData:any){
        if(!getData){
            return [];
        }
        if(getData == "") return;

        let dataL = getData.split(";");
        for (let i = 0; i < dataL.length; i++) {
            setData.push(Number(dataL[i]))
        }
    }

    getNumberList(getData:string){
        if(!getData){
            return [];
        }
        if(getData == "") return;

        let list = getData.split(";");
        let _list = [];
        for (let i = 0; i < list.length; i++) {
            _list.push(Number(list[i]));
        }
        return _list;
    }

    /**获取房间设置 */
    getRoomById(Id:number):IRoom{
        return window["config_ctr"].getFishRoomMsgById(Id);
    }
    /**获取鱼信息 通过鱼id*/
    getFishInfoById(fishId:number):any{
        return window["config_ctr"].getFishSetConfById(fishId);
    }
    /**获取地图资源 通过id*/
    getMapConfById(id:number):IMapConf{
        return window["config_ctr"].getMapConfigById(id);
    }

    /**通过id查找走马灯对应类型 */
    // type 类型 0-原始值 1-多语言表 2-奖励列表
    // value 值
    getNoticBarStrByID(id:number,langParams:{type:number, value:string}[]){
        if(id == 2){//英文的要把参数位置调整下
            if(i18nMgr.getLanguage() == "en"){
                let param3 = langParams.pop();
                langParams.splice(1,0,param3);
            }
        }
        if(id == 3){//英文的要把参数位置调整下
            if(i18nMgr.getLanguage() == "en"){
                let param3 = langParams.pop();
                langParams.splice(0,0,param3);
            }
        }

        let marqueeInfo = this._marqueeList.get(id);
        if(!this._marqueeList || !marqueeInfo){
            return null;
        }
        let delayTime = marqueeInfo.delayTime;
        let announcementTimes = marqueeInfo.announcementTimes;
        let nameConf = TextConversManager.getInstance().getMarqueeTextConfById(id);
        if(!nameConf){
            return null;
        }
        let str = nameConf[0];
        let imgItemId = null;
        for (let index = 0; index < langParams.length; index++) {
            let param:any = langParams[index].value;
            if (langParams[index].type == 1) {
                param = this.languageConf.get(param)[i18nMgr.getLanguage()];
                str = str.replace("%s",param);
            }else if(langParams[index].type == 2){
                let reward = param.split(";")[0];
                let paramM = reward.match(/\[(\S*)\,/);
                if(!paramM || !paramM[1]){
                    console.log(id + "==" + param)
                    return;
                }
                imgItemId = Number(paramM[1]);
                let num:any = reward.match(/\,(\S*)\]/)[1];
                if(Number(num)){
                    num = MathUtil.goldZhuangH(num);
                }
                str = str.replace("%s","x" + num);

            }else{
                if(Number(param)){
                    param = MathUtil.goldZhuangH(param);
                }
                str = str.replace("%s",param);
            }
        }
        return {id:id,str:str,delayTime:delayTime,announcementTimes:announcementTimes,langParams:langParams,imgItemId:imgItemId};
    }
    /**获取物品配置 通过id*/
    getItemConfById(id:number):IItemConf{
        return this._itemConf.get(id);
    }
    /**获取炮台配置 通过id*/
    getBatteryConfById(id:number):IBatteryConf{
        return window["config_ctr"].getBatteryConfById(id);
    }
    /**获取翅膀配置 通过id*/
    getWingConfById(id:number):IWingConf{
        return window["config_ctr"].getWingConfById(id);
    }
    /**获取技能配置 通过id*/
    getSkillConfById(id:number):ISkillConf{
        return window["config_ctr"].getSkillConfById(id);
    }
    /**技能鱼配置 通过id*/
    getFishSkillConfById(id:number):any{
        var _fishConfig = window["config_ctr"].getFishSkillConfById(id);
        var _msg = {};
        if(_fishConfig){
            _msg["attackNum"] = _fishConfig.attackNum;
            _msg["awaitTime"] = _fishConfig.awaitTime;
            _msg["duration"] = _fishConfig.duration;
            _msg["id"] = _fishConfig.id;
            _msg["name"] = _fishConfig.name;
            _msg["prohibitHit"] = _fishConfig.prohibitHit;
            _msg["prohibitQuit"] = _fishConfig.prohibitQuit;
            _msg["rangeType"] = _fishConfig.rangeType.split(";");//2;2
            _msg["rangeParameter"] = _fishConfig.rangeParameter.split(";"); //[-1,300];[-1,500]
            _msg["ratio"] = _fishConfig.ratio;
            _msg["type"] = _fishConfig.type;
        }
        return _msg;
    }
    /**核弹配置 通过id */
    getBombSkillConfById(id:number):IBombSkillConf{
        return this._bombSkillConf.get(id);
    }
    /**获取新手任务配置 */
    getNewHandTaskConfById(id:number):ITaskNewHandConf{
        return this._taskNewHandConf.get(id)
    }
    /**获取循环任务配置 */
    getRoundTaskConfById(id:number):ITaskNewHandConf{
        return this._taskRoundConf.get(id)
    }
    /**获取每日任务配置 */
    getEveryDayTaskConfById(id:number):ITaskEveryDayConf{
        return this._taskEveryDayConf.get(id)
    }
    /**规则配置 通过id */
    geTextConfById(id:number):Promise<ITextConf>{
        if(this._textConf.size > 0){
            return Promise.resolve(this._textConf.get(id));
        }
        return new Promise<ITextConf>((resolve)=>{
            this.analysisTextConf(()=>{
                resolve(this._textConf.get(id));
            });
        })
    }
    /**礼包配置 通过id */
    getGiftConfById(id:number):Promise<IGiftConf>{
        if(this._giftConf.size > 0){
            return Promise.resolve(this._giftConf.get(id));
        }
        return new Promise<IGiftConf>((resolve)=>{
            this.analysisGiftConf(()=>{
                resolve(this._giftConf.get(id));
            });
        })
    }
    /**宝箱配置 通过id */
    getBoxConfById(id:number):IBoxConf{
        return this._boxConf.get(id);
    }
    /**道具购买 通过id */
    getItemBuyConfById(id:number):IItemBuyConf{
        return this._itemBuyConf.get(id);
    }

    /**转盘点券配置 通过id */
    getDiscCouponConfById(id:number):IDiscCouponConf{
        return this._discCouponConf.get(id);
    }

    /**通过抽奖券id 获取转盘ID */
    getitemIdByDiscCouponId(id:number):number{
        let _id = -1;
        this._discCouponConf.forEach(conf => {
            if(conf.payItem == id){
                _id = conf.id;
            }
        });
        return _id;
    }

    /**等级配置 通过id */
    getLevelConfById(id:number):ILevelConf{
        return this._levelConf.get(id);
    }

    /**游戏时来运转 通过id */
    getGameTimeConfById(id:number):IGameTimeConf{
        return this._gameTimeConf.get(id);
    }

    /**洪福巨奖 通过id */
    getGreatAwardConfById(id:number):IGreatAwardConf{
        return this._greatAwardConf.get(id);
    }

    /**vip 通过等级 */
    getVipConfById(id:number):IVipConf{
        return this._vipConf.get(id);
    }

    /**翻牌有礼任务数据 通过id */
    getGameDrawTaskConfById(id:number):IGameDrawTaskConf{
        return this._gameDrawTaskConf.get(id);
    }

    /**神龙宝藏 通过id */
    getActiveDragonConfById(id:number):IActiveDragonConf{
        return this._activeDragonConf.get(id);
    }

    /**福卡 通过id */
    getFuKaConfById(id:number):IFuKaConf{
        return this._fuKaConf.get(id);
    }

    /**物品兑换 通过 */
    getFuKaExchangeConfById(id:number):IFuKaPayExchangeConf{
        return this._fuKaPayExchangeConf.get(id);
    }

    /**免费抽奖 通过id */
    getFreeDrawConfById(id:number):IFreeDrawConf{
        return this._freeDrawConf.get(id);
    }

    /**获取美食排行 */
    getFoodRankConfById(id:number):IFoodRankConf{
        return this._foodRankConf.get(id);
    }

    /**获取美食邀请 */
    getFoodInviteConfById(id:number):IFoodInvite{
        return this._foodInviteConf.get(id)
    }

    /**获取美食兑换 */
    getFoodConvertConfById(id:number):IFoodConvert[]{
        return this._foodConvertConf.get(id)
    }

    /**七日签到 天*/
    getSignDayConfByWeek(week:number):ISignDayConf[]{
        return this._signDayConf.get(week);
    }

    /**七日签到 月*/
    getSignMonthConfById(id:number):ISignMonthConf{
        return this._signMonthConf.get(id);
    }

    /**获取免费鱼币 */
    getFreeCoinConfById(id:number):IFreeCoinConf{
        return this._freeCoinConf.get(id)
    }

    /**获取vip转盘 */
    getVipDiscConfById(id:number):IVipDiscConf{
        return this._vipDiscConf.get(id)
    }

    /**新手成长任务 */
    getNewGrowTaskConfById(id:number):INewGrowTaskConf{
        return this._newGrowTaskConf.get(id)
    }

    /**新手任务奖励 */
    getNewGrowRewardConfById(id:number):INewGrowRewardConf{
        return this._newGrowRewardConf.get(id)
    }

    /**活动中心 */
    getActiveCenterConfByType(type:number):IActiveCenterConf{
        return this._activeCenterConf.get(type)
    }

    /**神秘商店 */
    getShopSecretConfById(id:number):IShopSecretConf{
        return this._shopSecretConf.get(id)
    }

    /**排行榜 */
    getRankListConf(id:number):IRankListConf{
        return this._rankListConf.get(id)
    }

    /**我要奖券 */
    getFreeExchangeConfById(id:number):IFreeExchangeConf{
        return this._freeExchangeConf.get(id)
    }

    /**大厅物品兑换 通过 */
    getShopOverseasConfById(id:number):IShopExchangeOverseasConf{
        return this.shopExchangeOverseas.get(id);
    }
    
    /**获取新手引导 */
    getGuidanceConfById(id:number):IGuidanceConf{
        return this._guidanceConf.get(id)
    }

    /**获取触发引导 */
    getGuidanceTriggerConfById(id:number):IGuidanceTriggerConf{
        return this._guidanceTriggerConf.get(id)
    }

    /**航海日记任务 */
    getShipLogTaskConfById(id:number):IShipLogTaskConf{
        return this._shipLogTaskConf.get(id)
    }

    /**航海日记等级 */
    getShipLogLvConfById(id:number):IShipLogLvConf{
        return this._shipLogLvConf.get(id)
    }
    /**航海日记礼包 */
    getShipLogGiftConfById(id:number):IShipLogGiftConf{
        return this._shipLogGiftConf.get(id)
    }


    /**获取技能翅膀 */
    getWingSkillConfById(id:number):IWingSkillConf{
        return this._wingSkillConf.get(id)
    }

    /**获取道具大放送 */
    getActivityItemById(id:number):IActiveItemConf{
        return this._activeItemConf.get(id)
    }

    /**获取欢乐捕鱼 */
    getHappyFishItemById(id:number):IHappyFishConf{
        return this._happyFishConf.get(id)
    }

    /**获取在线礼包 */
    getOnlineConfById(id:number):IOnlineConf{
        return this._onlineConf.get(id)
    }

    /**获取节日礼包时间 */
    getGiftFestivalConfById(id:number):IGiftFestivalConf{
        return this._giftFestivalConf.get(id)
    }

    /**获取幸运转转乐 */
    getEverydayAroundConfById(id:number):Promise<IEverydayAroundConf>{
        if(this._everydayAroundConf.size > 0){
            return Promise.resolve(this._everydayAroundConf.get(id));
        }
        return new Promise<IEverydayAroundConf>((resolve)=>{
            this.analysisEverydayAroundConf(()=>{
                resolve(this._everydayAroundConf.get(id));
            });
        })
    }

    /**获取多语言配置 */
    getLanguageConfById(id:string){
        if (this._languageConf.get(id)){
            return this._languageConf.get(id)[i18nMgr.getLanguage()]
        }else{
            this.analysislanguageConf(()=>{
                if (this._languageConf.get(id)){
                    return this._languageConf.get(id)[i18nMgr.getLanguage()]
                }
            });
        }
    }

    /**获取投注数据 */
    getBetTypeConfById(Id:number):IBetTypeConf{
        return this._betTypeConf.get(Id);
    }

    /**获取金猪配置 */
    getPigConfById(id:number):Promise<IPigConf>{
        if(this._pigConf.size > 0){
            return Promise.resolve(this._pigConf.get(id));
        }
        return new Promise<IPigConf>((resolve)=>{
            this.analysisPigConf(()=>{
                resolve(this._pigConf.get(id));
            });
        })
    }

    /**获取投注类型配置表 */
    getBetListConfById(id:number):Promise<IBetListConf>{
        if(this._betListConf.size > 0){
            return Promise.resolve(this._betListConf.get(id));
        }
        return new Promise<IBetListConf>((resolve)=>{
            this.analysisBetListConf(()=>{
                resolve(this._betListConf.get(id));
            });
        })
    }

    getRoomTypeStr(roomId:number){
        let roomStr = "";
        switch (this._roomList.get(roomId).roomType) {
            case ERoomType.CLASSIC:
                roomStr = "经典场";
                break;
            case ERoomType.RICH:
                roomStr = "富豪场";
                break;
            default:
                break;
        }
        return roomStr;
    }
    /**获取房间设置 通过索引*/
    getRoomSettingByIdx(idx:number){
        let roomList = Array.from(this._roomList.values());
        if(roomList[idx]){
            return roomList[idx];
        }
        return null;
    }
    /**获取房间设置 通过房间id获取下一个房间配置*/
    getNextRoomById(id:number):IRoom{
        let roomConf = this._roomList.get(id);
        let isClassic = roomConf.roomType == ERoomType.CLASSIC || roomConf.roomType == ERoomType.RICH;
        let find :any = false;
        this._roomList.forEach((value,key) => {
            if(isClassic){
                if(value.roomType != ERoomType.CLASSIC && value.roomType != ERoomType.RICH){
                    return;
                }
            }else{
                if(value.roomType != roomConf.roomType){
                    return;
                }
            }
            if(find == true){
                return;
            }
            if(key == id+1){
                find = value;
            }
        });

        return find;
    }
    /**是不是功能鱼 */
    isSkillFish(fishId:number):boolean{
        if(this._fishSettingList.get(fishId).fishType == EFishType.SKILL_FISH){
            return true;
        }
        return false;
    }

    /**是不是旋风精灵 */
    isSpiritFish(fishId:number):boolean{
        if(this._fishSkillConf.has(fishId)){
            return this._fishSkillConf.get(fishId).type == GameDefine.SKILLFISHTYPE.CYCLONE_FISH;
        }
        return false;
    }

    getFirstExchangeId(){
        let couponConf = this.shopExchangeOverseas;

        let fkguide = GlobalUserData.getFkExchangeGuide().split("|");        
        let chazhi = 0;
        let id = -1;
        couponConf.forEach((conf)=>{
            if(conf.guide != 0){
                for (let index = 0; index < fkguide.length; index++) {
                    const element = fkguide[index];
                    if(element == "" + conf.id){
                        return;
                    }
                }

                if(chazhi == 0){
                    chazhi = Math.max(conf.payItem[0].count,GlobalUserData.getPlayerInfo().fuKa);
                }

                let num = GlobalUserData.getPlayerInfo().fuKa  -  conf.payItem[0].count;
                if(num >= 0 && num < chazhi){
                    chazhi = num;
                    id = conf.id;
                }
            }
        });

        return id;
    }

    getExchangeGuideOver(){
        let couponConf = this.shopExchangeOverseas;

        let fkguide = GlobalUserData.getFkExchangeGuide().split("|");        
        let id = -1;
        couponConf.forEach((conf)=>{
            if(conf.purchaseDemand != -1){
                for (let index = 0; index < fkguide.length; index++) {
                    const element = fkguide[index];
                    if(element == "" + conf.id){
                        return;
                    }
                }
                id = conf.id;
            }
        });

        return id;
    }
}