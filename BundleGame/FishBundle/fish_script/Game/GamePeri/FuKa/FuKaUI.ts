import BasePopup from "../../../Base/BasePopup";
import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import AudioManager from "../../../Manager/AudioManager";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import MathUtil from "../../../Utils/MathUtils";
import { getCountDown } from "../../../Utils/TimeUtil";
import { IRewardInfo } from "../../Define/GameInterface";
import { GameScene } from "../../GameScene";

const {ccclass, property} = cc._decorator;

export interface IFukaData{
    /**类型 0-获取数据 1-抽奖 2-兑换 3-推送 */
    type                     : number, 
    /**福卡兑换商品Id */
    exchangeId               : number, 
    /**当前福卡Id */
    curId                    : number,
    /**当前发射数 */
    shoot                    : number, 
    /**状态 0-未完成 1-已完成 2-已领取 4-已结束 */
    state                    : number, 
    /**累计福卡数量 */
    total                    : number,
    /**活动截止时间 */
    endTime                  : number,
    /**奖品 */ 
    reward                   : IRewardInfo[], 
    /**抽奖位置 */
    index                    : number,
    /**玩家已满足购买需求功能 */
    demand                   : number[],
    /**购买次数 */
    limit                    : IRewardInfo[],
}

@ccclass
export default class FuKaUI extends BasePopup {
    @property(cc.Label)
    time:cc.Label = null;
    @property(cc.Node)
    fuKaN:cc.Node = null;
    @property(cc.Label)
    fireNum:cc.Label = null;
    @property(cc.Node)
    luckFuka:cc.Node = null;
    /**剩余抽奖次数 */
    @property(cc.Label)
    luckNumL:cc.Label = null;
    /**福卡数 */
    @property(cc.Label)
    fukaNum:cc.Label = null;
    /**不可以抽奖 */
    @property(cc.Node)
    unComplete:cc.Node = null;
    /**可以抽奖 */
    @property(cc.Node)
    complete:cc.Node = null;
    /**选择框 */
    @property(cc.Node)
    select1:cc.Node = null;
    /**选择框 */
    @property(cc.Node)
    select2:cc.Node = null;
    @property(cc.Material)
    gray_sprite:cc.Material = null;
    @property(cc.Material)
    d2_sprite:cc.Material = null;
    @property(sp.Skeleton)
    fukaEffect:sp.Skeleton = null;
    @property(i18nSprite)
    title:i18nSprite = null;

    @property(cc.Node)
    getMask:cc.Node = null;

    fukaData:IFukaData = null;

    luckNum:number = 0;

    isRun:boolean = false;

    curSelectPos:number = 2;

    scheduleIdx:Function = null;

    isInit:boolean = false;

    /**数据是否无效*/
    isDataVoid:boolean = false;
    reward:any = null;

    start(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA,this.registListener,this);
        
        this.sendDataEvent(0);

