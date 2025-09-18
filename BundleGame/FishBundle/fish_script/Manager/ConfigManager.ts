import { WEB_SOCKET_CONFIG } from "../Config/LoginConfig";
import { GAME_MSG_TYPE } from "../Config/MessageType";
import GlobalCsvData from "../Data/GlobalCsvDatafish";
import { i18nMgr } from "../i18n/i18nMgr";
import HttpRequest from "../NetWork/Http/HttpRequestfish";
// import { NetNodeState } from "../NetWork/Socket/NetComponent";
import PersistRootManager from "../PersistNode/PersistRootManager";
import AppManager from "./AppManager";
import EventDispatcher from "./EventDispatcher";

const {ccclass, property} = cc._decorator;

@ccclass
export default class ConfigManager {

    private originalPercent:number = 0
    private startPercent:number = 0
    private endPercent:number = 0
    private percentStep:number = 0
    private callBack:Function = null;

    private storagePath:string = ""; //原生平台保存json配置目录
    private remoteJsonConfig:any = null;
    private localJsonConfig:any = null;
    private rootDiffFileName:string = "updateTime";

    private static _instance: ConfigManager = null!; //单例
    public static getInstance(): ConfigManager {
        if (this._instance == null) {
            this._instance = new ConfigManager();
        }
        return this._instance;
    }

    constructor(){
        if (cc.sys.isNative) {
            this.storagePath = ((jsb.fileUtils ? jsb.fileUtils.getWritablePath() : '/') + WEB_SOCKET_CONFIG.platform + '/jsonConfig');
            if (!jsb.fileUtils.isDirectoryExist(this.storagePath)) jsb.fileUtils.createDirectory(this.storagePath);
        }
    }

    /**获取json配置文件 */
    loadRemoteJson(jsonFile:string){
        // EventDispatcher.notify(GAME_MSG_TYPE.EVENT_NETWORK_STATE_CHANGE, NetNodeState.Request);
        // return new Promise((resolve, rejcet) => {
            if (cc.sys.platform === cc.sys.WECHAT_GAME) {
                cc.assetManager.loadRemote(jsonFile,{cacheEnabled: false},
                    (err:Error, jsonAsset:cc.JsonAsset) =>{
                        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_NETWORK_STATE_CHANGE, NetNodeState.Answer);
                        if(err){
                            rejcet(`加载远程配置文件失败`)
                        }else{
                            resolve(jsonAsset.json);
                        }
                    }
                );
            }else{
                HttpRequest.HttpGet(jsonFile).then(async (response:any) => {
                    EventDispatcher.notify(GAME_MSG_TYPE.EVENT_NETWORK_STATE_CHANGE, NetNodeState.Answer);
                    try {
                        resolve(JSON.parse(response));
                    } catch(e) {
                        rejcet("解析远程配置文件失败")
                    }
                },(reason:any)=>{
                    rejcet(`加载远程配置文件失败`)
                })
            }
        // })
    }


    /**获取json配置文件 */
    getConfigJson(confiName:string){
        // console.log(`正在加载${confiName}配置`)
        let jsonFile = cc.js.formatStr(`${window.config.configUrl}${confiName}.json`, WEB_SOCKET_CONFIG.platform)
        return new Promise(async (resolve, rejcet) => {
            if(confiName == this.rootDiffFileName || !cc.sys.isNative){
                if(confiName == this.rootDiffFileName){
                    jsonFile = jsonFile + "?ver=" + new Date().getTime()
                }else{
                    if(this.remoteJsonConfig && this.remoteJsonConfig[confiName]){
                        jsonFile = jsonFile + "?ver=" + this.remoteJsonConfig[confiName]
                    }else{
                        jsonFile = jsonFile + "?ver=" + new Date().getTime()
                    }
                }

                this.loadRemoteJson(jsonFile).then((response:any)=>{
                    resolve(response)
                },async (reason: any)=>{
                    let popupWinNode = await window["fish_public_ctr"].showPopWinUI();
                    popupWinNode.showTipsDlg(cc.js.formatStr(i18nMgr._getLabel("tipswin_loadconfigfail"),confiName),()=>{
                        this.loadConfigSetting(this.originalPercent,this.endPercent,this.callBack)
                    })
                    rejcet(reason)
                })
            }else{
                let fileName = this.storagePath + `/${confiName}.json`
                if (jsb.fileUtils.isFileExist(fileName) && 
                    this.localJsonConfig && this.localJsonConfig[confiName] && 
                    this.remoteJsonConfig && this.remoteJsonConfig[confiName] && 
                    this.localJsonConfig[confiName] == this.remoteJsonConfig[confiName]) {
                    try {
                        let response = JSON.parse(jsb.fileUtils.getStringFromFile(fileName));
                        await new Promise(res => {
                            cc.director.getScene().getComponentInChildren(cc.Canvas).scheduleOnce(res, 0);
                        }) 
                        resolve(response)
                    } catch(e) {
                        jsb.fileUtils.removeFile(fileName)
                        let popupWinNode = await window["fish_public_ctr"].showPopWinUI();
                        popupWinNode.showTipsDlg(cc.js.formatStr(i18nMgr._getLabel("tipswin_loadlocalconfigfail"),confiName),()=>{
                            window.restartGame()
                        })
                        rejcet("")
                    }
                }else{
                    // this.loadRemoteJson(jsonFile).then((response:any)=>{
                    //     jsb.fileUtils.writeStringToFile(JSON.stringify(response), fileName);
                    //     resolve(response)
                    // },async (reason: any)=>{
                    //     let popupWinNode = await window["fish_public_ctr"].showPopWinUI();
                    //     popupWinNode.showTipsDlg(cc.js.formatStr(i18nMgr._getLabel("tipswin_loadconfigfail"),confiName),()=>{
                    //         this.loadConfigSetting(this.originalPercent,this.endPercent,this.callBack)
                    //     })
                    //     rejcet(reason)
                    // })
                }
            }
        })
    }

