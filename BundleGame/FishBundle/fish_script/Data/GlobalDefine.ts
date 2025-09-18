export const BUNDLE_GAME = "FishBundle";
export const BUNDLE_AUDIO = "SoundBundle";
export const BUNDLE_UPDATE = "UpdateBundle";
export const BUNDLE_RESOURCES = "resources";
export const BUNDLE_HALL_LAYER = "HallLayerBundle";
export const BUNDLE_HALL_POP = "HallPopBundle";
export const BUNDLE_I18N = "I18nBundle";
export const BUNDLE_SUB_GAME = "SubGameBundle";

export const LOCAL_PB_PATH = "proto/Main";

export const MAX_ZINDEX = 9999;
export const IS_RELEASE = false;   //是否是正式版本，true不会输出log到本地

export const URL = ""; //后台域名
export const TRUENAME_URL = URL + "/usercenter/realname"; //玩家实名认证url
export const LOGSERVER_URL = URL + "/logs";//log上传url

export const UPLOAD_URL = "/usercenter/web/uploadimg";//上传图片url
export const FEEDBACK_URL = "/usercenter/web/feedback?playerId=*s%&type=*s%&content=*s%&img=*s%";//上传图片url
/**上传头像 */
export const UPLOAD_HEAD_URL = "/usercenter/web/uploadIconImg";
/**修改头像 */
export const MODIFY_ICON_URL = "/usercenter/web/modifyIcon";

