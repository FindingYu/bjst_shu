export const GAME_MSG_TYPE = {
    /**游戏登录 */
    MSG_LOGIN_GAME: "login_game",
    /**使用锁定 */
    MSG_USER_LOCK : "user_lock",
    /**锁定结束 */
    MSG_USER_LOCK_END : "user_lock_over",
    /**玩家可进入房间变化 */
    MSG_ROOMID_CHANGE : "roomId_change",
    /**金币变化 */
    MSG_GOLDCOIN_CHANGE : "goldcoin_chage",
    /**红包变化 */
    MSG_RED_ENVELOPES_CHANGE : "red_envelopes_chage",
    /**使用光棱 */
    MSG_USER_FRENZY : "user_frenzy",
    /**光棱结束 */
    MSG_USER_FRENZY_END : "user_frenzy_over",
    /**切换前后台时间间隔事件 */
    EVENT_GROUND_INTERVAL_TIME: "ground_interval_time",
    /**切换到后台 */
    EVENT_PAUSE_GAME : "event_pause_game",
    /**切换到前台 */
    EVENT_RESTORE_GAME : "event_restore_game",
    /**点击屏幕隐藏 节点 */
    EVENT_CLICK_START : "event_click_start",
    /**商店获取数据/购买消息 */
    EVENT_SHOP_DATA : "event_shop_data",
    /**玩家退出游戏 */
    EVENT_QUIT_GAME_ROOM : "event_quit_game_room",
    /**玩家进入游戏 */
    EVENT_GOIN_GAME_ROOM : "event_goin_game_room",
    /**玩家属性变化 */
    EVENT_PROP_CHANGE : "event_prop_change",
    /**彩盘单次跳动 */
    EVENT_WHEEL_JUMP : "event_wheel_jump",
    /**任务数据改变 */
    EVENT_TASK_CHANGE : "event_task_change",
    /**成长任务数据改变 */
    EVENT_GROWTASK_CHANGE : "event_growtask_change",
    /**成长任务领取奖励 */
    EVENT_GROWTASK_REWARD : "event_growtask_reward",
    /**领取任务奖励 */
    EVENT_GET_TASK_PRIZE : "event_get_task_prize",
    /**玩家道具属性变化 */
    EVENT_WAREHOUSE_PROP_CHANGE : "event_warehouse_prop_change",
    /**网络状态发生变化 */
    EVENT_NETWORK_STATE_CHANGE : "event_netWork_state_change",
    /**切换地图 */
    EVENT_CHANGE_MAP : "event_change_map",
    /**翻牌卡数量变化 */
    EVENT_CHANGE_FLOPPOLITE : "event_change_floppolite",
    /**美食数据 */
    EVENT_ACTIVE_FOOD : "event_active_food",
    /**游戏中分享 */
    EVENT_USER_PLAYER_SHARE : "event_user_palyer_share",
    /**大厅免费 */
    EVENT_FREE_FISH_COIN : "event_free_fish_coin",
    /**玩家重新拉取数据 */
    EVENT_PLAYER_GET_DATA : "event_player_get_data",
    /**获取道具 */
    EVENT_USER_GET_ITEMLIST: "event_user_get_itemlist",
    /**道具数量变化 */
    EVENT_USER_ITEM_COUNT_CHANGE: "event_user_item_count_change",
    /**邮件数据变化 */
    EVENT_EMAIL_CHANGE: "event_email_change",
    /**欢乐数据变化 */
    EVENT_HAPPYFISH_CHANGE: "event_happyfish_change",
    /**欢乐捕鱼领取奖励 */
    EVENT_HAPPYFISH_PRIZE: "event_happyfish_prize",
    /**欢乐捕重置 */
    EVENT_HAPPYFISH_RESET: "event_happyfish_reset",
    /**打开商城购买 */
    EVENT_SHOP_BUY: "event_shop_buy",
    /**节日礼包数据变化 */
    EVENT_FESTIVAL_GIFT: "event_festival_gift",
    /**web上传手机图片 */
    EVENT_IMAGE_UPLOAD: "event_image_upload",
    /**鱼类型 */
    EVENT_BOSSFISH_TYPE: "event_bossfish_type",
    /**skill类型 */
    EVENT_SKILLFISH_TYPE: "event_skillfish_type",
    /**food */
    EVENT_FOOD_TYPE: "event_food_type",
    /**喇叭变化 */
    EVENT_SPEAKER_CHANGE: "event_speaker_change",
    /**玩家好友状态变化 */
    EVENT_PLAYER_STATE: "event_player_state",
    /**收到聊天信息 */
    EVENT_CHAT_INFO: "event_chat_info",
    /**聊天红点提示 */
    EVENT_CHAT_TIPS: "event_chat_tips",
    /**切换到好友聊天 */
    EVENT_SWITCH_CHAT_FRIEND: "event_switch_chat_friend",
    /**玩家关闭弹窗 */
    EVENT_POP_UI_CLOSE: "event_pop_ui_close",
    /**玩家修改头像 */
    EVENT_EDIT_HEAD: "event_edit_head",
    /**配置加载完成 */
    EVENT_LOADCONFG_FINISH: "event_loadconfg_finish"
}