import GlobalCsvData from "../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, MAX_ZINDEX } from "../../Data/GlobalDefine";
import GlobalUserData from "../../Data/GlobalUserData";
import { BundleMgr } from "../../Manager/BundleManager";
import { IMap } from "../Define/GameInterface";
import { NormalFishManager } from "../Core/Fish/NormalFishManager";
import { GameUIManager } from "../Notice/GameUITips/GameUIManager";
import AudioManager from "../../Manager/AudioManager";
import { AUDIO_RES_PATH } from "../../Data/GlobalAudioDefine";
import GameDefine from "../Define/GameDefine";
import SkillFishManager from "../Core/Fish/SkillFishManager";
import { Interface } from "../../Utils/Global";
import TaskManager from "../GamePeri/Task/TaskManager";
import EventDispatcher from "../../Manager/EventDispatcher";
import { GAME_MSG_TYPE } from "../../Config/MessageType";
import GuidanceManager from "../../PersistNode/MemberNode/PlayerGuidance/GuidanceManager";

const { ccclass, property } = cc._decorator;

@ccclass()
export class MapManager extends cc.Component {
    public curInfo: IMap = null;          // 地图信息

    @property(cc.Label)
    duration: cc.Label = null;

    @property(cc.Label)
    fishCount: cc.Label = null;

    @property(sp.Skeleton)
    changeScene: sp.Skeleton = null;

    @property(cc.Node)
    changeMapMask:cc.Node = null;

    private static instance: MapManager = null!;
    static getInstance(): MapManager {
        return MapManager.instance;
    }

    lastMusicName:string = null;
    goldCount:number = 0;
    // remainTime:number = -1;
    // private _changeAnimTime: number = 0;
    // public get changeAnimTime(): number {
    //     if(this._changeAnimTime == 0){
    //         //@ts-ignore
    //         this._changeAnimTime = this.changeScene.skeletonData._skeletonCache.animations[0].duration;
    //         if(this._changeAnimTime == null){
    //             this._changeAnimTime = 3;
    //         }
    //     }
        
    //     return this._changeAnimTime;
    // }

    onLoad() {
        MapManager.instance = this;
        Interface.setPosition(this.node,this.duration.node,
            new cc.Vec2(cc.view.getVisibleSize().width -  20, cc.view.getDesignResolutionSize().height - 88));

        Interface.setPosition(this.node,this.fishCount.node,
            new cc.Vec2(cc.view.getVisibleSize().width -  20, cc.view.getDesignResolutionSize().height - 110));

        this.duration.string = ""
        this.fishCount.string = ""
        this.changeScene.node.active = false
        this.changeScene.node.zIndex = MAX_ZINDEX

        this.setRenderComponentMaterial(0.02,0.01)
    }

    update(dt)
    {
        if(cc.sys.isBrowser && GlobalUserData.getGuidanceComplete()){
            if (this.curInfo) {
                // let nowDate = new Date().getTime() + window["gameData_ctr"].getSystemOffsetMs();
                // let playedTime = (nowDate - this.curInfo.createTime) / 1000;
                // let remainTime = this.curInfo.duration - playedTime;
                // this.duration.string = `换场:${remainTime.toFixed(0)} MapId:${this.curInfo.mapId}`
                // this.fishCount.string = `鱼数:${NormalFishManager.getInstance().getFishCount()} 金币:${this.goldCount}`
            }
        }

        // if(this.remainTime == -1){
        //     let nowDate = new Date().getTime() + window["gameData_ctr"].getSystemOffsetMs();
        //     let playedTime = (nowDate - this.curInfo.createTime) / 1000;
        //     this.remainTime = this.curInfo.duration - playedTime;
        // }else{
        //     this.remainTime -= dt;
        // }
        
        // if((this.remainTime <= this.changeAnimTime && this.remainTime >= 0) && !this.changeScene.node.active){
        //     this.changeScene.node.active = true
        //     this.changeScene.setAnimation(0, "Transitions", false);
        //     this.changeScene.setCompleteListener(() => {
        //         this.remainTime = -1;
        //         this.changeScene.node.active = false;
        //     })
        // }
    }

    //初始化场景地图信息
    initMapInfo(mapInfo: any,resolve?: Function, progress?: Function){
        this.curInfo = mapInfo;
        // console.log("初始化地图资源id>>>",this.curInfo.mapId)
        this.changeMapById(this.curInfo.mapId,resolve,progress);
        TaskManager.getInstance().setMapId(this.curInfo.mapId);
    }
    
