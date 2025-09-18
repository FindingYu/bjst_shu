import BasePopup, { PopType } from "../Base/BasePopup";
import { BUNDLE_GAME, BUNDLE_HALL_LAYER, BUNDLE_HALL_POP, BUNDLE_SUB_GAME, FoodType, GameType, GiftType, GIFT_ID, GOOSDS_TYPE, MAX_ZINDEX, OPEN_UI_ID, PrizeType, RES_PATH, ROOM_ID, TypeId } from "../Data/GlobalDefine";
import { BundleMgr } from "./BundleManager";
import AudioManager from "./AudioManager";
import { AUDIO_RES_PATH } from "../Data/GlobalAudioDefine";
import PersistRootManager from "../PersistNode/PersistRootManager";
import { GAME_MSG_TYPE } from "../Config/MessageType";
import EventDispatcher from "./EventDispatcher";
import GlobalUserData from "../Data/GlobalUserData";
// import HallManager from "../Hall/HallManager";
// import { HallScene } from "../Hall/HallScene";
import { i18nMgr } from "../i18n/i18nMgr";
// import { EType } from "../Hall/HallLayer/ChatARank/Rank/GoldRank";
// import ItemExplainUI from "../Hall/CommonUI/ItemExplainUI";
import GlobalCsvData from "../Data/GlobalCsvDatafish";

/*** 弹窗管理器 */

/** 弹窗请求 */
export interface PopupRequest {
    /**弹窗时间 */
    time?:number,
    /**弹窗类型 */
    popType?:PopType,
    /** 缓存模式 */
    mode?: PopupCacheMode,
    /** 弹窗预制体bundle名字 */
    bundleName:string,
    /** 弹窗预制体名字 */
    name?: string;
    /** 弹窗预制体路径 */
    path:string,
    /** 弹窗选项内容数据 */
    options?: any,
    /** 是否优先展示 */
    priority?:boolean,
    /**isPopWin:是否是弹出窗，true点击空白处关闭，false点击空白处不关闭*/
    isPopWin?:boolean
}

/** 弹窗缓存列表 */
export interface Iqueue {
    /** 弹窗预制体名字 */
    name: string;
    /** 弹窗预制体数据 */
    options:any,
    /** 弹窗组件 */
    popup?: BasePopup,
    /** 弹窗节点 */
    node?: cc.Node,
    /**多个弹窗展示效果 */
    moreMode:PopupMoreMode,
}

/** 弹窗请求结果 */
export enum PopupShowResult {
    /** 展示成功（已关闭） */
    Done = 1,
    /** 展示失败（加载失败） */
    Fail = 2,
    /** 等待中（已加入等待队列） */
    Wait = 3,
    /** 直接展示（未找到弹窗组件） */
    Dirty = 4
}

/** 弹窗缓存模式 */
export enum PopupCacheMode {
    /** 一次性的（立即销毁节点，预制体资源随即释放） */
    Once = 1,
    /** 正常的（立即销毁节点，但是保留预制体资源） */
    Normal = 2,
    /** 频繁的（只关闭节点，且保留预制体资源） */
    Frequent = 3
}

/** 多个弹窗展示效果 */
export enum PopupMoreMode {
    /** 隐藏上一个弹窗 */
    HideLast = 1,
    /** 隐藏上一个弹窗背景 */
    HideLastBg = 2,
}