//资源路径配置
export const RES_PATH = {
    /** 个人信息弹窗*/
    FISH_INFO : "Prefab/PlayerInfoUI",
    /** 提示节点 */
    PREFAB_TIPSHOW : "Prefab/PersistNode/TipShowUI",
    /** 点击节点 */
    CLICK_TIPSHOW_UI : "Prefab/PersistNode/ClickWindowUI",
    /**网络提示 */
    NETWORK_TIPS_UI : "Prefab/PersistNode/NetWorkTipsNode",
    /** 加载进度条 */
    LOADINGRESOURCE_UI : "Prefab/PersistNode/LoadingResource",
    /** 新手引导 */
    GUIDANCE_UI : "Prefab/PersistNode/PlayerGuidanceUI",
    /** 弹窗加载界面 */
    POPLOADING_UI : "Prefab/PersistNode/PopLoadingNode",
    /** 公告弹窗 */
    POPUPWINDOWN_UI : "Prefab/PersistNode/PopupWindowUI",
    /** 反馈界面 */
    FEEDBACK_UI : "Prefab/FeedBack/FeedBackUI",
    /** 反馈选择界面 */
    FEEDBACK_SEL_UI : "Prefab/FeedBack/FeedBackSelUI",
    /** 设置界面*/
    SETTING_UI : "Prefab/SettingUI",
    /**走马灯 */
    NOTICBAR_UI : "Prefab/NoticeBar/NoticeBar",
    /**解锁新房间 */
    UNLOCKROOM_UI : "Prefab/Notice/UnlockRoom/UnlockRoom",
    /**解锁新房间UI */
    UNLOCKROOMTIP_UI : "Prefab/Notice/UnlockRoom/UnlockRoomTip",
    /**解锁钻石场房间UI */
    UNLOCKDIA_TIP_UI : "Prefab/Notice/UnlockRoom/UnlockDiaTip",
    /**鱼来了提示 */
    FISHCOMING_UI : "Prefab/Notice/FishComing/FishComing",
    /**赏金鱼来了提示 */
    FISHBOSSCOMING_UI : "Prefab/Notice/FishComing/FishBossComing",
    /**房间boss来了提示 */
    ROOMBOSSCOMING_UI : "Prefab/Notice/FishComing/RoomBossComing",
    /**转场boss来了提示 */
    TRANSITIONBOSSCOMING_UI : "Prefab/Notice/FishComing/TransitionBossComing",
    /**击杀Boss显示 */
    KILLBOSS_UI : "Prefab/Notice/KillBossTip",
    /**海皇结算展示 */
    KILL_BOSS_SHOW_UI : "Prefab/Notice/KillBossShow/KillBossShowUI",
    /**金币动画 */
    GOLD_COIN : "Prefab/Money/Gold_Coin",
    /**银币动画 */
    SILVER_COIN : "Prefab/Money/Silver_Coin",
    /**金币数量 */
    GOLD_NUM : "Prefab/Money/Coin_Num",
    /**炸弹河豚倍率 */
    RATIO_NUM : "Prefab/Money/Ratio_Num",
    /**闪电 */
    LIGHTNINGFISH : "Prefab/SkillFish/LightningNode",
    /**连环炸弹蟹数字 */
    SERIAL_BOMB_FONT : "Prefab/SkillFish/SerialNum",
    /**右边侧拉 */
    RIGHT_PULL_UI : "Prefab/GameUI/RightPullUI",
    /**图鉴 */
    IMAGE_BOOK_UI : "Prefab/GameUI/ImageBook/ImageBookUI",
    /**游戏介绍 */
    GAME_RULE_UI : "Prefab/GameUI/ImageBook/GameRuleUI",
    /** 商城 */
    SHOP_UI : "Prefab/Shop/ShopUI",
    /** 福卡商城 */
    FK_SHOP_UI : "Prefab/Shop/FKShopUI",
    /** 道具领取*/
    SHOWPRIZE_UI : "Prefab/Shop/ShowPrize",
    /** 核弹（使用 购买） */
    TACTICALNUKEUI_UI : "Prefab/GameUI/TacticalNuke/TacticalNukeBuyUI",
    /** 幸运碰碰乐*/
    LUCKTURNSJOY_UI : "Prefab/GamePlay/GamePlayUI/LuckTurnsJoy/LuckTurnsJoyUI",
    /** 幸运碰碰乐规则*/
    LUCKTURNSJOYGZ_UI : "Prefab/GamePlay/GamePlayUI/LuckTurnsJoy/LuckTurnsJoyGZUI",
    /** 月卡*/
    MONTHLYCARD_UI : "Prefab/Gift/MonthCard/MonthCardUI",
    /** 周卡*/
    WEEKCARD_UI : "Prefab/Gift/WeekCard/WeekCardUI",
    /** 大厅仓库*/
    BACKPACK_UI : "Prefab/BackPack/BackpackUI",
    /** 购买道具界面*/
    BUY_PROP_UI : "Prefab/BackPack/BuyPropUI",
    /** 抽奖界面*/
    LUCK_DRAW_UI : "Prefab/LuckDraw/LuckDrawUI",
    /** 等级礼包领取界面*/
    LEVEL_GIFT_UI : "Prefab/GameUI/LevelGift/LevelGiftUI",
    /** 房间更多信息*/
    ROOM_MORE_INFO_UI : "Prefab/RoomMore/MoreInfo",
    /** 宝箱动画*/
    BOX_UI : "Prefab/Box/BoxUI",
    /** 首冲豪礼*/
    FIRST_GIFT_UI : "Prefab/FirstGift/FirstGiftUI",
    /** 特惠礼包*/
    DAY_SPECIAL_GIFT_UI : "Prefab/Gift/SpecialGift/DaySpecialGiftUI",
    /** 周特惠礼包*/
    WEEK_SPECIAL_GIFT_UI : "Prefab/Gift/SpecialGift/WeekSpecialGiftUI",
    /** 月特惠礼包*/
    MONTHY_SPECIAL_GIFT_UI : "Prefab/Gift/SpecialGift/MonthySpecialGiftUI",
    /** 时来运转*/
    TURN_BALL_UI : "Prefab/GamePlay/GamePlayUI/TurnBall/TurnBallUI",
    /** 时来运转规则界面*/
    TURN_BALL_GZ_UI : "Prefab/GamePlay/GamePlayUI/TurnBall/TurnBallGZUI",
    /** 翻牌有礼界面*/
    FLOP_POLITE_UI : "Prefab/GamePlay/GamePlayUI/FlopPolite/FlopPoliteUI",
    /** 翻牌有礼奖励说明界面*/
    REWARD_DESC_UI : "Prefab/Activity/FlopPolite/RewardDescUI",
    /** 翻牌有礼中奖记录界面*/
    REWARD_DECORD_UI : "Prefab/Activity/FlopPolite/RewardRecordUI",
    /** 破产礼包界面*/
    BANK_RUPT_UI : "Prefab/Notice/Bankruptcy/FaCaiJin",
    /** 复仇礼包界面*/
    REVENGE_GIFT_UI : "Prefab/Notice/Bankruptcy/RevengeGiftUI",
    /** 登录有礼界面*/
    SIGN_IN_GIFT_UI : "Prefab/Gift/SignInGift/SignInGiftUI",
    /** 登录有礼界面规则界面*/
    SIGN_IN_GIFT_GZUI : "Prefab/SignInGift/SignInGiftGZUI",
    /** 每日连购*/
    CONTINUITY_BUY_UI : "Prefab/Activity/ContinuityBuy/ContinuityBuyUI",
    /** 神龙宝藏*/
    DRAGON_TREASURE_UI : "Prefab/Activity/DragonTreasure/DragonTreasureUI",
    /** 神龙宝藏规则说明*/
    DRAGON_TREASURE_GZUI : "Prefab/Activity/DragonTreasure/DragonTreasureGZUI",
    /** 金手指*/
    GOLD_FINGER_UI : "Prefab/GamePlay/GamePlayUI/GoldFinger/GoldFingerUI",
    /** 金手指排行*/
    GOLD_FINGER_RECORD_UI : "Prefab/GamePlay/GamePlayUI/GoldFinger/GoldFingerRecordUI",
    /**金手指宝箱 */
    GOLD_FINGER_BOX_UI : "Prefab/GamePlay/GamePlayUI/GoldFinger/GoldFingerBoxUI",
    /** 规则说明界面*/
    RULE_DESCRIPTION_UI : "Prefab/CommonUI/RuleDescriptionUI",
    /**食物 */
    FOOD_FISH_NODE : "Prefab/GameUI/Food/FoodFishItem",
    /**进度条流光 */
    PRO_STREAMER : "Prefab/CommonUI/ProStreamer",
    /**福卡侧拉信息 */
    FUKA_DESC : "Prefab/GameUI/FuKa/FuKaDesc",
    /**福卡界面 */
    FUKA_UI : "Prefab/GameUI/FuKa/FuKaUI",
    /**福卡兑换界面 */
    FUKA_EXCHANGE_UI : "Prefab/GameUI/FuKa/FuKaExchangeUI",
    /**福卡兑换进度界面 */
    FUKA_EXCHANGE_PRO_UI : "Prefab/GameUI/FuKa/FuKaExchangeProUI",
    /**福卡规则说明 */
    FUKA_GZ_UI : "Prefab/GameUI/FuKa/FuKaGZUI",
    /**vip礼包界面 */
    VIP_BAG_UI : "Prefab/Vip/VipBagUI",
    /**鸿福巨奖规则界面 */
    HONG_FU_GZ_UI : "Prefab/GameUI/HongFu/HongFuGZUI",
    /**鸿福巨奖中奖记录界面 */
    HONG_FU_RECORD_UI : "Prefab/GameUI/HongFu/HongFuRecordUI",
    /**鸿福巨奖中奖动画界面 */
    HONG_FU_REWARD_UI : "Prefab/GameUI/HongFu/HongFuRewardUI",
    /**鸿福巨奖游戏界面 */
    HONG_FU_UI : "Prefab/GameUI/HongFu/HongFuUI",
    /**鸿福巨奖打开界面 */
    HONG_FU_OPEN_UI : "Prefab/GameUI/HongFu/HongFuOpenUI",
    /**美食嘉年华 */
    Food_UI : "Prefab/Food/FoodUI",
    /**vip特权界面 */
    VIP_PRIVILEGE_UI : "Prefab/Vip/VipPrivilegeUI",
    /**vip特权宝箱界面 */
    VIP_PRIVILEGEBOX_UI : "Prefab/Vip/VipPrivilegeBoxUI",
    /**免费抽奖 */
    FREE_LUCK_DRAW_UI : "Prefab/GameUI/FreeLuckDraw/FreeLuckDrawUI",
    /**兑换界面 */
    EXCHANGE_UI : "Prefab/Exchange/ExchangeUI",
    /**退出游戏兑换进入界面 */
    EXCHANGE_PRO_UI : "Prefab/Exchange/ExchangeProUI",
    /**免费抽奖游戏侧拉 */
    FREE_LUCK_DRAW_DESC : "Prefab/GameUI/FreeLuckDraw/FreeLuckDrawDesc",
    /**七日签到 */
    SIGN_IN_DAY_UI : "Prefab/Activity/SignInDay/SignInDayUI",
    /**大厅公告 */
    NOTICE_UI : "Prefab/Notice/NoticeUI",
    /**请求美食 */
    CALLFOOD_UI : "Prefab/Battery/PalyerInfo/CallFood",
    /**邮件 */
    Email_UI : "Prefab/Email/EmailUI",
    /**新手成长计划 */
    ShowGrowthPlan_UI : "Prefab/GrowthPlan/GrowthPlanUI",
    /**精彩活动 */
    MarvellousActivitiesUI: "Prefab/MarvellousActivities/MarvellousActivitiesUI",
    /** 购买道具提示*/
    TIPS_NOT_UI : "Prefab/GameUI/Tips/TipsNot",
    /**加载界面 */
    LOAD_SHOW_UI : "Prefab/LoadShow/LoadShowUI",
    /**vip每日补足界面 */
    GOLD_COMPLEMENT_UI : "Prefab/GoldComplement/GoldComplementUI",
    /**圣诞礼包 */
    GIFT_CHRISTMAS_GIFT : "Prefab/Gift/FestivalGift/Gift/ChristmasGift",
    /**元旦礼包 */
    GIFT_NEWYEAR_GIFT : "Prefab/Gift/FestivalGift/Gift/NewYearGift",
    /**新年礼包 */
    SPRING_GIFT : "Prefab/Gift/FestivalGift/Gift/SpringGift",
    /**元宵礼包 */
    LANTERN_GIFT: "Prefab/Gift/FestivalGift/Gift/LanternGift",
    /**情人节 */
    VALENT_GIFT: "Prefab/Gift/FestivalGift/Gift/ValentineGift",

    /**免费鱼币 */
    FREE_FISH_COIN_UI : "Prefab/FreeFishCoin/FreeFishCoinUI",
    /**兑换记录 */
    EXCHANGE_RECORD_UI : "Prefab/Exchange/ExchangeRecordUI",
    /**vip转盘 */
    VIP_TURNTABLE_UI : "Prefab/Vip/VipTurntableUI",
    /**排行榜 */
    RANKING_UI : "Prefab/Rank/RankingUI",
    /**房间排行榜 */
    ROOM_RANK_UI : "Prefab/Rank/RoomRankUI",
    /**海贼达人榜 */
    BIG_FIGHT_RANKING_UI : "Prefab/Rank/BigFightRankingUI",
    /**我要奖券 */
    FREE_LOTTERY_UI : "Prefab/FreeFishCoin/FreeLotteryUI",
    /**手动选座 */
    SELECT_ROOM : "Prefab/SelectRoom/SelectRoomUI",
    /**用户协议 */
    AGREEMENT_UI : "Prefab/Notice/AgreementUI",
    /**绑定手机 */
    BINDPHONE_UI : "Prefab/BindPhone/BindPhoneUI",
    /**绑定邀请码 */
    BIND_SHARE_UI : "Prefab/BindPhone/BindShareUI",
    /**分享 */
    SHARE_UI : "Prefab/BindPhone/ShareUI",
    /**实名认证 */
    REALNAME_UI : "Prefab/BindPhone/RealNameUI",
    /**支付 */
    PAYMENT_UI: "Prefab/Payment/PaymentUI",
    /**大厅翻牌有礼 */
    BUY_FLOPPOLITE_UI: "Prefab/Activity/FlopPolite/BuyFlopPoliteUI",
    /**航海日记 */
    NAUTICAL_DIARY_UI: "Prefab/Gift/NauticalDiary/NauticalDiaryUI",
    /**刷新任务 */
    REFRES_TASK_UI: "Prefab/Gift/NauticalDiary/RefresTask",
    /**航海等级购买 */
    NAUTICAL_DIARY_BUY_UI: "Prefab/Gift/NauticalDiary/NauticalLevelBuyUI",
    /**航海日记礼包 */
    NAUTICAL_GIFT_UI: "Prefab/Gift/NauticalDiary/NauticalGiftUI",
    /**航海日记规则说明 */
    NAUTICAL_RULE_UI: "Prefab/Gift/NauticalDiary/NauticelRuleUI",
    /**更新提示 */
    UPDATE_NOTICE_UI: "Prefab/UpdateNotice/UpdateNoticeUI",
    /**在线礼包*/
    ONLINE_GIFT_UI : "Prefab/GameUI/OnlineGift/OnlineGiftUI",
    /**节日礼包 */
    FESTIVAL_GIFT_UI : "Prefab/Gift/FestivalGift/FestivalGiftUI",
    /**幸运转转乐 */
    LUCKY_TURN_UI : "Prefab/Activity/LuckyTurn/LuckyTurnUI",
    /**核弹金榜 */
    BOMB_BANK_UI : "Prefab/BombRank/BombRankUI",
    /**海贼达人榜 */
    PIRATE_TALENT : "Prefab/GameUI/PirateTalent/PirateTalent",
    /** 手机登录页面*/
    PHONE_LOGIN_UI : "Prefab/Login/Phone/PhoneLoginUI",
    /** 谷歌评价*/
    GOOGLE_EVALUATE_UI : "Prefab/GoogleEvaluate/GoogleEvaluateUI",
    /** 投注记录*/
    KS_BETRECORD_UI : "Prefab/GamePlay/GamePlayUI/WuFenKS/BetRecordUI",
    /** 开奖记录*/
    KS_OPENRECORD_UI : "Prefab/GamePlay/GamePlayUI/WuFenKS/OpenRecordUI",
    /** 下注界面*/
    KS_WUFENBET_UI : "Prefab/GamePlay/GamePlayUI/WuFenKS/WuFenBetUI",
    /** 自定义下注界面*/
    KS_INPUTBET_UI : "Prefab/GamePlay/GamePlayUI/WuFenKS/WuFenInputBetUI",
    /** 快三游戏界面*/
    KS_WUFENKS_UI : "Prefab/GamePlay/GamePlayUI/WuFenKS/WuFenKSUI",
    /** 抽福卡*/
    GAME_LUCK_FUKA : "Prefab/GameUI/LuckFuKa/LuckFuKa",
    /** 邀请排行界面 */
    INVITE_RANK_UI : "Prefab/Share/InviteRankUI",
    /** 邀请有礼界面 */
    INVITE_GIFT_UI : "Prefab/Share/InviteGiftUI",
    /** 邀请规则界面 */
    INVITE_RULE_UI : "Prefab/Share/InviteRuleUI",
    /** 三日恭迎礼*/
    THREE_DAY_UI : "Prefab/Gift/ThreeDayGift/ThreeDayGiftUI",
    /** 幸运火箭 */
    LUCK_ROCKET_UI : "LuckRocket/Prefab/LuckRocketUI",
    /** 锁定界面*/
    GAME_LOCK_SELECT : "Prefab/GameUI/LockSelect/LockSelectUI",
    /** 切换房间*/
    CHANGE_ROOM : "Prefab/GameUI/ChangeRoom/ChangeRoom",
    /**游戏排行榜 */
    FISH_RANK_UI : "Prefab/GameUI/FishRank/FishRankUI",
    /**游戏排行榜规则 */
    RANK_RULE_UI : "Prefab/GameUI/FishRank/RankRuleUI",

    /**宝箱动画 */
    BOX_SPINE:"SpineAni/Box/",
    
    /**商城图标路劲 */
    SHOP_ICO_PATH : "Texture/Shop/",
    /**道具图标路劲 */
    ITEM_ICO_PATH : "Texture/ItemIcon/",
    /** 任务奖励 */
    REWARD_TASK_UI : "Prefab/DayTaskReward/DayTaskReward",
    /** 任务奖励宝箱icon */
    REWARD_TASK_BOX_ICON : "Texture/GameUI/Task/task_icon_box/",
    /**鱼的图标路劲 */
    FISH_ICO_PATH : "Texture/Game/FishIco/",
    /**默认头像 */
    DEFAULT_HEAD :  "Texture/Head/headIco/",
    /**字体资源 */
    FONT_RES :"Font",
    /**招财猫攻击次数字体 */
    FONT_FORTUNECAT : "Font/room_fnt",
    /**凤凰连击字体 */
    FONT_FLAMPHOENIX : "Font/boss_num_lj",
    /**结算彩带 */
    JIE_SUAN_RABOON :"Texture/Notice/Jiesuan/",
    /**子弹图片 */
    BULLET_IMAGE :"Bullet/",
    /**渔网图片 */
    BULLET_NET_IMAGE :"Net/",
    /**彩盘鱼图标 */
    WHEEL_FISH_ICON :"Texture/Notice/ColorWheel/Fishicon/",
    /*图鉴图标 */
    IMAGEBOOK_FISH_ICON :"Texture/GameUI/ImageBook/Book_Pic_Boss/",
    /**大厅房间列表 */
    ROOM_LIST_FISHICO :"Texture/Room/main_room_pic0",
    /**大厅房间列表背景 */
    ROOM_LIST_BG :"Texture/Room/main_room_bg0",
    /**大厅房间列表名字 */
    ROOM_LIST_NAME :"Texture/Room/main_room_txt0",
    /**boss来袭红色背景 */
    ROOM_BOSS_COMMING :"Texture/GameTip/BoosComing/BossComingBg/room_boss_bg1",
    /**赤焰凤凰连击 */
    FLAM_PHOENIX_LJ :"Game/Texture/SkillFish/100344/fhjs_txt_lj",
    /**赤焰凤凰超级 */
    FLAM_PHOENIX_CJ :"Game/Texture/SkillFish/100344/fhjs_txt_cjlj02",
    /**赤焰凤凰超级  连击 */
    FLAM_PHOENIX_CJLJ :"Game/Texture/SkillFish/100344/fhjs_txt_cjlj01",
    /**赤焰凤凰百战百胜 */
    FLAM_PHOENIX_BZBS :"Game/Texture/SkillFish/100344/fhjs_txt_bzbs",
    /**转盘游戏中 */
    LUCKY_TURNTABLE_TEXT :"Game/Texture/SkillFish/Turntable/room_txt_zpyx",
    /**大赢家游戏中 */
    BIG_WINNER_TEXT :"Game/Texture/SkillFish/BigWinner/room_txt_dyj",
    /**解锁房间图标 */
    UNLOCKROOM_FISH_ICO :"Texture/GameTip/UnlockRoom/unlock_pic_boss",
    /**炮台图标路径 */
    BATTERY_ICO : "Texture/Battery/",
    /**翅膀图标路径 */
    WING_ICO : "Texture/Wing/",
    /**炮台图标name路径 */
    BATTERYNAME_ICO : "HallLayer/Texture/Battery/",
    /**翅膀图标name路径 */
    WINGNAME_ICO : "HallLayer/Texture/Wing/",
    /**转盘点券界面资源路径 */
    LUCK_DRAW : "Texture/LuckDraw/",
    /**房间更多鱼图标 */
    ROOM_MORE_FISH_ICO :"Texture/RoomMore/FishIco/",
    /**宝箱名字 */
    BOX_NAME_ICO :"Texture/SpecialGift/BoxName/",
    /**VIP等级 */
    VIP_LEVEL_ICO : "Texture/VipLevel/vip_icon_lv",
    /**免费鱼币图标 */
    FREE_FISH_COIN_ICO : "Texture/FreeIcon/",
    /**航海等级购买 */
    NAUTICAL_GIFT_UI_T: "Texture/NauticalDiary/NauticalGiftUI/",
    /**技能翅膀能量进度 */
    WING_ENERGY : "Texture/Battery/WingEnergy/",
    /**技能翅膀暴击文字 */
    SKILL_WING_HIT_TEXT : "Game/Texture/SkillWing/",
    /**核弹排版 */
    BOMB_RANK_PATH : "Texture/BombRank/",    
    /** 兑换界面php图标*/
    EXCHANGE_PHP_ICO:"Texture/Exchange/",

    /**炸弹蟹动画 */
    BOMB_CRAB_SPINE:"SpineAni/SkillFish/100203/effect_fish_dbz",
    /**钻头蟹钻头受击动画 */
    BIT_CRAB_ATTACK:"SpineAni/SkillFish/100211/effect_zuantou_shouji",
    /**旋风鱼旋涡动画 */
    VORTEX_SPINE:"SpineAni/SkillFish/100201/effect_fish100201",
    /**连环炸弹蟹动画 */
    SERIAL_BOMB_SPINE:"SpineAni/SkillFish/100206/effect_zhadan",
    /**激光蟹受击动画 */
    LASER_CRAB_ATTACK:"SpineAni/SkillFish/100202/effect_laser_shouji",
    /**闪电鱼受击动画 */
    LIGHTNING_ATTACK:"SpineAni/SkillFish/100204/fish_100204_effect",
    /**雷神锤动画 */
    HAMMER_BOMB_SPINE:"SpineAni/SkillFish/100210/effect_leishenchui",
    /**招财猫动画 */
    FORTUNE_CAT:"SpineAni/SkillFish/100207/effect_zhaocaimao_baozha",
    /**吞噬天下动画 */
    DEVOUR_WORLD:"SpineAni/SkillFish/100215/fish_100215_attack",
    /**深渊屠魔动画 */
    ABYSS_DEMONS_SPINE:"SpineAni/SkillFish/100341/fish_100341_attack",
    /**深渊屠魔攻击特效 */
    ABYSSDEMONS_ATTACK_SPINE:"SpineAni/SkillFish/100341/fish_100341_effect",
    /**魔窟蟹皇攻击 */
    CRAB_KING_SPINE:"SpineAni/SkillFish/100342/fish_100342_effect3",
    /**魔窟蟹皇游动特效 */
    FISH_EFFECT:"Fish/%d/fish_%d_effect",
    /**远古圣龙头部spine */
    HOLY_DRAGON_HEAD:"SpineAni/SkillFish/100343/fish_100343_effect",
    /**远古圣龙周围火spine */
    HOLY_DRAGON_FIRE:"SpineAni/SkillFish/100343/fish100343_effect",
    /**幸运转盘 */
    LUCKY_TURNTABLE_EFFECT:"SpineAni/SkillFish/100209/fish_100209_effect2",
    /**赤焰凤凰周围火spine */
    FLAM_PHOENIX_FIRE:"SpineAni/SkillFish/100344/fish100344_effect_quanping",
    /**赤焰凤凰攻击spine */
    FLAM_PHOENIX_SKILL:"SpineAni/SkillFish/100344/fish_100344_attack",
    /**赤焰凤凰爆炸spine */
    FLAM_PHOENIX_BOOM:"SpineAni/SkillFish/100344/fish_100344_effect_sj",
    /**烈火麒麟火柱 */
    FIRE_UNICORN_PILLAR:"SpineAni/SkillFish/100345/fish_100345_attact02",
    /**烈火麒麟脚下光圈 */
    FIRE_UNICORN_B_APERTURE :"SpineAni/SkillFish/100345/fish_100345_attact01",
    /**烈火麒麟角上光圈 */
    FIRE_UNICORN_T_APERTURE :"SpineAni/SkillFish/100345/fish_100345_standy",
    /**发财树光圈 */
    RICH_TREE_APERTURE :"SpineAni/SkillFish/100402/fish_100402_effect",
    /**聚宝盆光圈 */
    TREASURE_BOWL_APERTURE :"SpineAni/SkillFish/100401/fish100401_effect",
    /**大厅房间入口spine */
    HALL_ROOM_SPINE :"SpineAni/HallRoom/icon_zjm_",
    /**翅膀Spine路径 */
    WING_SPINE : "SpineAni/Wing/wing_%d/wing_%d",
    /**炮台Spine路径 */
    BATTERY_SPINE : "SpineAni/Battery/gun_%d/gun_%d",
    /**炮台Spine View路径 */
    BATTERY_VIEW_SPINE : "SpineAni/Battery/gun_%d/icon_%d",
    /**表情 */
    EXPRESSION_SPINE : "SpineAni/Expression/",
    /**技能翅膀spine */
    SKILL_WING_SPINE : "SpineAni/SkillWing/",
    /**全屏冰冻效果 */
    ICE_EFFECT_QP : "SpineAni/SkillFish/100343/Ice_effects_qp",
    /**财神金币 */
    UI_DLD_JINBI : "SpineAni/SkillFish/100216/effect_ui_dld_jinbi",
    /**财神光效 */
    EFFECT_CS_BG : "SpineAni/SkillFish/100216/effect_cs_bg",
    /**大乱斗称号Spine路径 */
    TITLE_SPINE : "Game/SpineAni/BigFight/Title/effect_",
    
    /**核弹爆炸动画 */
    NUKE_BOMB_SPINE:"SpineAni/SkillFish/100214/bomb/",
    /**过场动画 */
    CROSS_STAGE_SPINE:"SpineAni/crossStage/effect_ui_guochang",
    /**道具掉落 */
    PROP_PRIZR_PREFEB: "Prefab/Notice/PropPrizeTips/PropPrize",
    /**道具掉落 */
    DIGITAL_WHEEL_PREFEB: "Prefab/Notice/ColorWheel/DigitalWheel",
    /**道具掉落 */
    FIX_DIGITAL_WHEEL_PREFEB: "Prefab/Notice/ColorWheel/FixDigitalWheel",
    /**道具掉落 */
    BEAT_DIGITAL_WHEEL_PREFEB: "Prefab/Notice/ColorWheel/BeatDigitalWheel",
    /**道具掉落 */
    DIGITAL_DROP_ITEM_PREFEB: "Prefab/Notice/ColorWheel/DigitalDropItem",
    /**新手任务 */
    NEW_HAND_PREFEB: "Prefab/GameUI/Task/NewHandTask",
    /**任务来了 */
    TASK_COMMING_PREFEB: "Prefab/GameUI/Task/TaskComing",
    /**小游戏 */
    MINI_GAME_PREFEB: "Prefab/GameUI/Task/MiniGameNode",
    /**新手任务图标 */
    NEW_HAND_ROOMICON: "Texture/GameUI/Task/room",
    /**洪福巨奖 */
    GREAT_REWARD_PREFEB: "Prefab/GameUI/Task/GreatReward",
    /**普通子弹 */
    COM_BULLET_NODE_PREFEB: "Prefab/Bullet/ComBullet/BulletCom",
    /**横扫末日子弹 */
    SWEPEP_BULLET_NODE_PREFEB: "Prefab/Bullet/SweepEndBullet",
    /*普通渔网 */
    BULLET_NET_NODE_PREFEB: "Prefab/Bullet/ComBullet/net/BulletNet",
    /*普通气泡 */
    BULLET_PAO_NODE_PREFEB: "Prefab/Bullet/ComBullet/BulletPao",
    /*spine渔网 */
    BULLET_SPINENET_NODE_PREFEB: "Prefab/Bullet/ComBullet/net/BulletSpineNet ",
    /*鱼节点 */
    FISH_SPINE_NODE_PREFEB: "Prefab/Fish/FishNode",
    /*锁定节点 */
    LOCK_NODE_PREFEB: "Prefab/Skill/LockNode",
    /*冰冻节点 */
    FORZEN_NODE_PREFEB: "Prefab/Skill/SkillForzen",
    /**金币数字 */
    GOLD_NUM_PREFEB: "Prefab/Money/Coin_Num",
    /**金币 */
    GOLD_COIN_PREFEB: "Prefab/Money/Gold_Coin",
    /**银币 */
    SILVER_COIN_PREFEB: "Prefab/Money/Silver_Coin",
    /**我玩家信息 */
    CHECK_PLAYER_INFO_PREFEB : "Prefab/Battery/PalyerInfo/CheckPlayerInfo",
    /**其他玩家信息 */
    CHECK_OTHERPLAYER_INFO_PREFEB : "Prefab/Battery/PalyerInfo/CheckPlayerInfoOther",
    /**查看item */
    ITEM_EXPLAIN_UI : "Prefab/CommonUI/ItemExplainUI",
    /**钻头蟹钻头 */
    BIT_CRAB:"Prefab/Bullet/BitBullet",
    /**激光蟹钻头 */
    LASER_CRAB:"Prefab/Bullet/LaserBullet",
    /**钻头蟹炮台 */
    BITCONNON_CRAB:"Prefab/Battery/SkillBattery/BitBattery",
    /**横扫末日 */
    SWEEPEND_BATTERY:"Prefab/Battery/SkillBattery/SweepEndBattery",
    /**幸运转盘 */
    LUCKY_TURNTABLE:"Prefab/SkillFish/Turntable",
    /**核弹炮台 */
    NUKEBOMB_BATTERY:"Prefab/Battery/SkillBattery/NukeBombBattery",
    /**竞猜大赢家 */
    BIG_WINNER:"Prefab/SkillFish/BigWinner",
    /**赤焰凤凰攻击 */
    FLAM_PHOENIX_ATTACK:"Prefab/SkillFish/FlamPhoenixAttack",
    /**赤焰凤凰攻击 */
    FLAM_PHOENIX_TEXT:"Prefab/SkillFish/FlamPhoenix",
    /**远古圣龙攻击 */
    HOLY_DRAGON_HIT:"Prefab/SkillFish/HolyDragonHit",
    /**欢乐捕鱼 */
    HAPP_FISH_PAB:"Prefab/MarvellousActivities/happyFishUI",
    /**神秘商店 */
    SECRET_SHOP_PAB:"Prefab/MarvellousActivities/SecretShopUI",
    /**道具大放送 */
    PROP_GIVE_PAB:"Prefab/MarvellousActivities/PropGive/PropGiveUI",
    /**道具大放送 */
    PROP_GIVE_GZUI: "Prefab/MarvellousActivities/PropGive/PropGiveGZUI",
    /**神秘宝藏 */
    TREASURE_FEVER_UI: "Prefab/MarvellousActivities/TreasureFeverUI",
    /**每日必买 */
    AC_EVERY_DAY_BUY_UI: "Prefab/MarvellousActivities/AcEveryDayBuyUI",
    /**天命赐福 */
    GODS_BLESS_UI: "Prefab/MarvellousActivities/GodsBless/GodsBlessUI",
    /**神秘宝藏 */
    HALL_ROOM: "Prefab/RoomBg",
    /**大厅排行榜 */
    GOLD_RANK_INFO_UI: "Prefab/ChatARank/Rank/GoldRankInfo",
    /**大乱斗介绍 */
    ROOM_BIG_TIPS_UI: "Prefab/RoomBigTips",
    /**聊天界面 */
    CHAT_UI: "Prefab/ChatARank/Chat/ChatUI",
    /**聊天表情 */
    CHAT_FACE:"SpineAni/ChatARank/Chat/",
    /**聊天邀请玩法 */
    CHAT_INVITATE:"Texture/ChatARank/Chat/",
    /** 申请列表 */
    APPLICATION_LIST_UI: "Prefab/ChatARank/Rank/ApplicationListUI",
    /** 删除玩家提示 */
    DEL_TIPS_UI: "Prefab/ChatARank/Rank/DelTipsUI",
    /**邀请好友界面 */
    INVITATIONF_UI: "Prefab/ChatARank/Chat/Invitation/InvitationFUI",
    /**被邀请界面 */
    INVITATION_UI: "Prefab/ChatARank/Chat/Invitation/InvitationUI",
    /**金猪界面 */
    GOLD_PIG_UI: "Prefab/GoldPig/GoldPigUI",
    /**菲律宾代付界面 */
    FEI_LV_BIN_PAYPLUS_UI: "Prefab/Exchange/Regional/FeiLvBin/PayPlusUI",
    /**菲律宾代付界面 */
    FEI_LV_BIN_PAYMAX_UI: "Prefab/Exchange/Regional/FeiLvBin/PayMaxUI",
    /** 赚钱排行榜 */
    EARNINGS_RANK_UI : "Prefab/Rank/EarningsRankUI",
    /** 每日必买 */
    EVERY_DAY_BUY_UI : "Prefab/Activity/EveryDayBuy/EveryDayBuyUI",
    /**天命赐福获取途径 */
    GODS_GET_UI : "Prefab/MarvellousActivities/GodsBless/GodsGetUI",
    /**天命赐福奖励预览 */
    GODS_REWARD_UI: "Prefab/MarvellousActivities/GodsBless/GodsRewardUI",
    /** 限时礼包1 */
    LIMIT_ONE_GIFT_UI: "Prefab/Gift/AddIncome/LimitOneGiftUI",
    /** 限时礼包2 */
    LIMIT_TWO_GIFT_UI: "Prefab/Gift/AddIncome/LimitTwoGiftUI",
    /** 真金场提示 */
    FK_ROOM_TIP_UI: "Prefab/RoomTip/FKRoomTipUI",
    /** 钻石场福卡规则界面 */
    FK_LUCK_FK_GZ_UI: "Prefab/GameUI/LuckFuKa/LuckFuKaGZUI",
    /** 福卡专用礼包 */
    FK_EXCLUSIVE_UI: "Prefab/Gift/FKExclusive/FKExclusiveUI",
    /** 钻石福卡场抽福卡引导 */
    LUCK_FK_GUIDE_UI: "Prefab/GameUI/TriggerGuideUI/LuckFKGuideUI",

    //-----------------------多语言图片
    /**道具图标路劲 */
    I18_ITEM_ICO_PATH : "HallLayer/Texture/ItemIcon/",
    /**游客登录文字图片 */
    LOGIN_TOURIST_L : "Login/login_txt_guest",
    /**微信登录文字图片 */
    LOGIN_TXT_WX : "Login/login_txt_wx",
    /**登录反馈文字图片 */
    LOGIN_BTN_FK : "Login/login_btn_fk",
    /**手机登录 */
    LOGIN_PHONE_L : "Login/login_txt_phone02",
    /** 提示界面标题*/
    COMMON_TS:"Common/bag_txt_ts",
    /** 提示界面取消*/
    COMMON_CLOSE:"Common/btn_txt_qx",
    /** 提示界面确定*/
    COMMON_QD:"Common/btn_txt_qd",
    /** 大厅翻牌有礼*/
    ACTIVITY_FPYL:"HallLayer/Texture/Ativity/main_icon_fpyl",
    /** 大厅航海日记*/
    ACTIVITY_HHRJ:"HallLayer/Texture/Ativity/main_icon_hhrj",
    /** 大厅节日礼包*/
    ACTIVITY_JRLB:"HallLayer/Texture/Ativity/main_icon_lbzh",
    /** 大厅每日连购*/
    ACTIVITY_MRLG:"HallLayer/Texture/Ativity/main_icon_mrlg",
    /** 大厅美食嘉年华*/
    ACTIVITY_MSJNH:"HallLayer/Texture/Ativity/main_icon_msjnh",
    /** 大厅神龙宝藏*/
    ACTIVITY_SLBZ:"HallLayer/Texture/Ativity/main_icon_slbz",
    /** 大厅新手成长计划*/
    ACTIVITY_CZJH:"HallLayer/Texture/Ativity/main_icon_czjh",
    /** 大厅特惠礼包*/
    ACTIVITY_THLB:"HallLayer/Texture/Ativity/main_icon_thlb",
    /** 大厅vip礼包*/
    ACTIVITY_VIPLB:"HallLayer/Texture/Ativity/main_icon_viplb",
    /** 大厅vip特权*/
    ACTIVITY_VIPTQ:"HallLayer/Texture/Ativity/main_icon_viptq",
    /** 大厅vip转盘*/
    ACTIVITY_VIPZP:"HallLayer/Texture/Ativity/main_icon_vipzp",
    /** 大厅新手周卡*/
    ACTIVITY_XSZK:"HallLayer/Texture/Ativity/main_icon_zk",
    /** 大厅vip4解锁*/
    ACTIVITY_VIPJS4:"HallLayer/Texture/Ativity/main_txt_viplb",
    /** 大厅vip1解锁*/
    ACTIVITY_VIPJS1:"HallLayer/Texture/Ativity/main_txt_vipzp",
    /** 大厅特惠商城*/
    ACTIVITY_THSC:"HallLayer/Texture/Ativity/main_icon_thsc",
    /** 大厅日常*/
    ACTIVITY_RC:"HallLayer/Texture/Ativity/main_icon_rc",
    /** 大厅邀请有礼*/
    ACTIVITY_YQYL:"HallLayer/Texture/Ativity/main_icon_yqyl",
    /**游戏活动 */
    GMAM_SCENE_ACTIVITY : "HallLayer/Texture/Ativity/room_icon_hd02",
    /**核弹金榜 */
    ACTIVITY_HDJB : "HallLayer/Texture/Ativity/main_icon_hdjb",
    /** 大厅新手成长计划*/
    ACTIVITY_DH:"HallLayer/Texture/Ativity/main_icon_dh",
    /** 红包充值*/
    ACTIVITY_HBCZ:"HallLayer/Texture/Ativity/main_icon_hbcz",
    /** 时来运转*/
    ACTIVITY_SLYZ:"HallLayer/Texture/Ativity/slyz",
    /** 幸运碰碰乐*/
    ACTIVITY_XYPPL:"HallLayer/Texture/Ativity/xyppl",
    /** 大厅快速开始*/
    BOTTOM_KSKS:"HallLayer/Texture/Bottom/main2_btn_txt01",
    /** 大厅仓库*/
    BOTTOM_CK:"HallLayer/Texture/Bottom/main_icon_ck",
    /** 大厅兑换*/
    BOTTOM_DH:"HallLayer/Texture/Bottom/main_icon_dh",
    /** 大厅免费*/
    BOTTOM_MF:"HallLayer/Texture/Bottom/main_icon_mf",
    /** 大厅排行*/
    BOTTOM_PH:"HallLayer/Texture/Bottom/main_icon_ph",
    /** 大厅活动*/
    BOTTOM_HD:"HallLayer/Texture/Bottom/main_icon_hd",
    /** 大厅邮箱*/
    BOTTOM_YJ:"HallLayer/Texture/Bottom/main_icon_mail",
    /** 大厅设置*/
    BOTTOM_SZ:"HallLayer/Texture/Bottom/main_icon_sz",
    /** 大厅分享*/
    BOTTOM_SHARE:"HallLayer/Texture/Bottom/main_icon_share",
    /** 大厅商城*/
    BOTTOM_MALL:"HallLayer/Texture/Bottom/main_icon_mall",
    /** 大厅商城优惠*/
    BOTTOM_MALL_OFFER:"HallLayer/Texture/Bottom/main_icon_offer",
    /** 大厅首冲*/
    HEAD_MAIN_SC:"HallLayer/Texture/Head/main_icon_sc",
    /** 大厅月卡*/
    HEAD_MAIN_YK:"HallLayer/Texture/Head/main_icon_yk",
    /** 大厅金猪*/
    HEAD_MAIN_PIG:"HallLayer/Texture/Head/main_icon_piggy",
    /** 大厅绑定*/
    HEAD_MAIN_BIND:"HallLayer/Texture/Head/main_bind",
    /** 红包场*/
    MIDDLE_RED_ROOM:"HallLayer/Texture/Middle/branch_txt_hbc",
    /** 右边红包场*/
    MIDDLE_RED_ROOM1:"HallLayer/Texture/Middle/dt_txt_hbc",
    /** 休闲场*/
    HEAD_MAIN_HW0:"HallLayer/Texture/Middle/branch_txt_xxc",
    /** 赏金场*/
    MIDDLE_RED_GOLD_ROOM1:"HallLayer/Texture/Middle/dt_txt_sjc",
    /** 右边休闲场*/
    HEAD_MAIN_HW01:"HallLayer/Texture/Middle/dt_txt_xxc",
    /** 小游戏名字*/
    MIDDLE_NAME_XYX:"HallLayer/Texture/Middle/branch_txt_xyx",
    /** 红包场*/
    MIDDLE_NAME_HBC:"HallLayer/Texture/Middle/hongbaochang",
    /** 火箭*/
    MIDDLE_NAME_HJ:"HallLayer/Texture/Middle/huojian",
    /** 拉霸*/
    MIDDLE_NAME_LB:"HallLayer/Texture/Middle/laba",
    /** 小游戏*/
    MIDDLE_NAME_MINI:"HallLayer/Texture/Middle/xiaoyouxi",
    /** 免费抽奖恭喜获得*/
    LUCKDRAW_GXHD:"HallLayer/Texture/LuckDraw/ticket_txt_gxhd",
    /** 兑换文字图片*/
    POPCOMMON_DH:"HallLayer/Texture/PopCommonUI/btn_txt_dh",
    /** 获取文字图片*/
    POPCOMMON_HQ:"HallLayer/Texture/PopCommonUI/btn_txt_hq",
    /** 立即抽奖文字图片*/
    POPCOMMON_LJCJ:"HallLayer/Texture/PopCommonUI/btn_txt_licj",
    /** 立即购买文字图片*/
    POPCOMMON_LJGM:"HallLayer/Texture/PopCommonUI/btn_txt_ljgm",
    /** 签到文字图片*/
    POPCOMMON_LOGIN:"HallLayer/Texture/PopCommonUI/btn_txt_login",
    /** 领取灰体文字图片*/
    POPCOMMON_LQ_GRAY:"HallLayer/Texture/PopCommonUI/btn_txt_lq_gray",
    /** 领取奖励文字图片*/
    POPCOMMON_LQJL:"HallLayer/Texture/PopCommonUI/btn_txt_lqjl",
    /** 明日再来文字图片*/
    POPCOMMON_MRZL:"HallLayer/Texture/PopCommonUI/btn_txt_mrzl",
    /** 使用文字图片*/
    POPCOMMON_SY:"HallLayer/Texture/PopCommonUI/btn_txt_sy",
    /** 已领取文字图片*/
    POPCOMMON_YLQ:"HallLayer/Texture/PopCommonUI/btn_txt_ylq",
    /** 已装备文字图片*/
    POPCOMMON_YZB:"HallLayer/Texture/PopCommonUI/btn_txt_yzb",
    /** 装备文字图片*/
    POPCOMMON_ZB:"HallLayer/Texture/PopCommonUI/btn_txt_zb",
    /** 规则说明文字图片*/
    POPCOMMON_GZSM:"HallLayer/Texture/PopCommonUI/info_title_txt",
    /** 自动选座*/
    ROOM_ZDXZ:"HallLayer/Texture/Room/main_btn_sdxz",
    /** 玩法*/
    ROOM_WF:"HallLayer/Texture/Room/main_btn_wanfa",
    /** 房间入口文字熔岩巨龟*/
    ROOM_TXT01:"HallLayer/Texture/Room/main_room_txt01",
    /** 房间入口文字章鱼魔王*/
    ROOM_TXT02:"HallLayer/Texture/Room/main_room_txt02",
    /** 房间入口文字梦幻人鱼*/
    ROOM_TXT03:"HallLayer/Texture/Room/main_room_txt03",
    /** 房间入口文字幽冥白虎*/
    ROOM_TXT04:"HallLayer/Texture/Room/main_room_txt04",
    /** 房间入口文字玄武大帝*/
    ROOM_TXT05:"HallLayer/Texture/Room/main_room_txt05",
    /** 房间入口文字北冥鲲鹏*/
    ROOM_TXT06:"HallLayer/Texture/Room/main_room_txt06",
    /** 房间入口文字大富豪*/
    ROOM_TIPS_DFH:"HallLayer/Texture/Room/main_tips_dfh",
    /** 房间入口文字小富豪*/
    ROOM_TIPS_XFH:"HallLayer/Texture/Room/main_tips_xfh",
    /** 房间入口文字新手场*/
    ROOM_TIPS_XSC:"HallLayer/Texture/Room/main_tips_xsc",
    /** 删除好友提示标题*/
    DEL_TIPS_WXTS:"HallLayer/Texture/ChatARank/Rank/dtph_txt_wxts",
    /** 好友申请列表标题*/
    APPLICATION_TITLE:"HallLayer/Texture/ChatARank/Rank/sqlb_txt_title01",
    /** 神龙宝藏，神龙巨奖*/
    DRAGONTREASURE_BG03:"HallPop/Texture/Activity/DragonTreasure/slbz_pic_bg03",
    /** 神龙宝藏活动重置*/
    DRAGONTREASURE_HDCZ:"HallPop/Texture/Activity/DragonTreasure/slbz_txt_hdcz",
    /** 神龙宝藏游戏说明*/
    DRAGONTREASURE_YXSM:"HallPop/Texture/Activity/DragonTreasure/slbz_txt_yxsm",
    /** 翻牌有礼奖励说明*/
    FLOPPOLITE_TITLE01:"HallPop/Texture/Activity/FlopPolite/playcard_title_txt01",
    /** 翻牌有礼中奖记录*/
    FLOPPOLITE_TITLE02:"HallPop/Texture/Activity/FlopPolite/playcard_title_txt02",
    /** 幸运转转乐领取*/
    LUCKYTURN_LQ:"HallPop/Texture/Activity/LuckyTurn/zzl_txt_lq",
    /** 幸运转转乐首次翻倍*/
    LUCKYTURN_TIPS:"HallPop/Texture/Activity/LuckyTurn/zzl_txt_tips",
    /** 幸运转转乐*/
    LUCKYTURN_TITLE:"HallPop/Texture/Activity/LuckyTurn/zzl_txt_title",
    /** 幸运转转乐旋转*/
    LUCKYTURN_XZ:"HallPop/Texture/Activity/LuckyTurn/zzl_txt_xz",
    /** 幸运转转乐最高*/
    LUCKYTURN_ZG:"HallPop/Texture/Activity/LuckyTurn/zzl_txt_zg",
    /** 幸运转转乐只要*/
    LUCKYTURN_ZY:"HallPop/Texture/Activity/LuckyTurn/zzl_txt_zy",
    /** 签到背景*/
    SINGINDAY_BG02:"HallPop/Texture/Activity/SignInDay/qrqd_pic_bg02",
    /** 签到背景*/
    SINGINDAY_BG03:"HallPop/Texture/Activity/SignInDay/qrqd_pic_bg03",
    /** 签到背景*/
    SINGINDAY_BG04:"HallPop/Texture/Activity/SignInDay/qrqd_pic_bg04",
    /** 签到背景*/
    SINGINDAY_BG05:"HallPop/Texture/Activity/SignInDay/qrqd_pic_bg05",
    /** 签到本月累计签到*/
    SINGINDAY_TITLE01:"HallPop/Texture/Activity/SignInDay/qrqd_pic_title01",
    /** 天*/
    SINGINDAY_TITLE02:"HallPop/Texture/Activity/SignInDay/qrqd_pic_title02",
    /** 英文标题*/
    SINGINDAY_TITLE:"HallPop/Texture/Activity/SignInDay/qrqd_title_",
    /** 背包翅膀*/
    BACKPACK_CB_B:"HallPop/Texture/BackPack/btn_txt_cb_b",
    /** 背包翅膀*/
    BACKPACK_CB_Y:"HallPop/Texture/BackPack/btn_txt_cb_y",
    /** 背包出售*/
    BACKPACK_CS:"HallPop/Texture/BackPack/btn_txt_cs",
    /** 背包道具*/
    BACKPACK_DJ_B:"HallPop/Texture/BackPack/btn_txt_dj_b",
    /** 背包道具*/
    BACKPACK_DJ_Y:"HallPop/Texture/BackPack/btn_txt_dj_y",
    /** 背包炮台*/
    BACKPACK_PT_B:"HallPop/Texture/BackPack/btn_txt_pt_b",
    /** 背包炮台*/
    BACKPACK_PT_Y:"HallPop/Texture/BackPack/btn_txt_pt_y",
    /** 背包点击购买*/
    BACKPACK_BTN_DJGM:"HallPop/Texture/BackPack/warehouse_btn_djgm",
    /** 背包标题*/
    BACKPACK_TITLE:"HallPop/Texture/BackPack/warehouse_txt_title",
    /** 海贼达人榜*/
    BIGRIGHTRANK_TITLE:"HallPop/Texture/BigFightRanking/dldrank_pic_title",
    /** 海贼达人榜海贼王*/
    BIGRIGHTRANK_CH4:"HallPop/Texture/BigFightRanking/name_icon_hzw",
    /** 海贼达人榜猎杀者*/
    BIGRIGHTRANK_CH1:"HallPop/Texture/BigFightRanking/name_icon_lsz",
    /** 海贼达人榜七武海*/
    BIGRIGHTRANK_CH2:"HallPop/Texture/BigFightRanking/name_icon_qwz",
    /** 海贼达人榜四皇*/
    BIGRIGHTRANK_CH3:"HallPop/Texture/BigFightRanking/name_icon_sh",
    /** 海贼达人榜赏金猎人*/
    BIGRIGHTRANK_CH0:"HallPop/Texture/BigFightRanking/name_icon_sjlr",
    /** 绑定手机标题*/
    BINDPHONE_TITLE:"HallPop/Texture/BindPhone/share_title_bdsj",
    /** 更多*/
    SHARE_MORE:"HallPop/Texture/BindPhone/share_btntxt_more",
    /** 手机绑定*/
    BINDPHONE_BTN:"HallPop/Texture/BindPhone/share_btntxt_bdsj",
    /** 绑定邀请码*/
    BIND_SHARE_CODE:"HallPop/Texture/BindPhone/share_title_bdyqm",
    /** 分享标题*/
    SHARE_TITLE:"HallPop/Texture/BindPhone/share_title_fx",
    /** 实名认证*/
    REALNAME_SMRZ:"HallPop/Texture/RealName/btn_txt_smrz",
    /** 实名认证认证登录*/
    REALNAME_RZDL:"HallPop/Texture/RealName/btn_txt_rzdl",
    /** 实名认证 标题*/
    REALNAME_ZS1:"HallPop/Texture/RealName/smrz_pic_title",
    /** 实名认证 奖励*/
    REALNAME_ZS2:"HallPop/Texture/RealName/smrz_txt_jl",
    /** 实名认证 姓名*/
    REALNAME_ZS3:"HallPop/Texture/RealName/smrz_txt_name",
    /** 实名认证 证件号*/
    REALNAME_ZS4:"HallPop/Texture/RealName/smrz_txt_number",
    /** 实名认证 鱼币*/
    REALNAME_ZS5:"HallPop/Texture/RealName/smrz_txt_yb",
    /** 核弹金榜标题*/
    BOMBRANK_TITLE01:"HallPop/Texture/BombRank/hdjb_pic_title01",
    /** 核弹金榜提示*/
    BOMBRANK_WBD:"HallPop/Texture/BombRank/hdjb_txt_wbd",
    /** 每日连购 赠*/
    CONTINUITYBUY_TIPS01:"HallPop/Texture/ContinuityBuy/mrlg_pic_tips01",
    /** 每日连购标题*/
    CONTINUITYBUY_TITLE:"HallPop/Texture/ContinuityBuy/mrlg_pic_title",
    /** 每日连购首次购买*/
    CONTINUITYBUY_TIPS0:"HallPop/Texture/ContinuityBuy/mrlg_txt_tips01",
    /** 每日连购2次购买*/
    CONTINUITYBUY_TIPS1:"HallPop/Texture/ContinuityBuy/mrlg_txt_tips02",
    /** 每日连购3次购买*/
    CONTINUITYBUY_TIPS2:"HallPop/Texture/ContinuityBuy/mrlg_txt_tips03",
    /** 每日任务 */
    TASKREWARD_MRRW:"HallPop/Texture/DayTaskReward/task_title_txt",
    /** 每日任务活跃度*/
    TASKREWARD_HYZ:"HallPop/Texture/DayTaskReward/task_txt_active",
    /** 每日任务目标值*/
    CONTINUITYBUY_MBZ:"HallPop/Texture/DayTaskReward/task_txt_target",
    /** 每日任务本周进度*/
    CONTINUITYBUY_BZJD:"HallPop/Texture/DayTaskReward/task_txt_week",
    /** 邮件bg*/
    EMAIL_TITLE:"HallPop/Texture/Email/mail_pic_bgtitle",
    /** 邮件已领取*/
    EMAIL_YLQ:"HallPop/Texture/Email/mail_pic_ylq",
    /** 兑换商城标题*/
    EXCHANGE_TITLE:"HallPop/Texture/Exchange/dhsc_pic_title",
    /** 兑换商城 兑换记录标题*/
    EXCHANGE_DHJL:"HallPop/Texture/Exchange/dhsc_txt_dhjl",
    /** 反馈中心 提交*/
    EXCHANGE_TJ:"HallPop/Texture/FeedBack/yjfk_txt_btn",
    /** 反馈中心 意见反馈*/
    EXCHANGE_YJFK:"HallPop/Texture/FeedBack/yjfk_txt_title",
    
     /** 美食嘉年华 活动结束领取*/
    FOOD_TXT01:"HallPop/Texture/Food/food_title_txt01",
      /** 美食嘉年华 排行标题*/
    FOOD_TXT02:"HallPop/Texture/Food/food_title_txt02",
     /** 美食嘉年华 兑换*/
    FOOD_TXTDH:"HallPop/Texture/Food/food_txt_dh",
      /** 美食嘉年华 金币*/
    FOOD_TXTJB:"HallPop/Texture/Food/food_txt_jb",
     /** 美食嘉年华 领取*/
    FOOD_TXTLQ:"HallPop/Texture/Food/food_txt_lq",
      /** 美食嘉年华 美食宝库*/
    FOOD_TXTMSBK:"HallPop/Texture/Food/food_txt_msbk",
     /** 美食嘉年华 美食宝库02*/
    FOOD_TXTMSBK02:"HallPop/Texture/Food/food_txt_msbk02",
      /** 美食嘉年华 美食订单*/
    FOOD_TXTMSDD:"HallPop/Texture/Food/food_txt_msdd",
     /** 美食嘉年华 美食订单02*/
    FOOD_TXTMSDD02:"HallPop/Texture/Food/food_txt_msdd02",
      /** 美食嘉年华 美食排行*/
    FOOD_TXTMSPH:"HallPop/Texture/Food/food_txt_msph",
     /** 美食嘉年华 美食排行02*/
    FOOD_TXTMSPH02:"HallPop/Texture/Food/food_txt_msph02",
      /** 美食嘉年华 特惠宝箱*/
    FOOD_TXTTHBX:"HallPop/Texture/Food/food_txt_thbx",
     /** 美食嘉年华 一键兑换*/
    FOOD_TXTYJDH:"HallPop/Texture/Food/food_txt_yjdh",
      /** 美食嘉年华 已领取*/
    FOOD_TXTYLQ:"HallPop/Texture/Food/food_txt_ylq",
     /** 美食嘉年华 邀请*/
    FOOD_TXTYQ:"HallPop/Texture/Food/food_txt_yq",
      /** 美食嘉年华 最高可开*/
    FOOD_TXTZGKK:"HallPop/Texture/Food/food_txt_zgkk",
    /** 免费鱼币 标题*/
    FREEFISHCOIN_TITLE:"HallPop/Texture/FreeFishCoin/mfyb_title_txt",
    /** 我要福卡 标题*/
    FREELOTTERY_TITLE:"HallPop/Texture/FreeLottery/wyhb_title",

    /** 翻牌有礼 奖励说明*/
    GAME_FLOP_JLSM:"HallPop/Texture/GamePlay/GamePlayUI/FlopPolite/btn_txt_jlsm",
    /** 翻牌有礼 中奖记录*/
    GAME_FLOP_ZJJL:"HallPop/Texture/GamePlay/GamePlayUI/FlopPolite/btn_txt_zjjl",

    /** 金手指 中奖记录*/
    GAME_FINGER_ZJJL:"HallPop/Texture/GamePlay/GamePlayUI/GoldFinger/btn_txt_zjjl",
    /** 金手指 累计排行标题*/
    GAME_FINGER_LJPH:"HallPop/Texture/GamePlay/GamePlayUI/GoldFinger/info_title_liph",
    /** 金手指 中奖排行标题*/
    GAME_FINGER_ZJPH:"HallPop/Texture/GamePlay/GamePlayUI/GoldFinger/info_title_zjph",
    /** 金手指 累计排行选择*/
    GAME_FINGER_T_LJPH:"HallPop/Texture/GamePlay/GamePlayUI/GoldFinger/info_txt_liph",
    /** 金手指 中奖排行选择*/
    GAME_FINGER_T_ZJPH:"HallPop/Texture/GamePlay/GamePlayUI/GoldFinger/info_txt_zjph",

    /** 幸运碰碰乐 领取*/
    GAME_LUCK_LQ:"HallPop/Texture/GamePlay/GamePlayUI/LuckTurnsJoy/btn_txt_task_lq",
    /** 幸运碰碰乐 标题*/
    GAME_LUCK_TOP:"HallPop/Texture/GamePlay/GamePlayUI/LuckTurnsJoy/lucyball_title_top",
    /** 幸运碰碰乐 点击发射*/
    GAME_LUCK_SEND01:"HallPop/Texture/GamePlay/GamePlayUI/LuckTurnsJoy/lucyball_txt_send01",
    /** 幸运碰碰乐 点击发射*/
    GAME_LUCK_SEND02:"HallPop/Texture/GamePlay/GamePlayUI/LuckTurnsJoy/lucyball_txt_send02",
    /** 幸运碰碰乐 点击发射*/
    GAME_LUCK_SEND03:"HallPop/Texture/GamePlay/GamePlayUI/LuckTurnsJoy/lucyball_txt_send03",
    /** 幸运碰碰乐 金币领取*/
    GAME_LUCK_JB:"HallPop/Texture/GamePlay/GamePlayUI/LuckTurnsJoy/lucyball_bg_jb",

    /** 时来运转 大奖介绍*/
    GAME_BALL_DJJS:"HallPop/Texture/GamePlay/GamePlayUI/TurnBall/info_title_djjs",
    /** 时来运转 玩法说明*/
    GAME_BALL_WFSM:"HallPop/Texture/GamePlay/GamePlayUI/TurnBall/info_title_wfsm",
    /** 时来运转 大奖介绍选择*/
    GAME_BALL_T_DJJS:"HallPop/Texture/GamePlay/GamePlayUI/TurnBall/info_txt_djjs",
    /** 时来运转 玩法说明选择*/
    GAME_BALL_T_WFSM:"HallPop/Texture/GamePlay/GamePlayUI/TurnBall/info_txt_wfsm",
    /** 时来运转 全部售完*/
    GAME_BALL_TIPS:"HallPop/Texture/GamePlay/GamePlayUI/TurnBall/turnball_tips_bg",
    /** 时来运转 标题*/
    GAME_BALL_TITLE:"HallPop/Texture/GamePlay/GamePlayUI/TurnBall/turnball_title",

    /** 圣诞礼包 超值*/
    CHRISTMAS_TIPS:"HallPop/Texture/Gift/FestivalGift/ChristmasGift/sdlb_txt_tips",
    /** 圣诞礼包 标题*/
    CHRISTMAS_TITLE:"HallPop/Texture/Gift/FestivalGift/ChristmasGift/sdlb_pic_titile0",
    /** 元宵礼包*/
    LANTERN_TITLE:"HallPop/Texture/Gift/FestivalGift/LanternGift/yxlb_pic_title0",
    /** 元旦礼包*/
    NEWYEAR_TITLE:"HallPop/Texture/Gift/FestivalGift/NewYearGift/ydlb_pic_title0",
    /** 春节礼包*/
    SPRING_TITLE:"HallPop/Texture/Gift/FestivalGift/SpringGift/xnlb_pic_title0",
    /** 春节礼包 超值*/
    SPRING_TIPS:"HallPop/Texture/Gift/FestivalGift/SpringGift/xnlb_txt_tips",
    /** 情人节礼包*/
    VALENTINE_TITLE:"HallPop/Texture/Gift/FestivalGift/ValentineGift/qrjlb_pic_title0",
    /** 限时礼包1标题*/
    LIMIT_ONE_GIFT:"HallPop/Texture/Gift/AddIncome/LimitOneGift/zslb_txt_title",
    /** 限时礼包2标题*/
    LIMIT_TWO_GIFT:"HallPop/Texture/Gift/AddIncome/LimitTwoGift/zslb_txt_title",
    

    /** 登录有礼 标题*/
    SIGNINGIFT_TITLE:"HallPop/Texture/Gift/SignInGift/dryl_pic_title0",
    /** 登录有礼 天*/
    SIGNINGIFT_DAY:"HallPop/Texture/Gift/SignInGift/dryl_txt_day0",
    /** 登录有礼 总奖金*/
    SIGNINGIFT_ZJJ:"HallPop/Texture/Gift/SignInGift/dryl_txt_zjj",

    /** 每日金币补足*/
    COMPLEMENT_VIP:"HallPop/Texture/GoldComplement/btn_txt_tsvip",
    /** 每日金币补足*/
    COMPLEMENT_T01:"HallPop/Texture/GoldComplement/jbbz_txt_01",
    /** 每日金币补足*/
    COMPLEMENT_T02:"HallPop/Texture/GoldComplement/jbbz_txt_02",
    /** 每日金币补足*/
    COMPLEMENT_T03:"HallPop/Texture/GoldComplement/jbbz_txt_03",
    /** 每日金币补足 标题*/
    COMPLEMENT_TITLE:"HallPop/Texture/GoldComplement/jbbz_txt_title",
    
    /** 新手成长计划 标题*/
    GROWTHPLAN_TITLE:"HallPop/Texture/GrowthPlan/newplan_pic_titile0",
    /** 新手成长计划 */
    GROWTHPLAN_WZ:"HallPop/Texture/GrowthPlan/newplan_pic_wz",
    /** 新手成长计划 炮台名字*/
    GROWTHPLAN_BAME:"HallPop/Texture/GrowthPlan/newplan_txt_ptname",
    /** 金猪领取*/
    GOLD_PIG_LINQU:"HallPop/Texture/GoldPig/piggy_txt_takeout",
    /** 金猪恭喜获得*/
    GOLD_PIG_GXHD:"HallPop/Texture/GoldPig/piggy_txt_gxhd",

    /** 活动中心 标题*/
    ACTIVECOMMON_TITLE:"HallPop/Texture/MarvellousActivities/ActiveCommon/activity_pic_title",
    /** 欢乐捕鱼 前往*/
    HAPPYFISH_QW:"HallPop/Texture/MarvellousActivities/happyFish/hlby_txt_qw",
    /** 欢乐捕鱼 标题*/
    HAPPYFISH_TITLE1:"HallPop/Texture/MarvellousActivities/happyFish/hlby_txt_title01",
    /** 欢乐捕鱼 提示*/
    HAPPYFISH_TITLE2:"HallPop/Texture/MarvellousActivities/happyFish/hlby_txt_title02",
    /** 神秘商店 标题*/
    MYSTERIOUSHOP_TITLE:"HallPop/Texture/MarvellousActivities/mysteriousShop/smsd_pic_title",
    /** 神秘商店*/
    MYSTERIOUSHOP_TXT1:"HallPop/Texture/MarvellousActivities/mysteriousShop/smsd_pic_txt01",
    /** 神秘商店*/
    MYSTERIOUSHOP_TXT2:"HallPop/Texture/MarvellousActivities/mysteriousShop/smsd_pic_txt02",

    /** 道具大放送 规则*/
    PROPGIVEGZ_TXT:"HallPop/Texture/MarvellousActivities/PropGive/PropGiveGZ/activity_window_txt",
    /** 道具大放送 标题*/
    PROPGIVE_DJDFS:"HallPop/Texture/MarvellousActivities/PropGive/PropGiveUI/activity_title_djdfs",
    /** 道具大放送 领取*/
    PROPGIVE_LQ:"HallPop/Texture/MarvellousActivities/PropGive/PropGiveUI/djdfs_txt_lq",
    /** 道具大放送 提示*/
    PROPGIVE_TIPS:"HallPop/Texture/MarvellousActivities/PropGive/PropGiveUI/djdfs_txt_tips",
    /** 道具大放送 提示*/
    PROPGIVE_TIPS2:"HallPop/Texture/MarvellousActivities/PropGive/PropGiveUI/djdfs_txt_tips",
    /** 道具大放送 提示背景*/
    PROPGIVE_TIPS2BG:"HallPop/Texture/MarvellousActivities/PropGive/PropGiveUI/djdfs_bg_txt01",
    /** 神秘宝藏 标题*/
    TREASUREFEVER_TITLE:"HallPop/Texture/MarvellousActivities/TreasureFeverUI/smbz_pic_title",
    /** 神秘宝藏 史诗加成*/
    TREASUREFEVER_BONUS:"HallPop/Texture/MarvellousActivities/TreasureFeverUI/smbz_title_bonus",
    /** 神秘宝藏 购买*/
    TREASUREFEVER_GM:"HallPop/Texture/MarvellousActivities/TreasureFeverUI/smbz_txt_gm",
    /** 神秘宝藏 立即寻宝*/
    TREASUREFEVER_LJXB:"HallPop/Texture/MarvellousActivities/TreasureFeverUI/smbz_txt_ljxb",
    /** 神秘宝藏 免费寻宝*/
    TREASUREFEVER_MFXB:"HallPop/Texture/MarvellousActivities/TreasureFeverUI/smbz_txt_mfxb",
    /** 神秘宝藏 锁住加成*/
    TREASUREFEVER_SZJC:"HallPop/Texture/MarvellousActivities/TreasureFeverUI/smbz_txt_szjc",
    /** 神秘宝藏 已锁住加成*/
    TREASUREFEVER_SZJC2:"HallPop/Texture/MarvellousActivities/TreasureFeverUI/smbz_txt_szjc02",
    /** 神秘宝藏 锁住价格*/
    TREASUREFEVER_SZJG:"HallPop/Texture/MarvellousActivities/TreasureFeverUI/smbz_txt_szjg",
    /** 神秘宝藏 已锁住价格*/
    TREASUREFEVER_SZJG2:"HallPop/Texture/MarvellousActivities/TreasureFeverUI/smbz_txt_szjg02",

    /** 天命赐福稀有*/
    GODSBLESS_TIPS:"HallPop/Texture/MarvellousActivities/GodsBless/tmcf_pic_tips",
    /** 天命赐福标题*/
    GODSBLESS_TITLE:"HallPop/Texture/MarvellousActivities/GodsBless/tmcf_txt_title",

    /** 月卡 自动开炮*/
    MONTHCARD_ZDKP:"HallPop/Texture/MonthCard/abcard_pic_zdkp",
    /** 月卡 立即到账*/
    MONTHCARD_JB1:"HallPop/Texture/MonthCard/abcard_txt_jb01",
    /** 月卡 金币*/
    MONTHCARD_JB2:"HallPop/Texture/MonthCard/abcard_txt_jb02",
    /** 月卡 总价值*/
    MONTHCARD_PRICE01:"HallPop/Texture/MonthCard/abcard_txt_price01",
    /** 月卡 标题1*/
    MONTHCARD_TITLE1:"HallPop/Texture/MonthCard/abcard_txt_title01",
    /** 月卡 */
    MONTHCARD_TITLE2:"HallPop/Texture/MonthCard/abcard_txt_title02",
    /** 月卡 */
    MONTHCARD_ZS1:"HallPop/Texture/MonthCard/abcard_txt_zs01",
    /** 月卡 */
    MONTHCARD_ZS2:"HallPop/Texture/MonthCard/abcard_txt_zs02",

    /** 航海日记 豪华礼盒*/
    NAUTICALDIARY_HHLH:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/hhrj_txt_hhlh",
    /** 航海日记 领取*/
    NAUTICALDIARY_LQ:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/hhrj_txt_lq",
    /** 航海日记 免费礼盒*/
    NAUTICALDIARY_MFLH:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/hhrj_txt_mflh",
    /** 航海日记 礼盒奖励*/
    NAUTICALDIARY_NOTETITLE:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/hhrj_txt_notetitle",
    /** 航海日记 笔记*/
    NAUTICALDIARY_NOTETITLE1:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/hhrj_txt_notetitle01",
    /** 航海日记 前往*/
    NAUTICALDIARY_QW:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/hhrj_txt_qw",
    /** 航海日记 升至金锻*/
    NAUTICALDIARY_SZJD:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/hhrj_txt_szjd",
    /** 航海日记 航海捕鱼季*/
    NAUTICALDIARY_TITLE3:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/hhrj_txt_title03",
    /** 航海日记 一键领取*/
    NAUTICALDIARY_YJLQ:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/hhrj_txt_yjlq",
    /** 航海日记 一键领取灰*/
    NAUTICALDIARY_YJLQ1:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/hhrj_txt_yjlq02",
    /** 航海日记 已领取*/
    NAUTICALDIARY_SEAL:"HallPop/Texture/NauticalDiary/NauticalDiaryUI/vipbuy_pic_seal",

    /** 航海日记 火焰之翼名字*/
    NAUTICALGIFT_NAME_203401:"HallPop/Texture/NauticalDiary/NauticalGiftUI/hhrjbox_name_203401",
    /** 航海日记 雷霆之翼名字*/
    NAUTICALGIFT_NAME_203402:"HallPop/Texture/NauticalDiary/NauticalGiftUI/hhrjbox_name_203402",
    /** 航海日记 冰霜之翼名字*/
    NAUTICALGIFT_NAME_203403:"HallPop/Texture/NauticalDiary/NauticalGiftUI/hhrjbox_name_203403",
    /** 航海日记 火焰之翼名字*/
    NAUTICALGIFT_NAME1_203401:"HallPop/Texture/NauticalDiary/NauticalGiftUI/hhrjbox_name1_203401",
    /** 航海日记 雷霆之翼名字*/
    NAUTICALGIFT_NAME1_203402:"HallPop/Texture/NauticalDiary/NauticalGiftUI/hhrjbox_name1_203402",
    /** 航海日记 冰霜之翼名字*/
    NAUTICALGIFT_NAME1_203403:"HallPop/Texture/NauticalDiary/NauticalGiftUI/hhrjbox_name1_203403",
    /** 航海日记 30天提示*/
    NAUTICALGIFT_TIPS:"HallPop/Texture/NauticalDiary/NauticalGiftUI/hhrjbox_pic_tips",
    /** 航海日记 豪华礼包标题*/
    NAUTICALGIFT_TITLE1:"HallPop/Texture/NauticalDiary/NauticalGiftUI/hhrjbox_txt_title01",
    /** 航海日记 金锻豪华礼包标题*/
    NAUTICALGIFT_TITLE2:"HallPop/Texture/NauticalDiary/NauticalGiftUI/hhrjbox_txt_title02",
    /** 航海日记 已领取*/
    NAUTICALGIFT_YLQ:"HallPop/Texture/NauticalDiary/NauticalGiftUI/hhrjbox_txt_ylq",

    /** 航海日记 等级购买*/
    NAUTICALLEVEL_TITLE:"HallPop/Texture/NauticalDiary/NauticalLevelBuyUI/djgm_pic_title",
    /** 每日必买标题*/
    MRBM_TXT_TITLE:"HallPop/Texture/Activity/EveryDayBuy/mrbm_txt_title",

    /**炮台自动开炮 */
    BATTERY_AUTOFIRE: "Game/Texture/Battery/BetPanel/room_btn_zd",
    /**炮台自动开炮关闭 */
    BATTERY_AUTOFIRECLOSE: "Game/Texture/Battery/BetPanel/room_btn_qx",
    /**炮台倍数选择 */
    BATTERY_BEISHUCHOOSE: "Game/Texture/Battery/BetPanel/room_pbnum_title",
    /**破产倒计时 */
    BATTERY_BROKENCUTTIME: "Game/Texture/Battery/Instructions/bankruptcy/dld_txt_time",
    /**破产点击领取 */
    BATTERY_BROKENLINQU: "Game/Texture/Battery/Instructions/bankruptcy/room_btn_djlq",
    /**破产发财金倒计时 */
    BATTERY_BROKENFCJDJS: "Game/Texture/Battery/Instructions/bankruptcy/room_btn_djs",
    /**破产 */
    BATTERY_BROKEN: "Game/Texture/Battery/Instructions/bankruptcy/room_txt_broke",
    /**您在这里 */
    BATTERY_NZZL: "Game/Texture/Battery/Instructions/bankruptcy/room_txt_nzzl",
    /**邀请领取 */
    BATTERY_YQ: "Game/Texture/Battery/Instructions/bankruptcy/room_txt_yq",
    /**邀请 */
    BATTERY_YQHY: "Game/Texture/Battery/Instructions/bankruptcy/room_txt_yqhy",
    /**发射 */
    BATTERY_SKILLBITSETUP: "Game/Texture/Battery/SkillBattery/room_btn_fs",
    /**洪福巨奖 */
    HONGFU_RECORD: "Game/Texture/CommonUI/GamePopUI/btn_txt_jl",
    /**福卡继续努力 */
    FUKA_JIXUNL: "Game/Texture/CommonUI/GamePopUI/btn_txt_jxnl",
    /** 时来运转 标题*/
    GAME_BALL_REFRESH: "Game/Texture/CommonUI/GamePopUI/btn_txt_sx",
    /** 等级领取 标题*/
    GAME_LEVEL_ENTER: "Game/Texture/CommonUI/GamePopUI/btn_txt_wzdl2",
    /** 翻牌有利*/
    GAME_FLOP: "Game/Texture/GamePlay/GameMiniEnter/room_task_playcard",
    /** 翻牌有利 盈利*/
    GAME_FLOP_YINGLI: "Game/Texture/GamePlay/GameMiniEnter/FlopPolite/playcard_task_txt02",
    /** 翻牌有利 翻牌卡*/
    GAME_FLOP_KA: "Game/Texture/GamePlay/GameMiniEnter/FlopPolite/playcard_task_txt01",
    /** 金手指剩余宝箱*/
    GAME_LASTBOX_NUM: "Game/Texture/GamePlay/GameMiniEnter/jsz_task_txt01",
    /** 金手指*/
    GAME_GOLDFINGER_NUM: "Game/Texture/GamePlay/GameMiniEnter/room_task_goldfinger",
    /** 幸运碰碰乐*/
    GAME_LUCKBALL: "Game/Texture/GamePlay/GameMiniEnter/room_task_luckyball",
    /** 时来运转*/
    GAME_TurnBall: "Game/Texture/GamePlay/GameMiniEnter/room_task_turnball",
    /** 时来运转*/
    GAME_TurnBall_NUM: "Game/Texture/GamePlay/GameMiniEnter/room_task_syzyz",
    /**功能Boos来袭 */
    GMAM_BOOS_COMMING: "Game/Texture/GameTip/BoosComing/BossComingBg/romm_txt_gnboss",
    /**奖金Boos来袭 */
    GMAM_PBOOS_COMMING: "Game/Texture/GameTip/BoosComing/BossComingBg/room_txt_jjboss",
    /**Boos来袭最高 */
    GMAM_BOOS_COMMINGTOP: "Game/Texture/GameTip/BoosComing/BossComingBg/room_txt_zg",
    /**Boos来袭倍数 */
    GMAM_PBOOS_COMMINGBEI: "Game/Texture/GameTip/BoosComing/BossComingBg/room_txt_bjl",
    /**boss来了文字 */
    BOSS_COMING_TXT: "Game/Texture/GameTip/BoosComing/BossComingTxT/roomtxt_",
    /**鱼来了文字 */
    FISH_COMING_TXT :"Game/Texture/GameTip/FishComing/FishComingTxT/room_txt_",
    /**鱼来了提示 */
    GMAM_FISH_COMMING: "Game/Texture/GameTip/FishComing/room_txt_laile",
    /**高倍击杀名字 */
    KILL_BOSS_TEXT :"Game/Texture/GameTip/KillName/room_jisha_",
    /**立即前往 */
    GMAM_UNLOCK_GO: "Game/Texture/GameTip/UnlockRoom/btn_txt_ljqw",
    /**立即前往 */
    GMAM_UNLOCK_GOROOM: "Game/Texture/GameTip/UnlockRoom/unlock_pic_title02",
    /**立即前往 */
    GMAM_UNLOCK_UNLOCKROOM: "Game/Texture/GameTip/UnlockRoom/unlock_pic_title",
    /**立即前往获得奖励 */
    GMAM_UNLOCK_HDJL: "Game/Texture/GameTip/UnlockRoom/unlock_txt_hdjl",
    /**解锁新房间 */
    GMAM_UNLOCK_NEWROOM: "Game/Texture/GameTip/UnlockRoom/unlock_txt_jsxfj2",
    /**奖池抽奖标题 */
    GMAM_LUCKYDRAW_TITLE: "Game/Texture/GameUI/FreeLuckDraw/FreeLuckDrawUI/mfcj_pic_title",
    /**奖池抽奖当前 */
    GMAM_LUCKYDRAW_DQ: "Game/Texture/GameUI/FreeLuckDraw/FreeLuckDrawUI/mfcj_txt_dqjc",
    /**boss来了文字 */
    GMAM_LUCKYDRAW_IDX: "Game/Texture/GameUI/FreeLuckDraw/mfcj_txt_cj0",
    /**福卡抽奖boss */
    GMAM_FUKA_BOSS: "Game/Texture/GameUI/FuKa/FuKaGZUI/fk_pic_info0",
    /**福卡领取 */
    GMAM_FUKA_LINQU: "Game/Texture/GameUI/FuKa/FuKaUI/btn_txt_lq_fk",
    /**福卡领取 */
    GMAM_FUKA_EXCAHNG: "Game/Texture/GameUI/FuKa/FuKaUI/fk_btn_exchange",
    /**福卡红包兑换背景 */
    GMAM_FUKA_EXVCAHNG_BG: "Game/Texture/GameUI/FuKa/FuKaUI/fk_pic_bg02",
    /**福卡红包恭喜获得 */
    GMAM_FUKA_GETPRIZE: "Game/Texture/GameUI/FuKa/FuKaUI/fk_pic_tiitle02",
    /**福卡红包VIP限制 */
    GMAM_FUKA_GETPRIZEVIP: "Game/Texture/GameUI/FuKa/FuKaUI/fk_pic_txtvip",
    /**福卡界面尚游显示文字 */
    GMAM_FUKA_WENZI : "Game/Texture/GameUI/FuKa/FuKaUI/fk_txt_zj",
    /**福卡界面标题 */
    GMAM_FUKA_TITLE01 : "Game/Texture/GameUI/FuKa/FuKaUI/fukka_title01",
    /**福卡兑换标题 */
    GMAM_FUKA_TITLE02 : "Game/Texture/GameUI/FuKa/FuKaUI/fukka_title02",
    /**福卡兑换界面文字 */
    GMAM_FUKA_WENZI02 : "Game/Texture/GameUI/FuKa/FuKaUI/fk_pic_txt02",
    /**游戏等级按钮 */
    GMAM_SCENE_LEVEL : "Game/Texture/GameUI/GamePeriBtn/lvgift_icon_txt",
    /**游戏美食 */
    GMAM_SCENE_FOODITEMS : "Game/Texture/GameUI/GamePeriBtn/room_food_btn",
    /**游戏抽奖 */
    GMAM_SCENE_LUCKYDRAW : "Game/Texture/GameUI/GamePeriBtn/room_icon_cj",
    /**游戏复仇礼包 */
    GMAM_SCENE_REVENGEGIFT : "Game/Texture/GameUI/GamePeriBtn/room_icon_fclb",
    /**福卡商城 */
    GMAM_SCENE_FKSC : "Game/Texture/GameUI/GamePeriBtn/main_icon_fksc",
    /**游戏福卡 */
    GMAM_SCENE_FUKA : "Game/Texture/GameUI/GamePeriBtn/room_icon_fk",
    /**游戏金币获取 */
    GAME_SCENE_GOLDGET : "Game/Texture/GameUI/GamePeriBtn/room_icon_jbhq",
    /**游戏兑换 */
    GAME_SCENE_EXCHANGE : "Game/Texture/GameUI/GamePeriBtn/room_icon_fkdh",
    /**游戏美食icon */
    GAME_SCENE_FOODICON : "Game/Texture/GameUI/GamePeriBtn/room_icon_mszh",
    /**游戏战术核弹 */
    GAME_SCENE_NUKEBOMB : "Game/Texture/GameUI/GamePeriBtn/room_icon_zshd",
    /**游戏在线礼包 */
    GAME_SCENE_ONLINEGIFT : "Game/Texture/GameUI/GamePeriBtn/room_icon_zxlb0",
    /**真金排行榜 */
    GAME_SCENE_RANK : "Game/Texture/GameUI/GamePeriBtn/room_icon_ranking",
    /**钻石获取 */
    GAME_SCENE_ZSHQ : "Game/Texture/GameUI/GamePeriBtn/room_icon_zshq",
    /**游戏内福卡大决战入口 */
    GAME_SCENE_FKDJZ : "Game/Texture/GameUI/GamePeriBtn/room_icon_fkdjz",
    /**游戏内红包场入口 */
    GAME_SCENE_HBC : "Game/Texture/GameUI/GamePeriBtn/room_icon_hbc",
    /**游戏内红包大决战场入口 */
    GAME_SCENE_HBDJZ : "Game/Texture/GameUI/GamePeriBtn/room_icon_hbdjz",
    /**炮倍升级 */
    GMAM_SCENE_PBSJ : "Game/Texture/GameUI/GamePeriBtn/main_icon_pbsj",
    /**洪福巨奖记录 */
    GAME_SCENE_HONGFURECORD : "Game/Texture/GameUI/HongFu/HongFuUI/hfjj_pic_infotitle",
    /**洪福巨奖记录 */
    GAME_SCENE_HONGFUTITLE : "Game/Texture/GameUI/HongFu/HongFuUI/hfjj_pic_numbg",
    /**洪福巨奖记录 */
    GAME_SCENE_HONGFUGZ : "Game/Texture/GameUI/HongFu/hfjj_pic_yxgzinfo",
    /**鸿福巨奖游戏中 */
    GAME_SCENE_HONGFU_TEXT : "Game/Texture/GameUI/HongFu/room_txt_hfcj",
    /**图鉴 */
    GAME_SCENE_BOOKUI_TITLE : "Game/Texture/GameUI/ImageBook/book_txt_title",
    /**图鉴普通未选中 */
    GAME_SCENE_BOOKUI_COMUNCHECK : "Game/Texture/GameUI/ImageBook/btn_txt_pty_b",
    /**图鉴普通选中 */
    GAME_SCENE_BOOKUI_COMCHECK : "Game/Texture/GameUI/ImageBook/btn_txt_pty_y",
    /**图鉴特殊未选中 */
    GAME_SCENE_BOOKUI_SUPUNCHECK : "Game/Texture/GameUI/ImageBook/btn_txt_tsy_b",
    /**图鉴特殊选中 */
    GAME_SCENE_BOOKUI_SUPCHECK : "Game/Texture/GameUI/ImageBook/btn_txt_tsy_y",
    /**图鉴BOSS未选中 */
    GAME_SCENE_BOOKUI_BOOSUNCHECK : "Game/Texture/GameUI/ImageBook/btn_txt_boss_b",
    /**图鉴BOSS选中 */
    GAME_SCENE_BOOKUI_BOOSCHECK : "Game/Texture/GameUI/ImageBook/btn_txt_boss_y",
    /**等级礼包等级 */
    GAME_SCENE_LEVELGIFT_LEVEL : "Game/Texture/GameUI/LevelGift/djlb_txt_dj",
    /**等级礼包 */
    GAME_SCENE_LEVELGIFT_BAG : "Game/Texture/GameUI/LevelGift/djlb_txt_lb",
    /**更多退出 */
    GAME_SCENE_MORE_EXIT : "Game/Texture/GameUI/More/room_right_leave",
    /**更多图鉴 */
    GAME_SCENE_MORE_BOOK : "Game/Texture/GameUI/More/room_right_book",
    /**更多设置 */
    GAME_SCENE_MORE_SET : "Game/Texture/GameUI/More/room_right_setting",
    /**更多换炮 */
    GAME_SCENE_MORE_PAO : "Game/Texture/GameUI/More/room_right_chageBattery",
    /**更多金猪 */
    GAME_SCENE_MORE_PIGGY : "Game/Texture/GameUI/More/room_right_piggy",
    /**更多 */
    GAME_SCENE_MORE_EXIT1 : "Game/Texture/GameUI/More/room_icon_exit",
    /**在线礼包倒计时 */
    GAME_SCENE_ONLINE_CUT : "Game/Texture/GameUI/OnlineReward/zxlb_txt_djs",
    /**在线礼包信息 */
    GAME_SCENE_ONLINE_INFO : "Game/Texture/GameUI/OnlineReward/zxlb_txt_info",
    /**在线礼包明日 */
    GAME_SCENE_ONLINE_TO : "Game/Texture/GameUI/OnlineReward/zxlb_txt_mrlq",
    /**在线礼包提示 */
    GAME_SCENE_ONLINE_BACKHOME : "Game/Texture/GameUI/OnlineReward/zxlb_txt_tips",
    /**在线礼包标题 */
    GAME_SCENE_ONLINE_TILTE : "Game/Texture/GameUI/OnlineReward/zxlb_txt_title",
    /**在线礼包我知道 */
    GAME_SCENE_ONLINE_IKOWN : "Game/Texture/GameUI/OnlineReward/zxlb_txt_wzdl",
    /**老板上菜 */
    GAME_SCENE_FOOD_SHANGCAI : "Game/Texture/GameUI/PalyerInfo/wjxx_txt_lbsc",
    /**大乱斗游戏内排行榜 */
    GAME_SCENE_PIRATE : "Game/Texture/GameUI/PirateTalent/dld_txt_hzdrb",
    /**福卡大乱斗游戏内排行榜 */
    GAME_SCENE_PIRATE_FK : "Game/Texture/GameUI/PirateTalent/fokkaroom_title_ranking",
    /**核弹 */
    GAME_SCENE_NUKEBOMBTITLE : "Game/Texture/GameUI/TacticalNuke/GamePopTacticalNuke/zshd_txt_title",
    /**洪福巨奖 */
    GAME_SCENE_HONGFUSUPER : "Game/Texture/GameUI/Task/greatRward/room_hfjj_txt01",
    /**洪福大奖 */
    GAME_SCENE_HONGFUBIG : "Game/Texture/GameUI/Task/greatRward/room_hfjj_txt02",
    /**洪福中奖 */
    GAME_SCENE_HONGFUMID : "Game/Texture/GameUI/Task/greatRward/room_hfjj_txt03",
    /**任务捕获 */
    GAME_SCENE_TAKSNEW_BH : "Game/Texture/GameUI/Task/room/room_task_bh",
    /**任务捕获功能鱼 */
    GAME_SCENE_TAKSNEW_BHGNY : "Game/Texture/GameUI/Task/room/room_task_bhgny",
    /**任务捕获任意鱼 */
    GAME_SCENE_TAKSNEW_BHRYY : "Game/Texture/GameUI/Task/room/room_task_bhryy",
    /**任务捕鱼获得 */
    GAME_SCENE_TAKSNEW_BYHD : "Game/Texture/GameUI/Task/room/room_task_byhd",
    /**任务发射子弹 */
    GAME_SCENE_TAKSNEW_FSZD : "Game/Texture/GameUI/Task/room/room_task_fszd",
    /**任务使用冰冻 */
    GAME_SCENE_TAKSNEW_SYBD : "Game/Texture/GameUI/Task/room/room_task_sybd",
    /**任务捕获奖金鱼 */
    GAME_SCENE_TAKSNEW_BYJJY : "Game/Texture/GameUI/Task/room/room_task_byjjy",
    /**任务使用锁定 */
    GAME_SCENE_TAKSNEW_SYSD : "Game/Texture/GameUI/Task/room/room_task_sysd",
    /**任务点击领取 */
    GAME_SCENE_TAKSNEW_DJLQ : "Game/Texture/GameUI/Task/room/room_task_djlq",
    /**任务奖励 */
    GAME_SCENE_TAKSNEW_JL : "Game/Texture/GameUI/Task/room/room_task_jl",
    /**任务完成 */
    GAME_SCENE_TAKSNEW_WC : "Game/Texture/GameUI/Task/room/room_task_wc",
    /**任务开始 */
    GAME_SCENE_TAKSNEW_START : "Game/Texture/GameUI/Task/room/room_task_start",
    /**彩盘文字图片 */
    GAME_WHEEL_TEXT_IMAGE :"Game/Texture/Notice/ColorWheel/WheelText/",
    /**技能 */
    GMAM_SKILL_SHOW: "Game/Texture/Skill/SkillShow/room_skill_",
    /**发财金标题 */
    BANKRUPTCY_TITLE :"Game/Texture/Notice/Bankruptcy/fcj_pic_title",
    /**图鉴鱼名字 */
    BOOKFISH_TXT :"Game/Texture/Notice/ColorWheel/BookFishTxt/",
    /**大赢家玩法说明 */
    BIGWINNER_WFSM :"Game/Texture/SkillFish/BigWinner/flip_bg_wfsm",
    /**大赢家 游戏开始 */
    BIGWINNER_KSYX :"Game/Texture/SkillFish/BigWinner/flip_txt_ksyx",
    /**大赢家 游戏结束 */
    BIGWINNER_YXJS :"Game/Texture/SkillFish/BigWinner/flip_txt_yxjs",

    /**横扫末日 倍数 */
    SWEEPEND_BS :"Game/Texture/SkillFish/SweepEndBattery/hsmr_txt_bs",
    /**横扫末日 横 */
    SWEEPEND_HSMR1 :"Game/Texture/SkillFish/SweepEndBattery/hsmr_txt_hsmr01",
    /**横扫末日  扫*/
    SWEEPEND_HSMR2 :"Game/Texture/SkillFish/SweepEndBattery/hsmr_txt_hsmr02",
    /**横扫末日  末*/
    SWEEPEND_HSMR3 :"Game/Texture/SkillFish/SweepEndBattery/hsmr_txt_hsmr03",
    /**横扫末日  日*/
    SWEEPEND_HSMR4 :"Game/Texture/SkillFish/SweepEndBattery/hsmr_txt_hsmr04",
    /**横扫末日  秒数*/
    SWEEPEND_MS :"Game/Texture/SkillFish/SweepEndBattery/hsmr_txt_ms",
    /**横扫末日  游戏结束*/
    SWEEPEND_YXJS :"Game/Texture/SkillFish/SweepEndBattery/hsmr_txt_ysjs",

    /**幸运大转盘  停止转动*/
    TURNTABLE_DJTZ :"Game/Texture/SkillFish/Turntable/turn_txt_djtz",

    /** 个人信息 微信授权  */
    PLAYERINFO_WXSQ:"HallPop/Texture/PlayerInfo/btn_txt_wxsq",
    /** 个人信息 绑定手机 */
    PLAYERINFO_BDSJ:"HallPop/Texture/PlayerInfo/grxx_btn_djsj",
    /** 个人信息 标题 */
    PLAYERINFO_TITLE:"HallPop/Texture/PlayerInfo/grxx_title_txt",
    /** 玩家详情 标题 */
    PLAYERINFO_TITLE1:"HallLayer/Texture/ChatARank/Rank/dtph_txt_wjxq",

    /** 深海猎鱼榜 标题 */
    RANK_TITLE:"HallPop/Texture/Rank/ranking_pic_title",
    /** 捕鱼房间排行榜*/
    ROOM_RANK_TITLE:"HallPop/Texture/Rank/fokkaroom_title_",
    /** 赚钱排行榜*/
    ZQB_RANK_TITLE:"HallPop/Texture/Rank/fokka_title_zqb",

    /** 选房界面 满员 */
    SELECTROOM_TIP3:"HallPop/Texture/SelectRoom/sdxz_pic_tip1",
    /** 选房界面 流畅 */
    SELECTROOM_TIP0:"HallPop/Texture/SelectRoom/sdxz_pic_tip2",
    /** 选房界面 繁忙 */
    SELECTROOM_TIP1:"HallPop/Texture/SelectRoom/sdxz_pic_tip3",
    /** 选房界面 拥挤 */
    SELECTROOM_TIP2:"HallPop/Texture/SelectRoom/sdxz_pic_tip4",

    /** 设置界面 用户协议 */
    SETTING_YHXY:"HallPop/Texture/Setting/btn_txt_yhxy",
    /** 设置界面  隐私政策*/
    SETTING_YSZC:"HallPop/Texture/Setting/btn_txt_yszc",
    /** 设置界面  设置*/
    SETTING_SZ:"HallPop/Texture/Setting/setting_txt_sz",
    /** 设置界面  用户协议*/
    SETTING_T_YHXY:"HallPop/Texture/Setting/setting_txt_yhxy",

    /** 商城 红包*/
    SHOP_DQ_B:"HallPop/Texture/Shop/btn_txt_hb_b",
    /** 商城 */
    SHOP_DQ_Y:"HallPop/Texture/Shop/btn_txt_hb_y",
    /** 商城 金币*/
    SHOP_JB_B:"HallPop/Texture/Shop/btn_txt_jb_b",
    /** 商城 */
    SHOP_JB_Y:"HallPop/Texture/Shop/btn_txt_jb_y",
    /** 商城 钻石*/
    SHOP_ZS_B:"HallPop/Texture/Shop/btn_txt_zs_b",
    /** 商城 */
    SHOP_ZS_Y:"HallPop/Texture/Shop/btn_txt_zs_y",
    /** 商城 标题*/
    SHOP_TITLE:"HallPop/Texture/Shop/shop_title_txt",

    /** 特惠礼包 名字*/
    SPECIALGIFT_BOX_NAME:"HallPop/Texture/Gift/SpecialGift/BoxName/",
    /** 特惠礼包 描述*/
    SPECIALGIFT_FKTH:"HallPop/Texture/Gift/SpecialGift/discounts_txt_fkth",
    /** 特惠礼包 提示*/
    SPECIALGIFT_TIPS:"HallPop/Texture/Gift/SpecialGift/discounts_pic_tips",
    /** 特惠礼包 标题*/
    SPECIALGIFT_TITLE:"HallPop/Texture/Gift/SpecialGift/discounts_txt_title",

    /** 更新通知 标题*/
    UPDATENOTICE_TITLE:"HallPop/Texture/updateNotice/gxtz_pic_title",

    /** * 公告 标题*/
    NOTICE_TITLE:"HallPop/Texture/Notice/notice_txt_title0",

    /** vip礼包 赠*/
    VIPGIFT_TIPS:"HallPop/Texture/Vip/VipBag/vipgift_pic_tips",
    /** vip礼包 最高可开*/
    VIPGIFT_TXT01:"HallPop/Texture/Vip/VipBag/vipgift_pic_txt01",
    /** vip礼包  标题*/
    VIPGIFT_TITLE:"HallPop/Texture/Vip/VipBag/vipgift_pic_title",

    /** vip特权 已领取*/
    VIPPRIVILEGE_SEAL:"HallPop/Texture/Vip/VipPrivilege/vipbuy_pic_seal",
    /** vip特权 专属宝箱*/
    VIPPRIVILEGE_TITLE_ZSBX:"HallPop/Texture/Vip/VipPrivilege/vipbuy_title_zsbx",
    /** vip特权 专属炮台*/
    VIPPRIVILEGE_TITLE_ZSPT:"HallPop/Texture/Vip/VipPrivilege/vipbuy_title_zspt",
    /** vip特权 升级vip*/
    VIPPRIVILEGE_SJVIP:"HallPop/Texture/Vip/VipPrivilege/vipbuy_txt_sjvip",
    /** vip特权 特权*/
    VIPPRIVILEGE_TQ:"HallPop/Texture/Vip/VipPrivilege/vipbuy_txt_tq",
    /** vip特权 特权礼包*/
    VIPPRIVILEGE_TQLB:"HallPop/Texture/Vip/VipPrivilege/vipbuy_txt_tqlb",
    /** vip特权 万*/
    VIPPRIVILEGE_TXT_W:"HallPop/Texture/Vip/VipPrivilege/vipbuy_txt_w",
    /** vip特权 亿*/
    VIPPRIVILEGE_TXT_Y:"HallPop/Texture/Vip/VipPrivilege/vipbuy_txt_y",
    /** vip特权 最高*/
    VIPPRIVILEGE_TXT_ZG:"HallPop/Texture/Vip/VipPrivilege/vipbuy_txt_zg",
    /** vip特权 充值*/
    VIPPRIVILEGE_TXT_CZ:"HallPop/Texture/Vip/VipPrivilege/viplv_txt_cz",

    /** 周卡 购买立得*/
    WEEKCARD_GMLD:"HallPop/Texture/Gift/WeekCard/gmld",
    /** 周卡 赠送*/
    WEEKCARD_ZS:"HallPop/Texture/Gift/WeekCard/jiaobiao",
    /** 周卡 已领取*/
    WEEKCARD_YLQ:"HallPop/Texture/Gift/WeekCard/ylq",
    /** 周卡 Đã hết hạn*/
    WEEKCARD_YGQ:"HallPop/Texture/Gift/WeekCard/ygq",

    /** google评价 标题*/
    GOOGLE_TITLE:"HallPop/Texture/GoogleEvaluate/ggtc_txt_title",
    /** google评价 按钮文字*/
    GOOGLE_BTN_TXT:"HallPop/Texture/GoogleEvaluate/ggtc_btn_ratenow",

    /** 邀请有礼已领取*/
    SHARE_GIFT_YLQ:"HallPop/Texture/Share/ShareGiftUI/yilingqu",

    /**三日恭迎礼 金币 */
    THREE_GIFT_COINS:"HallPop/Texture/Gift/ThreeDayGift/Coins",
    /**三日恭迎礼 绝版炮台 */
    THREE_GIFT_LIMIT:"HallPop/Texture/Gift/ThreeDayGift/limitBattery",
    /**三日恭迎礼 明日领取 */
    THREE_GIFT_TOMORROW:"HallPop/Texture/Gift/ThreeDayGift/tomorrowGet",
    /**三日恭迎礼 vip双倍 */
    THREE_GIFT_VIPCAN:"HallPop/Texture/Gift/ThreeDayGift/vipCan",

    /** 周卡 标题*/
    BOX_EFFECT_GXFC:"HallLayer/SpineAni/Box/effect_ui_gxfc",
    /** 大厅 福星大乱斗*/
    HALLROOM_EFFECT_CSY:"HallLayer/SpineAni/HallRoom/icon_zjm_csy",
    /** 大厅 快速开始*/
    QUICKSTART_EFFECT:"HallLayer/SpineAni/UILiZi/QuickStart/effect_ui_zjm_ksks",
    /** 核弹礼盒*/
    BOMBRANK_E_HDLHSG:"HallPop/SpineAni/BombRank/effect_ui_hdjb_hdlhsg",
    /** 核弹金榜*/
    BOMBRANK_E_HDJBSG:"HallPop/SpineAni/BombRank/effect_ui_hdjb_sg",
    /** 美食嘉年华标题*/
    FOOD_E_MSJNH:"HallPop/SpineAni/Food/effect_ui_msjnh",
    /** 时来运转标题*/
    TURNBALL_E_BT:"HallPop/SpineAni/GamePlay/GamePlayUI/TurnBall/effect_ui_slyz_bt",
    /** 时来运转标题*/
    NAUTICALDIARY_E_HHRJ:"HallPop/SpineAni/Gift/NauticalDiary/effect_hhrj_gm_gx",
    /** 时来运转标题*/
    NAUTICALDIARY_E_HHRJ1:"HallPop/SpineAni/Gift/NauticalDiary/effect_hhrj_zi_gx",
    /** 特惠礼包标题*/
    SPECIALGIFT_SG:"HallPop/SpineAni/Gift/SpecialGift/effect_ui_th_sg",
    /** 活动中心标题*/
    ACTIVECOMMON_SG:"HallPop/SpineAni/MarvellousActivities/ActiveCommon/effect_ui_hd_sg",
    /** 欢乐捕鱼*/
    HAPPLYFISH_HLBY:"HallPop/SpineAni/MarvellousActivities/happyfish/effect_hd_hlby",
    /** 神秘商店*/
    MYSTERIOUS_SMSD:"HallPop/SpineAni/MarvellousActivities/mysteriousShop/effect_ui_hd_smsd",
    /** 道具大放送*/
    PROPGIVE_SG:"HallPop/SpineAni/MarvellousActivities/PropGive/effect_ui_hd_djdfs_sg",
    /** 月卡界面*/
    MONTHLYCARD_SGA:"HallPop/SpineAni/MonthlyCard/effect_yk_sgA",
    MONTHLYCARD_SGB:"HallPop/SpineAni/MonthlyCard/effect_yk_sgB",
    /**通用奖励弹窗 */
    POPREWARD_JIANGLI:"HallPop/SpineAni/PopReward/effect_ui_general_jiangli",
    POPREWARD_JIANGLI_VIP:"HallPop/SpineAni/effect_ui_vip_jiangli",
    /**vip特权礼包 */
    VIPTQGIFT_E_LB:"HallPop/SpineAni/effect_ui_vip_lb",
    /**vip特权礼包 */
    VIPTURNTABLE_GM_SG:"HallPop/SpineAni/Vip/VipPrivilegeUI/ui_effect_vip_gm_sg0",
    /**vip特权 */
    VIPTQGIFT_E_SG:"HallPop/SpineAni/ui_effect_vip_gm_sg",
    /**免费抽奖 */
    FREELUCKDRAW_EMFLQ : "Game/SpineAni/GameUI/FreeLuckDraw/effect_ui_mflq",
    /**鸿福巨奖 */
    HONGFU_E_HFJJ : "Game/SpineAni/GameUI/HongFu/effect_hfjj_js_tx",
    /**复仇礼包 */
    REVENGEGIFT_E_UI : "Game/SpineAni/Notice/Bankruptcy/RevengeGift/xylb-biaoti",
    /** 邀请有礼标题*/
    INVITE_GIFT_SP:"HallPop/SpineAni/Share/yaoqingyouli",
    /** 首冲豪礼标题*/
    FRIST_GIFT_SP:"HallPop/SpineAni/Gift/FirstGift/sclb-biaoti",
    /** 周卡标题*/
    WEEK_TITLE_SP:"HallPop/SpineAni/WeekCard/TQZK-biaoti",
    /** 三日恭迎礼*/
    THREE_TITLE_SP:"HallPop/SpineAni/Gift/ThreeDayGift/srgyl-biaoti",

    /** 快三标题*/
    KS_WF_TITLE_S:"HallPop/Texture/GamePlay/GamePlayUI/WuFenKS/WuFenKSUI/ks_pic_title",
    /** 开奖记录*/
    KS_WF_KJJL_S:"HallPop/Texture/GamePlay/GamePlayUI/WuFenKS/ks_txt_kjjl",
    /** 投注记录*/
    KS_WF_TJJL_S:"HallPop/Texture/GamePlay/GamePlayUI/WuFenKS/ks_txt_tzjl",

    /** 大乱斗介绍标题*/
    BIG_TIPS_FXDLD:"HallPop/Texture/RoomBigTips/main_txt_fxdld",
    /** 福卡大乱斗介绍标题*/
    BIG_TIPS_FKDLD:"HallPop/Texture/RoomBigTips/fokkaroom_title_fkdld",

    /** 邀请好友标题*/
    INVITATION_TITLE1:"HallLayer/Texture/ChatARank/Rank/yqhy_txt_title",
    /** 邀请标题*/
    INVITATION_TITLE2:"HallLayer/Texture/ChatARank/Rank/yqhy_txt_title02",

    /** 福卡场福卡大乱斗名字*/
    FK_ITEM_NAME:"HallLayer/Texture/LoadShow/loading_pic_t_100216_1",
    /** 决斗场名字*/
    GOLD_ITEM_NAME:"Game/Texture/RoomItem/FuKaItem/djz_txt_",
    /** 红包场名字*/
    RED_ITEM_NAME:"Game/Texture/RoomItem/RedItem/djz_txt_hbc_",

    /** 真金场标题*/
    FK_ROOM_TIP_T:"HallPop/Texture/RoomTip/FKRoomTip/fokkaroom_dh_title",

    /** 福卡场专用礼包*/
    FK_PACK_TITLE:"HallPop/Texture/Gift/FKExclusive/nbfl_title",
    /** 抽福卡规则*/
    LUCK_FK_GZUI_TITLE:"Game/Texture/GameUI/LuckFuKa/LuckFuKaGZUI/room_hbcwindow_title",

    /** 钻石场首次进入房间提示标题*/
    UNLOCK_DIA_TIP:"Game/Texture/Notice/UnlockRoomTip/zsfk_title_roomjl",

    /** 德州*/
    SUBGAME_MAIN_HW2:"SubGame/SubGameScene/subGame_dzpk",
    /** 快三*/
    SUBGAME_MAIN_KS:"SubGame/SubGameScene/subGame_ks",
    /** 时来运转*/
    SUBGAME_MAIN_SLYZ:"SubGame/SubGameScene/subGame_slyz",
    /** 幸运碰碰乐*/
    SUBGAME_MAIN_XYPPL:"SubGame/SubGameScene/subGame_xyppl",

    FONT_ABCARD_26B:"HallLayer/Font/ABCard/abcard_num_26b",
    FONT_ABCARD_26O:"HallLayer/Font/ABCard/abcard_num_26o",
    FONT_BTNNUM_36B:"HallLayer/Font/Btn_num_36/btn_num_36_b",
    FONT_BTNNUM_36Y:"HallLayer/Font/Btn_num_36/btn_num_36_y",
    FONT_CHEST_46:"HallLayer/Font/Chest_Num/chest_num_46",
    FONT_LOGIN_81:"HallLayer/Font/login_num_81/login_num_81",
    FONT_MRLG_38:"HallLayer/Font/mrlg_num_38/mrlg_num_38",
    FONT_QRJLB_28:"HallLayer/Font/qrjlb_num_28/qrjlb_num_28",
    FONT_BTNNUM_52:"HallLayer/Font/sdlb_num_24/sdlb_btnnum_52",
    FONT_BTNNUM_24:"HallLayer/Font/sdlb_num_24/sdlb_btnnum_24",
    FONT_SMBZ_26:"HallLayer/Font/smbz/smbz_num_26",
    FONT_SMBZ_28b:"HallLayer/Font/smbz/smbz_num_28b",
    FONT_SMBZ_32:"HallLayer/Font/smbz/smbz_num_32",
    FONT_BONUS_23:"HallLayer/Font/main_bonus_num_23",
    FONT_BONUS_42:"HallLayer/Font/main_bonus_num_42",
    FONT_SMBZ_42:"HallLayer/Font/smbz_num_42",
    FONT_VIPGIFT_46:"HallLayer/Font/VIPgift_num_46",
    FONT_ZXLB_30:"HallLayer/Font/zxlb_num_30",
    FONT_ZZL_40W:"HallLayer/Font/zzl_num_40w",
    FONT_ZZL_46:"HallLayer/Font/zzl_num_46",
    FONT_ZZL_96:"HallLayer/Font/zzl_num_96",
    FONT_ACTIVITY_BTN_60:"HallLayer/Common/Acitvity_Btn_Num/activity_btn_num_60",
    FONT_ITEM_30:"HallLayer/Common/Item_num_30/item_num_30",
    FONT_BTN_NUM_34:"HallLayer/Common/monthlyCrd/btn_num_34_y",
    FONT_SHOP_NUM_42:"HallLayer/Common/Shop_num_42/shop_num_42",
    FONT_TICKET_NUM_39:"HallLayer/Common/Ticket/ticket_num_39",
    FNT_ZS_EXPORT:"HallLayer/Font/weekCard/fnt_zs-export",
    FONT_VIP_NUM_42:"Game/Font/BigWinner/main_vip_num_42",
    FONT_ZXLB_44:"Game/Font/Zxlb_num/zxlb_num_44",
    FONT_PBNUM_40:"Game/Font/pb_num_40_1",
    FONT_PBNUM_40_2:"Game/Font/pb_num_40_2",
    FONT_SL_EXPORT:"Game/Font/RevengeGift/fnt_sl-export",
    FONT_JB_EXPORT:"HallLayer/Font/threeDayGift/fnt_jb-export",
}

