import { GAME_MSG_TYPE } from "../../Config/MessageType";
import GlobalCsvData from "../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, BUNDLE_HALL_LAYER, RES_PATH } from "../../Data/GlobalDefine";
import { i18nMgr } from "../../i18n/i18nMgr";
import { BundleMgr } from "../../Manager/BundleManager";
import EventDispatcher from "../../Manager/EventDispatcher";

const {ccclass, property} = cc._decorator;

@ccclass
export default class GameResManager {

    //单例
    private static _instance: GameResManager = null!;
    public static getInstance(): GameResManager {
        if (this._instance == null) {
            this._instance = new GameResManager();
        }
        return this._instance;
    }

    //子弹资源
    private bulletResMap: Map<string,cc.SpriteFrame> = new Map<string,cc.SpriteFrame>();

    //子弹资源（spine）
    private bulletSpineResMap: Map<string,sp.SkeletonData> = new Map<string,sp.SkeletonData>();

    //渔网资源
    private netResMap: Map<string,cc.SpriteFrame> = new Map<string,cc.SpriteFrame>();

    //渔网资源(spine)
    private netSpineResMap: Map<string,sp.SkeletonData> = new Map<string,sp.SkeletonData>();

    //彩盘提示资源
    private wheelResMap: Map<string,cc.SpriteFrame> = new Map<string,cc.SpriteFrame>();

    //彩盘鱼资源
    private wheelFishResMap: Map<string,cc.SpriteFrame> = new Map<string,cc.SpriteFrame>();

    //鱼来了文字图片资源
    private fishComingResMap: Map<number,cc.SpriteFrame> = new Map<number,cc.SpriteFrame>();

    // boss来袭文字图片资源
    private bossComingResMap: Map<number,cc.SpriteFrame> = new Map<number,cc.SpriteFrame>();

    // 结算彩带文字图片资源
    private jieSuanResMap: Map<number,cc.SpriteFrame> = new Map<number,cc.SpriteFrame>();

    //图鉴鱼图片资源
    private fishBookResMap: Map<string,cc.SpriteFrame> = new Map<string,cc.SpriteFrame>();

    //物品掉落道具资源
    private propPrizeResMap: Map<string,cc.SpriteFrame> = new Map<string,cc.SpriteFrame>();

    //高倍击杀鱼名字
    private KillBossResMap: Map<number,cc.SpriteFrame> = new Map<number,cc.SpriteFrame>();

    //切换前后台
    private _backGround = false;

    //缓存spineData
    private spineDataMap: Map<number,any> = new Map<number,any>();
    private spineDataPool: Map<number,any[]> = new Map<number,any[]>();