        this.initI18n();
    }

    initI18n(){
        this.getMask.getChildByName("getBtn").getChildByName("get").getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_FUKA_LINQU);
        this.main.getChildByName("exchangeBg").getChildByName("exchangeBtn").getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_FUKA_EXCAHNG);

        this.getMask.getChildByName("gxhd").getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_FUKA_GETPRIZE);
        this.title.setI18nPath(RES_PATH.GMAM_FUKA_TITLE01);
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA,this);
    }

    sendDataEvent(type:number){

    }
    
    onAgainShow(){
        super.onAgainShow();
        this.sendDataEvent(0);
    }

    onLuck(){
        if(!PopupManager.getInstance().checkInterval()||this.isRun) return;

        if(!this.fukaData) return;
        
        if(this.fukaData.state != 1 || this.luckNum <= 0){
            PopupManager.getInstance().showFuKaExchangeProUI(this.fukaData.total);
            return;
        }

        this.sendDataEvent(1);
    }

    registListener(eventName:string,data:any){
        if (eventName == GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA) {
            if(this.getMask.active){
                this.isDataVoid = true;
            }
        }
    }
    
    respones(protoId:number,data:IFukaData){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            if(data != 100008){
                PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            }
            
            return;
        }
        
        if(data.type != 3){
            this.fukaData = data;
            this.fukaData.total = MathUtil.goldtoFixed(this.fukaData.total);
        }
        if(data.type == 0){
            this.updateTime();
            this.updateUI();
        }else if(data.type == 1){
            this.reward = this.fukaData.reward;
            this.updateUI();
            this.selectAnima();
        }else if(data.type == 2){
            this.updateFuKaNum();
        }else if(data.type == 3){
            if(!this.fukaData) return;
            this.fukaData.shoot = data.shoot;
            this.fukaData.type = data.type
            this.updateFireNum();
        }
    }

    initUI(){
        if(this.isInit) return;

        this.isInit = true;
        
        let rewards = GlobalCsvData.getInstance().getFuKaConfById(this.fukaData.curId).reward.split(";");
        for (let index = 0; index < rewards.length; index++) {
            const reward = rewards[index];
            if(this.fuKaN.getChildByName("num" + index)){
                this.fuKaN.getChildByName("num" + index).getComponent(cc.Label).string = i18nMgr._getLabel("fuka_cha") + reward.match(/\,(\S*)\,/)[1];
            }
        }

        let fuka:cc.Node = this.fuKaN.getChildByName("num0");
        this.select1.setPosition(fuka.x,this.select1.y);
        this.curSelectPos = 0;
    }

    updateUI(){
        if(this.fukaData.type == 0){
            this.initUI();
            this.updateFuKaNum();
        }

        if(this.fukaData.state == 0){
            this.updateFireNum();
        }else{this.fukaData.state == 3}{
        }
        
        this.updateLuckNum();
        this.updateLuckBtn();
    }

    updateFuKaNum(){
        if(this.isRun){
            return;
        }
        this.fukaNum.string = this.fukaData.total + "";
    }

    updateLuckNum(){
        this.luckNum = this.getLuckNum();
        this.luckNumL.string = i18nMgr._getLabel("fuka_lastprizecount") + this.luckNum;
        if(this.luckNum <= 0){//当前房间没有抽奖次数了，前往下个房间
            this.unComplete.active = false;
            this.complete.active = true;
        }else{
            this.unComplete.active = true;
            this.complete.active = false;
        }
    }

    updateLuckBtn(){
        if(this.luckNum > 0){
            if(this.fukaData.state == 1){//当前任务完成可以抽奖了
                this.luckFuka.active = true;
                this.fireNum.node.active = false;
                this.luckFuka.parent.getComponent(cc.Sprite).setMaterial(0,this.d2_sprite);
            }else{
                this.luckFuka.active = false;
                this.fireNum.node.active = true;
                this.luckFuka.parent.getComponent(cc.Sprite).setMaterial(0,this.gray_sprite);
            }
        }
    }

    updateFireNum(){
        let fukaConf = GlobalCsvData.getInstance().getFuKaConfById(this.fukaData.curId);
        let player = GameScene.getInstance().getPlayerSelf();
        if(!player) return;
        let num = Math.ceil((fukaConf.needShoot - this.fukaData.shoot) / (player.getBetChips()/fukaConf.gunShoot));
        this.fireNum.string = num <= 0 ? cc.js.formatStr(i18nMgr._getLabel("fuka_needshoot"),0) : cc.js.formatStr(i18nMgr._getLabel("fuka_needshoot"),num) ;
        if(num <= 0&&this.fukaData.state == 0){
            this.sendDataEvent(0);
        }
    }

    updateTime(){
        if(this.scheduleIdx){
            this.unschedule(this.scheduleIdx);
            this.scheduleIdx = null;
        }
        this.scheduleIdx = ()=>{
            if(!cc.isValid(this.node)) return;
            let countDown = getCountDown(Number(this.fukaData.endTime),Number(window["gameData_ctr"].getSystemOffsetMs()));
            this.time.string = cc.js.formatStr(i18nMgr._getLabel("fuka_lasttime"),countDown.d,countDown.h)

            if(!this.fukaData||this.fukaData.state == 4||countDown.seconds <= 0){
                this.time.node.active = false;
                this.unschedule(this.scheduleIdx);
            }
        };
        this.scheduleIdx();
        this.schedule(this.scheduleIdx,1);
    }
    
    getLuckNum(){
        let roomMix = (window["net_ctr"].getRoomType()) * 100;
        let num:number = 0;
        let fukaId = 0;
        let curId = this.fukaData.curId;
        if(this.fukaData.state == 2){
            curId++;
        }
        GlobalCsvData.getInstance().fuKaConf.forEach(conf => {
            if(conf.id < roomMix + 100 && conf.id >= curId){
                num++;
            }
            fukaId = conf.id;
        });

        if(this.fukaData.curId == fukaId && this.fukaData.state == 3){//任务id为最后一个任务，而且任务完成了
            num = 0;
        }

        return num;
    }

    selectAnima(){
        this.isRun = true;
        let endIndex = MathUtil.GetRandomNum(2,4) * 5 + this.fukaData.index - this.curSelectPos;
        
        let curSelectKuan:cc.Node = null;

        let nextAnima = () => {
            let curSelectNode = this.fuKaN.getChildByName("fuka" + this.curSelectPos);
            let curNumNode = this.fuKaN.getChildByName("num" + this.curSelectPos);
            let selelctNode:cc.Node = null;
            if(!curSelectKuan){
                selelctNode = this.select1;
                
            }else{
                if(curSelectKuan == this.select1){
                    selelctNode = this.select2;
                }else{
                    selelctNode = this.select1;
                }
            }

            curSelectKuan = selelctNode;
            selelctNode.active = true;

            selelctNode.setPosition(curSelectNode.x,selelctNode.y);
            selelctNode.opacity = 0;
            
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_xingyunpengpengle_fashe,true);

            cc.tween(curSelectNode)
                .to( 0.15 , { scale : 1.1 } )
                .to( 0.15 , { scale : 1 } )
                .start();
            cc.tween(curNumNode)
                .to( 0.15 , { scale : 1.1 } )
                .to( 0.15 , { scale : 1 } )
                .start();
            cc.tween(selelctNode)
                .to( 0.15 , { scale : 1.1 } )
                .to( 0.15 , { scale : 1 } )
                .start();
            cc.tween(selelctNode)
                .to( 0.15 , { opacity : 255 } )
                .call(()=>{
                    endIndex--;
                    if(endIndex < 0){
                        cc.tween(curSelectNode)
                            .to( 0.15 , { scale : 1.1 } )
                            .to( 0.15 , { scale : 1 } )
                            .to( 0.15 , { scale : 1.1 } )
                            .to( 0.15 , { scale : 1 } )
                            .to( 0.15 , { scale : 1.1 } )
                            .to( 0.15 , { scale : 1 } )
                            .start();
                        cc.tween(curNumNode)
                            .to( 0.15 , { scale : 1.1 } )
                            .to( 0.15 , { scale : 1 } )
                            .to( 0.15 , { scale : 1.1 } )
                            .to( 0.15 , { scale : 1 } )
                            .to( 0.15 , { scale : 1.1 } )
                            .to( 0.15 , { scale : 1 } )
                            .start();
                        cc.tween(selelctNode)
                            .to( 0.15 , { scale : 1.1 } )
                            .to( 0.15 , { scale : 1 } )
                            .to( 0.15 , { scale : 1.1 } )
                            .to( 0.15 , { scale : 1 } )
                            .to( 0.15 , { scale : 1.1 } )
                            .to( 0.15 , { scale : 1 } )
                            .delay(0.2)
                            .call(()=>{
                                if(this.reward.length > 0){
                                    this.showGetMask();
                                }
                            })
                            .start();
                        return;
                    }else{
                        cc.tween(selelctNode)
                            .to( 0.15 , { opacity : 0 } )
                            .start();
                    }

                    this.curSelectPos = (this.curSelectPos + 1) % 5;
                    nextAnima();
                })
                .start();
        }
        
        nextAnima();
    }

    showGetMask(){
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_fuka_zhongjiang,true);

        this.getMask.active = true;
        this.getMask.opacity = 255;
        let effect1:sp.Skeleton = this.getMask.getChildByName("effect1").getComponent(sp.Skeleton);
        effect1.node.active = true;
        effect1.setAnimation(0,"appear",false);
        this.getMask.getChildByName("effect2").active = true;
        this.getMask.getChildByName("effect2").getComponent(sp.Skeleton).setAnimation(0,"loop",true);

        this.getMask.getChildByName("num").getComponent(cc.Label).string = this.fuKaN.getChildByName("num" + this.curSelectPos).getComponent(cc.Label).string;
    }

    hideGetMask(){
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_fuka_lingqu,true);

        this.getMask.getChildByName("effect1").active = false;
        this.getMask.getChildByName("effect2").active = false;

        cc.tween(this.getMask)
            .to(0.1 , { opacity : 0 })
            .call(()=>{
                this.getMask.active = false;
            })
            .start();
        this.fukaEffect.node.active = true;
        this.fukaEffect.setAnimation(0,"animation",false);
        this.fukaEffect.setCompleteListener((trackEntry) => {
            let animationName = trackEntry.animation ? trackEntry.animation.name : "";
            if(animationName == "animation"){
                this.fukaEffect.node.active = false;
                if(!this.isRun){
                    this.hide(0);
                    PopupManager.getInstance().showExchangeUI({isHall:true});
                }
            }
        });

        this.isRun = false;
        this?.updateFuKaNum();

        if(!this.isDataVoid){
            EventDispatcher.notify(GAME_MSG_TYPE.EVENT_PROP_CHANGE,{changeIndex : PLAYER_INFO_ITEM.PACKET , changeValue : Number(this.reward[0].num),playerId : window["net_ctr"].getPlayId()});
        }

        this.isDataVoid = false;
    }

    showExchangeUI(){
        if(!PopupManager.getInstance().checkInterval() || this.isRun || !this.fukaData) return;
        PopupManager.getInstance().showExchangeUI({isHall:true});
    }

    showFuKaGZUI(){
        if(!PopupManager.getInstance().checkInterval()|| !this.fukaData) return;
        
        PopupManager.getInstance().showFuKaGZUI(this.fukaData);
    }

    close(){
        if(!PopupManager.getInstance().checkInterval() || this.isRun) return;

        this.hide();
    }
}