/**商品类型 */
export const GOOSDS_TYPE = cc.Enum({ 
    /**点券*/
    TICKETS  :1,
    /**金币*/
    GOLDS    :2,
    /**钻石*/
    DIAMONDS :3,
    /**红包*/
    PACKET :4,
    /**自定义*/
    CUSTOM :5,
})

/**商店类型 */
export const SHOP_TYPE = cc.Enum({ 
    /**普通*/
    COMMON  :1,
})

/**自定义类型 */
export const SHOP_CUSTOM = cc.Enum({ 
    /**普通*/
    GOLD  :515001, //金币
    PACKET : 515002, //红包
    GOLD_PACKET: 515003, //金币+红包
    TEXAS_COUPON: 515004  //德州入场券
})

export const EBackpack = cc.Enum({
    PROP : 2,
    BATTERY : 3,
    WING : 4,
    BIG_FIGHT_TITLE : 5,
    SHIELD : 12,
})

    /**
 * 待更新的玩家属性
 */
export const PLAYER_INFO_ITEM = cc.Enum({
    /**玩家金币数 */
    GOLD                : 200001,
    /**玩家钻石数 */
    DIAMOND             : 200002,
    /**点券数量 */
    TICKETS             : 200003,
    /**活跃值 */
    ACTIVEVALUE         : 200004,
    /**勋章数量 */
    MEDAL               : 200005,
    /**红包 */
    PACKET              : 200006,
    /**玩家经验 */
    EXPERIENCE          : 200007,
    /**玩家等级 */
    LEVEL               : 200008,
    /**玩家VIP经验 */
    VIP_EXPERIENCE      : 200009,
    /**玩家等级 */
    VIP_LEVEL           : 200010,
    /**兑换券 */
    EXCHANGE            : 200011,
    /**喇叭 */
    SPEAKER             : 200013,
    /**all卡 */
    ALLIN_CARD          : 200014,
    /**赐福令 */
    GODS_BLESS          : 200016,
    /**子弹 */
    BULLET              : 200017,
    /**可兑红包 */
    CAN_PACKET          : 200018,
    /**德州入场券 */
    TEXAS_COUPON        : 200019,
    /**PHP */
    GOLD_PHP            : 200601,
    /**锁定数量 */
    LOCK                : 201001,
    /**冰冻数量 */
    FROZEN              : 201002,
    /**召唤卡数量 */
    SUMMON              : 201003,
    /**光棱数量 */
    FRENZY              : 201004,
    /**话费50元 */
    PHONEHF_50          : 200801,
    /**话费20元 */
    PHONEHF_20          : 200802,
    /**话费10元 */
    PHONEHF_10          : 200803,
    /**话费100元 */
    PHONEHF_100         : 200804,
    /**京东卡50 */
    JDCARD_50           : 200901,
    /**京东卡10 */
    JDCARD_10           : 200902,
    /**京东卡100 */
    JDCARD_100          : 200903,
    /**普通核弹数量 */
    NORMOLBOMB          : 201005,
    /**稀有核弹数量 */
    SCARCEBOMB          : 201006,
    /**史诗核弹数量 */
    EPICBOMB            : 201007,
    /**传说核弹数量 */
    LEGENDBOMB          : 201008,
    /**地狱烈火 */
    HELL_FIRE           : 202101,
    /**吞吞鼠 */
    SWALLOW_MOUSE       : 202201,
    /**愤怒鸟 */
    ANGRY_BIRD          : 202202,
    /**田园犬 */
    PASTORAL_DOGS       : 202203,
    /**财神鼠 */
    RICH_MOUSE          : 202249, 
    /**机械堡垒 */
    WARRIOR_HEART       : 202302,
    /**审判之翼 */
    TRIAL_WING          : 203106,
    /**霸者之翼 */
    OPPRESSOR_WING      : 203108,
    /**荣耀之翼 */
    GLORY_WING          : 203109,
    /**火焰之翼 */
    FLAME_WING          : 203401,
    /**雷霆之翼 */
    THUNDER_WING        : 203402,
    /**冰霜之翼 */
    FROST_WING          : 203403,
    /**金球 */
    GOLDEN_BALL         : 207033,
    /**银球 */
    SILVER_BALL         : 207032,
    /**铜球 */
    COPPER_BALL         : 207031,
    /**转运珠 */
    TURN_BALL           : 207041,
    /**翻牌卡 */
    FLOP_CARD           : 207051,
    /**金手指 */
    GOLD_FINGER         : 207061,
    /**自动开炮 */
    AUTO_FIRE           : 250001,
    /**麻婆豆腐 */
    MAPO_TOUFU          : 207501,
    /**回锅肉 */
    COOKET_PORK         : 207502,
    /**蚂蚁上树 */
    ANT_UP_TREE         : 207503,
    /**宫保鸡丁 */
    KUNG_PAO_CHICKEN    : 207504,
    /**酸菜鱼 */
    ACID_FISH           : 207505,
    /**毛血旺 */
    BLOOD_DUCK          : 207506,
    /**四川火锅 */
    SICHUAN_HOTPOT      : 207507,
    /**鸭血粉丝 */
    DUCK_BLOOD_FANS     : 207511,
    /**叫花鸡 */
    CALL_CHICKEN        : 207512,
    /**荷叶粉蒸肉 */
    LOTUS_LEAF          : 207513,
    /**火腿蒸鲈鱼 */
    HAM_PERCH           : 207514,
    /**羊方藏鱼 */
    SHHEP_FISH          : 207515,
    /**松鼠桂鱼 */
    SQUIRREL            : 207516,
    /**霸王别姬 */
    FAREWELL            : 207517,
    /**白灼菜心 */
    BRAISD_HEART        : 207521,
    /**葱油鸡 */
    OIL_CHICKEN         : 207522,
    /**蒜香排骨 */
    SPARE_RIBS          : 207523,
    /**菠萝古老肉 */
    PINPLE_APPLE        : 207524,
    /**煎酿三宝 */
    DECOT_THREE_BAO     : 207525,
    /**一品海鲜粥 */
    SEAFOOD_PORRIGE     : 207526,
    /**冬瓜煲 */
    WHITE_GOURD         : 207527,
    /**魔法碎片 */
    MAGIC_PICE          : 208001,
    /**玫瑰 */          
    FLOWER              : 209001,
    /**鸡蛋 */          
    ROTTEN_EGG          : 209002,
    /**鞭炮 */
    FIRE_CRACKERS       : 209003,
    /**便便 */
    SHIT                : 209004,
    /**海贼王 */
    ONE_PIECE           : 210001,
    /**四皇 */
    FOUR_EMPERORS       : 210002,
    /**七武海 */
    QIWU_SEA            : 210003,
    /**猎杀者 */
    HUNTER              : 210004,
    /**赏金猎人 */
    BOUNTY_HUNTER       : 210005,
    /**礼包优惠券 */
    GIFT_DISCOUN        : 253001,
    /**护盾 */
    SHIELD              : 211001,
    /**兑换优惠凭证 */
    EXCHANGE_DISCOUN    : 213002,
})

