/**协议号 */
export enum ProtoId {
    /**心跳 */
    HEART_BEAT = 1001,                
    /**登录 */
    USER_LOGIN = 1003,    
    UserPlayerTransfer          = 1053,         // 玩家转账交易
    RecordTransfer              = 2309,         // 转账记录             
    /**玩家被顶号 */
    USE_REPEAT_LOGIN = 1004,    
    /**修改玩家头像 */
    USE_MODIFY_PLAYER_ICO  = 1005,  
    /**获取玩家信息 */
    GET_PLAYER_INFO = 1007,            
    /**走马灯通知 */
    MARQUEE_NOTICE = 1009,             
    /**GM工具 */
    USE_GM_TOOl       = 1011,          
    /**获取玩家道具列表 */
    USER_GET_ITEMLIST = 1013, 
    /**玩家破产补助 */ 
    USER_PALYER_BANK_RUPT = 1016,
    /**玩家签到 */ 
    USER_PALYER_SIGN = 1017,
    /**购买礼包 */
    USER_BUY_GIFT = 1018,
    UserFindPassword            = 1900,
    ActiveGiftCode              = 2205,
    /**玩家使用宝箱 */
    USER_USE_BOX = 1019,
    /**玩家购买或者使用转盘 */
    USER_BUY_DISC = 1020,
    /**玩家绑定账号 */
    USER_BINDACCOUNT = 1021,
    /**玩家商店 */
    USER_PALYER_SHOP = 1022,
    /**玩家道具兑换 */
    USER_ITEM_EXCHANGE = 1023,
    /**玩家邮件 */
    USER_PLAYER_EMAIL = 1024,
    /**玩家领取等级礼包 */
    USER_LEVEL_REWARD = 1025,
    /**玩家经验进度通知 */
    USER_LEVEL_EXPADVANCE = 1026,
    /**玩家在线奖励 */
    USER_ONLINE_REWARD = 1027,
    /**玩家月卡 */
    USER_MONTHLY_CARD = 1028,
    /**玩家当前炮台翅膀变化 */
    USER_CURRENT_ITEM = 1029,
    /**玩家VIP */
    USER_PLAYER_SHARE = 1030,
    /**玩家物品合成 */
    USER_ITEM_COMPOSE = 1031, 
    /**玩家VIP升级 */
    USER_VIP_LEVEL = 1032,
    /**实名认证 */
    USER_REAL_CERT = 1033,
    /**玩家周卡 */
    USER_WEEK_CARD = 1034,
    /**游戏设置 */
    USER_PLAYER_SET = 1035,
    /**检测房间可加入 */
    USER_CHECK_ROOM = 1036,
    /**通知礼包 */
    USER_NOTICE_GIFT = 1037,
    /**玩家匹配房间 */
    USER_MATCH_ROOM = 1038,
    /**注销 */
    USER_LOGOUT = 1039,
    /**玩家邀请 */
    USER_PLAYER_INVITE = 1040,
    /**玩家状态变化 */
    USER_PLAYER_STATE = 1041,
    /**玩家邀请列表 */
    USER_INVITE_LIST = 1042,
    /**玩家累计邀请奖励 */
    USER_INVITE_REWARD = 1043,
    /**玩家保险箱 */
    UserGoldVault = 1044,
    /**玩家保险箱记录 */
    UserGoldVaultRecord = 1045,
    /**玩家属性变化 */
    PROP_CHANGE = 2001,
    /**获取玩家任务列表 */
    TASK_GET_LIST = 2101,
    /**玩家领取任务奖励 */
    TASK_RECEIVE_REWARD = 2102,
    /**任务进度前进通知 */
    TASK_ADVANCE_NOTICE = 2104,
    /**获取新手成长任务 */
    TASK_GET_NEW_GROW = 2110,
    /**领取新手成长奖励 */
    TASK_GET_NEW_GROW_AWARD = 2111,
    /**游戏翻牌有礼 */
    TASK_GAME_DRAW = 2112,
    /**幸运碰碰乐数据 */
    TASK_GAME_LUCK = 2113,
    /**游戏时来运转 */
    TASK_GAME_TIME = 2114,
    /**金手指 */
    TASK_GAME_GINGER = 2115,
    /**slot任务列表 */
    TASK_SOLT_LIST = 2116,
    /**火箭任务列表 */
    TASK_ROCKET_LIST = 2117,
    /**赢金任务 */
    TASK_WINNING = 2118,
    /**首充活动 */
    ACTIVE_DRAGON = 2203,
    /*余额宝 */
    ActiveDeposit = 2204,
    ActiveTodayPay  = 2206,         // 每日首充活动,
    /**翻牌有礼中奖记录 */
    GET_DRAW_RECORD = 2206,
    ActiveRedPacket             = 2207,         // 新用户登录红包
    /**活动神秘商店 */
    ACTIVE_SECRET_SHOP = 2211,
    /**活动金猪 */
    ACTIVE_PIG = 2212,     
    /**活动福卡 */
    ACTIVE_FUKA = 2213,
    /**活动美食嘉年华 */
    ACTIVE_FOOD = 2214,
    /**免费抽奖 */
    ACTIVE_FREE_DRAW = 2215,
    /**兑换记录 */
    GET_EXCHANGE_RECORD = 2216,
    /**活动航海日记 */
    ACTIVE_SHIP_LOG = 2217,
    /**道具大放送 */
    ACTIVE_ITEM = 2218,
    /**欢乐捕鱼 */
    ACTIVE_HAPPY_FISH = 2219,
    /**幸运转转乐 */
    ACTIVE_EVERYDAY_AROUND = 2220,
    /**allin免赔 */
    ACTIVE_ALLIN = 2221,
    /**钻石房福卡 */
    ACTIVE_DIAMOND_FK = 2223,
    /**升级炮倍 */
    ACTIVE_BATTERY_LEVEL = 2224,
    /**核弹转盘 */
    ACTIVE_BOMB_AROUND = 2225,
    /**五一签到 */
    ACTIVE_SUMMER = 2226,
    /**充值有礼 */
    ACTIVE_RECHARGE = 2227,
    /**金币转盘 */
    ACTIVE_GOLD_AROUND = 2228,
    /**聚宝盆 */
    ACTIVE_CORNUCOPIA = 2229,
    /**小游戏能量福卡 */
    ACTIVE_MIMIENERGY_FUKA = 2230,
    /**充值返利 */
    ACTIVE_REBATE = 2233,
    /** 金手指排行榜 */
    RANK_GAME_FINGER = 2301,
    /**美食排行 */
    RANK_FOOD = 2302,
    /**排行榜列表 */
    RANK_LIST = 2303,
    /**核弹金榜 */
    BOMB_RECORD = 2304,
    /**幸运转转乐记录 */
    LUCKY_RECORD = 2305,
    /**时来运转记录 */
    TIME_RECORD = 2306,
    /**核弹装盘记录 */
    BOMB_DIS_RECORD = 2307,
    /**金币转盘记录 */
    GOLD_DISC_RECORD = 2308,
    /**快三投注 */
    BET_KUAISAN = 2401,
    /**快三投注记录 */
    BET_KUAISAN_DETAIL = 2402,
    /**快三开奖记录 */
    BET_KUAISAN_OPEN = 2403,
    /**快三开奖通知 */
    BET_KUAISAN_OPEN_NOTICE = 2404,
    /**好友申请 */
    FRIEND_APPLY = 2501,
    /**好友关系 */
    FRIEND_RELATION = 2502,
    /**好友聊天记录 */
    FRIEND_CHAT_LIST = 2503,
    /**好友发送聊天 */
    FEIEND_CHAT_SEND = 2504,
    /**好友禁止邀请 */
    FEIEND_Forbid_Invite = 2505,
    /**好友聊天福袋 */
    FRIEND_CHAT_GIFT = 2506,
    /**进入房间 */
    ENTER_GAME_ROOM = 6001,            
    /**退出房间 */
    QUIT_GAME_ROOM = 6002,             
    /**请求同步房间 */
    SYNC_ROOM = 6003,                    
    /**更换炮倍 */ 
    CHANGE_MULTI = 6004,               
    /**发射子弹 */
    SHOOT_BULLET = 6005,               
    /**击中鱼 */
    HIT_FISH = 6006,                   
    /**产生新鱼通知 */
    FISH_NEW_NOTICE = 6007,            
    /**切换地图通知 */
    MAP_CHANGE_NOTICE = 6008,          
    /**鱼死亡通知 */
    FISH_DEATH_NOTICE = 6009,    
    /**同步无用子弹*/
    FISH_USELESS_BULLET = 6010,      
    /**玩家进入房间通知 */
    ENTER_NOTICE = 6011,               
    /**同步玩家状态 */
    SYNC_STATE = 6012,                 
    /**玩家使用冰冻 */
    USER_FROZEN = 6013,                
    /**玩家使用锁定 */
    USER_LOCK = 6014,                  
    /**玩家使用光棱 */
    USER_FRENZY = 6015,                
    /**玩家使用召唤 */
    USER_SUMMON = 6016,
    /**玩家使用核弹 */
    FISH_USE_BOMB = 6017,
    /**玩家使用护盾 */
    FISH_USE_DEFEND = 6018,
    /**通知鱼来了 */
    FISHWARNING_NOTICE = 6019,         
    /**高倍提示通知 */
    FISHHIGHMULTI_NOTICE = 6020,       
    /**功能鱼击中鱼 */
    FISHSILLFISHHit_NOTICE = 6021,
    /** 玩家获取功能鱼通知 */
    FISHSKILLFISH_NOTICE = 6022,
    /**玩家使用功能鱼(比如 钻头蟹之类) */
    FISHSKILLFISH_USE  = 6023,
    /**通知玩家技能鱼结束 */
    FISHSKILLFISHOVER_NOTICE = 6024,
    /**玩家房间内聊天 */
    FISH_PLAYER_CHAT = 6025,
    /**玩家帧同步 */
    FISHSYNC_FRAME = 6026,
    /**技能鱼变化通知 */
    FISHSKILLFISH_CHAGE = 6027,
    /**鱼击破通知 */
    FISH_BREAK_NOTICE = 6028,
    /**鱼信息变化 */
    FISH_INFO_CHANGE = 6031,
    /**新手引导 */
    FISH_GUIDANCE = 6032,
    /**玩家使用翅膀技能 */
    FISH_USE_SKILLWING = 6033,
    /**翅膀技能击中鱼 */
    FISH_WING_SKILLHIT = 6034,
    /**通知翅膀技能结束 */
    FISH_SKILL_WINGOVER = 6035,
    /**翅膀技能上报 */
    FISH_SKILL_WINGREPORT = 6036,
    /**玩家PK金币 */
    FISH_PLAYER_PK_GOLD = 6037,
    /**玩家房间内道具 */
    FISH_PLAYER_ITEMS = 6038,
    /**玩家PK福卡 */
    FishChangeRoom = 6039,        // 玩家换桌
    /**玩家携带货币 */
    FishBankrupt = 6040,
    ActiveLoseMoney             = 2208,         // 输钱返利活动
    ActiveInviteReward          = 2209,
    ActiveRound                 = 2210,         // 充值转盘活动
//---------------------------------------------------------
    ChessCreateRoom             = 5000,         // 创建房间
    ChessEnterRoom              = 5001,         // 进入房间1
    ChessQuitRoom               = 5002,         // 离开房间1
    ChessEnterNotice            = 5003,         // 其他玩家加入通知1
    ChessRoomChanger            = 5004,         // 房间数据变化1
    ChessSyncState              = 5005,         // 玩家状态1
    ChessReady                  = 5006,         // 玩家准备1
    ChessGrabBank               = 5007,         // 玩家抢庄
    ChessOutCard                = 5008,         // 玩家出牌1
    ChessPlayerBet              = 5009,         // 玩家押注
    ChessSyncRoom               = 5010,         // 同步棋牌房间1
    ChessBet                    = 5011,         // 玩家投注
    ChessGoldCarry              = 5012,         // 增加携带金币1
    ChessShowCard               = 5013,         // 玩家展示手牌
    ChessGiveReward             = 5014,         // 玩家打赏
    ChessRollReward             = 5015,         // 随机奖励
    ChessTrust                  = 5016,         // 玩家托管
    ChessChangeRoom             = 5017,         // 玩家换桌1

