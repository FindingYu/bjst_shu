import { PlayerInfo } from "../Base/BaseStruct";
import { LOGIN_CHANNEL } from "../Config/LoginConfig";
import { SqlUtil } from "../Utils/Encrypt/SqlUtil";
import MathUtil from "../Utils/MathUtils";
import GlobalCsvData, { IGiftConf } from "./GlobalCsvDatafish";
import { GiftType, Region_Conf, SqlUtil_Key } from "./GlobalDefine";

export default class GlobalUserData {
    private static roomId: number = -1;               //房间ID
    private static bankruptNum: number = 0;           //今日破产领取次数
    private static playerInfo: PlayerInfo = null;     //玩家信息
    private static systemOffsetMs: number;            //系统跟本地时间偏差值
    private static _roomType: number = 1;             //房间类型
    private static activeFood: any = null;            //美食数据
    private static shareCount: number = 1;            //分享次数
    private static enterRooms: Set<number> = new Set<number>();         //玩家进入过的房间
    private static autoBuySKill:boolean = false       //自动购买技能
    private static guidanceComplete:boolean = true           //新手引导是否完成
    private static guidanceStep:number = 0           //新手引导步骤

    private static monthCard:{
                            /**月卡状态 0-未领取 1-已领取 */
                            monthState:number,
                            /**月卡有效期 */
                            monthValid:number 
                        } = {monthState:0,monthValid:0};
    private static weekCard:{
                            /**周卡状态 0-未领取 1-已领取 */
                            state:number,
                            /**周卡有效期 */
                            valid:number 
                        } = {state:0,valid:0};
                /**玩家购买礼包信息 */
    private static gifts:Map<number,{
                                    /**礼包Id */
                                    id:number,
                                    /**已使用数量 */
                                    num:number 
                                    /**更新时间 */
                                    updateTime:number 
                                }> = new Map<number,{
                                    /**礼包Id */
                                    id:number,
                                    /**已使用数量 */
                                    num:number 
                                    /**更新时间 */
                                    updateTime:number 
                                }>();
        /**手机号码 */                        
    private static telephone: string = null;
        /**累计在线时长 */
    private static totalTime:number = null;
        /**归因 */
    private static attribute:string = "";
        /**ip */
    private static ipAdress:string = "";
        /**是否首次登录 */
    private static isFirst:number = null;
        /**真实姓名 */
    private static realName:string = null;
        /**身份证号码 */
    private static idCard:string = null;
        /**触发引导 */
    private static trigger:any = {};
    
    /**谷歌评价房间id */
    private static evluateRoomId:string = "";

    /**上个场景的名字 */
    static lastSceneName:string = "";

    /**当前场景的名字 */
    static curSceneName:string = "";

    /**玩家状态 0-正常 1-隐身 */
    private static friendState:number = 0;

    /**玩家的游戏类型 */
    static gameType:number = -1;
    /**地区 */                           
    private static region:string = "";

    /**玩家物品数据 */    
    private static itemInfo:Map<number,{
                                        /**物品Id */
                                        itemId:number,
                                        /**数量 */
                                        num:number,
                                        /**使用次数 */
                                        useCount:number}> = new Map<number,{itemId:number,num:number,useCount:number}>();

    /**活动是否结束 */                           
    private static activityIsOver:Map<number,boolean> = new Map<number,boolean>();

    public static get roomType(): number {
        return GlobalUserData._roomType;
    }
    public static set roomType(value: number) {
        GlobalUserData._roomType = value;
    }

    /**玩家游戏时长 xx|xx  前面为上次统计结束时长 后面为实际时长 */                           
    private static gameTime:string = "0|0";

    /** 福卡兑换引导 */                           
    private static fkExchangeGuide:string = "";

    /** 钻石福卡自动领取 */                           
    private static fkAutoGet:string = "";
    
    /** 钻石福卡抽福卡引导 */                           
    private static fkLuckGuide:Set<string> = null;

    /** 兑换最少福卡数 */                           
    static fkLimitList:number = 0;