/**礼包id配置 */
export const GIFT_ID = {
    /**特惠月卡 */
    MONTHLY_CARD        : 306001,
    /**特惠周卡 */
    WEEK_CARD           : 306002,
    /**钻石月卡 */
    DIA_MONTHLY_CARD    : 306003,
    /**金币月卡 */
    GOLD_MONTHLY_CARD   : 306004,
    /**6元首冲礼包 */
    FIRST_GIFT_6        : 301001,
    /**60元首冲礼包 */
    FIRST_GIFT_60       : 301002,
    /**198元首冲礼包 */
    FIRST_GIFT_198      : 301003,
    /**特惠礼包6 */
    SPECIAL_GIFT_6      : 302001,
    /**周特惠礼包 */
    SPECIAL_WEEk_GIFT   : 302101,
    /**月特惠礼包 */
    SPECIAL_MONTHLY_GIFT: 302201,
    /**vip特权礼包1 */
    VIP_PRIVILEGE_1     : 303001,
    /**vip特权礼包9 */
    VIP_PRIVILEGE_9     : 303009,
    /**圣诞礼包 */
    CHRISTMAS_GIFT      : 310001,
    /*元旦礼包 */
    NEW_YEAR_GIFT       : 310002,
    /**春节礼包 */
    SPRING_GIFT         : 310003,
    /**元宵礼包 */
    LANTERN_GIFT        : 310004,
    /**情人节礼包 */
    VALENT_GIFT         : 310005,
    /**核弹礼包 */
    BOMB_GIFT           : 311001,
    /**复仇礼包 */
    REVEBGE_GIFT        : 309007,
    /**德州复仇礼包 */
    DZ_REVEBGE_GIFT     : 312001,
    /**免费送礼包 */
    EVERY_DAY_BUY_0     : 314001,
    /**1元必买礼包 */
    EVERY_DAY_BUY_1     : 314002,
    /**3元必买礼包 */
    EVERY_DAY_BUY_3     : 314003,
    /**6元必买礼包 */
    EVERY_DAY_BUY_6     : 314004,
    /**98元必买礼包 */
    EVERY_DAY_BUY_98    : 314005,
    /**限时特惠礼包I */
    LIMIT_GIFT_1        : 315001,
    /**限时特惠礼包II */
    LIMIT_GIFT_2        : 315003,
    /**福卡专用礼包 */
    EXCLUSIVE_GIFT      : 315004,
    
}