export default class PopupManager {
    _registerPopup:{[key:string]:PopupRequest} = {
        PlayerInfoUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FISH_INFO},
        FeedBackUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FEEDBACK_UI,mode:PopupCacheMode.Once},
        UnlockRoomTipUI:{bundleName:BUNDLE_GAME, path:RES_PATH.UNLOCKROOMTIP_UI,isPopWin:false},
        IMAGEBOOKUI:{bundleName:BUNDLE_GAME, path:RES_PATH.IMAGE_BOOK_UI,mode:PopupCacheMode.Once},
        GAME_RULE_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.GAME_RULE_UI},
        SHOPUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.SHOP_UI},
        FK_SHOP_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FK_SHOP_UI},
        TACTICALNUKEUI:{bundleName:BUNDLE_GAME, path:RES_PATH.TACTICALNUKEUI_UI},
        SETTINGUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.SETTING_UI,mode:PopupCacheMode.Once},
        SHOWPRIZEUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.SHOWPRIZE_UI,time:0,isPopWin:false},
        REWARDTASKUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.REWARD_TASK_UI,isPopWin:false},
        LUCKTURNSJOYUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.LUCKTURNSJOY_UI,mode:PopupCacheMode.Once,isPopWin:false},
        LUCKTURNSJOYGZUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.LUCKTURNSJOYGZ_UI,mode:PopupCacheMode.Once},
        MONTHLYCARDUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.MONTHLYCARD_UI},
        BACKPACKUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.BACKPACK_UI},
        LUCKDRAWUI:{bundleName:BUNDLE_HALL_LAYER, path:RES_PATH.LUCK_DRAW_UI,mode:PopupCacheMode.Once,isPopWin:false},
        LEVELGIFTUI:{bundleName:BUNDLE_GAME, path:RES_PATH.LEVEL_GIFT_UI,mode:PopupCacheMode.Once},
        ROOMMOREINFOUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.ROOM_MORE_INFO_UI},
        BOXUI:{bundleName:BUNDLE_HALL_LAYER, path:RES_PATH.BOX_UI,time:0,isPopWin:false},
        FIRSTGIFTUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FIRST_GIFT_UI},
        DAY_SPECIAL_GIFT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.DAY_SPECIAL_GIFT_UI},
        WEEK_SPECIAL_GIFT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.WEEK_SPECIAL_GIFT_UI},
        MONTHY_SPECIAL_GIFT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.MONTHY_SPECIAL_GIFT_UI},
        TURNBALLUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.TURN_BALL_UI,mode:PopupCacheMode.Once,isPopWin:false},
        FLOPPOLITEUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FLOP_POLITE_UI},
        REWARDDESCUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.REWARD_DESC_UI,mode:PopupCacheMode.Once},
        REWARDDECORDUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.REWARD_DECORD_UI,mode:PopupCacheMode.Once},
        BANKRUPTUI:{bundleName:BUNDLE_GAME, path:RES_PATH.BANK_RUPT_UI,mode:PopupCacheMode.Once},
        SIGN_IN_GIFT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.SIGN_IN_GIFT_UI,isPopWin:false},
        CONTINUITY_BUY_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.CONTINUITY_BUY_UI},
        DRAGON_TREASURE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.DRAGON_TREASURE_UI},
        GOLD_FINGER_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.GOLD_FINGER_UI,mode:PopupCacheMode.Once},
        GOLD_FINGER_RECORD_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.GOLD_FINGER_RECORD_UI,mode:PopupCacheMode.Once},
        RULE_DESCRIPTION_UI:{bundleName:BUNDLE_HALL_LAYER, path:RES_PATH.RULE_DESCRIPTION_UI,mode:PopupCacheMode.Once},
        TURNBALLGZUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.TURN_BALL_GZ_UI,mode:PopupCacheMode.Once},
        FUKA_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.FUKA_UI,isPopWin:false},
        FUKA_EXCHANGE_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.FUKA_EXCHANGE_UI},
        FUKA_EXCHANGE_PRO_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.FUKA_EXCHANGE_PRO_UI},
        VIP_BAG_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.VIP_BAG_UI},
        FUKA_GZ_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.FUKA_GZ_UI,mode:PopupCacheMode.Once},
        VIP_PRIVILEGE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.VIP_PRIVILEGE_UI},
        VIP_PRIVILEGEBOX_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.VIP_PRIVILEGEBOX_UI,mode:PopupCacheMode.Once},
        GOLD_FINGER_BOX_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.GOLD_FINGER_BOX_UI,mode:PopupCacheMode.Once,isPopWin:false},
        HONG_FU_GZ_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.HONG_FU_GZ_UI,mode:PopupCacheMode.Once},
        HONG_FU_RECORD_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.HONG_FU_RECORD_UI,mode:PopupCacheMode.Once},
        HONG_FU_REWARD_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.HONG_FU_REWARD_UI,mode:PopupCacheMode.Once,isPopWin:false},
        HONG_FU_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.HONG_FU_UI,time:0,mode:PopupCacheMode.Once,isPopWin:false},
        HONG_FU_OPEN_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.HONG_FU_OPEN_UI,time:0,isPopWin:false},
        Food_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.Food_UI},
        FREE_LUCK_DRAW_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.FREE_LUCK_DRAW_UI,isPopWin:false},
        EXCHANGE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.EXCHANGE_UI},
        SIGN_IN_DAY_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.SIGN_IN_DAY_UI},
        NOTICE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.NOTICE_UI},
        CALLFOOD_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.CALLFOOD_UI,mode:PopupCacheMode.Once},
        Email_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.Email_UI},
        FREE_FISH_COIN_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FREE_FISH_COIN_UI},
        EXCHANGE_RECORD_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.EXCHANGE_RECORD_UI,mode:PopupCacheMode.Once},
        VIP_TURNTABLE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.VIP_TURNTABLE_UI,isPopWin:false},
        ShowGrowthPlan_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.ShowGrowthPlan_UI},
        MarvellousActivitiesUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.MarvellousActivitiesUI},
        RANKING_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.RANKING_UI},
        ROOM_RANK_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.ROOM_RANK_UI},
        FREE_LOTTERY_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FREE_LOTTERY_UI,mode:PopupCacheMode.Once},
        SELECT_ROOM:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.SELECT_ROOM,mode:PopupCacheMode.Once},
        AGREEMENT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.AGREEMENT_UI,mode:PopupCacheMode.Once},
        BINDPHONE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.BINDPHONE_UI,mode:PopupCacheMode.Once},
        REALNAME_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.REALNAME_UI,mode:PopupCacheMode.Once,isPopWin:false},
        PAYMENT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.PAYMENT_UI,mode:PopupCacheMode.Once,isPopWin:false},
        BUY_FLOPPOLITE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.BUY_FLOPPOLITE_UI},
        NAUTICAL_DIARY_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.NAUTICAL_DIARY_UI},
        NAUTICAL_DIARY_BUY_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.NAUTICAL_DIARY_BUY_UI,mode:PopupCacheMode.Once},
        NAUTICAL_GIFT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.NAUTICAL_GIFT_UI,mode:PopupCacheMode.Once},
        NAUTICAL_RULE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.NAUTICAL_RULE_UI,mode:PopupCacheMode.Once},
        UPDATE_NOTICE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.UPDATE_NOTICE_UI,mode:PopupCacheMode.Once,isPopWin:false},
        PROP_GIVE_GZUI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.PROP_GIVE_GZUI,mode:PopupCacheMode.Once},
        WEEKCARD_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.WEEKCARD_UI,mode:PopupCacheMode.Once},
        GOLD_COMPLEMENT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.GOLD_COMPLEMENT_UI,isPopWin:false},
        ONLINE_GIFT_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.ONLINE_GIFT_UI,mode:PopupCacheMode.Once},
        FESTIVAL_GIFT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FESTIVAL_GIFT_UI},
        LUCKY_TURN_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.LUCKY_TURN_UI,isPopWin:false},
        BOMB_BANK_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.BOMB_BANK_UI},
        CHRISTMAS_GIFT:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.GIFT_CHRISTMAS_GIFT},
        NEW_YEAR_GIFT:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.GIFT_NEWYEAR_GIFT},
        SPRING_GIFT:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.SPRING_GIFT},
        LANTERN_GIFT:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.LANTERN_GIFT},
        BIG_FIGHT_RANKING_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.BIG_FIGHT_RANKING_UI},
        REVENGE_GIFT_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.REVENGE_GIFT_UI},
        PHONE_LOGIN_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.PHONE_LOGIN_UI,mode:PopupCacheMode.Once,isPopWin:false},
        GOOGLE_EVALUATE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.GOOGLE_EVALUATE_UI,mode:PopupCacheMode.Once},
        KS_BETRECORD_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.KS_BETRECORD_UI,mode:PopupCacheMode.Once},
        KS_OPENRECORD_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.KS_OPENRECORD_UI,mode:PopupCacheMode.Once},
        KS_WUFENBET_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.KS_WUFENBET_UI,mode:PopupCacheMode.Once},
        KS_INPUTBET_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.KS_INPUTBET_UI,time:0,mode:PopupCacheMode.Once,isPopWin:false},
        KS_WUFENKS_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.KS_WUFENKS_UI,mode:PopupCacheMode.Once},
        ROOM_BIG_TIPS_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.ROOM_BIG_TIPS_UI,time:0},
        CHAT_UI:{bundleName:BUNDLE_HALL_LAYER, path:RES_PATH.CHAT_UI,popType:PopType.left},
        APPLICATION_LIST_UI:{bundleName:BUNDLE_HALL_LAYER, path:RES_PATH.APPLICATION_LIST_UI,mode:PopupCacheMode.Once},
        DEL_TIPS_UI:{bundleName:BUNDLE_HALL_LAYER, path:RES_PATH.DEL_TIPS_UI,mode:PopupCacheMode.Once},
        INVITATIONF_UI:{bundleName:BUNDLE_HALL_LAYER, path:RES_PATH.INVITATIONF_UI},
        INVITATION_UI:{bundleName:BUNDLE_HALL_LAYER, path:RES_PATH.INVITATION_UI},
        GOLD_PIG_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.GOLD_PIG_UI,isPopWin:false},
        FEI_LV_BIN_PAYPLUS_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FEI_LV_BIN_PAYPLUS_UI,isPopWin:false},
        FEI_LV_BIN_PAYMAX_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FEI_LV_BIN_PAYMAX_UI,isPopWin:false},
        GOLD_RANK_INFO_UI:{bundleName:BUNDLE_HALL_LAYER, path:RES_PATH.GOLD_RANK_INFO_UI,popType:PopType.left},
        EARNINGS_RANK_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.EARNINGS_RANK_UI},
        EVERY_DAY_BUY_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.EVERY_DAY_BUY_UI},
        GODS_GET_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.GODS_GET_UI},
        GODS_REWARD_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.GODS_REWARD_UI},
        LIMIT_ONE_GIFT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.LIMIT_ONE_GIFT_UI},
        LIMIT_TWO_GIFT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.LIMIT_TWO_GIFT_UI},
        FK_ROOM_TIP_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FK_ROOM_TIP_UI,isPopWin:false},
        FK_LUCK_FK_GZ_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.FK_LUCK_FK_GZ_UI},
        FK_EXCLUSIVE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FK_EXCLUSIVE_UI},
        UNLOCKDIA_TIP_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.UNLOCKDIA_TIP_UI},
        EXCHANGE_PRO_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.EXCHANGE_PRO_UI},
        BIND_SHARE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.BIND_SHARE_UI,mode:PopupCacheMode.Once},
        SHARE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.SHARE_UI,mode:PopupCacheMode.Once},
        INVITE_GIFT_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.INVITE_GIFT_UI,mode:PopupCacheMode.Once},
        INVITE_RANK_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.INVITE_RANK_UI,mode:PopupCacheMode.Once},
        INVITE_RULE_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.INVITE_RULE_UI,mode:PopupCacheMode.Once},
        FEEDBACK_SEL_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.FEEDBACK_SEL_UI,mode:PopupCacheMode.Once},
        THREE_DAY_UI:{bundleName:BUNDLE_HALL_POP, path:RES_PATH.THREE_DAY_UI,mode:PopupCacheMode.Once,isPopWin:false},
        LUCK_ROCKET_UI:{bundleName:BUNDLE_SUB_GAME, path:RES_PATH.LUCK_ROCKET_UI},
        GAME_LOCK_SELECT:{bundleName:BUNDLE_GAME, path:RES_PATH.GAME_LOCK_SELECT,isPopWin:false},
        FISH_RANK_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.FISH_RANK_UI},
        RANK_RULE_UI:{bundleName:BUNDLE_GAME, path:RES_PATH.RANK_RULE_UI},
    }

    /** 预制体表 */
    public get prefabMap() { return this._prefabMap; }
    private _prefabMap: Map<string, cc.Prefab> = new Map<string, cc.Prefab>();

    /** 节点表 */
    public get nodeMap() { return this._nodeMap; }
    private _nodeMap: Map<string, cc.Node> = new Map<string, cc.Node>();

    /** 等待队列 */
    public get queue() { return this._waitQueue; }
    private _waitQueue: Iqueue[] = [];

    /** 当前展示队列 */
    public get showQueue() { return this._showQueue; }
    private _showQueue: Iqueue[] = [];

    /** 当前弹窗 */
    public get current() { return this._current; }
    private _current: Iqueue = null!;

    /** 当前弹窗注册 */
    public get registerPopup() { return this._registerPopup; }

    /** 锁定状态（已有候选弹窗） */
    private lockedForNext: boolean = false;

    /** 用于存放弹窗节点的容器节点（默认为 Canvas） */
    public container: cc.Node = null!;

    /** 连续展示弹窗的时间间隔（秒） */
    public interval: number = 0.1;

    /** 弹窗动态加载开始回调 */
    public loadStartCallback: Function = null!;

    /** 弹窗动态加载结束回调 */
    public loadFinishCallback: Function = null!;
    
    /**游戏item查看节点 */
    explain:cc.Node = null;

    static PopupManagerInstance:PopupManager = null
    static getInstance():PopupManager{
        if(!this.PopupManagerInstance){
            this.PopupManagerInstance = new PopupManager()
        }
        return this.PopupManagerInstance
    }

    constructor(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA,this.response,this);

        Object.values(this._registerPopup).forEach(element => {
            if(element.isPopWin == null){
                element.isPopWin = true;
            }
            if(!element.popType){
                element.popType = PopType.middle;
            }
            if(element.priority == null){
                element.priority = false;
            }
            if(!element.time){
                element.time = 0.3;
            }
            if(!element.mode){
                element.mode = PopupCacheMode.Normal;
            }
        });
    }

    response(eventName:string,data:any){
        if (eventName == GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA) {
            this._waitQueue.forEach(element => {
                if(!element.options){
                    element.options = {};
                }
                element.options.isDataVoid = true;
            });
        }
    }

    /**
     * 展示弹窗，如果当前已有弹窗在展示中则加入等待队列
     * @param name 弹窗名字（如：prefabs/MyPopup）
     * @param options 弹窗选项
     * @param isShow 加入等待队列还是立即显示
     * @param moreMode 多个弹窗展示效果
     * @example
     * const options = {
     *     title: 'hello',
     *     content: 'world'
     * }
     * PopupManager.show('prefabs/MyPopup', options);
     */
    public async show(name: string, options: any = null,isShow:boolean = true, moreMode:PopupMoreMode = PopupMoreMode.HideLast): Promise<PopupShowResult> {
        if(!this.registerPopup[name]) return;
        // 当前已有弹窗在展示中则加入等待队列
        if (this._current && !isShow) {//如果需要展示的界面是加入等待队列
            this.push(name, options,moreMode);
            return;
        }
        
        let showPop = this._current = { name,options,moreMode } as Iqueue;
        this._showQueue.push( showPop );

        // 先在缓存中获取
        let node:cc.Node = this.getNodeFromCache(name);
        // 缓存中没有，动态加载预制体资源
        if (!cc.isValid(node)) {
            // 建议在动态加载时添加加载提示并屏蔽用户点击，避免多次点击，如下：
            window["AssetsUtil"].showPublicUi("pre_loadMask");
            this.loadStartCallback && this.loadStartCallback();

            // 等待加载
            let prefab = await this.load(name);

            // 加载完成后隐藏加载提示，如下：
            window["AssetsUtil"].hidePublicUi("pre_loadMask");
            this.loadFinishCallback && this.loadFinishCallback();

            // 加载失败（一般是路径错误导致的）
            if (!cc.isValid(prefab)) {
                cc.warn('[PopupManager]', '弹窗加载失败', name);
                showPop = this._current = null!;
                return;
            }

            // 实例化节点
            node = cc.instantiate(prefab);
        }

        showPop.node = node

        // 切换场景时会清掉所有弹窗 ，异步加载出来的弹窗要清掉
        if(!this.getPopupByName(name)){
            this.recycle(showPop)
            return;
        }

        // 添加到场景中
        node.setParent(this.container || window["fish_public_ctr"].getUiParent());
        node.setPosition(0,0);
        // 获取继承自 BasePopup 的弹窗组件
        let popup = node.getComponent(BasePopup);
        if (popup) {
            showPop.popup = popup;

            this._current = showPop;
            
            // 设置完成回调
            popup.setFinishCallback(async () => {
                this.switchShowLastPop();
                this.lockedForNext = (this._waitQueue.length > 0);
                this.updateCurrent(name);
                EventDispatcher.notify(GAME_MSG_TYPE.EVENT_POP_UI_CLOSE,{popName:name});
                // 延迟
                await new Promise(res => {
                    cc.director.getScene().getComponentInChildren(cc.Canvas).scheduleOnce(res, 0);
                });
                if (options && options.callback) {
                    options.callback()
                }
                // 下一个弹窗
                this.next(name);
            });
            this.switchHideLastPop();
            popup.show(this.registerPopup[name],options);
            this.playAudio(name);
        } else {
            // 没有弹窗组件则直接打开节点
            cc.warn('[PopupManager]', `弹窗${name}没有继承BasePopup`);
            node.active = true;
        }
    }

    switchShowLastPop(){
         /**显示上一个显示的弹窗 */
        let popWIn = this.showQueue[this.showQueue.length - 2];
        if (popWIn && popWIn.popup && cc.isValid(popWIn.popup.node)) {
            if(cc.isValid(popWIn.popup.background)){
                popWIn.popup.background.active = true;
            }
           
           popWIn.popup.node.active = true;

           popWIn.popup.onAgainShow();
        }
    }

    switchHideLastPop(){
        let popWIn = this.showQueue[this.showQueue.length - 2];
        if (popWIn && popWIn.popup && cc.isValid(popWIn.popup.node)) {
            if(this._current.moreMode == PopupMoreMode.HideLastBg){
                if(cc.isValid(popWIn.popup.background)){
                    popWIn.popup.background.active = false;
                }
            }else{
                /**隐藏上一个显示的弹窗(避免多层叠加出现多个窗口) */
               popWIn.popup.node.active = false;
            }
            popWIn.popup.onAgainHide();
        }
   }

    /**
     * 隐藏当前弹窗
     */
    public hideCurrent() {
        if(this._current){
            if (this._current.popup) {
                this._current.popup.hide();
            } else if (this._current.node) {
                this.release(this._current.name);
                this._current = null;
            }
        }
    }

    /**
     * 从缓存中获取节点
     * @param name 弹窗路径
     */
    private getNodeFromCache(name: string): cc.Node {
        // 从节点表中获取
        if (this._nodeMap.has(name)) {
            const node = this._nodeMap.get(name);
            if (cc.isValid(node)) {
                return node;
            }
            this._nodeMap.delete(name);
        }
        // 从预制体表中获取
        if (this._prefabMap.has(name)) {
            const prefab = this._prefabMap.get(name);
            if (cc.isValid(prefab)) {
                return cc.instantiate(prefab);
            }
            this._prefabMap.delete(name);
        }
        // 无
        return null;
    }

    /**
     * 从显示的弹窗中获取节点
     * @param name 弹窗路径
     */
    getPopupByName(name:string): Iqueue {
        for (const queue of this._showQueue) {
            if(queue.name == name){
                return queue;
            }
        }
        return null;
    }

    /**
     * 从等待的弹窗中获取节点
     * @param name 弹窗路径
     */
    getWaitPopupByName(name:string): Iqueue {
        for (const queue of this._waitQueue) {
            if(queue.name == name){
                return queue;
            }
        }
        return null;
    }

    delPopupByName(name:string,isAll:boolean = false){
        for (let index = this._showQueue.length - 1; index >= 0; index--) {
            let element = this._showQueue[index];
            if(element.name == name || isAll){
                this._showQueue.splice(index,1);
                this.recycle(element);
                if(!isAll){
                    break
                }
            }
        }
    }

    /**
     * 展示等待队列中的下一个弹窗
     */
    private next(lastPopName:string): void {
        if (this._current && (this._current.name == "BOXUI" || this._current.name == "SHOWPRIZEUI")){
            return;
        }

        if (this._waitQueue.length === 0) {
            return;
        }

        if(!this.checkUnlockRoomTip()){
            return;
        }

        let find:boolean = true;
        let request:Iqueue = this.findBoxOrPrize();
        if(!request){
            find = false;
            if(lastPopName == "BOXUI" || lastPopName == "SHOWPRIZEUI"){
                return;
            }
        }

        !request && (request = this._waitQueue.shift());

        this.lockedForNext = false;
        if(find){
            this.show(request.name, request.options ,true,request.moreMode);
        }else{
            this.show(request.name, request.options ,false,request.moreMode);
        }
    }

    /**
     * 多个弹窗同时显示时更新当前弹窗
     * @param name 弹窗路径
     */
     private updateCurrent(name:string) {
        this.delPopupByName(name);
        this._current = this._showQueue[this._showQueue.length - 1];
    }

    /**
     * 添加一个弹窗请求到等待队列中，如果当前没有展示中的弹窗则直接展示该弹窗。
     * @param name 弹窗预制体相对路径（如：prefabs/MyPopup）
     * @param options 弹窗选项
     * @param mode 缓存模式
     * @param priority 是否优先展示
     */
    public push(name: string, options: any = null, moreMode:PopupMoreMode = PopupMoreMode.HideLast): void {
        // 直接展示
        if (!this._current && !this.lockedForNext) {
            this.show(name,options);
            return;
        }
        // 加入队列
        if (this.registerPopup[name].priority) {
            this._waitQueue.unshift({ name,options,moreMode:moreMode});
        } else {
            this._waitQueue.push({ name,options,moreMode:moreMode});
        }

        this.updateUnlockRoomTip();
    }

    /**
     * 回收弹窗
     * @param name 弹窗路径
     * @param node 弹窗节点
     * @param mode 缓存模式
     */
    private recycle(popWindow:Iqueue): void {
        if(!popWindow){
            return;
        }
        switch (this.registerPopup[popWindow.name].mode) {
            case PopupCacheMode.Once:
                if(cc.isValid(popWindow.node)){
                    popWindow.node?.destroy();
                }
                
                if (this._nodeMap.has(popWindow.name)) {
                    this._nodeMap.delete(popWindow.name);
                }
                this.release(popWindow.name);
                break;
            case PopupCacheMode.Normal:
                if(cc.isValid(popWindow.node)){
                    popWindow.node?.destroy();
                }
                if (this._nodeMap.has(popWindow.name)) {
                    this._nodeMap.delete(popWindow.name);
                }
                break;
            case PopupCacheMode.Frequent:
                if(cc.isValid(popWindow.node)){
                    popWindow.node?.removeFromParent();
                }
                if (!this._nodeMap.has(popWindow.name)) {
                    this._nodeMap.set(popWindow.name, popWindow.node);
                }
                break;
        }
    }

    /**
     * 加载并缓存弹窗预制体资源
     * @param name 弹窗路径
     */
    public load(name: string): Promise<cc.Prefab> {
        return new Promise(res => {
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", this.registerPopup[name].path, function(prefab: cc.Prefab){
                this._prefabMap.set(name, prefab);  // 缓存预制体
                res(prefab);
            }.bind(this));
        });
    }

    /**
     * 尝试释放弹窗资源（注意：弹窗内部动态加载的资源请自行释放）
     * @param name 弹窗路径
     */
    public release(name: string): void {
        // 移除节点
        let node = this._nodeMap.get(name);
        if (node) {
            this._nodeMap.delete(name);
            if (cc.isValid(node)) {
                node.destroy();
            }
        }
        // 移除预制体
        let prefab = this._prefabMap.get(name);
        if (prefab) {
            this._prefabMap.delete(name);
        }
    }
    /**切换游戏场景时调用 */
    clear(){
        // console.log("++++++++PopupManager 清理++++++++")
        this.delPopupByName(null,true);
        this._showQueue.length = 0
        this._waitQueue.length = 0;
        this._current = null;
        this._nodeMap.forEach((value:cc.Node)=>{
            if(value){
                value.destroy();
            }
        })
        this._nodeMap.clear();
    }