    /** 引导数据 */                           
    static guideStr:Set<string> = new Set<string>();

    /** 邀请码 */                           
    static invite:number = null;
    
    /** 新手保护 0-是 1-过了新手期 2-红包场养成期 3-大决战养成期 */                           
    private static protect:number = null;

    /** 状态 0-正常 1-黑名单 2-测试 3-老用户 */                           
    private static state:number = null;

    /** 兑换状态 */                           
    private static exState:number = null;

    /**兑换的永久限购列表 */
    static exchangeLimit:any[] = [];

    /**剩余购买幸运转转乐次数 */
    static luckTurnNum:number = 0;

    /**打开大厅次数 */
    static openHallNum:number = 0;

    /**已购买门票次数 */
    static joinNum:number = 0;

    /**快三上次投注底注 */
    static quickLastNum:number = 0;

    /**网络延迟 */
    static netDelayTime:number = 0;

    //玩家信息
    public static setPlayerInfo(playerInfo: PlayerInfo) {
        this.playerInfo = playerInfo;
        this.playerInfo.coupon = MathUtil.goldtoFixed(this.playerInfo.coupon);
        this.playerInfo.fuKa = MathUtil.goldtoFixed(this.playerInfo.fuKa);
        this.playerInfo.vipExperience = MathUtil.goldtoFixed(this.playerInfo.vipExperience);
    }
    
    public static getPlayerInfo() {
        return this.playerInfo;
    }

    /**用户是否可以看到红包兑换 
     * A：非广告推广自然量用户走自然渠道，用户游戏时长6小时或游戏等级5级以上可看到红包兑换；（规则根据实际情况设定）
     * B：广告推广获得用户量走正常渠道；（可以直接看到兑换展示）；
    */
    public static getPlayerShowExchange() {
        let activeConfigConf = GlobalCsvData.getInstance().activeConfigConf
        //自然渠道
        if(!this.attribute || (window.config.exchangeChannel && window.config.exchangeChannel.split("|").findIndex((item: any) => (item == this.attribute)) != -1)){ //自然渠道
            return (this.totalTime >= activeConfigConf.exchangeTime && this.playerInfo.level >= activeConfigConf.exchangeLv) || this.playerInfo.vip >= activeConfigConf.exchangeVip
        }else{
            //广告推广渠道
            return this.playerInfo.level >= activeConfigConf.exchangeLvAd
        }
    }

    //房间ID
    public static setRoomId(id: number) {
        this.roomId = id;
        if(id == -1){
            this.gameType = id;
        }
    }
    public static getRoomId() {
        return this.roomId;
    }

    //今日破产领取次数
    public static setBankruptNum(bankruptNum: number) {
        this.bankruptNum = bankruptNum;
    }
    public static getBankruptNum() {
        return this.bankruptNum;
    }

    public static getSystemOffsetMs() {
        return this.systemOffsetMs;
    }

    public static setSystemOffsetMs(timeMs: number) {
        this.systemOffsetMs = timeMs;
    }

    /**玩家进入过的房间 */
    public static setEnterRooms(enterRooms) {
        this.enterRooms = new Set(enterRooms);
    }
    public static getEnterRooms():Set<number>{
        return this.enterRooms;
    }

    /**玩家买过的礼包数据 */
    public static setGifts(gifts:any) {
        if(gifts?.length > 0){
            for (let index = 0; index < gifts.length; index++) {
                let giftItem = gifts[index];
                this.gifts.set(giftItem.id,giftItem);
            }
        }
    }
    /**获取礼包和公用次数礼包的总次数 */
    public static getGiftById(id:any){
        let gift = this.gifts.get(id);
        let obj = {
            id:id,    // 礼包Id
            num:gift?.num || 0,               // 已使用数量
            updateTime:gift?.updateTime || 0  // 更新时间 限时礼包-有效时间
        }

        // let giftConf:IGiftConf = GlobalCsvData.getInstance().giftConf.get(obj.id);
        // for (let index = 0; index < giftConf.limitGift.length; index++) {
        //     if (giftConf.limitGift[index] != -1 && giftConf.limitGift[index] != id) {
        //         obj.num += this.gifts.get(giftConf.limitGift[index])?.num || 0;
        //     }
        // }
        return obj;
    }

