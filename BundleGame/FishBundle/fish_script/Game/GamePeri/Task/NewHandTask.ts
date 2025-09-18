import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, BUNDLE_HALL_LAYER, PLAYER_INFO_ITEM, RES_PATH, TaskStateType, TaskTargetType } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nFont } from "../../../i18n/i18nFont";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import AudioManager from "../../../Manager/AudioManager";
import { BundleMgr } from "../../../Manager/BundleManager";
import PopupManager from "../../../Manager/PopupManager";
import MathUtil from "../../../Utils/MathUtils";
import GameDefine from "../../Define/GameDefine";
import { ITaskData } from "../../Define/GameInterface";
import { GameProxy } from "../../GameProxy";
import GameResManager from "../../Resource/GameResManager";
import SkillManager from "../../Skill/SkillManger";
import TriggerGuideIdMgr from "../TriggerGuide/TriggerGuideIdMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class NewHandTask extends cc.Component {

    @property(cc.Node)
    bgImg: cc.Node = null;
    @property(cc.Node)
    wancheng: cc.Node = null;
    @property(cc.Node)
    djlq: cc.Node = null;

    @property(cc.Sprite)
    room_task_bh:cc.Sprite = null;
    @property(cc.Sprite)
    room_task_bhgny:cc.Sprite = null;
    @property(cc.Sprite)
    room_task_bhryy:cc.Sprite = null;
    @property(cc.Sprite)
    room_task_bhryyPao:cc.Sprite = null;
    @property(cc.Sprite)
    room_task_byhd:cc.Sprite = null;
    @property(cc.Sprite)
    room_task_fszd:cc.Sprite = null;
    @property(cc.Sprite)
    room_task_sybd:cc.Sprite = null;
    @property(cc.Sprite)
    room_task_sysd:cc.Sprite = null;
    @property(cc.Sprite)
    room_task_byjjy:cc.Sprite = null;

    @property(cc.Sprite)
    pointPrizeIcon:cc.Sprite = null;
    @property(cc.Sprite)
    pointIcon: cc.Sprite = null;

    @property(cc.Node)
    taskProgress: cc.Node = null;
    @property(cc.Node)
    taskProgressMask: cc.Node = null;
    @property(cc.Label)
    percentLabel: cc.Label = null;

    @property(cc.Sprite)
    prizeIcon1: cc.Sprite = null;
    @property(cc.Label)
    prizeNum1: cc.Label = null;

    @property(cc.Sprite)
    prizeIcon2: cc.Sprite = null;
    @property(cc.Label)
    prizeNum2: cc.Label = null;

    @property(cc.Node)
    taskjl: cc.Node = null;

    private nodeTween:cc.Tween = null;
    private curTask:ITaskData = null;

    onLoad(){
        this.hideTitle()
        this.bgImg.active = false
        this.taskProgressMask.width = 0
        this.percentLabel.string = "0&0"

        this.initI18n();
    }

    initI18n(){
        this.room_task_bh.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_BH);
        this.room_task_bhgny.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_BHGNY);
        this.room_task_bhryy.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_BHRYY);
        this.room_task_byhd.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_BYHD);
        this.room_task_fszd.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_FSZD);
        this.room_task_sybd.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_SYBD);
        this.room_task_byjjy.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_BYJJY);
        this.room_task_sysd.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_SYSD);
        this.djlq.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_DJLQ);
        this.taskjl.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_JL);
        this.wancheng.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_TAKSNEW_WC);
        this.percentLabel.node.getComponent(i18nFont).setI18nPath(RES_PATH.FONT_ITEM_30);
    }

    onDestroy(){
        this.nodeTween?.stop()
    }

    hideTitle(){
        this.room_task_bh.node.active = false;
        this.room_task_bhgny.node.active = false;
        this.room_task_bhryy.node.active = false;
        this.room_task_bhryyPao.node.active = false;
        this.room_task_byhd.node.active = false;
        this.room_task_fszd.node.active = false;
        this.room_task_sybd.node.active = false;
        this.room_task_sysd.node.active = false;
        this.room_task_byjjy.node.active = false;

        this.pointPrizeIcon.node.active = false;
        this.pointIcon.node.active = false;
    }

    /**切换新手任务 */
    showNewHandTask(callBack :Function){
        this.node.position = cc.v3(cc.view.getDesignResolutionSize().width/2, 
            cc.view.getDesignResolutionSize().height + this.bgImg.getChildByName('room_task_frame').getContentSize().height)

        this.nodeTween?.stop()
        this.nodeTween = cc.tween(this.node).to(0.2,{position: cc.v3(cc.view.getDesignResolutionSize().width/2, 
            cc.view.getDesignResolutionSize().height - this.node.getContentSize().height/2)}).call(()=>{
                callBack && callBack()
                this.updateNewHandTaskInfo(this.curTask)
            }).start()    
    }

    /**清理新手任务 */
    clearNewHandTask(callback:Function){
        this.nodeTween?.stop()
        this.nodeTween = cc.tween(this.node).to(0.2,{position: cc.v3(cc.view.getDesignResolutionSize().width/2, 
            cc.view.getDesignResolutionSize().height + this.bgImg.getChildByName('room_task_frame').getContentSize().height)}).call(()=>{
                this.node.destroy()
                callback && callback()
            }).start()    
    }

    /**设置新手任务 */
    setNewHandTaskInfo(taskNew:ITaskData){
        this.curTask = taskNew
        // console.log("更新新手任务",this.curTask.type)
        let newHandTaskConf:any = null
        if (this.curTask.type == GameDefine.TaskType.NEW_HAND) {
            newHandTaskConf = GlobalCsvData.getInstance().getNewHandTaskConfById(this.curTask.id)
        }else{
            newHandTaskConf = GlobalCsvData.getInstance().getRoundTaskConfById(this.curTask.id)
        }
        if (newHandTaskConf) {
            this.hideTitle()
            switch (newHandTaskConf.targetType) {
                case TaskTargetType.GET_GOLD:
                    this.room_task_byhd.node.active = true;
                    this.pointPrizeIcon.node.active = true;
                    break;
                case TaskTargetType.KILL_ANYFISH:
                    this.room_task_bhryy.node.active = true;
                    break;
                case TaskTargetType.LIMIT_BETTERY_KILL_ANYFISH:
                    this.room_task_bhryyPao.node.active = true;
                    if(newHandTaskConf.condition.length > 0){
                        i18nMgr._getSprite(RES_PATH.GAME_SCENE_TAKSNEW_BHRYY + newHandTaskConf.condition[0], (spriteFrame) => {
                            if(cc.isValid(this.room_task_bhryyPao) && spriteFrame){
                                this.room_task_bhryyPao.spriteFrame = spriteFrame
                            }
                        });
                    }
                    break
                case TaskTargetType.SHOOT_BULLET:
                    this.room_task_fszd.node.active = true;
                    break;
                case TaskTargetType.KILL_BONUS_FISH:
                    this.room_task_byjjy.node.active = true;
                    break;
                case TaskTargetType.USE_PROPS:
                    if (newHandTaskConf.condition.length > 0) {
                        if (newHandTaskConf.condition[0] == PLAYER_INFO_ITEM.FROZEN) {
                            this.room_task_sybd.node.active = true;
                          
                            if(this.curTask.state != TaskStateType.COMPLETE && this.curTask.type == GameDefine.TaskType.NEW_HAND){
                                let locakPos = SkillManager.getInstance().getSkillPos(PLAYER_INFO_ITEM.FROZEN)
                                TriggerGuideIdMgr.getInstance().addTrigerGudance(7,cc.v3(locakPos.x,locakPos.y))
                            }
                        }
                        else if (newHandTaskConf.condition[0] == PLAYER_INFO_ITEM.LOCK) {
                            this.room_task_sysd.node.active = true;

                            if(this.curTask.state != TaskStateType.COMPLETE && this.curTask.type == GameDefine.TaskType.NEW_HAND){
                                let locakPos = SkillManager.getInstance().getSkillPos(PLAYER_INFO_ITEM.LOCK)
                                TriggerGuideIdMgr.getInstance().addTrigerGudance(6,cc.v3(locakPos.x,locakPos.y))
                            }
                        }
                    }
                    break;
                case TaskTargetType.KILL_XX_FISH:
                    this.room_task_bh.node.active = true;
                    this.pointIcon.node.active = true;
                    if (newHandTaskConf.condition.length > 0) {
                        let fishInfo = GlobalCsvData.getInstance().getFishInfoById(newHandTaskConf.condition[0])
                        if (fishInfo) {
                            GameResManager.getInstance().loadWheelFishNetRes(fishInfo.killImg).then((fishIcon:cc.SpriteFrame)=>{
                                if(cc.isValid(this.pointIcon)){
                                    this.pointIcon.spriteFrame = fishIcon
                                }
                            }); 
                        }
                    }
                   
                    break;
                case TaskTargetType.KILL_SKILL_FISH:
                    this.room_task_bhgny.node.active = true;
                    break;
                default:
                    break;
            }

            if (newHandTaskConf.reward.length > 0) {
                if(newHandTaskConf.reward[0]){
                    this.prizeIcon1.node.active = true
                    this.prizeNum1.node.active = true
                    let icon = GlobalCsvData.getInstance().getItemConfById(newHandTaskConf.reward[0].id).icon;
                    window["AssetsUtil"].loadBundleImg("FishBundle", icon, null, function(res: cc.SpriteFrame){
                        if(cc.isValid(this.prizeIcon1)){
                            this.prizeIcon1.spriteFrame = res
                        }
                    }.bind(this));
        
                    this.prizeNum1.string = "x" + MathUtil.goldZhuangH(newHandTaskConf.reward[0].count)
                }else{
                    this.prizeIcon1.node.active = false
                    this.prizeNum1.node.active = false
                }

                if(newHandTaskConf.reward[1]){
                    this.prizeIcon2.node.active = true
                    this.prizeNum2.node.active = true
                    let icon = GlobalCsvData.getInstance().getItemConfById(newHandTaskConf.reward[1].id).icon;
                    window["AssetsUtil"].loadBundleImg("FishBundle", icon, null, function(res: cc.SpriteFrame){
                        if(cc.isValid(this.prizeIcon2)){
                            this.prizeIcon2.spriteFrame = res
                        }
                    }.bind(this));
        
                    this.prizeNum2.string = "x" +  MathUtil.goldZhuangH(newHandTaskConf.reward[1].count) 
                }else{
                    this.prizeIcon2.node.active = false
                    this.prizeNum2.node.active = false
                }
            }   
        }
    }

    /**更新任务界面 */
    updateNewHandTaskInfo(taskNew:ITaskData){
        this.curTask = taskNew
        // console.log("更新新手任务",this.curTask.type)

        let newHandTaskConf:any = null
        if (this.curTask.type == GameDefine.TaskType.NEW_HAND) {
            newHandTaskConf = GlobalCsvData.getInstance().getNewHandTaskConfById(this.curTask.id)
        }else{
            newHandTaskConf = GlobalCsvData.getInstance().getRoundTaskConfById(this.curTask.id)
        }
        
        if (newHandTaskConf) {
            this.percentLabel.string = MathUtil.goldZhuangH(this.curTask.completeNum) + "&" + MathUtil.goldZhuangH(newHandTaskConf.target)
            this.taskProgressMask.width = this.taskProgress.width * this.curTask.completeNum / newHandTaskConf.target
            this.bgImg.active = this.curTask.state == TaskStateType.COMPLETE

            if (this.bgImg.active) {
                this.wancheng.scale = 5
                cc.tween(this.wancheng).to(0.25,{ scale : 1.0 }).start()
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_renwu_wancheng,true);

                let taskPos = this.bgImg.convertToWorldSpaceAR(cc.v2(this.djlq.x, this.djlq.y));
                TriggerGuideIdMgr.getInstance().addTrigerGudance(3,cc.v3(taskPos.x,taskPos.y))
            }
        }
    }

    /**领取奖励 */
    receiveReward(){
        if(!PopupManager.getInstance().checkInterval(false)) return;
        TriggerGuideIdMgr.getInstance().hideTrigerGudance(3)

        if (this.curTask.state == TaskStateType.COMPLETE) {
            // console.log("领取奖励",this.curTask.type)
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_renwu_lingjiang,true);

            let rewardObj = {
                id: this.curTask.id,
                taskType: this.curTask.type,
            } 

            GameProxy.getInstance().sendDataEvent(ProtoId.TASK_RECEIVE_REWARD,rewardObj);
        }
    }
}