////////////////////////////////////////////////////////////////////////////////////////////////
//加载配置表
////////////////////////////////////////////////////////////////////////////////////////////////
    loadConfigSetting(percent:number,endPercent:number,callBack:Function){
        this.originalPercent = percent
        this.startPercent = this.originalPercent
        this.endPercent = endPercent
        this.callBack = callBack
        this.getConfigJson(this.rootDiffFileName).then((response:any) => { 
            this.remoteJsonConfig = response
            if (cc.sys.isNative) {
                let fileName = this.storagePath + `/${this.rootDiffFileName}.json`
                if (jsb.fileUtils.isFileExist(fileName)) {
                    try {
                        this.localJsonConfig = JSON.parse(jsb.fileUtils.getStringFromFile(fileName));
                        // console.log(`加载本地文件${this.rootDiffFileName}配置成功`)
                    } catch(e) {
                        // console.log(`本地文件${this.rootDiffFileName}格式非法`)
                    }
                }   
            }

            var count = Object.keys(response).length;
            this.percentStep = (this.endPercent - this.startPercent)/count
            this.getRoomSettingConf()
        })
    }

    /**获取大厅房间配置 */
    async getRoomSettingConf(){
        // console.log("获取大厅房间配置")
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisRoomSettingConf(()=>{
                resolve(()=>{
                   this.getFishSetting()    
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    /**获取鱼配置 */
    async getFishSetting(){
        // console.log("获取鱼配置")
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisFishSetting(()=>{
                resolve(()=>{
                    this.getFishRouteConf() 
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    /**获取鱼线配置 */
    async getFishRouteConf(){
        // console.log("获取鱼线配置")
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisFishRouteConf(()=>{
                resolve(()=>{
                     this.getMarqueeSettingConf()  
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    /**获取跑马灯配置 */
    async getMarqueeSettingConf(){
        // console.log("获取跑马灯配置")
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisMarqueeSettingConf(()=>{
                resolve(()=>{
                    this.getItemConf() 
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    /**获取物品配置 */
    async getItemConf(){
        // console.log("获取物品配置")
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisItemConf(()=>{
                resolve(()=>{
                    this.getBatteryConf()     
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    /**获取炮台配置 */
    async getBatteryConf(){
        // console.log("获取炮台配置")
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisBatteryConf(()=>{
                resolve(()=>{
                     this.getWingConf()  
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    /**获取翅膀配置 */
    async getWingConf(){
        // console.log("获取翅膀配置")
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisWingConf(()=>{
                resolve(()=>{
                     this.getMapConfData()  
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }
    // /**获取道具购买配置 */
    // async getItemBuyConf(){
    //     // console.log("获取道具购买配置")
    //     this.startPercent += this.percentStep
    //     let loadingNode = await window["fish_public_ctr"].showLoadingUI();
    //     loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
    //         GlobalCsvData.getInstance().analysisItemBuyConf(()=>{
    //             resolve(()=>{
    //                 this.getMapConfData()    
    //             });
    //         });
    //     },this.startPercent);

    //     loadingNode.startLoad();
    // }

    /**获取地图配置 */
    async getMapConfData(){
        // console.log("获取地图配置")
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisMapConfData(()=>{
                resolve(()=>{
                    this.getSkillConf()    
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    /**获取技能配置 */
    async getSkillConf(){
        // console.log("获取技能配置")
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisSkillConf(()=>{
                resolve(()=>{
                    this.getIFishSkillConf()   
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    /**获取功能鱼配置 */
    async getIFishSkillConf(){
        // console.log("获取功能鱼配置")
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisIFishSkillConf(()=>{
                resolve(()=>{
                    this.getLevelConf()    
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    /**获取等级配置 */
    async getLevelConf(){
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisLevelConf(()=>{
                resolve(()=>{
                    this.getVipConf()    
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    /**获取VIP等级配置 */
    async getVipConf(){
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysisVipConf(()=>{
                resolve(()=>{
                    this.getlanguageConf()    
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }

    async getlanguageConf(){
        this.startPercent += this.percentStep
        let loadingNode = await window["fish_public_ctr"].showLoadingUI();
        loadingNode.setLoadCallBack( (resolve:Function,progress:Function)=>{
            GlobalCsvData.getInstance().analysislanguageConf(()=>{
                resolve(()=>{
                    if(cc.sys.isNative){ 
                        let fileName = this.storagePath + `/${this.rootDiffFileName}.json`
                        jsb.fileUtils.writeStringToFile(JSON.stringify(this.remoteJsonConfig), fileName);
                    }

                    this.callBack && this.callBack() 
                });
            });
        },this.startPercent);

        loadingNode.startLoad();
    }
}