    /**玩家买过的礼包数据 */
    public static getGifts():Map<number,{
                                        /**礼包Id */
                                        id:number,
                                        /**已使用数量 */
                                        num:number 
                                        /**更新时间 */
                                        updateTime:number}> {
        return this.gifts;
    }

    static getGiftLimitByType(giftType:number):number{
        let limitTimes = 0;
        for (const giftConf of Array.from(GlobalCsvData.getInstance().giftConf.values())) {
            if(giftConf.type == giftType){
                if(giftType == GiftType.SPECIAL_GIFT || giftType == GiftType.CONTINUTIY_GIFT){
                    if(!giftConf.vipShow?.includes(this.playerInfo.vip)){
                        continue;
                    }
                }
                let giftInfo = GlobalUserData.getGiftById(giftConf.id);
                if(giftConf.limitTimes == -1){
                    limitTimes = 1;
                    break;
                }else{
                    if(!giftInfo){
                        limitTimes += giftConf.limitTimes;
                    }else{
                        limitTimes += giftConf.limitTimes - giftInfo.num;
                    }
                }
            }
        }
        return limitTimes;
    }

    static getGiftLimitById(giftId:number):number{
        let limitTimes = 0;
        for (const giftConf of Array.from(GlobalCsvData.getInstance().giftConf.values())) {
            if(giftConf.id == giftId){
                let giftInfo = GlobalUserData.getGiftById(giftConf.id);
                if(giftConf.limitTimes == -1){
                    limitTimes = 1;
                    break;
                }else{
                    if(!giftInfo){
                        limitTimes = giftConf.limitTimes;
                    }else{
                        limitTimes = giftConf.limitTimes - giftInfo.num;
                    }
                }
            }
        }
        return limitTimes;
    }


    //月卡到期时间
    public static setMonthCard(monthCard: {monthState:number,monthValid:number}) {
        this.monthCard = monthCard;
    }
    public static getMonthCard() {
        return this.monthCard;
    }

    /**月卡是否没过期 */
    public static checkMonthCarded():boolean{
        return GlobalUserData.checkCarded(Number(GlobalUserData.monthCard.monthValid));
    }

    //周卡到期时间
    public static setWeekCard(weekCard: {state:number,valid:number}) {
        this.weekCard = weekCard;
    }
    public static getWeekCard() {
        return this.weekCard;
    }
    /**周卡是否没过期 */
    public static checkWeekCarded():boolean{
        return GlobalUserData.checkCarded(Number(GlobalUserData.weekCard.valid));
    }

    /**月卡或者周卡是没否过期 */
    public static checkCarded(time:number):boolean{
        let endTime = new Date(time);
        let seconds = Number((endTime.getTime() - (Number(new Date().getTime()) + Number(window["gameData_ctr"].getSystemOffsetMs()))) / 1000);//两个时间点的时间差(秒)
        if(seconds <= 0){
            return false;
        }

        return true;
    }

    /**是否可以自动开炮 */
    public static checkAutoFire():boolean{
        // if(this.getAutoFirenTime() > 0){
        //     return true;
        // }
        return true;
        // return GlobalUserData.checkMonthCarded() || GlobalUserData.checkWeekCarded();
    }

    public static getAutoFirenTime(){
        let seconds = Number((window["gameData_ctr"].getPlayerInfo().createTime - (Number(new Date().getTime()) + Number(window["gameData_ctr"].getSystemOffsetMs()))) / 1000);//两个时间点的时间差(秒)
        return GlobalCsvData.getInstance().activeConfigConf.automaticFireTime - Math.abs(seconds);
    }

    public static getActiveFood() {
        return this.activeFood;
    }

