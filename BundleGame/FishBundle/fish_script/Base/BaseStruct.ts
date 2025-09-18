/**消息基础结构 */
export interface IMessage {
    /**消息名 */
    action: string;
    /**消息数据 */
    data: any;
    /**其余字段 */
    ohter?: any
}

/**玩家信息 */
export interface PlayerInfo{
     /**玩家Id*/
    playerId?:number,   
    /**玩家昵称*/   
    nickname?:string, 
    /**玩家头像*/     
    icon?:string,   
    /**玩家性别*/       
    sex?:number,     
    /**砖石数量*/      
    diamond?:number,       
    /**金币数量*/
    gold?:number,       
    /**创建时间*/   
    createTime?:number,   
    /**vip等级*/ 
    vip?:number,       
    /**vip经验*/    
    vipExperience?:number, 
    /**玩家等级*/
    level?:number,      
    /**玩家经验*/   
    experience?:number,    
    /**点券数量*/
    coupon?:number, 
    /**兑换券 */
    drawCard:number,
    /**喇叭 */
    speaker:number,
    /**红包 */
    fuKa:number,
    /**可兑红包 */
    fuKa2:number,
}

/**消息结构 */
export interface IChatInfo{
    /**玩家Id*/
    sendId:number,   
    /**类型 0-世界聊天 -1-房间内聊天 >0-好友id*/   
    type:number, 
    /**聊天类型 0-普通 1-邀请捕鱼*/     
    chatType:number,   
    /**聊天类容*/       
    context:string,     
    /**玩家昵称*/      
    nickname:string,       
    /**玩家头像*/
    icon:string,       
    /**vip等级*/   
    vip:number,
    /**时间 */
    createTime:number,
    /**是否已读 */  
    read:boolean 
}

/**排行榜 */
export interface IRankListInfo{
    /**玩家Id */
    playerId:number,
    /**玩家昵称 */
    name:string,
    /**头像 */
    icon:string,
    /**vip等级 */
    vip:number,
    /**名次 */
    rank:number,
    /**关系 -2-对方已申请 -1-自己已申请 0-可申请 1-好友 */
    relation:number,
    /**分数 */
    score:number,
}

/**排行榜 */
export interface IRank{
    /**1-富豪榜 2-核弹周榜 3-富豪周榜 4-普通核弹榜 5-稀有核弹榜 6-史诗核弹榜 7-传说核弹榜 8-海贼达人榜 9-全球金币榜 10-好友金币榜 */
   type:number,
   /**排行榜信息 */
   ranks:IRankListInfo[],
   /**自己的排名 */
   rankSelf:IRankListInfo
}

export interface IFriendInfo{
    /**玩家Id */
    playerId:number,
    /**玩家昵称 */
    nickname:string,
    /**头像 */
    icon:string,
    /**vip等级 */
    vip:number,
    /**状态 0-离线 1-在线 */
    state:number,
    /**关系 -2-对方已申请 -1-自己已申请 0-可申请 1-好友 */
    relation:number,
    /**未读消息数量 */
    unread:number,
    /**等级 */
    level:number,
}