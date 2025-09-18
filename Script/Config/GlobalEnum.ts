export enum GAME_ID{
    BIG_SMALL = 1,
    FISH_SHRIMP_CRAB = 2,//鱼虾蟹
    DRAGON_TIGER = 3,//龙虎
    ODD_EVEN = 4,//单双
    MINI_POKER = 5,//迷你扑克
    ZHAO_YUN = 6,//赵云
    BET_SIZE = 7,//比大小
    ROCKET = 8,
    AVIATOR = 9,
    SCRATCH_LUCK777 = 10,
    FLIP_GUESS_SIZE = 11,
    FISH_GAME = 200,
    // TIGER_SPIN = 11,//服务端未定义,先用上面的 
    // EXPLORER_SPIN = 10,//服务端未定义,先用上面的
    // FLAMING_MUSTANG = 10,//服务端未定义,先用上面的
}

export enum GAME_TYPE{
    all= 10,
    bet=1, 
    fish=3,
    jackpot=4,
    live=5,
    mini=6,
    platform=7,
    poker=8,
    slots=2,
    sports=9,


};

export enum ACTIVITY_TYPE{
    all= 1,
    welcome=2, 
    refer=3,
    deposots=4,


};