    ChessGameStart              = 5100,         // 游戏开始1
    ChessRoundEnd               = 5101,         // 游戏回合结束1
    ChessGameEnd                = 5102,         // 游戏结束1
    ChessGameTurn               = 5103,         // 游戏下一回合1

    RecordPlayerNum             = 2310,
    
    RecordOrder                 = 2306,         // 充值记录
    RecordExchange2             = 2307,         // 兑换记录
    RecordRoom                  = 2311,         // 游戏房间记录
    RecordReport                = 2312,         // 游戏战报数据
//---------------------------------------------------------
    /**火箭坠毁获取数据 */
    MINI_CRASH_GET = 3002,
    /**火箭坠毁押注 */
    MINI_CRASH_BET = 3003,
    /**火箭坠毁彩池 */
    MINI_CRASH_GREAT = 3004,
    /**Slot押注 */
    MINI_SLOT_BET = 3005,
    /**Slot获取数据进入房间 */
    MINI_SLOT_GET = 3006,
    /**种植活动 */
    ACTIVE_PLANT = 2231,
    /**种植活动记录 */
    ACTIVE_PLANT_RECORD = 2232,
    //比大小
    // 小游戏相关协议
    MiniEnterRoom = 3001,         // 进入房间
    MiniQuitRoom = 3007,         // 离开房间
    MiniBigSmallBet = 3008,         // 大小游戏
    MiniFishCrabBet = 3009,         // 鱼虾蟹游戏
    MiniDragonTigerBet = 3010,         // 龙虎游戏
    MiniSingleDoubleBet         = 3011,         // 单双游戏
    MiniPukeBet                 = 3012,        // mini扑克
    MiniZhaoYunBet              = 3013,         // 赵云
    RocketProRoom             = 3015,         // 火箭游戏
    RocketProRoom2             = 3016,         // 火箭游戏2
}

