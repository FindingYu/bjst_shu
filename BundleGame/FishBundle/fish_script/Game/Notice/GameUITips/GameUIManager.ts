import GlobalCsvData, { EFishComing, EFishType } from '../../../Data/GlobalCsvDatafish';
import { BUNDLE_GAME, MAX_ZINDEX, RES_PATH } from '../../../Data/GlobalDefine';
import GlobalUserData from '../../../Data/GlobalUserData';
import { BundleMgr } from '../../../Manager/BundleManager';
import PopupManager from '../../../Manager/PopupManager';
import KillBossTip, { IFishHighMulti } from './KillBossTip';
import FishComing from './FIshComing/FishComing';
import FishBossComing from './FIshComing/FishBossComing';
import RoomBossComing from './FIshComing/RoomBossComing';
import TransitionBossComing from './FIshComing/TransitionBossComing';
import UnlockRoom from './UnlockRoom/UnlockRoom';
import EventDispatcher from '../../../Manager/EventDispatcher';
import { GAME_MSG_TYPE } from '../../../Config/MessageType';
import { Interface } from '../../../Utils/Global';
import GameGm from '../../Gm/GameGm';
import { GameScene } from '../../GameScene';
import GameData from '../../Core/Player/GameData';
import PirateTalent from '../../GamePeri/PirateTalent/PirateTalent';
import { WEB_SOCKET_CONFIG } from '../../../Config/LoginConfig';
import KillBossShowUI from '../KillBossShow/KillBossShowUI';
import PersistRootManager from '../../../PersistNode/PersistRootManager';

const { ccclass, property } = cc._decorator;
@ccclass()
export class GameUIManager extends cc.Component {

    private static instance: GameUIManager = null;
    /**GM工具 */
    @property(cc.Node)
    GMTools:cc.Node = null;
    /**GM工具 */
    GMView:cc.Node = null;

    /**走马灯节点 */
    private noticeBar:cc.Node = null;
    /**鱼来了节点 */
    private fishComing:cc.Node = null;
    /**赏金鱼来了节点 */
    private rewardFishComing:cc.Node = null;
    /**解锁房间进度节点 */
    private unlockRoom:cc.Node = null;
    /**击杀Boss节点 */
    private killBossTip:cc.Node = null;
    /**提示解锁房间 进入下一个房间需要重置*/
    showUnlockTipNum = 0;
    /**boss来了节点 */
    private roomBossComing:cc.Node = null;
    /**转场boss来了节点 */
    private transitionBossComing:cc.Node = null;
    /**海贼达人榜 */
    private pirateTalent:cc.Node = null;
    /**提示解锁红包房间 一个房间提示一次*/
    showUnlockRedTipNum = 0;
    /**海皇结算展示 */
    private killBossShow:cc.Node = null;

    public static getInstance(): GameUIManager {
        return GameUIManager.instance;
    }