//-------------------------------------------------------------------   
    /* 当前有显示的弹窗要显示的弹窗关闭在弹出 */
    checkUnlockRoomTip(){
        if(this.showQueue.length > 0){
            if(this._waitQueue.length > 1){
                if(this._waitQueue[0].name == "UnlockRoomTipUI"){
                    this.updateUnlockRoomTip();
                }
                return true;
            }else{
                if(this._waitQueue[0].name == "UnlockRoomTipUI"){
                    return false;
                }
                return true;
            }
        }
        if(this._waitQueue.length > 1 && this._waitQueue[0].name == "UnlockRoomTipUI"){
            this.updateUnlockRoomTip();
        }
        return true;
    }

    /**前往房间要所有弹窗关完才弹出 */
    updateUnlockRoomTip(){
        let item = null;
        for (let index = this._waitQueue.length - 1; index >= 0; index--) {
            const popItem = this._waitQueue[index];
            if(popItem.name == "UnlockRoomTipUI"){
                if(item == null){
                    item = this._waitQueue.splice(index,1);
                }else{
                    this._waitQueue.splice(index,1);
                }
            }
        }

        if(item){
            this._waitQueue.push(item[0]);
        }
    }

    /**奖励和宝箱优先弹出 */
    findBoxOrPrize(){
        let item = null;
        for (let index = 0; index < this._waitQueue.length; index++) {
            const popItem = this._waitQueue[index];
            if(popItem.name == "BOXUI" || popItem.name == "SHOWPRIZEUI"){
                item = this._waitQueue.splice(index,1)[0];
                break;
            }
        }
        
        return item;
    }


    timeTemp = 0
    /**
     * 多少秒内不能重复点击按钮
     * @param time 间隔时间默认200毫秒
     * @returns 
     */
    checkInterval(isPlayAudio:boolean = true,time:number = 200){
        isPlayAudio && AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.ui_click,true);
        let curTime = new Date().getTime();
        if (curTime - this.timeTemp >= time){
            this.timeTemp = curTime;
            return true;
        }

        return false;
    }

    playAudio(name:string){
        if(name == "SHOPUI" || name == "FK_SHOP_UI"){
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_shop_open,true);
        }else{
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_tongyongjiemian_push,true);
        }
    }

    checkPopByName(name:string){
        return this.getPopupByName(name) || this.getWaitPopupByName(name);
    }

    /**
     * 玩家信息界面
     * @param {playerId:number} 玩家id
     */
    showPlayerInfoUI(options:{playerId:number}){
        // this.show("PlayerInfoUI",options,true,PopupMoreMode.HideLastBg)
    }

    /** 反馈界面*/
    showFeedBackUI(){
        this.show("FeedBackUI");
    }

    showUnlockRoomTipUI(options:any){
        this.show("UnlockRoomTipUI",options,false)
    }
    /**图鉴 */
    showImageBookUI(){
        this.show("IMAGEBOOKUI")
    }

    /**商城 */
    showShopUI(options:any,isShow:boolean = true){
        if(!this.checkPopByName("SHOPUI")){
            this.show("SHOPUI",options,isShow,PopupMoreMode.HideLastBg)
        }
    }

     /**福卡商城 */
     showFKShopUI(){
        if(!this.checkPopByName("FK_SHOP_UI")){
            this.show("FK_SHOP_UI",null,true,PopupMoreMode.HideLastBg);
        }
    }

    /**设置界面 */
    showSettingUI(){
        this.show("SETTINGUI")
    }
    
    /**核弹（使用 购买） */
    showTacticalNukeUI(options:any){
        this.show("TACTICALNUKEUI",options)
    }

    /**道具领取 */
    showPrizeUI(reward:any,prizeType:any = PrizeType.COMMON,callback:Function = null,moreMode:PopupMoreMode = PopupMoreMode.HideLast,isDataVoid:boolean = false){
        if(this.current && (this.current.name == "SHOWPRIZEUI" || this.current.name == "BOXUI")){
            if (reward.vip){
                if(reward.reward.length > 0){
                    this.show("SHOWPRIZEUI",{reward: reward.reward,vip:reward.vip,prizeType:prizeType,callback: callback,isDataVoid:isDataVoid},false,moreMode)
                }
            }else{
                if(reward.length > 0){
                    this.show("SHOWPRIZEUI",{reward: reward,prizeType:prizeType,callback: callback,isDataVoid:isDataVoid},false,moreMode)
                }
            }
        }else{
            if (reward.vip){
                if(reward.reward.length > 0){
                    this.show("SHOWPRIZEUI",{reward: reward.reward,vip:reward.vip,prizeType:prizeType,callback: callback,isDataVoid:isDataVoid},true,moreMode)
                }
            }else{
                if(reward.length > 0){
                    this.show("SHOWPRIZEUI",{reward: reward,prizeType:prizeType,callback: callback,isDataVoid:isDataVoid},true,moreMode)
                }
            }
        }
    }

    /**任务奖励 */
    showRewardTaskUI(isShow:boolean = true,options:any = null){
        this.show("REWARDTASKUI",options,isShow)
    }
    /**幸运碰碰乐 */
    showLuckTurnsJoyUI(options:any,isShow:boolean = true){
        if(!this.checkPopByName("LUCKTURNSJOYUI")){
            this.show("LUCKTURNSJOYUI",options,isShow);
        }
    }
    /**月卡 */
    showMonthlyCardUI(options:any = null){
        this.show("MONTHLYCARDUI",options)
    }
    /**仓库 */
    showBackpackUI(options:number = 2){
        return;
        // this.show("BACKPACKUI",options)
    }
    /**
     * 抽奖界面
     * @param options 
     */
    showLuckDrawUI(options:any){
        this.show("LUCKDRAWUI",options)
    }

    /**
     * 等级礼包领取界面
     * @param options 
     */
    showLevelGiftUI(){
        this.show("LEVELGIFTUI")
    }

    /**
     * 房间更多
     */
    showRoomMoreInfoUI(options:any){
        this.show("ROOMMOREINFOUI",options)
    }
    
    /**
     * 
     * @param useBoxData 宝箱数据
     * @param immediately 是否直接领取
     */
    showBoxUI(options:any){
        if(this.current && (this.current.name == "SHOWPRIZEUI" || this.current.name == "BOXUI")){
            this.show("BOXUI",options,false)
        }else{
            this.show("BOXUI",options,true)
        }
    }
    /**首冲豪礼 */
     showFirstGiftUI(isShow:boolean = true,options:any = null){
        if(!this.checkPopByName("FIRSTGIFTUI")){
            this.show("FIRSTGIFTUI",options,isShow,PopupMoreMode.HideLastBg);
        }
    }
    /**特惠礼包 */
    showSpecialGiftUI(options:any,isShow:boolean = true){
        // if(options?.type == GiftType.SPECIAL_WEEK_GIFT){
        //     if(!this.checkPopByName("WEEK_SPECIAL_GIFT_UI")){
        //         this.show("WEEK_SPECIAL_GIFT_UI",options,isShow,PopupMoreMode.HideLastBg);
        //     }
        // }else if(options?.type == GiftType.SPECIAL_MONTHY_GIFT){
        //     if(!this.checkPopByName("MONTHY_SPECIAL_GIFT_UI")){
        //         this.show("MONTHY_SPECIAL_GIFT_UI",options,isShow,PopupMoreMode.HideLastBg);
        //     }
        // }else{
            
        // }

        if(!this.checkPopByName("DAY_SPECIAL_GIFT_UI")){
            this.show("DAY_SPECIAL_GIFT_UI",options,isShow,PopupMoreMode.HideLastBg);
        }
    }

    /**时来运转 */
    showTurnBallUI(isShow:boolean = true,options:any = null){
        if(!this.checkPopByName("TURNBALLUI")){
            this.show("TURNBALLUI",options,isShow);
        }
    }
    /**时来运转规则 */
    showTurnBallGZUI(){
        this.show("TURNBALLGZUI",null,true,PopupMoreMode.HideLastBg)
    }
    /**翻牌有礼 */
    showFlopPoliteUIUI(){
        this.show("FLOPPOLITEUI")
    }
    /**翻牌有礼奖励说明 */
    showRewadDescUI(options:any){
        this.show("REWARDDESCUI",options,true,PopupMoreMode.HideLastBg)
    }
    /**翻牌有礼中奖记录 */
    showRewardRecordUI(options:any){
        this.show("REWARDDECORDUI",options,true,PopupMoreMode.HideLastBg)
    }
    /**破产发财金 */
    showBankRupt(options:any){
        this.show("BANKRUPTUI",options)
    }
    /** 登录有礼 */
    showSignInGiftUI(isShow:boolean = true,options:any = null){
        this.show("SIGN_IN_GIFT_UI",options,isShow)
    }
    /** 每日连购 */
    showContinuityBuyUI(options:any,isShow:boolean = true){
        if(!this.checkPopByName("CONTINUITY_BUY_UI")){
            this.show("CONTINUITY_BUY_UI",options,isShow,PopupMoreMode.HideLastBg);
        }
    }
    /** 神龙宝藏 */
    showDragonTreasureUI(){
        this.show("DRAGON_TREASURE_UI")
    }
    /** 金手指 */
    showGoldFingerUI(){
        this.show("GOLD_FINGER_UI")
    }
    /** 金手指排行*/
    showGoldFingerRecordUI(options:any){
        this.show("GOLD_FINGER_RECORD_UI",options)
    }
    /**规则说明*/
    showRuleDescriptionUI(id:number,url?:string,isGuide?:boolean){
        this.show("RULE_DESCRIPTION_UI",{id:id,url:url,isGuide:isGuide},true,PopupMoreMode.HideLastBg)
    }
    /**福卡界面*/
    showFuKaUI(){
        this.show("FUKA_UI")
    }
    /**福卡兑换界面*/
    showFuKaExchangeUI(options:any){
        this.show("FUKA_EXCHANGE_UI",options)
    }
    /**福卡进度界面*/
    showFuKaExchangeProUI(options:any){
        this.show("FUKA_EXCHANGE_PRO_UI",options,true,PopupMoreMode.HideLastBg)
    }  
    /**vip礼包 */ 
    showVipBagUI(isShow:boolean = true,options:any = null){
        this.show("VIP_BAG_UI",options,isShow)
    }
    /**福卡规则说明 */ 
    showFuKaGZUI(options:any){
        this.show("FUKA_GZ_UI",options,true,PopupMoreMode.HideLastBg)
    }
    /**vip特权界面 */
    showVipPrivilegeUI(options?:any){
        if(!this.checkPopByName("VIP_PRIVILEGE_UI")){
            this.show("VIP_PRIVILEGE_UI",options)
        }
    }
    /**vip特权宝箱界面 */
    showVipPrivilegeBoxUI(options:any){
        this.show("VIP_PRIVILEGEBOX_UI",options,true,PopupMoreMode.HideLastBg)
    }
    /**金手指宝箱界面 */ 
    showGoldFingerBoxUI(options:any){
        this.show("GOLD_FINGER_BOX_UI",options,true,PopupMoreMode.HideLastBg)
    }

    /**鸿福巨奖规则界面 */ 
    showHongFuGZUI(){
        this.show("HONG_FU_GZ_UI",null,true,PopupMoreMode.HideLastBg)
    }
    /**鸿福巨奖中奖记录界面 */ 
    showHongFuRecordUI(){
        this.show("HONG_FU_RECORD_UI",null,true,PopupMoreMode.HideLastBg)
    }
    /**鸿福巨奖中奖动画界面 */ 
    showHongFuRewardUI(options:any){
        this.show("HONG_FU_REWARD_UI",options,true,PopupMoreMode.HideLastBg)
    }
    /**鸿福巨奖游戏界面 */ 
    showHongFuUI(options:any){
        this.show("HONG_FU_UI",options,true,PopupMoreMode.HideLastBg)
    }
    /**鸿福巨奖游戏打开界面 */ 
    showHongFuOpenUI(options:any){
        this.show("HONG_FU_OPEN_UI",options,true,PopupMoreMode.HideLastBg)
    }
    /**美食嘉年华 */
    showFoodUI(options:any){
        if(!this.checkPopByName("Food_UI")){
            this.show("Food_UI",options)
        }
    }
    /**免费抽奖界面 */ 
    showFreeLuckDrawUI(){
        this.show("FREE_LUCK_DRAW_UI",null,true,PopupMoreMode.HideLast)
    }
    /**兑换界面 */ 
    showExchangeUI(options){
        this.show("EXCHANGE_UI",options,true,PopupMoreMode.HideLast)
    }
    /**七日签到 */ 
    showSignInDayUI(isShow:boolean = true,options:any = null){
        this.show("SIGN_IN_DAY_UI",null,isShow,PopupMoreMode.HideLast)
    }
    /**大厅公告 */ 
    showNoticeUI(options){
        this.show("NOTICE_UI",options,true,PopupMoreMode.HideLastBg)
    }
    /**请求美食 */
    callFoodUI(options:any){
        this.show("CALLFOOD_UI",options)
    }
    /**显示邮件 */
    showEmailUI(){
        this.show("Email_UI")
    }
    /**免费鱼币 */ 
    showFreeFishCoin(){
        this.show("FREE_FISH_COIN_UI",null,true,PopupMoreMode.HideLastBg)
    }
    /**兑换记录 */ 
    showExchangeRecordUI(){
        this.show("EXCHANGE_RECORD_UI",null,true,PopupMoreMode.HideLast)
    }
    /**vip转盘 */ 
    showVipTurntableUI(isShow:boolean = true,options:any = null){
        this.show("VIP_TURNTABLE_UI",options,isShow,PopupMoreMode.HideLast)
    }
    /**新手成长计划 */
    showGrowthPlanUI(isShow:boolean = true,options:any = null){
        if(!this.checkPopByName("ShowGrowthPlan_UI")){
            this.show("ShowGrowthPlan_UI",options,isShow,PopupMoreMode.HideLastBg);
        }
    }
    /**精彩活动 */
    showMarvellousActivitiesUI(options:any = null){
        if(!this.checkPopByName("MarvellousActivitiesUI")){
            this.show("MarvellousActivitiesUI",options)
        }
    }
    /**排行榜 */
    showRankingUI(){
        this.show("RANKING_UI")
    }
    /**房间排行榜 */
    showRoomRankUI(options){
        this.show("ROOM_RANK_UI",options)
    }
    /**海贼达人榜 */
    showBigFightRankingUI(){
        this.show("BIG_FIGHT_RANKING_UI")
    }
    /**我要福卡 */
    showFreeLotteryUI(options){
        if(!this.checkPopByName("FREE_LOTTERY_UI")){
            this.show("FREE_LOTTERY_UI",options,true,PopupMoreMode.HideLastBg);
        }
    }
    /**手动选座 */
    showSelectRoomUI(roomId:number){
        this.show("SELECT_ROOM",{roomId:roomId})
    }
    /**用户协议 */
    showAgreementUI(){
        this.show("AGREEMENT_UI")
    }
    /**绑定手机 */
    showBindPhoneUI(){
        this.show("BINDPHONE_UI",null,true,PopupMoreMode.HideLastBg)
    }
    /**实名认证 */
    showRealNameUI(){
        for (let index = this._waitQueue.length - 1; index >= 0; index--) {
            const popItem = this._waitQueue[index];
            if(popItem.name == "REALNAME_UI"){
                return;
            }
        }
        for (let index = this._showQueue.length - 1; index >= 0; index--) {
            const popItem = this._showQueue[index];
            if(popItem.name == "REALNAME_UI"){
                return;
            }
        }
        this.show("REALNAME_UI")
    }
    /**支付 */
    showPaymentUI(buyInfo:any,desc:string = "",goodInfo:any = ""){
        this.show("PAYMENT_UI",{buyInfo:buyInfo,desc:desc,goodInfo:goodInfo},true,PopupMoreMode.HideLastBg);
    }

    /**大厅翻牌有礼 */
    showBuyFlopPoliteUI(){
        this.show("BUY_FLOPPOLITE_UI");
    }

    /**航海日记 */
    showNauticalDiaryUI(options?:{isShowGIftBox:boolean}){
        this.show("NAUTICAL_DIARY_UI",options);
    }

    /**航海等级购买 */
    showNauticalLevelBuyUI(){
        this.show("NAUTICAL_DIARY_BUY_UI");
    }

    /**航海日记礼包 */
    showNauticalGiftUI(selectIdx:number = 2){
        this.show("NAUTICAL_GIFT_UI",{selectIdx:selectIdx});
    }
    
    /**航海日记规则 */
    showNauticelRuleUI(){
        this.show("NAUTICAL_RULE_UI",null,true,PopupMoreMode.HideLastBg);
    }

    /**更新公告 */
    showUpdateNoticeUI(){
        this.show("UPDATE_NOTICE_UI");
    }

    /**道具大放送预览 */
    showPropGiveGZUI(){
        this.show("PROP_GIVE_GZUI");
    }
    
    /**周卡 */
    showWeekCardUI(options:any = null,isShow:boolean = true){
        if(!this.checkPopByName("WEEKCARD_UI")){
            this.show("WEEKCARD_UI",options,isShow,PopupMoreMode.HideLastBg);
        }
    }

    /**vip每日补足 */
    showGoldComplementUI(options:any = null){
        this.show("GOLD_COMPLEMENT_UI",options)
    }
    
    /**在线礼包 */
    showOnlineGiftUI(options:{seconds:number,curId:number}){
        this.show("ONLINE_GIFT_UI",options)
    }

    /**节日礼包 */
    showFestivalGiftUI(isShow:boolean = true,options:any = null){
        if(!this.checkPopByName("FESTIVAL_GIFT_UI")){
            this.show("FESTIVAL_GIFT_UI",options,isShow);
        }
    }

    /**幸运转转乐 */
    showLuckyTurnUI(options?:any,isShow:boolean = true){
        if(!this.checkPopByName("LUCKY_TURN_UI")){
            this.show("LUCKY_TURN_UI",options,isShow)
        }
    }

    /**核弹金榜 */
    showBombRankUI(options?:any){
        if(!this.checkPopByName("BOMB_BANK_UI")){
            this.show("BOMB_BANK_UI",options)
        }
    }

    /**复仇礼包 */
    showRevengeGiftUI(options:any){
        if(!this.checkPopByName("REVENGE_GIFT_UI")){
            this.show("REVENGE_GIFT_UI",options)
        }
    }
    
    /**手机登录 */
    showPhoneLoginUI(){
        this.show("PHONE_LOGIN_UI")
    }

    /**谷歌评价 */
    showGoogleEvaluateUI(){
        this.show("GOOGLE_EVALUATE_UI")
    }

    /**投注记录 */
    showBetRecordUI(){
        this.show("KS_BETRECORD_UI",null,true,PopupMoreMode.HideLastBg);
    }
    /**开奖记录 */
    showOpenRecordUI(){
        this.show("KS_OPENRECORD_UI",null,true,PopupMoreMode.HideLastBg);
    }
    /**下注界面 */
    showWuFenBetUI(options:any){
        this.show("KS_WUFENBET_UI",options)
    }
    /**自定义下注界面 */
    showWuFenInputBetUI(options:any){
        this.show("KS_INPUTBET_UI",options,true,PopupMoreMode.HideLastBg);
    }
    /**快三游戏界面 */
    showWuFenKSUI(){
        if(!this.checkPopByName("KS_WUFENKS_UI")){
            this.show("KS_WUFENKS_UI")
        }
    }

    /**大乱斗介绍 */
    showRoomBigTips(options:any){
        this.show("ROOM_BIG_TIPS_UI",options)
    }

    /**聊天 */
    showChat(options:any){
        this.show("CHAT_UI",options)
    }

    /**大厅玩家排名
     * {type:EType.Global,subType:2}
     */
    showRankInfo(options:any,moreMode = PopupMoreMode.HideLast){
        this.show("GOLD_RANK_INFO_UI",options,true,moreMode)
    }

    /**好友申请列表 */
    showApplicationListUI(options:any){
        this.show("APPLICATION_LIST_UI",options)
    }
    
    /**删除玩家提示界面 */
    showDelTipsUI(options:any){
        this.show("DEL_TIPS_UI",options)
    }

    /**邀请好友界面 */
    showInvitationFUI(options?:any){
        this.show("INVITATIONF_UI",options)
    }

    /**被邀请界面 */
    showInvitationUI(options:any){
        this.show("INVITATION_UI",options)
    }

    /**金猪界面 */
    showGoldPigUI(options?:any){
        this.show("GOLD_PIG_UI",options)
    }

    /**菲律宾代付 */
    showFeiLvBinPayPlusUI(options:any){
        this.show("FEI_LV_BIN_PAYPLUS_UI",options)
    }

    /**菲律宾代付 */
    showFeiLvBinPayMaxUI(options:any){
        this.show("FEI_LV_BIN_PAYMAX_UI",options)
    }

    /**赚钱排行榜 */
    showEarningsRankUI(){
        this.show("EARNINGS_RANK_UI",null,true,PopupMoreMode.HideLastBg)
    }

    /**每日必买 */
    showEveryDayBuyUI(isShow:boolean = true,options:any = null){
        this.show("EVERY_DAY_BUY_UI",options,isShow)
    }

    /**天命赐福获取途径 */
    showGodsGetUI(isShow:boolean = true,options:any = null){
        this.show("GODS_GET_UI",options,isShow,PopupMoreMode.HideLastBg);
    }

    /**天命赐福奖励预览 */
    showGodsRewardUI(isShow:boolean = true,options:any = null){
        this.show("GODS_REWARD_UI",options,isShow,PopupMoreMode.HideLastBg);
    }

    showLimitOneGiftUI(isShow:boolean = true,options:any = null){
        if(!this.checkPopByName("LIMIT_ONE_GIFT_UI")){
            this.show("LIMIT_ONE_GIFT_UI",options,isShow,PopupMoreMode.HideLastBg);
        }
    }

    showLimitTwoGiftUI(isShow:boolean = true,options:any = null){
        if(!this.checkPopByName("LIMIT_TWO_GIFT_UI")){
            this.show("LIMIT_TWO_GIFT_UI",options,isShow,PopupMoreMode.HideLastBg);
        }
    }

    showFKRoomTipUI(options:{isToGold:boolean,num:number,cb:Function}){
        this.show("FK_ROOM_TIP_UI",options,true);
    }

    showLuckFuKaGZUI(){
        this.show("FK_LUCK_FK_GZ_UI");
    }

    showFKExclusiveUI(options?:any){
        this.show("FK_EXCLUSIVE_UI",options,true,PopupMoreMode.HideLastBg);
    }

    showUnlockDiaTip(){
        this.show("UNLOCKDIA_TIP_UI");
    }
    
    showExchangeProUI(options:any = null){
        if(!this.checkPopByName("EXCHANGE_PRO_UI")){
            this.show("EXCHANGE_PRO_UI",options);
        }
    }

    showBindShareUI(isShow:boolean = true,options:any = null){
        if(!this.checkPopByName("BIND_SHARE_UI")){
            this.show("BIND_SHARE_UI");
        }
    }

    showShareUI(options:any = null){
        // if(!this.checkPopByName("SHARE_UI")){
        //     this.show("SHARE_UI",options,true,PopupMoreMode.HideLast);
        // }
    }

    showInviteGiftUI(isShow:boolean = true,options:any = null){
        if(!this.checkPopByName("INVITE_GIFT_UI")){
            this.show("INVITE_GIFT_UI",options,isShow);
        }
    }

    showInviteRankUI(options:any = null){
        if(!this.checkPopByName("INVITE_RANK_UI")){
            this.show("INVITE_RANK_UI",options);
        }
    }

    showInviteRuleUI(options:any = null){
        if(!this.checkPopByName("INVITE_RULE_UI")){
            this.show("INVITE_RULE_UI");
        }
    }

    showFeedBackSelUI(){
        if(!this.checkPopByName("FEEDBACK_SEL_UI")){
            this.show("FEEDBACK_SEL_UI");
        }
    }

    showThreeDayGiftUI(isShow:boolean = true,options:any = null){
        if(!this.checkPopByName("THREE_DAY_UI")){
            this.show("THREE_DAY_UI",options,isShow);
        }
    }

    showLuckRocketUI(){
        if(!this.checkPopByName("LUCK_ROCKET_UI")){
            this.show("LUCK_ROCKET_UI");
        }
    }

    showPopUI(name:string,options?:any,isShow: boolean = true,moreMode:any = PopupMoreMode.HideLastBg){
        if(!this.checkPopByName(name)){
            this.show(name,options,isShow,moreMode);
        }
    }

    

    showExplain(itemId:number,nodePos:cc.Vec2,node:cc.Node){
        let loadExplain = ():Promise<cc.Node> =>{
            if(cc.isValid(this.explain)){
                if(!cc.isValid(this.explain.parent)){
                    let node = window["fish_public_ctr"].getUiParent();
                    this.explain.scale *= node.scale/1;
                    node.addChild(this.explain,MAX_ZINDEX);
                }
                return Promise.resolve(this.explain);
            }
            return new Promise<cc.Node>((resolve, reject) => {
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.ITEM_EXPLAIN_UI, function(res: cc.Prefab){
                    if(cc.isValid(this)){
                        this.explain = cc.instantiate(res);
                        let node = window["fish_public_ctr"].getUiParent();
                        this.explain.scale *= node.scale/1;
                        node.addChild(this.explain,MAX_ZINDEX);
                        resolve(this.explain);
                    }
                }.bind(this));  
            }) 
        }
        loadExplain().then(()=>{
            let pos = this.explain.parent.convertToNodeSpaceAR(nodePos);
            // this.explain.getComponent(ItemExplainUI).showExplain(itemId,pos,node);
        })
    }


    showPopById(functionId:number,data?:any){
        if(!PopupManager.getInstance().isCanShowPopUI(functionId)){
            return;
        }
        switch (Number(functionId)) {
            case OPEN_UI_ID.VIP_PRIVILEGE_UI:
                this.showVipPrivilegeUI(data);
                break;
            case OPEN_UI_ID.DRAGON_TREASURE_UI:
                this.showDragonTreasureUI();
                break;
            case OPEN_UI_ID.MYSTERIOUS_SHOP_UI:
                this.showMarvellousActivitiesUI({type:TypeId.SecretShop});
                break;
            case OPEN_UI_ID.GODS_BLESS_UI:
                this.showMarvellousActivitiesUI({type:TypeId.Gods_Bless});
                break;
            case OPEN_UI_ID.TREASURE_FEVER_UI:
                this.showMarvellousActivitiesUI({type:TypeId.TreasureFever});
                break;
            case OPEN_UI_ID.BACK_PACK_UI:
                this.showBackpackUI();
                break;
            case OPEN_UI_ID.NEW_GROW_UP_UI:
                this.showGrowthPlanUI(true,data);
                break;
            case OPEN_UI_ID.FIRST_GIFT_UI:
                if(GlobalUserData.getGiftById(GIFT_ID.FIRST_GIFT_6).num <= 0){
                    this.showFirstGiftUI(true,data);
                }
                break;
            case OPEN_UI_ID.FOOD_205_UI:
            case OPEN_UI_ID.FOOD_206_UI:
            case OPEN_UI_ID.FOOD_207_UI:
            case OPEN_UI_ID.FOOD_208_UI:
                if(GlobalUserData.getActiveFood()){
                    if(functionId != OPEN_UI_ID.FOOD_208_UI){
                        this.showFoodUI(data);
                    }else{
                        this.showFoodUI({type:FoodType.ORDER});
                    }
                }else{
                    PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_foodCarnivalopen"));
                }
                break;
            case OPEN_UI_ID.EXCHANGE_UI:
                this.showExchangeUI({isHall:true});
                break;
            case OPEN_UI_ID.DAILY_CHECK_IN_UI:
                this.showSignInDayUI();
                break;
            case OPEN_UI_ID.DAILY_TASK_UI:
                this.showRewardTaskUI();
                break;
            case OPEN_UI_ID.GO_GAME:
                // if(HallScene.getInstance()?.isLoadCom){
                //     HallManager.getInstance().quickStartGame();
                // }
                break;
            case OPEN_UI_ID.GO_DIAMOND_GAME:
                // HallManager.getInstance().enterRoom(ROOM_ID.RED_BRONZE_ROOM,true);
                break;
            case OPEN_UI_ID.GO_GOLD_GAME:
                // HallManager.getInstance().enterRoom(ROOM_ID.FK_NEW_ROOM,true);
                break;
            case OPEN_UI_ID.NAUTICAL_DIARY_UI:
                this.showNauticalDiaryUI(data);
                break;
            case OPEN_UI_ID.SIGNIN_GIFT_UI:
                this.showSignInGiftUI()
                break;
            case OPEN_UI_ID.HAPPY_FISH_UI:
                this.showMarvellousActivitiesUI();
                break;
            case OPEN_UI_ID.LUCK_TURNS_JOY_UI:
                this.showLuckTurnsJoyUI(data);
                break;
            case OPEN_UI_ID.TURN_BALL_UI:
                this.showTurnBallUI();
                break;
            case OPEN_UI_ID.FLOP_POLITE_UI:
                this.showFlopPoliteUIUI();
                break;
            case OPEN_UI_ID.GOLD_FINGER_UI:
                this.showGoldFingerUI();
                break;
            case OPEN_UI_ID.NUCLEAR_BOMB:
                this.showBombRankUI(data);
                break;
            case OPEN_UI_ID.RANKING_UI:
                // this.showRankInfo({type:EType.Global,subType:3});
                break;
            case OPEN_UI_ID.WEEK_CARD_UI:
                this.showWeekCardUI(data);
                break;
            case OPEN_UI_ID.GOLD_PIG_UI:
                this.showGoldPigUI(data);
                break;
            case OPEN_UI_ID.SPECIAL_GIFT:
                this.showSpecialGiftUI(data);
                break;
            case OPEN_UI_ID.SPECIAL_GIFT_WEEK:
                // this.showSpecialGiftUI({type:GiftType.SPECIAL_WEEK_GIFT});
                break;
            case OPEN_UI_ID.SPECIAL_GIFT_MONTHY:
                // this.showSpecialGiftUI({type:GiftType.SPECIAL_MONTHY_GIFT});
                break;
            case OPEN_UI_ID.PHP_PAYPLUS_UI:
                if(!data){
                    data = {};
                }
                data.type = 0;
                this.showFeiLvBinPayPlusUI(data);
                break;
            case OPEN_UI_ID.PHP_YINHEPAY_UI:
                if(!data){
                    data = {};
                }
                data.type = 1;
                this.showFeiLvBinPayPlusUI(data);
                break;
            case OPEN_UI_ID.PHP_PAYMAX_UI:
                this.showFeiLvBinPayMaxUI(data);
                break;
            case OPEN_UI_ID.SHOP_UI:
                this.showShopUI({type:GOOSDS_TYPE.PACKET});
                break;
            case OPEN_UI_ID.LUCK_DRAW_UI:
                if(GlobalUserData.gameType != GameType.FISH){
                    // HallManager.getInstance().quickStartGame();
                    return;
                }

                PopupManager.getInstance().showFuKaUI();
                break;
            case OPEN_UI_ID.LIMIT_GIFT_1:
                this.showLimitOneGiftUI(true,data);
                break;
            case OPEN_UI_ID.LIMIT_GIFT_2:
                this.showLimitTwoGiftUI(true,data);
                break;
            case OPEN_UI_ID.FK_EXCLUSIVE_UI:
                this.showFKExclusiveUI(data);
                break;
            case OPEN_UI_ID.EVERY_DAY_BUY_UI:
                this.showMarvellousActivitiesUI({type:TypeId.AcEveryDayBuyUI});
                break;
            case OPEN_UI_ID.VIP_TURNTABLE_UI:
                this.showVipTurntableUI();
            case OPEN_UI_ID.VIP_TURN_UI:
                this.showLuckyTurnUI();
                break;
            case OPEN_UI_ID.CHAT_UI:
                this.showChat({room:window["net_ctr"].getRoomId() != -1});
                break;
            case OPEN_UI_ID.KUAI_SAN:
                let quick3Vip = GlobalCsvData.getInstance().activeConfigConf.quick3Vip;
                if(GlobalUserData.getPlayerInfo().vip < GlobalCsvData.getInstance().activeConfigConf.quick3Vip){
                    PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_viplimitusefunction").replace("%d",quick3Vip + ""));
                    return;
                }
                this.showWuFenKSUI();
                break;
            case OPEN_UI_ID.BIND_SHARE:
                this.showShareUI();
                break;
            case OPEN_UI_ID.TEXAS:
                // HallManager.getInstance().enterRoom(ROOM_ID.BLUE_DIAMOND_SLOTS);
                break;
            case OPEN_UI_ID.INVITE_GIFT_UI:
                this.showInviteGiftUI();
                break;
            default:
                break;
        }
    }

    isCanShowPopUI(id:number){
        switch (id) {
            case OPEN_UI_ID.DAILY_CHECK_IN_UI:
                return GlobalUserData.getActivityIsOver(OPEN_UI_ID.THREE_DAY_GIFT_UI);
            case OPEN_UI_ID.NEW_GROW_UP_UI:
                // return !GlobalUserData.getActivityIsOver(OPEN_UI_ID.NEW_GROW_UP_UI);新手成长计划关闭
                return false;
            case OPEN_UI_ID.NAUTICAL_DIARY_UI:
                return !GlobalUserData.getActivityIsOver(OPEN_UI_ID.NAUTICAL_DIARY_UI);
        }

        return true;
    }
}
