
export default class GameDefine {
    //总的炮台数量 0-9
    public static TOTAL_BATTERY_NUMBER = 4;

    //最大子弹存活个数
    public static MAX_BULLET_LVE: number = 30;

    //鱼加速离场速度
    public static FISH_FAST_MOVE: number = 10;

    //冰冻个数
    public static ICE_BOMB_COUNT: number = 30; 
    
    public static SKILLFISHTYPE = {
        /**旋风精灵 */
        CYCLONE_FISH : 201,
        /**激光蟹 */
        LASER_FISH : 202,
        /**炸弹蟹 */
        BOMB_FISH : 203,
        /**闪电鱼 */
        LIGHTNING_FISH : 204,
        /**炸弹河豚 */
        BOMB_PUFFER : 205,
        /**连环炸弹 */
        SERIAL_BOMB : 206,
        /**招财猫 */
        FORTUNE_CAT : 207,
        /**竞猜大赢家 */
        BIG_WINNER : 208,
        /**幸运转盘 */
        LUCKY_TURNTABLE : 209,
        /**雷神锤 */
        HAMMER_FISH : 210,
        /**钻头蟹 */
        BIT_FISH : 211,
        /**战术核弹 */
        NUKE_BOMB: 214,
        /**吞噬天下 */
        DEVOUR_WORLD : 215,
        /**财神 */
        GOD_OF_WEALTH : 216,
        /** 横扫末日*/
        SWEEP_END_FIST : 213,
        /**深渊屠魔 */
        ABYSS_DEMONS : 341,
        /**魔窟蟹皇 */
        CRAB_KING : 342,
        /**远古圣龙 */
        HOLY_DRAGON : 343,
        /**赤焰凤凰 */
        FLAME_PHOENIX : 344,
        /**烈火麒麟 */
        FIRE_UNICORN : 345,
        /**聚宝盆 */
        TREASURE_BOWL : 401,
        /**发财树 */
        RICH_TREE : 402,
    }

    public static SKILL_WING_ID = {
        /**火焰之翼 */
        FLAME_WING   : 203401,
        /**雷霆之翼 */
        THUNDER_WING : 203402,
        /**冰霜之翼 */
        FROST_WING   : 203403,
    }

    public static FISHID = {
        /**幸运转盘 */
        LUCKY_TURNTABLE : 100209,
        /**财神 */
        GOD_OF_WEALTH : 100216,
        /**深渊屠魔 */
        ABUSS_DEMONS : 100341,
        /**魔窟蟹皇 */
        CRAB_KING : 100342,
        /**远古圣龙 */
        HOLY_DRAGON : 100343,
        /**赤焰凤凰 */
        FLAME_PHOENIX : 100344,
        /**烈火麒麟 */
        FIRE_UNICORN : 100345,
        /**聚宝盆 */
        TREASURE_BOWL : 100401,
        /**发财树 */
        RICH_TREE : 100402,
        /**熔岩巨龟 */
        LAVA_GIANT_TURTLE : 100321,
        /**章鱼王 */
        OCTOPUS_KING : 100322,
        /** 美人鱼 */
        MERMAIDS_FISH : 100323,
        /** 幽冥白虎 */
        DIM_WHITE_TIGER : 100324,
        /** 玄武大帝 */
        BASALTIC_GREAT : 100325,
        /** 北冥鲲鹏 */
        BEIMING_KUNENG : 100326,
        /** 旋风精灵 */
        CYCLONE_FISH : 100251,
        /** 大决战 */
        RED_ENVELOPE_BATTLE : 1000001,
    }

    /**子弹类型 */
    static EBulletType = cc.Enum({
        /**普通 */
        COMMOM:0,
        /**钻头 */
        SWEEPEND:GameDefine.SKILLFISHTYPE.SWEEP_END_FIST,
    })