/**用什么东西购买物品的映射 */
export const BUY_TYPE_MAPPING:{ [key:number] : { name:string , shopIdx:number} } = {
    200001 : { name : "gold" , shopIdx : 2},
    200002 : { name : "diamond" , shopIdx : 3},
    200003 : { name : "coupon" , shopIdx : 1},
    200006 : { name : "fuKa" , shopIdx : 4},
}

/**物品类型 */
export const ITEM_TYPE = {
    /**基础物品 */
    NORMAl_ITEM        : 1,
    /**技能道具 */
    SKILL_PROPS        : 2,
    /**炮台 */
    BATTERY            : 3,
    /**翅膀 */
    WING               : 4,
    /**材料 */
    MATERIAL           : 5,
    /**符文 */
    RUNES              : 6,
    /**抽奖券 */
    LUCK_DRAW          : 7,
    /**玩法道具 */
    PLAY_PROPS         : 8,
    /**魔法碎片 */
    MAGIC_FRAGMENT     : 9,
    /**自动开炮 */
    AURO_FIRING        : 51,
    /**神龙宝藏 */
    DRAGON_TREASURE    : 52,
}


/**任务类型 0-默认 1-通用 2-月卡 */
export const PrizeType = cc.Enum({
    /**默认 */
    DEFAOUT              :0, 
    /**通用 */
    COMMON               :1,
    /**月卡 */
    MONTH                :2,
    /**周卡 */
    WEEK                 :3,
})

