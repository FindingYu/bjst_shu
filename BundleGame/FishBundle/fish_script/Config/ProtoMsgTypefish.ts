/**协议号 */
export enum ProtoId {
    /**心跳 */
    HEART_BEAT = 1001,                
    /**登录 */
    USER_LOGIN = 1003,                 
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
     /**玩家分享 */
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
    /**玩家三日签到 */
    USER_RHEEE_DAYS = 1044,
    /**玩家属性变化 */
    PROP_CHANGE = 2001,
    /**通知玩家VIP补足金币 */
    PLAYER_VIP_COMPLEMENT = 2002,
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
    /**登录有礼 */
    ACTIVE_LOGIN = 2201,
    /**神龙宝藏 */
    ACTIVE_DRAGON = 2203,
    /**幸运转转乐活动 */
    ACTIVE_LUCK_AROUND = 2204,
    /**活动翻牌有礼 */
    ACTIVE_DRAW = 2205,
    /**翻牌有礼中奖记录 */
    GET_DRAW_RECORD = 2206,
    /**活动奖池 */
    ACTIVE_POOL = 2207,
    /**鸿福巨奖抽奖 */
    GREAT_DRAW = 2208,
    /**鸿福巨奖记录 */
    GET_GREAT_RECORD = 2209,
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
    /**天命赐福 */
    ACTIVE_BLESSING = 2222, 
    /**钻石房福卡 */
    ACTIVE_DIAMOND_FK = 2223,
    /**升级炮倍 */
    ACTIVE_BATTERY_LEVEL = 2224,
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
    /**子弹回收 */
    FishUselessBullet = 6010,       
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
    /**同步钱 */
    FISH_SERVER_COIN = 6050,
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
    /**玩家换桌 */
    FISH_CHANGE_ROOM = 6039,
    /**捕鱼破产补助 */
    FishBankrupt = 6040,
    /**鱼机排行榜数据 */
    FISH_RANG_LIST = 6041,
//---------------------------------------------------------
    /**进入房间 */
    CHESS_ENTER_ROOM = 5001,
    /**离开房间 */
    CHESS_QUIT_ROOM = 5002,
    /**其他玩家加入通知 */
    CHESS_ENTER_NOTICE = 5003,
    /**房间数据变化 */
    CHESS_ROOM_CHANGER = 5004,
    /**玩家同步状态 */
    CHESS_SYNC_STATE = 5005,
    /**同步棋牌房间 */
    CHESS_SYS_ROOM = 5010,
    /**玩家投注 */
    CHESS_BET = 5011,
    /**增加携带金币 */
    CHESS_GOLD_CARRY = 5012,
    /**玩家展示手牌 */
    CHESS_SHOW_CARD = 5013,
    /**玩家打赏 */
    CHESS_GIVE_REWARD = 5014,
    /**随机奖励 */
    CHESS_ROLL_REWARD = 5015,
    /**玩家托管 */
    CHESS_TRUST = 5016,
    /**游戏回合结束 */
    CHESS_ROUND_END = 5101,
    /**游戏结束 */
    CHESS_GAME_END = 5102,
//---------------------------------------------------------
    /**火箭坠毁获取数据 */
    MINI_CRASH_GET = 3002,
    /**火箭坠毁押注 */
    MINI_CRASH_BET = 3003,
    /**火箭坠毁彩池 */
    MINI_CRASH_GREAT = 3004,
}