    public static setActiveFood(activeFood: any) {
        this.activeFood = activeFood;
    }

    public static getShareCount() {
        return this.shareCount;
    }

    public static setShareCount(shareCount: number) {
        this.shareCount = shareCount;
    }

    public static getAutoBuySKill() {
        return this.autoBuySKill;
    }

    public static setAutoBuySKill(autoBuySKill: boolean) {
        this.autoBuySKill = autoBuySKill;
    }

    public static getGuidanceComplete() {
        return this.guidanceComplete;
    }

    public static setGuidanceComplete(guidanceComplete: boolean) {
        this.guidanceComplete = true;
    }

    public static getGuidanceStep() {
        return this.guidanceStep;
    }

    public static setGuidanceStep(guidanceStep: number) {
        this.guidanceStep = guidanceStep;
    }

    public static getTelephone() {
        return this.telephone;
    }

    public static setTelephone(telephone: string) {
        this.telephone = telephone;
    }

    public static getTotalTime() {
        return this.totalTime;
    }

    public static setTotalTime(totalTime: number) {
        this.totalTime = totalTime;
    }

    public static setAttribute(attribute: string) {
        this.attribute = attribute;
    }

    public static setIpAdress(ipAdress: string) {
        this.ipAdress = ipAdress;
    }

    public static getIsFirst() {
        return this.isFirst;
    }

    public static setIsFirst(isFirst: number) {
        this.isFirst = isFirst;
    }

    public static getRealName() {
        return this.realName;
    }

    public static setRealName(realName: string) {
        this.realName = realName;
    }

    public static getIdCard() {
        return this.idCard;
    }

    public static setIdCard(idCard: string) {
        this.idCard = idCard;
    }

    public static setTrigger(trigger: string) {
        try {
            this.trigger = JSON.parse(trigger)
            if(!this.trigger){
                this.trigger = {}
            }
        } catch(e) {
            this.trigger = {}
        }
    }

    public static getTrigger() {
        return this.trigger;
    }

    public static setFriendState(friendState: number) {
        this.friendState = friendState
    }

    public static getFriendState() {
        return this.friendState;
    }

    public static setEvluateRoomId(evluateRoomId: string) {
        this.evluateRoomId = evluateRoomId
    }

    public static getEvluateRoomId() {
        return this.evluateRoomId;
    }

    public static setRegion(region: string) {
        this.region = region
    }

    public static getRegion() {
        return this.region;
    }
    
    public static setItemInfo(itemId:number,num?:number,useCount?:number) {
        let item = this.itemInfo.get(itemId);
        num = Number(num);
        if(!item){
            this.itemInfo.set(itemId,{itemId:itemId,num:(num == null ? 0 : num),useCount:(useCount == null ? 0 : useCount)});
        }else{
            item.num = num == null ? item.num : num;
            item.useCount = useCount == null ? item.useCount : useCount;
        }
    }

    public static getItemInfo(itemId:number):{
        itemId: number;
        num: number;
        useCount: number;
    }{
        let item = this.itemInfo.get(itemId);
        if(item){
            return item;
        }else{
            return {itemId:itemId,num: 0,useCount: 0};
        }
    }
    
    public static setActivityIsOver(uiId:number,isOver:boolean) {
        this.activityIsOver.set(uiId,isOver);
    }

    public static getActivityIsOver(uiId:number) {
        return this.activityIsOver.get(uiId);
    }

    public static setGameTime(time:string) {
        this.gameTime = time;
    }

    public static getGameTime() {
        return this.gameTime;
    }
    
    public static setFkExchangeGuide(str:string) {
        this.fkExchangeGuide = str;
        SqlUtil.set(SqlUtil_Key.SQL_FK_EXCHANGE,str)
    }

    public static getFkExchangeGuide() {
        return this.fkExchangeGuide;
    }

    public static setFkAutoGet(str:string) {
        this.fkAutoGet = str;
        SqlUtil.set(SqlUtil_Key.SQL_FK_AUTO_GET,str)
    }

