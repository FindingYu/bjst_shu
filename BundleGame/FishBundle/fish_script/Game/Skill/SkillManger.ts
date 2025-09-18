import { Interface } from "../../Utils/Global";
import { AUDIO_RES_PATH } from "../../Data/GlobalAudioDefine";
import { PLAYER_INFO_ITEM } from "../../Data/GlobalDefine";
import AudioManager from "../../Manager/AudioManager";
import { GameScene } from "../GameScene";
import { SkillFrenzy } from "./Skillitems/SkillFrenzy";
import { SkillLock } from "./Skillitems/SkillLock";
import GlobalUserData from "../../Data/GlobalUserData";
import GameDefine from "../Define/GameDefine";
import TaskManager from "../GamePeri/Task/TaskManager";
import TriggerGuideIdMgr from "../GamePeri/TriggerGuide/TriggerGuideIdMgr";

const { ccclass, property } = cc._decorator;

@ccclass
export default class SkillManager extends cc.Component {

    // @property(cc.Node)  //冰冻
    // skillFrozen: cc.Node = null

    @property(cc.Node)  //锁定
    skillLock: cc.Node = null

    // @property(cc.Node)  //召唤
    // skillSumon: cc.Node = null

    @property(cc.Node)  //光棱
    skillFrenzy: cc.Node = null

    private static instance: SkillManager = null;

    public isLockFish: boolean = false;

    public static getInstance(): SkillManager {
        return SkillManager.instance;
    }

    frenzyAudioId:number = null;

    onLoad() {
        SkillManager.instance = this;
        this.node.position = cc.v3(this.node.position.x,this.node.position.y + Interface.getBangsHeigh());
    }

    /***设置技能相关 */
    playSkill(type: any,coolDown: number,remainTime?: number) {
        switch (type) {
            // case PLAYER_INFO_ITEM.FROZEN:
            //     // this.skillFrozen.getComponent(SkillFrozen).startSkill(coolDown,remainTime);
            //     // AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_bingdong_bingdong,true);
            //     // TriggerGuideIdMgr.getInstance().hideTrigerGudance(7)
            //     break;
            // case PLAYER_INFO_ITEM.LOCK:
            //     this.skillLock.getComponent(SkillLock).startSkill(coolDown,remainTime);
            //     if(!GameScene.getInstance().getPlayerSelf().getIsFrenzy() && remainTime > 0){
            //         AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_suoding_suoding,true);
            //     }
            //     TriggerGuideIdMgr.getInstance().hideTrigerGudance(6)
            //     break;
            // case PLAYER_INFO_ITEM.SUMMON:
            //     // this.skillSumon.getComponent(SkillSumon).startSkill(coolDown,remainTime);
            //     // AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zhaohuan_zhaohuan,true);
            //     break;
            // case PLAYER_INFO_ITEM.FRENZY:
            //     this.skillFrenzy.getComponent(SkillFrenzy).startSkill(coolDown,remainTime);
            //     this.startFrenzyAudio();
            //     break;
        }
    }

    //停止自动
    stopAutoBuffer(type: any) {
        switch (type) {
            case PLAYER_INFO_ITEM.LOCK:
                this.skillLock.getComponent(SkillLock).setAutoBuffer(false);
                break;
            case PLAYER_INFO_ITEM.FRENZY:
                this.skillFrenzy.getComponent(SkillFrenzy).setAutoBuffer(false);
                break;
        }
    }