//协议结构体，key值与协议号一一对应
export const ProtoMap = {
    1001: { request: "C2SBeat", back: "S2CBeat" },
    1003: { request: "C2SUserLogin", back: "S2CUserLogin" },
    1004: { request: "C2SUserLogin", back: "S2CUserLogin" },
    1005: { request: "C2SModifyPlayerIcon", back: "S2CModifyPlayerIcon" },
    1007: { request: "C2SGetPlayerInfo", back: "S2CGetPlayerInfo" },
    1009: { request: "", back: "S2CMarqueeNotice" },
    1011: { request: "C2SGMTool", back: "" },
    1013: { request: "C2SGetItemList", back: "S2CGetItemList" },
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
    1030: { request: "C2SPlayerShare", back: "S2CPlayerShare" },
    1031: { request: "", back: "S2CItemCompose" },
    1032: { request: "", back: "S2CVIPLevelReward" },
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
    1044: { request: "C2SPlayerThreeDays", back: "S2CPlayerThreeDays" },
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
    2201: { request: "C2SActiveLogin", back: "S2CActiveLogin" },
    2203: { request: "C2SActiveDragon", back: "S2CActiveDragon" },
    2204: { request: "C2SActiveLuckAround", back: "S2CActiveLuckAround" },
    2205: { request: "C2SActiveDraw", back: "S2CActiveDraw" },
    2206: { request: "C2SGetDrawRecord", back: "S2CGetDrawRecord" },
    2207: { request: "C2SActivePool", back: "S2CActivePool" },
    2208: { request: "C2SGreatDraw", back: "S2CGreatDraw" },
    2209: { request: "C2SGreatRecord", back: "S2CGreatRecord" },
    2211: { request: "C2SActiveSecretShop", back: "S2CActiveSecretShop" },
    2212: { request: "C2SActivePig", back: "S2CActivePig" },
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
    2213: { request: "C2SActiveFuKa", back: "S2CActiveFuKa"},
    2301: { request: "C2SRankGameFinger", back: "S2CRankGameFinger" },
    2302: { request: "C2SRankFood", back: "S2CRankFood"},
    2303: { request: "C2SRankList", back: "S2CRankList"},
    2304: { request: "C2SBombRecord", back: "S2CBombRecord"},
    2305: { request: "C2SLuckyRecord", back: "S2CLuckyRecord"},
    2306: { request: "C2STimeRecord", back: "S2CTimeRecord"},
    2401: { request: "C2SBetKuaiSan", back: "S2CBetKuaiSan"},
    2402: { request: "C2SBetKuaiSanDetail", back: "S2CBetKuaiSanDetail"},
    2403: { request: "C2SBetKuaiSanOpen", back: "S2CBetKuaiSanOpen"},
    2404: { request: "", back: "S2CBetKuaiSanOpenNotice"},
    2501: { request: "C2SFriendApply", back: "S2CFriendApply"},
    2502: { request: "C2SFriendRelation", back: "S2CFriendRelation"},
    2503: { request: "C2SFriendChatList", back: "S2CFriendChatList"},
    2504: { request: "C2SFriendChatSend", back: "S2CFriendChatSend"},
    2505: { request: "C2SFriendForbidInvite", back: ""},
    6001: { request: "C2SFishEnterRoom", back: "S2CFishEnterRoom" },
    6002: { request: "C2SFishQuitRoom", back: "S2CFishQuitRoom" },
    6003: { request: "C2SFishSyncRoom", back: "S2CFishSyncRoom" },
    6004: { request: "C2SFishChangeMulti", back: "S2CFishChangeMulti" },
    6005: { request: "C2SFishShootBullet", back: "S2CFishShootBullet" },
    6006: { request: "C2SFishHitFish", back: "S2CFishHitFish" },
    6007: { request: "S2CFishNewNotice", back: "S2CFishNewNotice" },
    6008: { request: "S2CChangeMapNotice", back: "S2CChangeMapNotice" },
    6009: { request: "S2CFishDeadNotice", back: "S2CFishDeadNotice" },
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
    6033: { request: "C2SFishUseSkillWing", back: "S2CFishUseSkillWing" },
    6034: { request: "C2SFishWingSkillHit", back: "" },
    6035: { request: "", back: "S2CFishSkillWingOver" },
    6036: { request: "C2SFishSkillWingReport", back: "S2CFishSkillWingReport" },
    6037: { request: "C2SFishPlayerPKGold", back: "S2CFishPlayerPKGold" },
    6038: { request: "C2SFishPlayerItems", back: "S2CFishPlayerItems" },
    6039: { request: "C2SFishChangeRoom", back: "S2CFishChangeRoom" },
    6040: { request: "C2SFishBankrupt", back: "S2CFishBankrupt" },
    6041: { request: "C2SFishRankList", back: "S2CFishRankList" },
    6050: { request: "C2SFishUploadGold", back: "" },

    5001: { request: "C2SChessEnterRoom", back: "S2CChessEnterRoom" },
    5002: { request: "C2SChessQuitRoom", back: "S2CChessQuitRoom" },
    5003: { request: "", back: "S2CChessEnterNotice" },
    5004: { request: "", back: "S2CChessRoomChange" },
    5005: { request: "C2SChessSyncState", back: "S2CChessSyncState" },
    5010: { request: "C2SChessSyncRoom", back: "S2CChessSyncRoom" },
    5011: { request: "C2SChessBet", back: "S2CChessBet" },
    5012: { request: "C2SChessGoldCarry", back: "S2CChessGoldCarry" },
    5013: { request: "C2SChessShowCard", back: "S2CChessShowCard" },
    5014: { request: "C2SChessGiveReward", back: "S2CChessGiveReward" },
    5015: { request: "", back: "S2CChessRollReward" },
    5016: { request: "C2SChessTrust", back: "S2CChessTrust" },

    3002: { request: "C2SMiniCrashGet", back: "S2CMiniCrashGet" },
    3003: { request: "C2SMiniCrashBet", back: "S2CMiniCrashBet" },
    3004: { request: "C2SMiniCrashGreat", back: "S2CMiniCrashGreat" },
}