//协议结构体，key值与协议号一一对应
export const ProtoMap = {
    1001: { request: "C2SBeat", back: "S2CBeat" },
    1003: { request: "C2SUserLogin", back: "S2CUserLogin" },
    1004: { request: "UserRepeatedLogin", back: "UserRepeatedLogin" },
    1005: { request: "C2SModifyPlayerIcon", back: "S2CModifyPlayerIcon" },
    1007: { request: "C2SGetPlayerInfo", back: "S2CGetPlayerInfo" },
    1009: { request: "", back: "S2CMarqueeNotice" },
    1011: { request: "C2SGMTool", back: "" },
    1013: { request: "C2SGetItemList", back: "S2CGetItemList" },

    1053: { request: "C2SPlayerTransfer", back: "S2CPlayerTransfer" },
    1054: { request: "C2SPlayerProfile", back: "S2CPlayerProfile" },
    
    2309: { request: "C2SRecordTransfer", back: "S2CRecordTransfer" },
    2208: { request: "C2SActiveLoseMoney", back: "S2CActiveLoseMoney" },
    
    1016: { request: "C2SPlayerBankrupt", back: "S2CPlayerBankrupt" },
    1017: { request: "C2SPlayerSign", back: "S2CPlayerSign" },
    1018: { request: "C2SBuyGift", back: "S2CBuyGift" },
    1019: { request: "C2SUseBox", back: "S2CUseBox" },
    1020: { request: "C2SBuyDisc", back: "S2CBuyDisc" },
    1021: { request: "C2SUserBindAccount", back: "S2CUserBindAccount" },
    1022: { request: "C2SPlayerShop", back: "S2CPlayerShop" },
    1023: { request: "C2SItemExchange", back: "S2CItemExchange" },
    1024: { request: "C2SPlayerEmail", back: "S2CPlayerEmail" },
    1025: { request: "C2SLevelReward", back: "S2CLevelReward" },
    1026: { request: "", back: "S2CLevelExpAdvance" },
    1027: { request: "C2SOnlineReward", back: "S2COnlineReward" },
    1028: { request: "C2SMonthCard", back: "S2CMonthCard" },
    1029: { request: "", back: "S2CCurrentItem" },
    1030: { request: "C2SPlayerVip", back: "S2CPlayerVip" },
    1031: { request: "", back: "S2CItemCompose" },
    1032: { request: "C2SPlayerVip", back: "S2CPlayerVip" },
    1033: { request: "C2SUserRealCert", back: "S2CUserRealCert" },
    1034: { request: "C2SWeekCard", back: "S2CWeekCard" },
    1035: { request: "C2SPlayerSet", back: "S2CPlayerSet" },
    1036: { request: "C2SCheckRoom", back: "S2CCheckRoom" },
    1037: { request: "", back: "S2CNoticeGift" },
    1038: { request: "C2SMatchRoom", back: "S2CMatchRoom" },
    1039: { request: "C2SUserLogout", back: "S2CUserLogout" },
    1040: { request: "C2SPlayerInvite", back: "S2CPlayerInvite" },
    1041: { request: "C2SUserPlayerState", back: "S2CUserPlayerState" },
    1042: { request: "C2SInviteList", back: "S2CInviteList" },
    1043: { request: "C2SInviteReward", back: "S2CInviteReward" },
    1044: { request: "C2SGoldVault", back: "S2CGoldVault" },
    1045: { request: "C2SGoldVaultRecord", back: "S2CGoldVaultRecord" },
    1046: { request: "C2SModifyPassword", back: "S2CModifyPassword" },
    1047: { request: "C2SPlayerExchange", back: "S2CPlayerExchange" },//玩家兑换
    1048: { request: "", back: "S2CGameConfNotice" },//配置更新通知
    1901: { request: "C2SUserVerifyCode", back: "S2CUserVerifyCode" },//短信验证码
    1050: { request: "C2SUserPlayerPay", back: "S2CUserPlayerPay" },//玩家支付
    1051: { request: "C2SUserThirdGame", back: "S2CUserThirdGame" },//第三方游戏接口
    1052: { request: "C2SUserConfirmPay", back: "S2CUserConfirmPay" },//确认订单
    2209: { request: "C2SActiveInviteReward", back: "S2CActiveInviteReward" },//确认订单
    2210: { request: "C2SActiveRound", back: "S2CActiveRound"},//转盘
    
    2001: { request: "", back: "S2CPlayerItemChange" },
    2002: { request: "C2SPlayerVIPComplement", back: "S2CPlayerVIPComplement" },
    2101: { request: "C2STaskGetList", back: "S2CTaskGetList" },
    2102: { request: "C2STaskReceiveAward", back: "S2CTaskReceiveAward" },
    2104: { request: "", back: "S2CTaskAdvanceNotice" },
    2110: { request: "C2STaskGetNewGrow", back: "S2CTaskGetNewGrow" },
    2111: { request: "C2STaskNewGrowAward", back: "S2CTaskNewGrowAward" },
    2112: { request: "C2STaskGameDraw", back: "S2CTaskGameDraw" },
    2113: { request: "C2STaskGameLucky", back: "S2CTaskGameLucky" },
    2114: { request: "C2STaskGameTime", back: "S2CTaskGameTime" },
    2115: { request: "C2STaskGameFinger", back: "S2CTaskGameFinger" },
    2116: { request: "C2STaskSlotList", back: "S2CTaskSlotList" },
    2117: { request: "C2STaskCrashList", back: "S2CTaskCrashList" },
    2118: { request: "C2STaskWinning", back: "S2CTaskWinning" },
    2201: { request: "C2SActiveLogin", back: "S2CActiveLogin" },
    2202: { request: "C2SActiveDailyGift", back: "S2CActiveDailyGift" },
    2203: { request: "C2SActiveFirstPay", back: "S2CActiveFirstPay" },
    2204: { request: "C2SActiveDeposit", back: "S2CActiveDeposit" },
    2206: { request: "C2SActiveTodayPay", back: "S2CActiveTodayPay" },
    2205: { request: "C2SActiveGiftCode", back: "S2CActiveGiftCode" },
    1900: { request: "C2SFindPassword", back: "S2CFindPassword" },
    2207: { request: "C2SActiveRedPacket", back: "S2CActiveRedPacket" },
    2211: { request: "C2SActiveSecretShop", back: "S2CActiveRedPacket" },
    2212: { request: "C2SActiveTurnover", back: "S2CActiveTurnover" },
    2214: { request: "C2SActiveFood", back: "S2CActiveFood"},
    2215: { request: "C2SActiveFreeDraw", back: "S2CActiveFreeDraw"},
    2216: { request: "C2SExchangeRecord", back: "S2CExchangeRecord"},
    2217: { request: "C2SActiveShipLog", back: "S2CActiveShipLog"},
    2218: { request: "C2SActiveItem", back: "S2CActiveItem"},
    2219: { request: "C2SActiveHappyFishing", back: "S2CActiveHappyFishing"},
    2220: { request: "C2SActiveEverydayAround", back: "S2CActiveEverydayAround"}, 
    2221: { request: "C2SActiveAllin", back: "S2CActiveAllin"}, 
    2222: { request: "C2SActiveBlessing", back: "S2CActiveBlessing"}, 
    2223: { request: "C2SActiveDiamondFuKa", back: "S2CActiveDiamondFuKa"}, 
    2224: { request: "C2SActiveBatteryLevel", back: "S2CActiveBatteryLevel"}, 
    2225: { request: "C2SActiveBombAround", back: "S2CActiveBombAround"}, 
    2226: { request: "C2SActiveSummer", back: "S2CActiveSummer"}, 
    2227: { request: "C2SActiveRecharge", back: "S2CActiveRecharge"}, 
    2228: { request: "C2SActiveGoldAround", back: "S2CActiveGoldAround"}, 
    2229: { request: "C2SActiveCornucopia", back: "S2CActiveCornucopia"}, 
    2233: { request: "C2SActiveNewRecharge", back: "S2CActiveNewRecharge"}, 
    2213: { request: "C2SActiveFuKa", back: "S2CActiveFuKa"},
    2301: { request: "C2SRankGameFinger", back: "S2CRankGameFinger" },
    2302: { request: "C2SRankFood", back: "S2CRankFood"},
    2303: { request: "C2SRankList", back: "S2CRankList"},
    2304: { request: "C2SRecordBet", back: "S2CRecordBet"},
    2305: { request: "C2SExchangeRecord", back: "S2CExchangeRecord"},
    2306: { request: "C2SRecordOrder", back: "S2CRecordOrder"},
    2307: { request: "C2SRecordExchange", back: "S2CRecordExchange"},
    2308: { request: "C2SGoldDiscRecord", back: "S2CGoldDiscRecord"},
    2401: { request: "C2SBetKuaiSan", back: "S2CBetKuaiSan"},
    2402: { request: "C2SBetKuaiSanDetail", back: "S2CBetKuaiSanDetail"},
    2403: { request: "C2SBetKuaiSanOpen", back: "S2CBetKuaiSanOpen"},
    2404: { request: "", back: "S2CBetKuaiSanOpenNotice"},
    2501: { request: "C2SFriendApply", back: "S2CFriendApply"},
    2502: { request: "C2SFriendRelation", back: "S2CFriendRelation"},
    2503: { request: "C2SFriendChatList", back: "S2CFriendChatList"},
    2504: { request: "C2SFriendChatSend", back: "S2CFriendChatSend"},
    2505: { request: "C2SFriendForbidInvite", back: ""},
    2506: { request: "C2SFriendChatGift", back: "S2CFriendChatGift"},
    6001: { request: "C2SFishEnterRoom", back: "S2CFishEnterRoom" },
    6002: { request: "C2SFishQuitRoom", back: "S2CFishQuitRoom" },
    6003: { request: "C2SFishSyncRoom", back: "S2CFishSyncRoom" },
    6004: { request: "C2SFishChangeMulti", back: "S2CFishChangeMulti" },
    6005: { request: "C2SFishShootBullet", back: "S2CFishShootBullet" },
    6006: { request: "C2SFishHitFish", back: "S2CFishHitFish" },
    6007: { request: "S2CFishNewNotice", back: "S2CFishNewNotice" },
    6008: { request: "S2CChangeMapNotice", back: "S2CChangeMapNotice" },
    6009: { request: "S2CFishDeadNotice", back: "S2CFishDeadNotice" },
    6010: { request: "", back: "S2CFishUselessBullet" },
    6011: { request: "S2CFishEnterNotice", back: "S2CFishEnterNotice" },
    6012: { request: "C2SFishSyncState", back: "S2CFishSyncState" },
    6013: { request: "C2SFishUseFrozen", back: "S2CFishUseFrozen" },
    6014: { request: "C2SFishUseLock", back: "S2CFishUseLock" },
    6015: { request: "C2SFishUseFrenzy", back: "S2CFishUseFrenzy" },
    6016: { request: "C2SFishUseSummon", back: "S2CFishUseSummon" },
    6017: { request: "C2SFishUseBomb", back: "S2CFishUseBomb"},
    6018: { request: "C2SFishUseDefend", back: "S2CFishUseDefend"},
    6019: { request: "", back: "S2CFishWarningNotice" },
    6020: { request: "", back: "S2CFishHighMulti" },
    6021: { request: "C2SFishSkillFishHit", back: "" },
    6022: { request: "", back: "S2CSkillFishNotice" },
    6023: { request: "C2SFishUseSkillFish", back: "S2CFishUseSkillFish" },
    6024: { request: "", back: "S2CFishSkillFishOver" },
    6025: { request: "C2SFishPlayerChat", back: "S2CFishPlayerChat" },
    6026: { request: "C2SFishSyncFrame", back: "S2CFishSyncFrame"},
    6027: { request: "", back: "S2CFishSkillFishChange" },
    6028: { request: "", back: "S2CFishBreakNotice" },
    6031: { request: "", back: "S2CFishInfoChange" },
    6032: { request: "C2SFishGuidance", back: "S2CFishGuidance" },
    6039: { request: "C2SFishChangeRoom", back: "S2CFishChangeRoom" },
    6033: { request: "C2SFishUseSkillWing", back: "S2CFishUseSkillWing" },
    6034: { request: "C2SFishWingSkillHit", back: "" },
    6035: { request: "", back: "S2CFishSkillWingOver" },
    6036: { request: "C2SFishSkillWingReport", back: "S2CFishSkillWingReport" },
    6037: { request: "C2SFishPlayerPKGold", back: "S2CFishPlayerPKGold" },
    6038: { request: "C2SFishPlayerItems", back: "S2CFishPlayerItems" },
    6040: { request: "C2SFishBankrupt", back: "S2CFishBankrupt" },
    6050: { request: "C2SFishUploadGold", back: "" },
    
    5001: { request: "C2SChessEnterRoom", back: "S2CChessEnterRoom" },
    5002: { request: "C2SChessQuitRoom", back: "S2CChessQuitRoom" },
    5003: { request: "", back: "S2CChessEnterNotice" },
    5004: { request: "", back: "S2CChessRoomChange" },
    5005: { request: "C2SChessSyncState", back: "S2CChessSyncState" },
    5006: { request: "C2SChessReady", back: "S2CChessReady" },
    5008: { request: "C2SChessOutCard", back: "S2CChessOutCard" },
    5010: { request: "C2SChessSyncRoom", back: "S2CChessSyncRoom" },
    5011: { request: "C2SChessBet", back: "S2CChessBet" },
    5012: { request: "C2SChessGoldCarry", back: "S2CChessGoldCarry" },
    5013: { request: "C2SChessShowCard", back: "S2CChessShowCard" },
    5014: { request: "C2SChessGiveReward", back: "S2CChessGiveReward" },
    
    5016: { request: "C2SChessTrust", back: "S2CChessTrust" },
    5017: { request: "C2SChessChangeRoom", back: "S2CChessChangeRoom" },
    5018: { request: "C2SChessFighting", back: "S2CChessFighting" },

    2310: { request: "C2SRecordPlayerNum", back: "S2CRecordPlayerNum" },
    2311: { request: "C2SRecordRoom", back: "S2CRecordRoom" },
    2312: { request: "C2SRecordReport", back: "S2CRecordReport" },

    3002: { request: "C2SMiniCrashGet", back: "S2CMiniCrashGet" },
    3003: { request: "C2SMiniCrashBet", back: "S2CMiniCrashBet" },
    3004: { request: "C2SMiniCrashGreat", back: "S2CMiniCrashGreat" },
    3005: { request: "C2SMiniSlotBet", back: "S2CMiniSlotBet" },
    3006: { request: "C2SMiniSlotGet", back: "S2CMiniSlotGet" },
    2230: { request: "C2SActiveDiamondFuKa", back: "S2CActiveDiamondFuKa" },
    2231: { request: "C2SPlantActive", back: "S2CPlantActive" },
    2232: { request: "C2SActivePlantRecord", back: "S2CActivePlantRecord" },

    3001: { request: "C2SMiniEnterRoom", back: "S2CMiniEnterRoom" },
    3007: { request: "C2SMiniQuitRoom", back: "S2CMiniQuitRoom" },
    3008: { request: "C2SMiniBigSmallBet", back: "S2CMiniBigSmallBet" },
    3009: { request: "C2SMiniFishCrabBet", back: "S2CMiniFishCrabBet" },
    3010: { request: "C2SMiniDragonTigerBet", back: "S2CMiniDragonTigerBet" },
    3011: { request: "C2SMiniSingleDoubleBet", back: "S2CMiniSingleDoubleBet" },
    3012: { request: "C2SMiniPukeBet", back: "S2CMiniPukeBet" },
    3013: { request: "C2SMiniZhaoYunBet", back: "S2CMiniZhaoYunBet" },
    3014: { request: "C2SMiniShaiZiBet", back: "S2CMiniShaiZiBet" },
    3015: { request: "C2SMiniRocketCrash", back: "S2CMiniRocketCrash" },
    3016: { request: "C2SMiniRocketCrash2", back: "S2CMiniRocketCrash2" },
    
}