    public static getFkAutoGet() {
        return this.fkAutoGet;
    }

    public static setFkLuckGuide(str:string) {
        SqlUtil.set(SqlUtil_Key.SQL_FK_LUCK_GUIDE,str);
        this.fkLuckGuide = new Set(str.split("|"));
    }

    public static getFkLuckGuide() {
        return this.fkLuckGuide;
    }

    public static setGuideStr(str:string) {
        SqlUtil.set(SqlUtil_Key.SQL_GUIDE_STR,str);
        this.guideStr = new Set(str.split("|"));
    }

    public static getGuideStr() {
        return this.guideStr;
    }
    
    public static setInvite(invite:number) {
        this.invite = invite;
    }

    public static getInvite() {
        return this.invite;
    }

    public static setProtect(protect:number) {
        this.protect = protect;
        if(this.protect < 2){
            let localPro =  SqlUtil.get(SqlUtil_Key.PROTECT_KEY,this.protect);
            if(localPro >= 2){
                this.protect = localPro;
            }
        }
    }

    public static getProtect() {
        return this.protect;
    }

    public static setState(state:number) {
        this.state = state;
    }

    public static getState() {
        return this.state;
    }


    public static setExState(exState:number) {
        this.exState = exState;
    }

    public static getExState() {
        return this.exState;
    }

    /**是不是过了新手期 */
    public static getNewState() {
        if(this.protect >= 2){
            return true;
        }
        if(this.playerInfo.vipExperience >= GlobalCsvData.getInstance().activeConfigConf.protectValue){
            this.setProtect(2);
            SqlUtil.set(SqlUtil_Key.PROTECT_KEY,2);
            return true;
        }
        return  false;
    }

    public static getIsOpenFK(){
        //官方审核人员ip
        if(window.config.examineIp && window.config.examineIp.split("|").findIndex((item: any) => (item == this.ipAdress)) != -1 ){
            return false
        }

        let rewardKey = Region_Conf[GlobalUserData.getRegion()]?.rewardKey;
        let channelParam = window.config[GlobalUserData.getRegion()]
        return this.exState == 1 || (rewardKey && window.config.param.channel == LOGIN_CHANNEL.XIYOU && 
            !window.Examine && GlobalUserData.getPlayerShowExchange() && 
            (channelParam?.pay?.payPlus || channelParam?.pay?.payerMax)) || window.config.param.channel == LOGIN_CHANNEL.TEST
    }

    public static getShowChat(){
        return window.config.showChat && this.playerInfo.level >= GlobalCsvData.getInstance().activeConfigConf.chatLv && GlobalUserData.getIsOpenFK();
    }
    /**是否显示购买红包 */
    public static getIsShowBuyRed(){
        return this.playerInfo.vip >= GlobalCsvData.getInstance().activeConfigConf.vipShop && GlobalCsvData.getInstance().isShowPacket && !(window.config.param.channel == LOGIN_CHANNEL.TEST && cc.sys.platform === cc.sys.ANDROID);
    }

    static getOpenUIGuide():string[]{
        return SqlUtil.get(SqlUtil_Key.SQL_OPEN_UI_ID,"").split("|");
    }

    static setOpenUIGuide(id){
        let openIdStr:string[] = SqlUtil.get(SqlUtil_Key.SQL_OPEN_UI_ID,"").split("|");
        openIdStr.push(id);
        SqlUtil.set(SqlUtil_Key.SQL_OPEN_UI_ID,openIdStr.join("|"));
    }

    public static clear() {
        this.gifts.clear();
        this.activeFood = null;
        this.shareCount = 0;
        this.setTelephone(null);
        this.setTotalTime(0);
        this.setIsFirst(null);
        this.setRealName(null);
        this.setIdCard(null);
        this.activityIsOver.clear();
        this.itemInfo.clear();
        this.openHallNum = 0;
    }

    static checkIsRealName(){
        if(GlobalUserData.getIdCard() == null || GlobalUserData.getIdCard() == ""){
            return false;
        }
        return true;
    }
}