/**美食界面类型 0-排行榜 1-宝库 2-订单 */
export const FoodType = cc.Enum({
    /**默认 */
    RANK                 :0, 
    /**包库 */
    HOUSE                :1,
    /**订单 */
    ORDER                :2,
})

/**类型 0-获取数据 1-读邮件 2-领取奖励 3-删除邮件 */
export const EmailGetType = cc.Enum({
    /**获取数据 */
    GET                  :0, 
    /**读邮件 */
    READ                 :1,
    /**领取奖励 */
    RECIVE               :2,
    /**删除邮件 */
    DEL                  :3,
    /**推送新邮件 */
    PUSH                 :4,
})

/**类型 0-未读 1-已读 2-已领取 3-已删除 */
export const EmailType = cc.Enum({
    /**未读 */
    UN_READ              :0, 
    /**已读 */
    READ                 :1,
    /**已领取 */
    RECIVE               :2,
    /**已删除 */
    DEL                  :3,
})

/**打开界面ID */
export const OPEN_UI_ID = {
    /**vip界面 */
    VIP_PRIVILEGE_UI       :101,
    /**每日签到 */
    DAILY_CHECK_IN_UI      :104,
    /**每日任务 */
    DAILY_TASK_UI          :105,
    /**救济金 */
    RELIEF_UI              :106,
    /**免费抽奖 */
    FREE_LUCK_DRAW_UI      :107,
    /**排行榜 */
    RANKING_UI             :108,
    /**大厅兑换界面 */
    EXCHANGE_UI            :109,
    /**航海日记 */
    NAUTICAL_DIARY_UI      :110,
    /**道具背包 */
    BACK_PACK_UI           :112,
    /**幸运碰碰乐 */       
    LUCK_TURNS_JOY_UI      :113,
    /**时来运转 */       
    TURN_BALL_UI           :114,
    /**翻牌有礼 */
    FLOP_POLITE_UI         :115,
    /**金手指 */
    GOLD_FINGER_UI         :116,
    /**核弹金榜 */
    NUCLEAR_BOMB           :117,
    /**金猪 */
    GOLD_PIG_UI            :118,
    /**周卡 */
    WEEK_CARD_UI           :119,
    /**商城 */
    SHOP_UI                :120,
    /**天命赐福界面 */
    GODS_BLESS_UI          :121,
    /**神秘宝藏 */
    TREASURE_FEVER_UI      :122,
    /**德州 */
    TEXAS                  :123,
    /**特惠礼包 */
    SPECIAL_GIFT           :125,
    /**vip转盘 */
    VIP_TURNTABLE_UI       :126,
    /**幸运转转乐 */
    VIP_TURN_UI            :127,
    /**聊天 */
    CHAT_UI                :128,
    /**特惠礼包 周*/
    SPECIAL_GIFT_WEEK      :129,
    /**特惠礼包 月*/
    SPECIAL_GIFT_MONTHY    :130,
    /**快三*/
    KUAI_SAN               :131,
    /**分享*/
    BIND_SHARE             :132,
    /**神龙宝藏 */
    DRAGON_TREASURE_UI     :204,
    /**神秘商店 */
    MYSTERIOUS_SHOP_UI     :102,
    /**新手成长计划 */
    NEW_GROW_UP_UI         :201,
    /**首冲豪礼 */     
    FIRST_GIFT_UI          :202,
    /**美食嘉年华 */       
    FOOD_205_UI            :205,
    /**美食嘉年华 */       
    FOOD_206_UI            :206,
    /**美食嘉年华 */       
    FOOD_207_UI            :207,
    /**美食嘉年华邀请好友 */       
    FOOD_208_UI            :208,
    /**登录有礼 */
    SIGNIN_GIFT_UI         :209,
    /**欢乐捕鱼 */
    HAPPY_FISH_UI          :210,
    /**七日福卡 */
    LUCK_DRAW_UI           :211,
    /**限时特惠礼包I */
    LIMIT_GIFT_1           :212,
    /**限时特惠礼包II */
    LIMIT_GIFT_2           :213,
    /**钻石福卡专用礼包 */
    FK_EXCLUSIVE_UI        :214,
    /**每日必买界面 */
    EVERY_DAY_BUY_UI       :215,
    /**邀请有礼 */
    INVITE_GIFT_UI         :216,
    /**节日礼包 */
    FESTIVAL_GIFT_UI       :217,
    /**三日恭迎礼 */
    THREE_DAY_GIFT_UI      :218,
    /**进入捕鱼游戏 */
    GO_GAME                :301,
    /**进入决战场捕鱼游戏 */
    GO_GOLD_GAME           :302,
    /**进入红包场捕鱼游戏 */
    GO_DIAMOND_GAME        :303,
    //-------------------下面为自己本地配置，需要用于配置打开界面，需策划配置
    /**公告 */
    NOTICE_UI              :1101,
    /**每日连购 */
    CONTINUIT_BUY_UI       :1104,
    /**vip礼包 */
    VIP_GIFT_UI            :1107,
    /**大厅翻牌有礼 */
    FLOP_CARD              :1108,
    /**更新提示 */
    UPDATE_TIPS            :1109,
    /**道具大放送 */
    PROP_GIVE_UI           :1110,
    /**神秘商店 */
    SECRET_SHOP_UI         :1111,
    /**每日补足 */
    GOLD_COMPLEMENT_UI     :1112,
    /**菲律宾支付界面 */
    PHP_PAYPLUS_UI         :1114,
    /**菲律宾支付界面 */
    PHP_PAYMAX_UI          :1115,
    /**菲律宾支付界面 */
    PHP_YINHEPAY_UI        :1117,
    /**绑定分享 */
    BIND_SHARE_UI          :1116,
}