    //设置技能卡数量
    setSkillNum(type: any, num: number,showTips:boolean = false) {
        switch (type) {
            case PLAYER_INFO_ITEM.FROZEN:
                // this.skillFrozen.getComponent(SkillFrozen).setItemNum(num);
                // if (showTips) {
                //     this.skillFrozen.getComponent(SkillFrozen).addItemTips()
                // }
                break;
            case PLAYER_INFO_ITEM.LOCK:
                this.skillLock.getComponent(SkillLock).setItemNum(num);
                if (showTips) {
                    this.skillLock.getComponent(SkillLock).addItemTips()
                }
                break;
            case PLAYER_INFO_ITEM.SUMMON:
                // this.skillSumon.getComponent(SkillSumon).setItemNum(num);
                // if (showTips) {
                //     this.skillSumon.getComponent(SkillSumon).addItemTips()
                // }
                break;
            case PLAYER_INFO_ITEM.FRENZY:
                this.skillFrenzy.getComponent(SkillFrenzy).setItemNum(num);
                if (showTips) {
                    this.skillFrenzy.getComponent(SkillFrenzy).addItemTips()
                }
                break;
        }
    }

    getIsLock(){
        return this.skillLock.getComponent(SkillLock).auto.active;
    }

    //获取技能世界坐标
    getSkillPos(type: any) {
        let skillPos = cc.v2(0,0)
        switch (type) {
            case PLAYER_INFO_ITEM.FROZEN:
                // skillPos = this.node.convertToWorldSpaceAR(cc.v2(this.skillFrozen.x, this.skillFrozen.y));
                break;
            case PLAYER_INFO_ITEM.LOCK:
                skillPos = this.node.convertToWorldSpaceAR(cc.v2(this.skillLock.x, this.skillLock.y));
                break;
            case PLAYER_INFO_ITEM.SUMMON:
                //  skillPos = this.node.convertToWorldSpaceAR(cc.v2(this.skillSumon.x, this.skillSumon.y));
                 break;
            case PLAYER_INFO_ITEM.FRENZY:
                skillPos = this.node.convertToWorldSpaceAR(cc.v2(this.skillFrenzy.x, this.skillFrenzy.y));
                break;
        }
        return skillPos;
    }

    getSkillAutoBuffer(type: any){
        if(type == PLAYER_INFO_ITEM.LOCK){
            return this.skillLock.getComponent(SkillLock).getAutoBuffer();
        }else if(type == PLAYER_INFO_ITEM.FRENZY){
            return this.skillFrenzy.getComponent(SkillFrenzy).getAutoBuffer();
        }
    }

    
    trigerGudance(){
        if(!(GlobalUserData.getTrigger()[4] && GlobalUserData.getTrigger()[4]["key"])){
            if(TaskManager.getInstance().checkTaskNewOver() && this.skillLock.getComponent(SkillLock).getItemNum() >=2 && !GlobalUserData.getTrigger()[GameDefine.TrigerGType.CONTIELOCKFIR]){
                let autoLock = this.getSkillAutoBuffer(PLAYER_INFO_ITEM.LOCK)
                let autoFrenzy = this.getSkillAutoBuffer(PLAYER_INFO_ITEM.FRENZY)
                if(!autoLock && !autoFrenzy){
                    TriggerGuideIdMgr.getInstance().sendtriggerStep(4)
                    let lockPos = this.getSkillPos(PLAYER_INFO_ITEM.LOCK)
                    let frenzyPos = this.getSkillPos(PLAYER_INFO_ITEM.FRENZY)
                    TriggerGuideIdMgr.getInstance().addTrigerGudance(4,cc.v3(lockPos.x,lockPos.y),cc.v3(frenzyPos.x,frenzyPos.y))
                }
            }
        }
    }

    startFrenzyAudio(){
        if(this.frenzyAudioId != null) return;
        this.frenzyAudioId = -1;
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_guangling_xunhuan,true,true).then((audioId:number)=>{
            this.frenzyAudioId = audioId;
        });
    }

    stopFrenzyAudio(){
        if(this.frenzyAudioId == null) return;
        AudioManager.getInstance().stopEffect(this.frenzyAudioId);
        this.frenzyAudioId = null;
    }

    setPlayer(player){
        this.skillLock.getComponent(SkillLock).setPlayer(player);
    }
}