    /**炮台类型 */
    static EBatteryType = cc.Enum({
        /**普通 */
        COMMOM:0,
        /**钻头 */
        BIT:GameDefine.SKILLFISHTYPE.BIT_FISH,
        /**激光 */
        LASER:GameDefine.SKILLFISHTYPE.LASER_FISH,
        /**横扫末日 */
        SWEEPEND:GameDefine.SKILLFISHTYPE.SWEEP_END_FIST,
        /**核弹炮台 */
        NUKEBOMB:GameDefine.SKILLFISHTYPE.NUKE_BOMB,
    })

    /**子弹的攻击阶段数 -1为待机 0为移动到炮台 1 第一段动画，2 第二段动画*/
    /**炮台类型 */
    static ESkillButtleState = cc.Enum({
        /**空 */
        NONE:-2,
        /**待机 */
        STANDBY:-1,
        /**准备好可以发射 */
        READY:0,
        /**阶段一 */
        STAGEONE:1,
        /**阶段二 */
        STAGETWO:2,
    })

    public static FishType:{[key:number]:any} = {
        100108:{className:"CombinationFish",prefabName:"FishSmallFusion",prefab:null}, //小福星
        100109:{className:"CombinationFish",prefabName:"FishBigFusion",prefab:null}, //大福星
        100110:{className:"CombinationFish",prefabName:"FishBigMerrily",prefab:null}, //欢天喜地
    }

    static EFishSkillInfo = cc.Enum({
        /**增加时间 */
        ADDTIME              : 12,
        /**增加倍率 */
        POWER                : 13,
    })

    /**核弹操作类型 */
    static BombOpreteType = cc.Enum({
        /**使用 */
        USE                  :1, 
        /**购买 */
        BUY                  :2,
    })

    /**核弹状态 1-准备 2-发射 3-击杀鱼 4-取消 */
    static BombUseState = cc.Enum({
        /**准备 */
        LAUNCH               :1, 
        /**发射 */
        SETUP                :2,
        /**击杀鱼 */
        HIT                  :3,
        /**取消 */
        CANCLE               :4,
    })

    /**范围类型 0-无效 1-圆形 2-矩形 3-全屏 */
    static HitRangeType = cc.Enum({
        /**点 */
        NONE                 :0, 
        /**圆 */
        CIRCLE               :1,
        /**矩形 */
        RECT                 :2,
        /**全屏 */
        SCREEN               :3,
        /**线 */
        LINE                 :4,
    })

    /**任务类型 1-新手 2-每日 3-奖励 */
    static TaskType = cc.Enum({
        /**新手 */
        NEW_HAND              :1, 
        /**每日 */
        EVERY_DAY             :2,
        /**奖励 */
        PRIZE                 :3,
        /**循环 */
        ROUND                 :4,
    })

    /**聊天类型 0-文字 1-快捷语 2-表情 3-语音聊天 4-老板上菜 */
    static ChatType = cc.Enum({
        /**文字 */
        words                :0, 
        /**快捷语 */
        quickWords           :1,
        /**表情 */
        EXPRESSION           :2,
        /**语音聊天 */
        VOICE                :3,
        /**上菜 */
        FOOD                 :4,
    })

    /**触发引导 */
    static TrigerGType = {
        /**等级礼包 */
        LEVEL                :"level",
        /**红包 */
        PACKET               :"packet", 
        /**自动开炮 */
        AUTOFIRE             :"aotufire",
        /**新手任务 */
        TASK                 :"task",
        /**使用连续锁定 */
        CONTINUELOCK         :"continuelock",
        /**连续锁定第一次进房间 */
        CONTIELOCKFIR         :"contilocfir",
        /**停止使用连续锁定 */
        STOPCONTINUELOCK      :"stoplock",
        /**使用锁定 */
        LOCK                 :"lock",
        /**使用冰冻 */
        FROZEN               :"frozen",
        /**在线礼包 */
        ONLINE               :"online",
        /**炮倍礼包 */
        BATTERY_LEVEL        :"batteryup",
        /**兑换第一次引导 */
        EXCHANGE_ONE         :"exchange_one",
        /**兑换第二次引导 */
        EXCHANGE_TWO         :"exchange_two"
    }
}