    onLoad() {
        GameUIManager.instance = this;
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, this.hideAllView, this);
        
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);
    }

    start(){
        this.showUnlockRoom(true);
        this.showPirateTalent();
    }

    initUI(){
        if(cc.isValid(this.pirateTalent)){
            this.pirateTalent.getComponent(PirateTalent).sendData();
        }
    }

    /**解锁房间进度 */
    showUnlockRoom(isInit:boolean = false){
        // let roomInfo = GlobalCsvData.getInstance().getNextRoomById(window["net_ctr"].getRoomType());
        // if(roomInfo && !GameData.getIsBigFight()){
        //     if(roomInfo.id == ROOM_ID.RED_GOLD_ROOM && !GlobalUserData.getNewState()){
        //         return;
        //     }
        //     if(cc.isValid(this.unlockRoom)){
        //         this.unlockRoom.getComponent(UnlockRoom).init(roomInfo,isInit);
        //         return;
        //     }
        //     BundleMgr.getInstance().loadRes4Bundle(BUNDLE_GAME,RES_PATH.UNLOCKROOM_UI,cc.Prefab,(error,prefab:cc.Prefab)=>{
        //         if(!error){
        //             if(!cc.isValid(this.node)){
        //                 return;
        //             }
        //             this.unlockRoom = cc.instantiate(prefab);
        //             this.node.addChild(this.unlockRoom);
        //             Interface.setPosition(this.node,this.unlockRoom,
        //                 new cc.Vec2(cc.view.getVisibleSize().width - 110, 575));
        //             this.unlockRoom.getComponent(UnlockRoom).init(roomInfo,isInit);
        //         }
        //     })
        // }

        // if(window["net_ctr"].getRoomType() == ROOM_ID.XUANWU_EMPEROR){
        //     PopupManager.getInstance().showUnlockRoomTipUI({roomId:HallManager.getInstance().updateRedRoomState(ERoomType.DIAMONDS) || ROOM_ID.RED_BRONZE_ROOM,isMust:false});
        // }
    }
    /**
     * 解锁房间立即前往界面 
     * @param isMust 是否强制前往
     * @param isInitiative 是否主动前往
     */
    showUnlockRoomTipUI(isMust:boolean,isInitiative?:boolean){
        let player = GameScene.getInstance().getPlayerSelf();
        if(player.getFishSkillFishInfoMap().size > 0 || player.getSkillWing().size > 0){//释放技能鱼不能跳转
            return;
        }
        if(isInitiative || isMust){
            PopupManager.getInstance().showUnlockRoomTipUI({isMust : isMust});
        }else{
            if(this.showUnlockTipNum < 1){
                this.showUnlockTipNum += 1;
                PopupManager.getInstance().showUnlockRoomTipUI({isMust : isMust});
            }
        }
    }
    /**显示鱼来了 */
    showFishComming(data: any){
        if(!this.checkCanShowUI()) return;
        
        //可能动画或者数据不同先写两个类
        let warning = GlobalCsvData.getInstance().getFishInfoById(data.fishId).warning;
        if(warning == EFishComing.FISH_COMING){
            if(cc.isValid(this.fishComing)){
                this.fishComing.getComponent(FishComing).showAction(data);
                return;
            }
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.FISHCOMING_UI, function(prefab: cc.Prefab){
                if(cc.isValid(this.fishComing)){
                    this.fishComing.getComponent(FishComing).showAction(data);
                    return;
                }
                if(!cc.isValid(this.node)){
                    return;
                }
                this.fishComing = cc.instantiate(prefab);
                this.node.addChild(this.fishComing,5);
                let size = cc.view.getDesignResolutionSize();
                this.fishComing.setPosition(780,size.height - 134 - 45);
                this.fishComing.getComponent(FishComing).init(size.width);
                this.fishComing.getComponent(FishComing).showAction(data);
            }.bind(this));
        }else if(warning == EFishComing.BOSS_COMING){
            if(!data||!data.fishId){
                // console.log("BOSS来袭没有鱼Id")
                return;
            }
            let fishType = GlobalCsvData.getInstance().getFishInfoById(data.fishId).fishType;
            if(fishType == EFishType.SKILL_BOSS||fishType == EFishType.REWARD_BOSS){
                if(cc.isValid(this.rewardFishComing)){
                    this.rewardFishComing.getComponent(FishBossComing).showAction(data);
                    return;
                }
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.FISHBOSSCOMING_UI, function(prefab: cc.Prefab){
                    if(cc.isValid(this.rewardFishComing)){
                        this.rewardFishComing.getComponent(FishBossComing).showAction(data);
                        return;
                    }
                    if(!cc.isValid(this.node)){
                        return;
                    }
                    this.rewardFishComing = cc.instantiate(prefab);
                    this.node.addChild(this.rewardFishComing,6);
                    let size = cc.view.getDesignResolutionSize();
                    this.rewardFishComing.setPosition(size.width * 0.5,size.height * 0.6)
                    this.rewardFishComing.getComponent(FishBossComing).showAction(data);
                }.bind(this));
            }else if(fishType == EFishType.ROOM_BOSS){//bossComing
                if(cc.isValid(this.roomBossComing)){
                    this.roomBossComing.getComponent(RoomBossComing).init(data);
                    return;
                }
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.ROOMBOSSCOMING_UI, function(prefab: cc.Prefab){
                    if(cc.isValid(this.roomBossComing)){
                        this.roomBossComing.getComponent(RoomBossComing).init(data);
                        return;
                    }
                    if(!cc.isValid(this.node)){
                        return;
                    }
                    this.roomBossComing = cc.instantiate(prefab);
                    this.node.addChild(this.roomBossComing);
                    this.roomBossComing.getComponent(RoomBossComing).init(data);
                }.bind(this));
            }
        }
    }
    
    // optional string name                    = 1;                        // 玩家昵称
    // optional string icon                    = 2;                        // 玩家头像
    // optional string fishName                = 3;                        // 鱼的名字
    // optional int32 multi                    = 4;                        // 倍率
    // optional int64 gainGold                 = 5;                        // 获取的金币
    // optional string langName                = 7;                        // 鱼的多语言索引
    /**显示击杀Boss提示 */
    showKillBossTip(data:IFishHighMulti){
        if(!this.checkCanShowUI()) return;

        data.gainGold = (data.gainGold);
        if(cc.isValid(this.killBossTip)){
            this.killBossTip.getComponent(KillBossTip).showAction(data);
            return;
        }
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.KILLBOSS_UI, function(prefab: cc.Prefab){
            if(cc.isValid(this.killBossTip)){
                this.killBossTip.getComponent(KillBossTip).showAction(data);
                return;
            }
            if(!cc.isValid(this.node)){
                return;
            }
            this.killBossTip = cc.instantiate(prefab);
            this.node.addChild(this.killBossTip);
            let size = cc.view.getDesignResolutionSize();
            this.killBossTip.setPosition(size.width * 0.5,484)
            this.killBossTip.getComponent(KillBossTip).init(size.width - (size.width - cc.view.getVisibleSize().width)/2);
            this.killBossTip.getComponent(KillBossTip).showAction(data);
        }.bind(this));
    }

    showTransitionBossComing(mapId: any){
        if(!this.checkCanShowUI()) return;

        let fishId = GlobalCsvData.getInstance().getMapConfById(mapId).stageFishId;
        if(fishId == 0) return;
        if(cc.isValid(this.transitionBossComing)){
            this.transitionBossComing.getComponent(TransitionBossComing).init(fishId);
            return;
        }
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.TRANSITIONBOSSCOMING_UI, function(prefab: cc.Prefab){
            if(cc.isValid(this.transitionBossComing)){
                this.transitionBossComing.getComponent(TransitionBossComing).init(fishId);
                return;
            }
            if(!cc.isValid(this.node)){
                return;
            }
            this.transitionBossComing = cc.instantiate(prefab);
            this.node.addChild(this.transitionBossComing,MAX_ZINDEX - 2);
            this.transitionBossComing.getComponent(TransitionBossComing).init(fishId);
        }.bind(this));
    }

    clearBossKillDealy(){
        this.unschedule(this.showKillBossShowdelay);
    }

    showKillBossShow(fishId:number,scoreNum:number,multi:number,cb:Function){
        if(!fishId) return;
        console.log("打败boss")
        this.scheduleOnce(()=>{
            this.showKillBossShowdelay(fishId,scoreNum,multi,cb)
        },2);
    }

    isduanxian = false
    cleanduanxian(){
        this.isduanxian = true
        this.scheduleOnce(()=>{
            this.isduanxian = false
        },3);
        console.log("断线清除BOSS动画11111")
        if(cc.isValid(this.killBossShow)){
            console.log("断线清除BOSS动画2222")
            this.killBossShow.getComponent(KillBossShowUI).clearn()
            this.killBossShow.removeFromParent()
            this.killBossShow = null
            return;
        }
    }

    showKillBossShowdelay(fishId:number,scoreNum:number,multi:number,cb:Function){
        if(this.isduanxian){
            return
        }
        if(cc.isValid(this.killBossShow)){
            console.log("来播放boss动画拉2222")
            this.killBossShow.getComponent(KillBossShowUI).init(fishId,scoreNum,multi,cb);
            return;
        }
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.KILL_BOSS_SHOW_UI, function(prefab: cc.Prefab){
            if(cc.isValid(this.killBossShow)){
                console.log("来播放boss动画拉")
                this.killBossShow.getComponent(KillBossShowUI).init(fishId,scoreNum,multi,cb);
                return;
            }
            if(!cc.isValid(this.node)){
                return;
            }
            console.log("来播放boss动画拉111")
            this.killBossShow = cc.instantiate(prefab);
            this.node.parent.parent.addChild(this.killBossShow,MAX_ZINDEX);
            this.killBossShow.setPosition(780,360);
            this.killBossShow.getComponent(KillBossShowUI).init(fishId,scoreNum,multi,cb);
        }.bind(this));
    }

    showPirateTalent(){
        if(!GameData.getIsBigFight()) return;
        if(cc.isValid(this.pirateTalent)){
            return;
        }
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.PIRATE_TALENT, function(prefab: cc.Prefab){
            if(cc.isValid(this.transitionBossComing)){
                return;
            }
            if(!cc.isValid(this.node)){
                return;
            }
            this.pirateTalent = cc.instantiate(prefab);
            this.node.addChild(this.pirateTalent,0);
            Interface.setPosition(this.node,this.pirateTalent, new cc.Vec2(cc.view.getVisibleSize().width  - 140, 575));
        }.bind(this));
    }

    /**GM */
    onGMClick(){
        if(cc.isValid(this.GMView)){
            this.GMView.active = this.GMView.active ? false : true;
        }else{
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", "Gm/GameGm", function(prefab: cc.Prefab){
               this.GMView = cc.instantiate(prefab);
                this.GMView.setPosition(-cc.view.getDesignResolutionSize().width/2,-cc.view.getDesignResolutionSize().height/2)
                this.GMView.getComponent(GameGm).init()
                window["fish_public_ctr"].getUiParent().addChild(this.GMView);
            }.bind(this));
        }
    }

    /**点击屏幕需要隐藏的界面 */
    hideAllView(){
        // if(cc.isValid(this.GMView)){
        //     this.GMView.active = false;
        // }
    }

    getUnlockRoomProgress(){
        return this.unlockRoom.getComponent(UnlockRoom).unlock_Pro.progress;
    }

    checkCanShowUI(){
        // if(PersistRootManager.getInstance().LoadingNode && PersistRootManager.getInstance().LoadingNode.active){
        //     return false;
        // }

        return true;
    }
}