    constructor(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PAUSE_GAME,this.onPauseGame,this)
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_RESTORE_GAME,this.onRestoreGame,this)
        this.clear()
    }

    clear(){
        this.bulletResMap.clear()
        this.bulletSpineResMap.clear()
        this.netResMap.clear()
        this.netSpineResMap.clear()
        this.wheelResMap.clear()
        this.wheelFishResMap.clear()
        this.fishComingResMap.clear()
        this.bossComingResMap.clear()
        this.jieSuanResMap.clear()
        this.fishBookResMap.clear()
        this.propPrizeResMap.clear()
        this.KillBossResMap.clear()
        this.spineDataMap.clear()
        this.spineDataPool.clear()
    }

    public onPauseGame(): void {
        this._backGround = true;
    }

    public onRestoreGame(): void {
        this._backGround = false;
    }

    //设置spine缓存数据
    setSpineDataToMap(key: number, value: any) {
        if (this.spineDataMap.get(key)) {
            return;
        }
        this.spineDataMap.set(key,value);
    }

    getSpineDataInMap(key: number) {
        if (this.spineDataPool.get(key) && this.spineDataPool.get(key).length > 0) {
            return this.spineDataPool.get(key).pop()
        }else{
            if (this.spineDataMap.get(key)) {
                let spineData = this.spineDataMap.get(key);
                let copyData = new sp.SkeletonData();
                this.copySkeletonData(copyData, spineData);
                return copyData;
            }
        }

        return null
    }

    copySkeletonData(srcData: any, desData: any) {
        cc.js.mixin(srcData, desData);
        let nowTime = new Date().getTime().toString();
        srcData._uuid = desData._uuid + "_" + nowTime;
        srcData.name = srcData.name;
        srcData.atlasText = srcData.atlasText
        srcData.textureNames[0] = srcData.textureNames[0]
    }

    setSpineDataToPool(key: number, value: any) {
        if (!this.spineDataPool.get(key)) {
            this.spineDataPool.set(key,[])
        }
        this.spineDataPool.get(key).push(value)
    }

    /**动态加载预制体 */
    loadPrefab(parent: cc.Node,itemPrefab:cc.Prefab,res:string):Promise<cc.Prefab>{
        return new Promise<cc.Prefab>((resolve, reject) => {
            if(itemPrefab){
                resolve(itemPrefab);
            }else{
                // console.log("测试点 动态加载预制体 ", res);
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", res, function(asset: cc.Prefab){
                    if (cc.isValid(parent) && !this._backGround) {
                        resolve(asset);
                    }else{
                        reject();
                    }
                }.bind(this));
            }
        })
    }

    //记载子弹资源
    loadBulletRes(bulletImg:string):Promise<cc.SpriteFrame>{
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            let res = this.bulletResMap.get(bulletImg);
            if (res) {
                resolve(res);
            }else{
                let resdir = RES_PATH.BULLET_IMAGE + bulletImg
                window["AssetsUtil"].loadBundleImg("FishBundle", resdir, null, function(asset: cc.SpriteFrame){
                    this.bulletResMap.set(bulletImg,asset);
                    resolve(asset);
                }.bind(this));
            }
        })
    }

    //记载子弹资源(spine)
    loadbulletSpineRes(bulletImg:string):Promise<sp.SkeletonData>{
        return new Promise<sp.SkeletonData>((resolve, reject) => {
            let res = this.bulletSpineResMap.get(bulletImg);
            if (res) {
                resolve(res);
            }else{
                let resdir = RES_PATH.BULLET_IMAGE + bulletImg + "/" + bulletImg
                // console.log("测试点 加载spine资源444 ", resdir);
                window["AssetsUtil"].loadBundleSpine("FishBundle", resdir, function(asset: sp.SkeletonData){
                    this.bulletSpineResMap.set(bulletImg,asset);
                    resolve(asset);
                }.bind(this));
            }
        })
    }

    //加载鱼网资源
    loadNetRes(netImg:string):Promise<cc.SpriteFrame>{
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            let res = this.netResMap.get(netImg);
            if (res) {
                resolve(res);
            }else{
                let resdir = RES_PATH.BULLET_NET_IMAGE + netImg
                window["AssetsUtil"].loadBundleImg("FishBundle", resdir, null, function(asset: cc.SpriteFrame){
                    this.netResMap.set(netImg,asset);
                    resolve(asset);
                }.bind(this));
            }
        })
    }
    
     //加载鱼网资源(spine)
    loadNetSpineRes(netImg:string):Promise<sp.SkeletonData>{
        return new Promise<sp.SkeletonData>((resolve, reject) => {
            let res = this.netSpineResMap.get(netImg);
            if (res) {
                resolve(res);
            }else{
                let resdir = RES_PATH.BULLET_NET_IMAGE + netImg + "/" + netImg
                // console.log("测试点 加载spine资源555 ", resdir);
                window["AssetsUtil"].loadBundleSpine("FishBundle", resdir, function(asset: sp.SkeletonData){
                    this.netSpineResMap.set(netImg, asset);
                    resolve(asset);
                }.bind(this));
            }
        })
    }

    //加载彩盘资源
    loadWheelTextRes(wheelKey:string):Promise<cc.SpriteFrame>{
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            let res = this.wheelResMap.get(wheelKey);
            if (res) {
                resolve(res);
            }else{
                i18nMgr._getSprite(RES_PATH.GAME_WHEEL_TEXT_IMAGE + wheelKey, (spriteFrame) => {
                    if (spriteFrame) {
                        this.wheelResMap.set(wheelKey,spriteFrame);
                        resolve(spriteFrame);
                    }else{
                        reject();
                    }
                });
            }
        })
    }

    //加载彩盘鱼资源
    loadWheelFishNetRes(killImg:string):Promise<cc.SpriteFrame>{
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            let res = this.wheelFishResMap.get(killImg);
            if (res) {
                resolve(res);
            }else{
                window["AssetsUtil"].loadBundleImg("FishBundle", RES_PATH.WHEEL_FISH_ICON + killImg, null, function(asset: cc.SpriteFrame){
                    this.wheelFishResMap.set(killImg,asset);
                    resolve(asset);
                }.bind(this));
            }
        })
    }

    //加载鱼来了资源
    loadFishComingRes(fishId:number):Promise<cc.SpriteFrame>{
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            let res = this.fishComingResMap.get(fishId);
            if (res) {
                resolve(res);
            }else{
                i18nMgr._getSprite(RES_PATH.FISH_COMING_TXT + fishId, (spriteFrame) => {
                    if (spriteFrame) {
                        this.fishComingResMap.set(fishId,spriteFrame);
                        resolve(spriteFrame);
                    }else{
                        reject();
                    }
                });
            }
        })
    }

    //加载boss来了资源bossComingResMap
    loadbossComingRes(fishId:number){
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            let res = this.bossComingResMap.get(fishId);
            if (res) {
                resolve(res);
            }else{
                i18nMgr._getSprite(RES_PATH.BOSS_COMING_TXT + fishId, (spriteFrame) => {
                    if (spriteFrame) {
                        this.bossComingResMap.set(fishId,spriteFrame);
                        resolve(spriteFrame);
                    }else{
                        reject();
                    }
                });
            }
        })
    }

    //加载结算彩带资源jieSuanResMap
    loadjieSuanRes(fishId:number){
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            let res = this.jieSuanResMap.get(fishId);
            if (res) {
                resolve(res);
            }else{
                window["AssetsUtil"].loadBundleImg("FishBundle", RES_PATH.JIE_SUAN_RABOON + fishId + "_jiesuan01", null, function(asset: cc.SpriteFrame){
                    this.jieSuanResMap.set(fishId,asset);
                    resolve(asset);
                }.bind(this));
            }
        })
    }

    //加载图鉴鱼图片资源
    loadfishBookRes(illustrated:string){
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            let res = this.fishBookResMap.get(illustrated);
            if (res) {
                resolve(res);
            }else{
                window["AssetsUtil"].loadBundleImg("FishBundle", RES_PATH.WHEEL_FISH_ICON + illustrated, null, function(asset: cc.SpriteFrame){
                    this.fishBookResMap.set(illustrated,asset);
                    resolve(asset);
                }.bind(this));
            }
        })
    }

    //加载物品掉落图片资源
    loadPropPrizeRes(itemIdx:string){
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            let res = this.propPrizeResMap.get(itemIdx);
            if (res && res.getTexture()) {
                resolve(res);
            }else{
                let icon = GlobalCsvData.getInstance().getItemConfById(Number(itemIdx)).icon;
                window["AssetsUtil"].loadBundleImg("FishBundle", RES_PATH.ITEM_ICO_PATH + icon, null, function(asset: cc.SpriteFrame){
                    this.propPrizeResMap.set(itemIdx,asset);
                    resolve(asset);
                }.bind(this));
            }
        })
    }

    //加载高倍击杀
    loadKillBosseRes(fishId:number){
        return new Promise<cc.SpriteFrame>((resolve, reject) => {
            let res = this.KillBossResMap.get(fishId);
            if (res) {
                resolve(res);
            }else{
                i18nMgr._getSprite(RES_PATH.KILL_BOSS_TEXT + fishId, (spriteFrame) => {
                    if (spriteFrame) {
                        this.KillBossResMap.set(fishId,spriteFrame);
                        resolve(spriteFrame);
                    }else{
                        reject();
                    }
                });
            }
        })
    }
}