export const FREE_FISH_COIN_RED = {
    /**签到 */
    DAILY_CHECK_IN      :1,
    /**任务 */
    DAILY_TASK          :2,
    /**救济金 */
    RELIEF              :4,
}

/**完成状态 0-未完成 1-已完成 2-已领取 3-已结束 */
export const TaskStateType = cc.Enum({
    /**未完成 */
    NONE                 :0, 
    /**已完成 */
    COMPLETE             :1,
    /**已领取 */
    RECEIVE              :2,
    /**已结束 */
    OVER                 :3,
})

/**支付类型 0-微信 1-支付宝 2-云闪付 3-google支付 */
export const PayMethod = cc.Enum({
    /**微信 */
    WX                 :0, 
    /**支付宝 */
    ZFB                :1,
    /**云闪付 */
    YSF                :2,
    /**google支付 */
    GOOGLE             :3,
    /**苹果支付 */
    IAP                :4,
    /**payPlus */
    PAYPLUS            :5,
    /**PayerMax */
    PAYERMAX           :6,
    /**银河支付 */
    YINHEPAY           :7,
    /**Gcash平台集合了所有第三方支付 */
    GCASH              :999,
})

/**buyType: 1-礼包 2-商城 3-神秘商店 4-神龙巨奖 5-金猪 */
export const BuyType = cc.Enum({
    /**礼包 */
    GITF                 :1, 
    /**商城 */
    SHOP                 :2,
    /**神秘商店 */
    MYSTERSHOP           :3,
    /**神龙巨奖 */
    DRAGON               :4,
    /**金猪 */
    PIG                  :5,
    /**航海日记 */
    NAUTICAL             :6,
    /**转盘 */
    TURN                 :7,
    /**神秘宝藏 */
    TREASURE_FEVER       :8,
})

