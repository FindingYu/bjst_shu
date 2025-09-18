import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, PrizeType, RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
// import DayTaskManager from "../../../Hall/HallPop/DayTaskReward/DayTaskManager";
import { BundleMgr } from "../../../Manager/BundleManager";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import GameData from "../../Core/Player/GameData";
import GameDefine from "../../Define/GameDefine";
import { ITaskData } from "../../Define/GameInterface";
import { GameProxy } from "../../GameProxy";
import GameResManager from "../../Resource/GameResManager";
import LuckFuka from "../LuckFuka/LuckFuka";
import TriggerGuideIdMgr from "../TriggerGuide/TriggerGuideIdMgr";
import GreatReward from "./GreatReward";
import MiniGame from "./MiniGame";
import NewHandTask from "./NewHandTask";
import TaskComing from "./TaskComing";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TaskManager extends cc.Component {

    @property(sp.Skeleton)
    taskTips:sp.Skeleton = null;
    /**切换 */
    @property(cc.Node)
    switchBtn:cc.Node = null;
    /**活跃值 */
    @property(cc.Node)
    activeBtn:cc.Node = null;
    /**红点 */
    @property(cc.Node)
    redDot:cc.Node = null;

    private newHandPrefab: cc.Prefab = null;
    private taskCommingPrefab: cc.Prefab = null;
    private miniGamePrefab: cc.Prefab = null;
    private greatRewardPrefab: cc.Prefab = null;

    private taskNew: ITaskData = null; //玩家新手任务
    private taskCommingNode:cc.Node = null; //任务来了
    private newHandTaskNode:cc.Node = null; //新手任务节点
    private miniGameNode:cc.Node = null; // 小游戏入口
    private greatRewardNode:cc.Node = null; //洪福巨奖
    private luckFuKaNode:cc.Node = null; //抽福卡

    public miniGameName:string = ""
    public roomId:number = 0
    public mapId:number = 0

    private static instance: TaskManager = null;
    public static getInstance(): TaskManager {
        return TaskManager.instance;
    }

    onLoad() {
        this.node.opacity = GlobalUserData.getGuidanceComplete() ? 255 : 0
        TaskManager.instance = this;
        this.taskTips.node.active = false
        this.switchBtn.active = false
        this.activeBtn.active = false
        this.redDot.active = false

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_TASK_CHANGE, this.response, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_GET_TASK_PRIZE, this.response, this);
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_TASK_CHANGE, this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_GET_TASK_PRIZE, this);
    }

    response(eventName:string,data:any){
        // this.redDot.active = this.activeBtn.active && (DayTaskManager.getInstance().taskEveryDaysComplete.length > 0 || DayTaskManager.getInstance().boxLinqu())
    }

    /**获取任务数据 */
    proGetTaskList(data:any){
        // if (data.taskNew) {
        //     this.taskNew = data.taskNew
        //     this.taskNew.type = GameDefine.TaskType.NEW_HAND

        //     DayTaskManager.getInstance().isTaskNew = true;
        // }else if (data.taskRound) {
        //     this.taskNew = data.taskRound
        //     this.taskNew.type = GameDefine.TaskType.ROUND
        //     DayTaskManager.getInstance().isTaskNew = false;

        //     if(DayTaskManager.getInstance().taskEveryDaysComplete.length > 0 || DayTaskManager.getInstance().boxLinqu()){
        //         FreeRedManager.getInstance().setRedData(OPEN_UI_ID.DAILY_TASK_UI);
        //     }
        // }

        this.showInitTask()
        // SkillManager.getInstance().trigerGudance()
    }

    showInitTask(){
        this.switchBtn.active = false
        this.activeBtn.active = false
        this.redDot.active = false

        if(!GameData.getIsGoldRoom() && !GameData.getIsDiamondsRoom()){
            // if (this.miniGameName) {
            //     if (this.mapId%100 >= 2) { //中高级房间才有小游戏
            //         this.showMiniGame(()=>{
            //             if (this.taskNew) {
            //                 this.switchBtn.active = true

            //                 if (this.taskNew.type == GameDefine.TaskType.ROUND) {
            //                     this.showEveryDayTask()
            //                 }
            //             }else{
            //                 this.showEveryDayTask()
            //                 if(GlobalCsvData.getInstance().getGreatAwardConfById(this.roomId)){
            //                     this.switchBtn.active = true
            //                 }
            //             }
            //         })
            //     }else{
            //         if (this.taskNew) {
            //             this.showNewHandAction(()=>{
            //                 this.switchBtn.active = true
            //                 if (this.taskNew.type == GameDefine.TaskType.ROUND) {
            //                     this.showEveryDayTask()
            //                 }
            //             })
            //         }else{
            //             this.showEveryDayTask()
            //             if(GlobalCsvData.getInstance().getGreatAwardConfById(this.roomId)){
            //                 this.showGreatReward(()=>{
            //                     this.switchBtn.active = true
            //                 })
            //             }else{
            //                 this.showMiniGame(null)
            //             }
            //         }
            //     }
            // }else{
            //     if (this.taskNew) {
            //         this.showNewHandAction(null)

            //         if (this.taskNew.type == GameDefine.TaskType.ROUND) {
            //             this.showEveryDayTask()
            //         }
            //     }else{
            //         // this.showEveryDayTask()
            //         if(GlobalCsvData.getInstance().getGreatAwardConfById(this.roomId)){
            //             this.showGreatReward(null)
            //         }
            //     }
            // }
        }else{
            if(GameData.getIsGoldRoom()){
                // if(GlobalCsvData.getInstance().getGreatAwardConfById(this.roomId)){
                //     this.showGreatReward(null);
                //     this.switchBtn.active = false;
                // }
            }else{
                // this.showEveryDayTask()
                // this.showLuckFuKaNode();
                // if(GlobalCsvData.getInstance().getGreatAwardConfById(this.roomId)){
                //     this.switchBtn.active = true;
                // }
            }
            
        }
    }

    showChangeTask(){
        this.switchBtn.active = false
        this.activeBtn.active = false
        this.redDot.active = false

        if (this.miniGameName) {
            this.showMiniGame(()=>{
                if (this.taskNew) {
                    this.switchBtn.active = true

                    if (this.taskNew.type == GameDefine.TaskType.ROUND) {
                        this.showEveryDayTask()
                    }
                }else{
                    this.showEveryDayTask()
                    if(GlobalCsvData.getInstance().getGreatAwardConfById(this.roomId)){
                        this.switchBtn.active = true
                    }
                }
            })
        }else{
            if (this.taskNew) {
                this.showNewHandAction(null)

                if (this.taskNew.type == GameDefine.TaskType.ROUND) {
                    this.showEveryDayTask()
                }
            }else{
                this.showEveryDayTask()
                if(GlobalCsvData.getInstance().getGreatAwardConfById(this.roomId)){
                    this.showGreatReward(null)
                }
            }
        }
    }

    /**新手任务 */
    async showNewHandAction(callBack :Function){
        this.activeBtn.active = false
        this.redDot.active = false
        if (!cc.isValid(this.taskCommingNode)) {
            this.taskCommingPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.taskCommingPrefab,RES_PATH.TASK_COMMING_PREFEB)
            if (cc.isValid(this.node)) {
                this.taskCommingNode = cc.instantiate(this.taskCommingPrefab);
                this.node.addChild(this.taskCommingNode) 
            }
        }

        this.taskCommingNode.getComponent(TaskComing).showAction(async ()=>{
            if (!cc.isValid(this.newHandTaskNode)) {
                this.newHandPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.newHandPrefab,RES_PATH.NEW_HAND_PREFEB)
                if (cc.isValid(this.node)) {
                    this.newHandTaskNode = cc.instantiate(this.newHandPrefab);
                    this.node.addChild(this.newHandTaskNode)
                }
            }
            let itemComp = this.newHandTaskNode.getComponent(NewHandTask)
            itemComp.setNewHandTaskInfo(this.taskNew)
            itemComp.showNewHandTask(callBack)
        })
    }

    /**小游戏 */
    async showMiniGame(callBack :Function){
        if (!cc.isValid(this.miniGameNode)) {
            this.miniGamePrefab = await GameResManager.getInstance().loadPrefab(this.node,this.miniGamePrefab,RES_PATH.MINI_GAME_PREFEB)
            if(cc.isValid(this.node)){
                this.miniGameNode = cc.instantiate(this.miniGamePrefab);
                this.node.addChild(this.miniGameNode)
            }  
        }
        let itemComp = this.miniGameNode.getComponent(MiniGame)
        itemComp.showMiniGame(this.miniGameName,callBack)
    }

    /**显示每日任务 */
    showEveryDayTask(){
        if(GameData.getIsBigFight() || GameData.getIsGoldRoom()) return;
        
        this.activeBtn.active = true
        // this.redDot.active = this.activeBtn.active && (DayTaskManager.getInstance().taskEveryDaysComplete.length > 0 || DayTaskManager.getInstance().boxLinqu())
    }

    /**显示奖励任务 */
    showRewardTask(){
        if(!PopupManager.getInstance().checkInterval()) return;
        PopupManager.getInstance().showRewardTaskUI()
    }

    /**显示洪福巨奖 */
    async showGreatReward(callBack :Function){
        if (!cc.isValid(this.greatRewardNode)) {
            this.greatRewardPrefab = await GameResManager.getInstance().loadPrefab(this.node,this.greatRewardPrefab,RES_PATH.GREAT_REWARD_PREFEB)
            if(cc.isValid(this.node)){
                this.greatRewardNode = cc.instantiate(this.greatRewardPrefab);
                this.node.addChild(this.greatRewardNode)
            }
        }
        let itemComp = this.greatRewardNode.getComponent(GreatReward)
        itemComp.showGreatReward(callBack)
    }

    /**显示抽福卡 */
    async showLuckFuKaNode(){
        if (!cc.isValid(this.luckFuKaNode)) {
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.GAME_LUCK_FUKA, function(res: cc.Prefab){
                if(cc.isValid(this.node)){
                    this.luckFuKaNode = cc.instantiate(res);
                    this.node.addChild(this.luckFuKaNode);
                    this.luckFuKaNode.setPosition(780,720);
                    this.luckFuKaNode.getComponent(LuckFuka).init();
                }
            }.bind(this));
        }
    }

    updateLuckFKFireNum(){
        if (cc.isValid(this.luckFuKaNode)) {
            this.luckFuKaNode.getComponent(LuckFuka).updateUI(true);
        }
    }

    /**切换任务 */
    switchTask(){
        if(GameData.getIsDiamondsRoom()){
            if (cc.isValid(this.greatRewardNode) && this.greatRewardNode.opacity > 0) {
                this.switchBtn.active = false
                let itemComp = this.greatRewardNode.getComponent(GreatReward)
                itemComp.clearGreatReward(()=>{
                    this.scheduleOnce(()=>{
                        this.switchBtn.active = true
                        this.luckFuKaNode.getComponent(LuckFuka).show(null);
                    },0.3)
                })
            }else{
                this.switchBtn.active = false
                this.luckFuKaNode.getComponent(LuckFuka).hide(()=>{
                    if(GlobalCsvData.getInstance().getGreatAwardConfById(this.roomId)){
                        this.scheduleOnce(()=>{
                            this.switchBtn.active = true
                            this.showGreatReward(null)
                        },0.3)
                    }
                });
            }
        }else{
             if (cc.isValid(this.miniGameNode)) {
                let itemComp = this.miniGameNode.getComponent(MiniGame)
                this.switchBtn.active = false
                itemComp.hideMiniGame(()=>{
                    if (this.taskNew) {
                        this.showNewHandAction(()=>{
                            this.switchBtn.active = true

                            if (this.taskNew.type == GameDefine.TaskType.ROUND) {
                                this.showEveryDayTask()
                            }
                        })
                    }else{
                        this.showEveryDayTask()
                        if(GlobalCsvData.getInstance().getGreatAwardConfById(this.roomId)){
                            this.showGreatReward(()=>{
                                this.switchBtn.active = true
                            })
                        }
                    }
                })
            }else if (cc.isValid(this.newHandTaskNode)) {
                TriggerGuideIdMgr.getInstance().hideTrigerGudance(3)
                this.switchBtn.active = false
                let itemComp = this.newHandTaskNode.getComponent(NewHandTask)
                itemComp.clearNewHandTask(()=>{
                    this.showChangeTask()
                })
            }else if (cc.isValid(this.greatRewardNode)) {
                this.switchBtn.active = false
                let itemComp = this.greatRewardNode.getComponent(GreatReward)
                itemComp.clearGreatReward(()=>{
                    this.showChangeTask()
                })
            }
        }
    }

    /**领取任务奖励 */
    proTaskReceiveReward(data:any){
        if (data.taskData) {
            this.taskNew = data.taskData
            this.taskNew.type = data.taskType
            if (cc.isValid(this.newHandTaskNode)) {
                let itemComp = this.newHandTaskNode.getComponent(NewHandTask)
                let switchBtnActive = this.switchBtn.active
                this.switchBtn.active = false
                itemComp.clearNewHandTask(()=>{
                    PopupManager.getInstance().showPrizeUI(data.reward,PrizeType.COMMON,()=>{
                        this.showNewHandAction(()=>{
                            this.switchBtn.active = switchBtnActive

                            if (this.taskNew.type == GameDefine.TaskType.ROUND) {
                                this.showEveryDayTask()
                            }
                        })
                    })
                }) 
            }
        }else {
            if(data.reward && data.reward.length > 0){
                if (cc.isValid(this.newHandTaskNode)) {
                    let itemComp = this.newHandTaskNode.getComponent(NewHandTask)
                    let switchBtnActive = this.switchBtn.active
                    this.switchBtn.active = false
                    itemComp.clearNewHandTask(()=>{
                        PopupManager.getInstance().showPrizeUI(data.reward,PrizeType.COMMON,()=>{
                            this.switchBtn.active = switchBtnActive
                            this.retrieveTask()
                        })
                    }) 
                }else{
                    PopupManager.getInstance().showPrizeUI(data.reward,PrizeType.COMMON,()=>{
                        this.retrieveTask()
                    })
                }
            }else{
                this.retrieveTask()
            }
        }
    }

    /**任务进度通知 */
    proTaskAdvanceNotice(data:any){
        /**新手任务 */
        if (data.advanceNew) {
            this.taskNew = data.advanceNew
            this.taskNew.type = GameDefine.TaskType.NEW_HAND
            if (cc.isValid(this.newHandTaskNode)) {
                let itemComp = this.newHandTaskNode.getComponent(NewHandTask)
                itemComp.updateNewHandTaskInfo(this.taskNew)
            }
        }else if (data.advanceRound) {
            this.taskNew = data.advanceRound
            this.taskNew.type = GameDefine.TaskType.ROUND
            if (cc.isValid(this.newHandTaskNode)) {
                let itemComp = this.newHandTaskNode.getComponent(NewHandTask)
                itemComp.updateNewHandTaskInfo(this.taskNew)
            }
        }
    }

    getEveryDayTaskNode(){
        if (cc.isValid(this.newHandTaskNode)) {
            return  this.newHandTaskNode
        }else if (cc.isValid(this.miniGameNode)) {
            return this.miniGameNode
        }else if (cc.isValid(this.greatRewardNode)) {
            return this.greatRewardNode
        }
    }

    setMapId(mapId:number,init:boolean = true){
        this.mapId = mapId
        this.roomId = window["config_ctr"].getMapConfigById(this.mapId).roomId;
        let roomItem = window["config_ctr"].getFishRoomMsgById(this.roomId);
        if(roomItem){
            this.miniGameName = roomItem.gameName 
        }
        
        if (!init) {
           this.retrieveTask()
        }
    }

    retrieveTask(){
        this.taskNew = null
        if (cc.isValid(this.miniGameNode)) {
            this.miniGameNode.destroy()
        }else if (cc.isValid(this.newHandTaskNode)) {
            this.newHandTaskNode.destroy()
        }
        // else if (cc.isValid(this.greatRewardNode)) {
        //     this.greatRewardNode.destroy()
        // }
        GameProxy.getInstance().sendDataEvent(ProtoId.TASK_GET_LIST,{});
    }

    /**新手任务完成 */
    checkTaskNewOver(){
        // if(!this.taskNew || this.taskNew.type != GameDefine.TaskType.NEW_HAND){
        //     return true
        // }

        // return false
        return true;
    }
}