    //切换场景地图信息
    switchMapInfo(mapInfo: any): void {
        this.curInfo = mapInfo;
        // console.log("切换场景地图资源id>>>",this.curInfo.mapId)
        this.changeMapById(this.curInfo.mapId,null,null,true);
        TaskManager.getInstance().setMapId(this.curInfo.mapId,false)

        if(this.curInfo.removeFish){
            NormalFishManager.getInstance().setAllFishLeave();
        }

        GameUIManager.getInstance().showTransitionBossComing(this.curInfo.mapId);
    }

    playRoomBGM(){
        if(this.curInfo.mapId == 103 || this.curInfo.mapId == 104){
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_yuchao_laixi,true);
        }

        let bgMusic = GlobalCsvData.getInstance().getMapConfById(this.curInfo.mapId)?.bgMusic;
        if(bgMusic == null || bgMusic == "" || this.lastMusicName == bgMusic) return;
        this.lastMusicName = bgMusic;
        AudioManager.getInstance().playMusicSync(AUDIO_RES_PATH[GlobalCsvData.getInstance().getMapConfById(this.curInfo.mapId).bgMusic],true);
    }

    changeMapById(mapId: number,resolve?: Function,progress?: Function,isShowAnima?:boolean): void {
        this.playRoomBGM();
        this.switchBossMap(mapId);

        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_CHANGE_MAP,mapId)

        if (!GlobalCsvData.getInstance().getMapConfById(mapId)){
            // console.log(`地图${mapId}配置资源有问题`)
            progress && progress(1)
            resolve && resolve()
        }else{
            let imgPath = "Map/" +  GlobalCsvData.getInstance().getMapConfById(mapId).bgRes;
            window["AssetsUtil"].loadBundleImg("FishBundle", imgPath, null, function(asset: cc.SpriteFrame){
                if(cc.isValid(this.node)){
                    if(progress){
                        // console.log(`加载地图:${imgPath}成功!`);
                        this.node.getComponent(cc.Sprite).spriteFrame = asset;
                        progress && progress(1)
                        resolve && resolve()
                    }

                    if(isShowAnima){//游戏中切换场景
                        this.changeScene.node.active = true
                        this.changeScene.setAnimation(0, "Transitions", false);
                        this.changeScene.setCompleteListener(() => {
                            this.changeScene.node.active = false
                            GuidanceManager.getInstance().showGuidance()
                        })
                        this.changeMapMask.active = true;
                        this.changeMapMask.width = this.node.width;
                        this.changeMapMask.getChildByName("mapBg").getComponent(cc.Sprite).spriteFrame = asset;
                        cc.tween(this.changeMapMask)
                            .delay(3)
                            .to(2 , { width : 0 })
                            .call(()=>{
                                this.changeMapMask.active = false;
                                this.node.getComponent(cc.Sprite).spriteFrame = asset;
                            })
                            .start();
                    }
                }
            }.bind(this));

                    // console.log(`加载地图:${imgPath}失败!`);
                    // progress && progress(1)
                    // resolve && resolve()
        }
    }

    //获取当前地图信息
    getCurMapInfo() {
        return this.curInfo;
    }

    //是否允许使用冰冻技能
    canUseSkillFrozen() {
        let nowDate = new Date().getTime() + window["gameData_ctr"].getSystemOffsetMs();
        let playedTime = (nowDate - this.curInfo.createTime) / 1000;
        let remainTime = this.curInfo.duration - playedTime;

        return remainTime >= this.curInfo.disableFrozenTime
    }

    switchBossMap(mapId:number = this.getCurMapInfo()?.mapId){
        if(!mapId) return;
        let stageFishId = GlobalCsvData.getInstance().getMapConfById(mapId)?.stageFishId;
        if(stageFishId == null) return;

        let resId = GlobalCsvData.getInstance().getFishInfoById(stageFishId)?.resId;
        // if(resId == GameDefine.FISHID.ABUSS_DEMONS){
        //     GameScene.getInstance().showMaskLight();
        // }else{
        //     GameScene.getInstance().hideMaskLight();
        // }

        if(resId == GameDefine.FISHID.HOLY_DRAGON || resId == GameDefine.FISHID.FLAME_PHOENIX){
            SkillFishManager.getInstance().loadSkillBossFire(resId);
        }else{
            SkillFishManager.getInstance().deleteSkillBossFire();
        }
    }

    setRenderComponentMaterial(speedFactor:number, strengthFactor:number) {
        this.node.getComponents(cc.RenderComponent).forEach(renderComponent => {
            let material: cc.Material = renderComponent.getMaterial(0);
            material.setProperty("speedFactor", speedFactor);
            material.setProperty("strengthFactor", strengthFactor);
            renderComponent.setMaterial(0, material);
        });

        let material = this.changeMapMask.children[0].getComponent(cc.Sprite).getMaterial(0);
        material.setProperty("speedFactor",speedFactor)
        material.setProperty("strengthFactor",strengthFactor)
    }
}