export const TaskTargetType = cc.Enum({
    /**复合任务 */
    TOGETHER                    :0, 
    /**杀鱼获得金币 */
    GET_GOLD                    :1, 
    /**杀任意鱼 */
    KILL_ANYFISH                :2,
    /**限制炮倍杀任意鱼 */
    LIMIT_BETTERY_KILL_ANYFISH  :3,
    /**发射子弹数量 */
    SHOOT_BULLET                :4,
    /**使用道具 */
    USE_PROPS                   :5,
    /**击杀XX鱼 */
    KILL_XX_FISH                :6,
    /**击杀奖金鱼 */
    KILL_BONUS_FISH             :7,
    /**分享 */
    SHARE                       :8,
    /**幸运碰碰乐游戏 */
    LUCKY_TOUCH_GAMES           :9,
    /**幸运碰碰乐赚钱 */
    LUCKY_TOUCH_GAMES_GOLD      :10,
    /**时来运转游戏 */
    TRANSPORT_GAMES             :11,
    /**翻牌有礼游戏 */
    FLOP_GIFT_GAMES             :13,
    /**金手指游戏 */
    GOLD_FINGER                 :15,
    /**金手指游戏赚钱 */
    GOLD_FINGER_GOLD            :16,
    /**每日登陆 */
    EVERY_DAY_LOGIN             :17,
    /**转盘券转动 */
    TURNTABLE_COUPON            :18,
    /**购买礼包 */
    BUY_GIFT_BAG                :19,
    /**鸿福巨奖 */
    HONGFU_PRIZE                :20,
    /**神秘商店购买 */
    MYSTERIOUS_SHOP_BUY         :21,
    /**神秘商店刷新 */
    MYSTERIOUS_SHOP_REFRESH     :22,
    /**累计捕鱼时间 */
    ACCUMULATE_KILLFISH_TIME    :23,
    /**累计充值金额 */
    CAMULATIVE_RECHARGE         :24,
    /**捕获任意功能鱼 */
    KILL_SKILL_FISH             :26,
})

export const TypeId = cc.Enum({
    /**欢乐捕鱼 */
    happyFish        :5, 
    /**神秘商店 */
    SecretShop       :1,
    /**道具大放送 */
    PropGive         :4,
    /**神秘宝藏 */
    TreasureFever    :6,
    /**每日必买 */
    AcEveryDayBuyUI  :7,
    /**天命赐福 */
    Gods_Bless       :8,
    /**时来运转 */
    Turn_Ball        :9,
    /**幸运碰碰乐 */
    Luck_Turns_Joy   :10,
})

/**任务分类 1、欢乐捕鱼 2、累积开炮 3、道具消耗 4、充值福利*/
export const happyFishType = cc.Enum({
    /**1、欢乐捕鱼 */
    FISH                :1, 
    /**2、累积开炮 */
    PAO                 :2,
    /**3、道具消耗 */
    PRO                 :3,
    /**4、充值福利 */
    CHARGE              :4,
})

/**玩家头像 */
export const Head_Default_Ico = {
    "4001" : "grxx_head_pic00",
    "4002" : "grxx_head_pic01",
    "4003" : "grxx_head_pic02",
    "4004" : "grxx_head_pic03",
    "4005" : "grxx_head_pic04",
}

export const NEW_PLAYER_ROOM = 91;
/**毫秒 1小时  60 * 60 * 1000 */
export const LIMIT_ONLINE_TIME = 60 * 60 * 1000;

export const I18nResPath = [
    RES_PATH.ITEM_ICO_PATH + "icon_200011"
]

export const GiftType = {
    /**特惠礼包 */
    SPECIAL_GIFT : 2,
    /**vip特权礼包 */
    VIP_PRIVILEGE_GIFT : 3,
    /**每日连购 */
    CONTINUTIY_GIFT : 7,
    /**周特惠礼包 */
    SPECIAL_WEEK_GIFT : 16,
    /**月特惠礼包 */
    SPECIAL_MONTHY_GIFT : 17,
    /**月特惠礼包 */
    LUCK_GIFT : 9,
}

export const SqlUtil_Key = {
    VER : "sql_ver_key",
    EVA_ROOMID : "sql_evaroomId_key",
    /**玩家游戏时长 */
    GAME_TIEM : "sql_game_time_key",
    /**福卡兑换引导 */
    SQL_FK_EXCHANGE : "sql_fk_exhange_key",
    /**钻石福卡自动领取 */
    SQL_FK_AUTO_GET : "sql_fk_auto_get",
    /**钻石福卡抽福卡引导 */
    SQL_FK_LUCK_GUIDE : "sql_fk_luck_guide",
    /**引导数据 */
    SQL_GUIDE_STR : "sql_guide_str",
    /**音乐声音大小 */
    MUSIC_VOLUME_KEY : "music_volume_key",
    /**音效声音大小 */
    SOUND_VOLUME_KEY : "sound_volume_key",
    /**是否关闭音乐 */
    MUSIC_OPEN_KEY : "music_open_key",
    /**是否关闭音效 */
    SOUND_OPEN_KEY : "sound_open_key",
    /**模式选择 */
    FLB_MODLE : "flbmaxmodel",
    /**钱包选择 */
    WALLT_CHOOSE_IDX : "WalltChooseIdxPayMax",
    /**银行选择 */
    BANK_CHOOSE_IDX : "BankChooseIdxPayMax",
    /**钱包姓名 */
    FLB_WALLET_FULL_NAME : "flbWalletFullNamePayMax",
    /**钱包账号 */
    FLB_WALLET_ACOOUNT : "flbWalletAccountPayMax",
    /**银行姓名 */
    FLB_BANK_FULL_NAME : "flbBankFullNamePayMax",
    /**银行账号 */
    FLB_BANK_ACOOUNT : "flbBankAccountPayMax",
    /**银行手机号 */
    FLB_BANK_PHONEACOOUNT : "flbBankPhoneAccountPayMax",
    /**模式选择 */
    P_FLB_MODLE : "flbplusmodel",
    /**钱包选择 */
    P_WALLT_CHOOSE_IDX : "WalltChooseIdxPayPlus",
    /**银行选择 */
    P_BANK_CHOOSE_IDX : "BankChooseIdxPayPlus",
    /**钱包姓名 */
    P_FLB_WALLET_FULL_NAME : "flbWalletFullNamePayPlus",
    /**钱包账号 */
    P_FLB_WALLET_ACOOUNT : "flbWalletAccountPayPlus",
    /**银行姓名 */
    P_FLB_BANK_FULL_NAME : "flbBankFullNamePayPlus",
    /**银行账号 */
    P_FLB_BANK_ACOOUNT : "flbBankAccountPayPlus",
    /**模式选择 */
    R_FLB_MODLE : "flbRPaymodel",
    /**钱包选择 */
    R_WALLT_CHOOSE_IDX : "WalltChooseIdxRPay",
    /**银行选择 */
    R_BANK_CHOOSE_IDX : "BankChooseIdxRPay",
    /**钱包姓名 */
    R_FLB_WALLET_FULL_NAME : "flbWalletFullNameRPay",
    /**钱包账号 */
    R_FLB_WALLET_ACOOUNT : "flbWalletAccountRPay",
    /**银行姓名 */
    R_FLB_BANK_FULL_NAME : "flbBankFullNameRPay",
    /**银行账号 */
    R_FLB_BANK_ACOOUNT : "flbBankAccountRPay",
    GAME_PAYMENT_METHOD : "Game_PayMentMethod",
    GAME_LOGIN_TYPE : "Game_loginType",
    GAME_LOGIN_TOKEN : "Game_LoginToken",
    GAME_LOURIST_ACCOUNT : "Game_LouristAccount",
    GAME_WX_ACCOUNT : "Game_WxAccount",
    GAME_PHONE_ACCOUNT : "Game_PhoneAccount",
    GAME_PAYMENT_OPENID : "Game_PayMent_openid",
    /**新手期 */
    PROTECT_KEY: "protect_key",
    /**ui界面引导 */
    SQL_OPEN_UI_ID : "sql_open_ui_id",
    /**安卓自启动授权提示 */
    SQL_ANDROID_AUTO : "sql_android_auto",
    /**锁定 */
    GAME_LOCK_SELECT : "sql_lock_select",
}

export const SqlUtil_Guide_Key = {
    /**升炮倍引导 */
    SQL_UPGRADE_BATTERY : "up_battery_key",
    /**新用户显示绑定 */
    SQL_SHOW_BIND: "show_bind",
    /**引导决战场 */
    SQL_FK_NEW_ROOM: "guide_fk_room",
    /**保护期内新玩家退出房间弹出兑换进度 */
    SQL_NEW_OUTOPENEXPRO : "sql_new_outopenexpro",
    /**保护期内新玩家破产弹出兑换进度 */
    SQL_NEW_BRAOPENEXPRO : "sql_new_braopenexpro"
}

/**点券属性变化 类型*/
export const TICKETS_TYPE = cc.Enum({
    RECHARGE : 0,
    KUAISAN : 1
})

/**自定义聊天快捷语 */
export const QuickChat = [
    "QuickChat_Bounty",
    "QuickChat_Redpacke",
    "QuickChat_TexasHold",
    "QuickChat_FoodExchange",
    "QuickChat_NiceGame",
    "QuickChat_AddFriend",
    "QuickChat_Gongxi",
    "QuickChat_JueZhan",
    "QuickChat_YaoQing",
]

export const GameType = cc.Enum({
    /**捕鱼 */
    FISH       :2,
    /**德州扑克 */
    TEXAS       :3,
})

export const Region_Conf : {[key:string]:{
    symbol:string,
    rewardKey:string,
    payPlusGcashInfo:string,
    payMaxGcashInfo:string,
    yinHePayGcashInfo:string,
    payMaxInfo:string,
    payplusId:number,
    payMaxId:number,
    yinHePayId:number,
    cashSymbol:string,
    countryCode:string,
    itemId:number
}}= {
    "菲律宾" : {
        symbol:"₱|PHP",
        rewardKey:"rewardPHP",
        payPlusGcashInfo:"philiwallet,gcash",
        payMaxGcashInfo:"PHP,PH,A4",
        yinHePayGcashInfo:"gcash",
        payMaxInfo:"PHP",
        payplusId:OPEN_UI_ID.PHP_PAYPLUS_UI,
        payMaxId:OPEN_UI_ID.PHP_PAYMAX_UI,
        yinHePayId:OPEN_UI_ID.PHP_YINHEPAY_UI,
        cashSymbol:"PHP",
        itemId:PLAYER_INFO_ITEM.GOLD_PHP,
        countryCode:"+63",
    },
}

export const ROOM_ID = {
    /**熔岩巨龟 */
    LAVA_GIANT_TURTLE:11,
    /**章鱼魔王 */
    OCTOPUS_DEVIL:12,
    /**梦幻人鱼 */
    DREAM_MERMAID:13,
    /**幽冥白虎 */
    NETHERWORLD_WHITE_TIGER:14,
    /**玄武大帝 */
    XUANWU_EMPEROR:15,
    /**北冥鲲鹏 */
    BEIMING_KUNPENG:16,
    /**大乱斗 */
    BIG_FIGHT:21,
    /**新手引导 */
    NOVICE_FIELD:91,
    /**福卡大乱斗 */
    FK_BIG_FIGHT:22,
    /**普通场 */
    NORMAL:31,
    /**精英场 */
    ELITE:32,
    /**专家场 */
    EXPERT:33,
    /**大师场 */
    MASTER:34,
    /**富豪场 */
    REGAL_FIELD:35,
    /**大拉霸 */
    BIG_SLOTS:41,
    /**蓝钻大拉霸 */
    BLUE_DIAMOND_SLOTS:42,
    /**红钻大拉霸 */
    RED_DIAMOND_SLOTS:43,
    /**黑钻大拉霸 */
    BLACK_DIAMOND_SLOTS:44,
    /**百万大拉霸 */
    MILLIONS_OF_SLOTS:45,
    /**红包初级场 */
    FK_NEW_ROOM:51,
    /**红包高级场 */
    FK_MIDDLE_ROOM:52,
    /**红包富豪场 */
    FK_HIGHT_ROOM:53,
    /**赏金青铜场 */
    RED_BRONZE_ROOM:61,
    /**赏金白银场 */
    RED_SILVER_ROOM:62,
    /**赏金黄金场 */
    RED_GOLD_ROOM:63,
}
/**支付背景 */
export const PAY_BG = {
    /**大厅 */
    HALL:0,
    /**经典场大厅 */
    NORMAL_HALL:1,
    /**红包场大厅 */
    RED_HALL:2,
    /**决战场大厅 */
    RED_DROIYAN_HALL:3,
    /**德州大厅 */
    TEXAS_POKE_HALL:4,
    /**经典捕鱼游戏 */
    NORMAL_GAME:5,
    /**赏金场 */
    RED_GAME:6,
    /**红包场 */
    RED_DROIYAN_GAME:7,
    /**德州游戏 */
    TEXAS_POKE_GAME:8,
    /**快三 */
    KUAISANG:9,
    /**兑换界面 */
    EXCHANGE:10,
    /**赏金场 青铜场 */
    RED_GAME1:11,
    /**赏金场 白银场 */
    RED_GAME2:12,
    /**赏金场 黄金场*/
    RED_GAME3:13,
    /**红包场 初级场*/
    RED_DROIYAN_GAME1:14,
    /**红包场 高级场*/
    RED_DROIYAN_GAME2:15,
    /**红包场 富豪场*/
    RED_DROIYAN_GAME3:16,
     /** 火箭*/
     LUCK_ROCKET:17,
}



