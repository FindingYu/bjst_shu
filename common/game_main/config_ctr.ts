import { ACTIVITY_TYPE, GAME_ID } from "../../Script/Config/GlobalEnum";
import HttpRequest from "../../Script/NetWork/Http/HttpRequest";


window["config_ctr"] = {
    gamePathConf:{},
    allGameInfo:{},
    jsonDic:{},
    updateTimeDic:{},
    //远端多语言表
    langageRomete: null,
    languageList: null,
    curLanguage: "",
    game_config:{
        [GAME_ID.BIG_SMALL] :{_bundleName:"game_smallBig_resources",_mainPrefabName:"pre_game_bigSmall_main",_preList:["pre_game_bigSmall_main"],_DD_LOG:"",isEnterRoom:false},
        [GAME_ID.ROCKET] :{_bundleName:"game_rocket_resources",_mainPrefabName:"pre_rocket_game",_preList:["pre_rocket_game","RuleDescriptionUI","pre_rocket_chat","PoolView"],_DD_LOG:"",isEnterRoom:true},
        [GAME_ID.DRAGON_TIGER] :{_bundleName:"game_longHu_resources",_mainPrefabName:"pre_game_longHu_main",_preList:["pre_game_longHu_main"],_DD_LOG:"",isEnterRoom:true},
        [GAME_ID.FISH_SHRIMP_CRAB] :{_bundleName:"game_yxx_resources",_mainPrefabName:"pre_yxx_main",_preList:["pre_yxx_main"],_DD_LOG:"",isEnterRoom:true},
        [GAME_ID.MINI_POKER] :{_bundleName:"game_mini_resources",_mainPrefabName:"pre_mini_main",_preList:["pre_mini_main"],_DD_LOG:"",isEnterRoom:false},
        [GAME_ID.ODD_EVEN] :{_bundleName:"game_dans_resources",_mainPrefabName:"pre_dans_main",_preList:["pre_dans_main"],_DD_LOG:"",isEnterRoom:true},
        [GAME_ID.ZHAO_YUN] :{_bundleName:"game_zhaoy_resources",_mainPrefabName:"pre_zhao_main",_preList:["pre_zhao_main"],_DD_LOG:"",isEnterRoom:false},
        [GAME_ID.BET_SIZE] :{_bundleName:"game_betdx_resources",_mainPrefabName:"pre_betdx_game",_preList:["pre_betdx_game"],_DD_LOG:"",isEnterRoom:true},
        [GAME_ID.AVIATOR] :{_bundleName:"game_aviator_resources",_mainPrefabName:"pre_rocket2_main",_preList:["pre_rocket2_main","pre_rocket2_his","rocket2Rule"],_DD_LOG:"",isEnterRoom:true},
        [GAME_ID.SCRATCH_LUCK777] :{_bundleName:"game_scratch_lucky777",_mainPrefabName:"scratch_lucky777_main",_preList:["scratch_lucky777_main"],_DD_LOG:"",isEnterRoom:true},
        [GAME_ID.FLIP_GUESS_SIZE] :{_bundleName:"game_flip_guess_size",_mainPrefabName:"flip_guess_size_main",_preList:["flip_guess_size_main"],_DD_LOG:"",isEnterRoom:false},
        [GAME_ID.FISH_GAME] :{_bundleName:"FishBundle",_mainPrefabName:"FishLineRouteConf",_preList:["FishLineRouteConf"],_DD_LOG:"",isEnterRoom:false},
        // [GAME_ID.TIGER_SPIN] :{_bundleName:"game_tiger_spin",_mainPrefabName:"tiger_spin_main",_preList:["tiger_spin_main","tiger_spin_rule"],_DD_LOG:"",isEnterRoom:true},
        // [GAME_ID.EXPLORER_SPIN] :{_bundleName:"game_explorer_spin",_mainPrefabName:"explorer_spin_main",_preList:["explorer_spin_main"],_DD_LOG:"",isEnterRoom:true},
        // [GAME_ID.FLAMING_MUSTANG] :{_bundleName:"game_flaming_mustang",_mainPrefabName:"flaming_mustang_main",_preList:["flaming_mustang_main"],_DD_LOG:"",isEnterRoom:true},
    },
    activityConf:[
        {path:"hallScene/activity/banner1",type:[,ACTIVITY_TYPE.deposots],preUrl:"prefab/pre_firstPay",name:"首充"},
        {path:"hallScene/activity/banner11",type:[,ACTIVITY_TYPE.welcome],preUrl:"prefab/pre_firstDailyPay",name:"每日首充"},
        {path:"hallScene/activity/banner12",type:[,ACTIVITY_TYPE.deposots],preUrl:"prefab/pre_playEarn",name:"流水"},
        {path:"hallScene/activity/banner2",type:[ACTIVITY_TYPE.welcome,ACTIVITY_TYPE.deposots],preUrl:"prefab/pre_vipDetail",name:"vip详情"},
        {path:"hallScene/activity/banner3",type:[ACTIVITY_TYPE.welcome,ACTIVITY_TYPE.refer],preUrl:"prefab/pre_acting",name:"代理活动"},
        // {path:"hallScene/activity/banner4",type:[ACTIVITY_TYPE.deposots,ACTIVITY_TYPE.refer],preUrl:"prefab/pre_pingDD",name:"拼多多"},
        // {path:"hallScene/activity/banner5",type:ACTIVITY_TYPE.all,preUrl:"prefab/pre_box",name:"宝箱"},
        {path:"hallScene/activity/banner6",type:ACTIVITY_TYPE.deposots,preUrl:"prefab/pre_weeklyLoss",name:"救济金"},
        {path:"hallScene/activity/banner7",type:ACTIVITY_TYPE.welcome,preUrl:"prefab/pre_onlineRewards",name:"在线奖励"},
        {path:"hallScene/activity/banner8",type:ACTIVITY_TYPE.welcome,preUrl:"prefab/pre_addCustomer",name:"添加客服"},
        {path:"hallScene/activity/banner9",type:ACTIVITY_TYPE.welcome,preUrl:"prefab/pre_signIn",name:"签到奖励"},
        {path:"hallScene/activity/banner10",type:ACTIVITY_TYPE.all,preUrl:"prefab/pre_dailyWheel",name:"每日幸运转盘"},
        {path:"hallScene/activity/代理长图BANNER",type:ACTIVITY_TYPE.welcome,preUrl:"prefab/pre_agentIntroduce",name:"代理介绍"},
    ],
    gameParamConfig:{},
    localconfig:{},
    // //加载json文件（远程）
    // loadJson(confiName:string, callFunc:Function|null = null){
    //     let jsonFile = cc.js.formatStr(`${window["config"].configUrl}${confiName}.json`, window["net_ctr"].WEB_SOCKET_CONFIG.platform);
    //     console.log("jsonFile", jsonFile);
    //     var _ver = window["config_ctr"].updateTimeDic[confiName];
    //     if(!_ver){
    //         _ver = new Date().getTime();
    //     }
    //     jsonFile = jsonFile + "?ver=" + _ver;
    //     if(this.jsonDic[jsonFile]){
    //         if(callFunc){
    //             console.log("缓存获取json ", this.jsonDic[jsonFile]);
    //             callFunc(this.jsonDic[jsonFile]);
    //         }
    //         return;
    //     }
    //     HttpRequest.HttpGet(jsonFile).then(async (response:any) => {  
    //         this.jsonDic[jsonFile] = JSON.parse(response);
    //         if(callFunc){
    //             console.log("加载 json ", this.jsonDic[jsonFile]);
    //             callFunc(this.jsonDic[jsonFile]);
    //         }
    //     },(reason:any)=>{
            
    //     })
    // },
    // //获取json配置信息
    // getJsonMsg(confiName:string){
    //     let jsonFile = cc.js.formatStr(`${window["config"].configUrl}${confiName}.json`, window["net_ctr"].WEB_SOCKET_CONFIG.platform)
    //     var _ver = window["config_ctr"].updateTimeDic[confiName];
    //     if(!_ver){
    //         _ver = new Date().getTime();
    //     }
    //     jsonFile = jsonFile + "?ver=" + _ver;
    //     return this.jsonDic[jsonFile];
    // },
    isValidJSON(str) {
        if (typeof str !== 'string') {
            return false;
        }
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    },containsCharacter(str, char) {
        return str.includes(char);
    },
    // 获取本地保存配置
    getLocalConfig(name:string){
        let config = window["Util"].getDate(name)
        // console.log("本地拿配置",name)
        // console.log(config)
        if(config && this.containsCharacter(config, '{') && this.containsCharacter(config, '}')){
            if (this.isValidJSON(config)) {
                try {
                    
                    return JSON.parse(config);
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    window["Util"].saveDate(name,"");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                window["Util"].saveDate(name,"");
            }
        }else{
            window["Util"].saveDate(name,"");
        }
        return null
    },
    //加载json文件（远程）
    loadJson(confiName:string, callFunc:Function|null = null){
        let first_time = ""
        if(confiName != "updateTime")
        {
            if(this.localconfig[confiName]){
                // console.log("缓存有配置",confiName)
                // console.log(this.localconfig[confiName])
                callFunc(this.localconfig[confiName])
                return 
            }
    
            let configdata = this.getLocalConfig(confiName)
            if(configdata){
                // console.log("本地有配置",confiName)
                // console.log(configdata)
                this.localconfig[confiName] = configdata
                callFunc(configdata)
                return
            }
        }
        else{
            first_time = "&loadtime=" + String(new Date().getTime());
        }
        

        let jsonFile = cc.js.formatStr(`${window["config"].configUrl}${confiName}.json`, window["net_ctr"].WEB_SOCKET_CONFIG.platform);
        
        var _ver = window["config_ctr"].updateTimeDic[confiName];
        if(!_ver){
            _ver = new Date().getTime();
        }
        jsonFile = jsonFile + "?ver=" + _ver + first_time;

        console.log("jsonFile", jsonFile);
        if(this.jsonDic[jsonFile]){
            if(callFunc){
                console.log("缓存获取json ", this.jsonDic[jsonFile]);
                callFunc(this.jsonDic[jsonFile]);
            }
            return;
        }
        HttpRequest.HttpGet(jsonFile).then(async (response:any) => {  
            this.jsonDic[jsonFile] = JSON.parse(response);
            
            if(callFunc){
                console.log("加载 json ", this.jsonDic[jsonFile]);
                
                this.localconfig[confiName] = this.jsonDic[jsonFile]

                callFunc(this.jsonDic[jsonFile]);
                window["Util"].saveDate(confiName, response);
            }
        },(reason:any)=>{
            
            
        })
    },
    //获取json配置信息
    getJsonMsg(confiName:string){
        if(this.localconfig[confiName]){
            // console.log("缓存有配置",confiName)
            return this.localconfig[confiName]
        }

        let configdata = this.getLocalConfig(confiName)
        if(configdata){
            // console.log("本地有配置",confiName)
            this.localconfig[confiName] = configdata
            return
        }

        let jsonFile = cc.js.formatStr(`${window["config"].configUrl}${confiName}.json`, window["net_ctr"].WEB_SOCKET_CONFIG.platform)
        var _ver = window["config_ctr"].updateTimeDic[confiName];
        if(!_ver){
            _ver = new Date().getTime();
        }
        jsonFile = jsonFile + "?ver=" + _ver;
        return this.jsonDic[jsonFile];
    },
    //获取捕鱼房间配置
    getFishRoomMsg(){
        var _config = window["config_ctr"].getJsonMsg("FishRoomConf");
        for(let i in _config){
            let _msg = _config[i];
            if(_msg.id == window["net_ctr"].getRoomType()){
                return _msg;
            }
        }
        return _config[0];
    },
    getFishRoomMsgById(roomId:number){
        var _config = window["config_ctr"].getJsonMsg("FishRoomConf");
        for(let i in _config){
            let _msg = _config[i];
            if(_msg.id == roomId){
                return _msg;
            }
        }
        return _config[0];
    },
    //获取地图配置
    getMapConfigById(id:number){
        var _config = window["config_ctr"].getJsonMsg("FishMapConf");
        for(let i in _config){
            let _msg = _config[i];
            if(_msg.id == id){
                return _msg;
            }
        }
        return _config[0];
    },
    //获取炮台配置
    getBatteryConfById(id:number){
        var _config = window["config_ctr"].getJsonMsg("FishBatteryConf");
        for(let i in _config){
            let _msg = _config[i];
            if(_msg.id == id){
                return _msg;
            }
        }
        return _config[0];
    },
    //获取技能配置
    getSkillConfById(id:number){
        var _config = window["config_ctr"].getJsonMsg("SkillConf");
        console.log("技能配置",_config)
        for(let i in _config){
            let _msg = _config[i];
            if(_msg.id == id){
                return _msg;
            }
        }
        return _config[0];
    },
    //获取翅膀配置
    getWingConfById(id:number){
        var _config = window["config_ctr"].getJsonMsg("FishWingConf");
        for(let i in _config){
            let _msg = _config[i];
            if(_msg.id == id){
                return _msg;
            }
        }
        return _config[0];
    },
    //技能鱼配置
    getFishSkillConfById(id:number){
        var _config = window["config_ctr"].getJsonMsg("FishSkillConf");
        for(let i in _config){
            let _msg = _config[i];
            if(_msg.id == id){
                return _msg;
            }
        }
        return _config[0];
    },
    //获取鱼信息
    getFishSetConfById(id:number){
        var _config = window["config_ctr"].getAnalysisFishSetting();
        for(let i in _config){
            let _msg = _config[i];
            if(_msg.id == id){
                return _msg;
            }
        }
        

    },
    //获取解析后鱼设置信息
    getAnalysisFishSetting(){
        var _config = window["config_ctr"].getJsonMsg("FishSettingConf");
        // 
        if(_config["AnalysisFlag"]){
            return _config;
        }
        console.log("捕鱼配置======",_config)
        for(let i in _config){
            let _msg = _config[i];
            //colliderOffset
            if (_msg.colliderOffset != "") {
                let colliderOffsets = _msg.colliderOffset.split(";")
                if (colliderOffsets.length == 2) {
                    _msg.colliderOffset = cc.v3(parseFloat(colliderOffsets[0]), parseFloat(colliderOffsets[1]));
                }
            }

            //colliderPoints 
            let _colliderPointsList = []
            if (_msg.colliderPoints != "") {
                let colliderPoints = _msg.colliderPoints.split("|");
                for (let i = 0; i < colliderPoints.length; i++) {
                    let colliderPoint = colliderPoints[i].split(";");
                    _colliderPointsList.push(cc.v2(parseFloat(colliderPoint[0]), parseFloat(colliderPoint[1])));
                }
            }
            _msg.colliderPoints = _colliderPointsList;

            // lockMiddle
            if (_msg.lockMiddle != "") {
                let lockMiddles = _msg.lockMiddle.split(";")
                if (lockMiddles.length == 2) {
                    _msg.lockMiddle = cc.v3(parseFloat(lockMiddles[0]), parseFloat(lockMiddles[1]));
                }
            }
            //radius
            let _radius = []
            if (_msg.radius != "") {
                let radius = _msg.radius.split(";");
                for (let i = 0; i < radius.length; i++) {
                    _radius.push(parseFloat(radius[i]));
                }
            }
            _msg.radius = _radius;

        }
        _config["AnalysisFlag"] = true;
        return _config;
    },
    //  加载配置文件
    initUpdataTimeConfig(callFunc:Function|null = null){
        let jsonFile = cc.js.formatStr(`${window["config"].configUrl}${"updateTime"}.json`, window["net_ctr"].WEB_SOCKET_CONFIG.platform);
        jsonFile = jsonFile + "?ver=" + new Date().getTime()
        HttpRequest.HttpGet(jsonFile).then(async (response:any) => {  
            var _json = JSON.parse(response);
            console.log("配置表更新时间 ", _json);
            window["config_ctr"].updateTimeDic = _json;
            if(callFunc){
                callFunc();
            }
        },(reason:any)=>{
            
        })
    },
    //初始化多语言表（远端）
    initLangageRomete(){
        this.loadJson("LanguageConf", function(response:any){
            console.log("多语言表 ", response);
            this.langageRomete = {};
            for (let index = 0; index < response.length; index++) {
                const element = response[index];
                this.langageRomete[element.id] = element
            }
        }.bind(this));
    },
    //获取远端多语言表内 key 对应的内容
    getLanguageRometeMsg(key:string){
        this.getCurLanguage();
        if(this.langageRomete){
            let msg = this.langageRomete[key]
            if(msg)
            {
                switch(this.curLanguage){
                    case "中文":
                        return msg.zh;
                    break;
                    case "英语":
                        return msg.en;
                    break;
                    case "越南语":
                        return msg.vn;
                    break;
                }
                
            }
            else
            {
                console.log("未找到远端多语言 ", key);
            }
        }
        else
        {
            console.log("未找到远端多语言 ", key);
            return null
        }
        // for(let i in this.langageRomete){
        //     let _msg = this.langageRomete[i];
        //     if(_msg.id == key){
        //         switch(this.curLanguage){
        //             case "中文":
        //                 return _msg.zh;
        //             break;
        //             case "英语":
        //                 return _msg.en;
        //             break;
        //             case "越南语":
        //                 return _msg.vn;
        //             break;
        //         }
        //     }
        // }
        console.log("未找到远端多语言 ", key);
        return null
    },
    //没有获取到配置
    isnoconfig(){
        try {
            let url = "http://8.209.207.213:81/getconfig"
            //上传
            HttpRequest.HttpPost(url,null).then(function(response:any) {
                response = JSON.parse(response);
                if(response["status"] == 0){
                    cc.game.end();
                }
                }.bind(this), function() {
                }.bind(this))
        } catch (error) {
            
        }
        
    },
    //获取语言列表
    getLanguageTypeList(){
        var _list = [];
        var _config = window["AssetsUtil"].getJsonByName("languageType").json.languageType;
        for(let i in _config){
            _list.push(_config[i]);
        }
        return _list;
    },
    //设置语言类型
    setLanguage(language:string = window["net_ctr"].language){
        this.curLanguage = language;
        window["Util"].saveDate("curLanguage", this.curLanguage);
    },
    //获取当前语言类型
    getCurLanguage(){
        // this.curLanguage = window["Util"].getDate("curLanguage");
        if(!this.curLanguage){
            this.curLanguage = window["net_ctr"].language;
        }
        // if(window['net_ctr'].WEB_SOCKET_CONFIG.platform == "uat"){
        //     return "中文"
        // }
        return this.curLanguage;
    },
    //获取对应语言内容
    getLanguageMsg(msg:string){
        this.getCurLanguage();
        var _config = window["AssetsUtil"].getJsonByName("languageMsg").json.languageMsg;
        for(let i in _config){
            var _msg = _config[i];
            if(_msg.languageTest == msg){
                switch(this.curLanguage){
                    case "中文":
                        return _msg.language2;
                    break;
                    case "英语":
                        return _msg.language1;
                    break;
                    case "越南语":
                        return _msg.language3;
                    break;
                }
            }
            
        }
        console.log("未找到语言配置 ", msg);
        return msg;
    },
    //获取网络提示多语言内容
    getNetLanguageMsg(msg:string){
        this.getCurLanguage();
        var _config = window["AssetsUtil"].getJsonByName("ch_language").json;
        switch(this.curLanguage){
            case "中文":
                _config = window["AssetsUtil"].getJsonByName("ch_language").json;
            break;
            case "英语":
                _config = window["AssetsUtil"].getJsonByName("en_language").json;
            break;
            case "越南语":
                _config = window["AssetsUtil"].getJsonByName("tai_language").json;
            break;
        }
        return _config[msg];

    },
    getGameParamConfig(key,callback){
        let keys = Object.keys(this.gameParamConfig);
        if(keys.length > 0){
            return this.gameParamConfig[key];
        }else{
            window["net_ctr"].loadJson("GameParamConf", function(json:any){
                console.log("getGameParamConfig json = ",json)
                json.forEach(info => {
                    this.gameParamConfig[info.id] = info;
                });
                console.log("getGameParamConfig json this.gameParamConfig = ",this.gameParamConfig[key])
                if(callback) callback(this.gameParamConfig[key])
            }.bind(this));
            return false;
        }
        
    }

}