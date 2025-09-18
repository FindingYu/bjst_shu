import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import AudioManager from "../../../Manager/AudioManager";
import PopupManager from "../../../Manager/PopupManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import { getCountDown } from "../../../Utils/TimeUtil";
import { GameScene } from "../../GameScene";
import GamePeriManager from "../GamePeriManager";
import TriggerGuideIdMgr from "../TriggerGuide/TriggerGuideIdMgr";
import { IFukaData } from "./FuKaUI";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FuKaDesc extends cc.Component {
    @property(cc.Label)
    time:cc.Label = null;
    @property(cc.Node)
    tipsN:cc.Node = null;
    @property(cc.Node)
    tipsNext:cc.Node = null;
    @property(cc.Label)
    fireNum:cc.Label = null;
    @property(cc.Node)
    startN:cc.Node = null;
    @property(cc.Node)
    fuKaAnima:cc.Node = null;
    @property(cc.Node)
    luck:cc.Node = null

    isShow:boolean = false;

    curId:number = 0;

    isOver:boolean = false;

    fukaData:IFukaData = null;

    coustonData:any = null;

    isRun:boolean = false;

    isLuck:boolean = false;
    /**所有任务完成 */
    isComplete:boolean = false;
    
    start(){
        this.initI18n();
    }

    initI18n(){
        this.luck.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_FUKA_WENZI);
        if(i18nMgr.getLanguage()=="en"){
            this.fireNum.node.setPosition(199,-2);
            this.luck.setPosition(230,22.5);
            this.time.node.setPosition(238,22);
            this.tipsN.getChildByName("tips1").x += 35;
        }
    }

    addResponeHandler(){
       
    }

    onDestroy(){
   
    }
    
    sendDataEvent(){

    }
    
    // optional int32 type                     = 1;                        // 类型 0-获取数据 1-抽奖 2-兑换
    // optional int32 exchangeId               = 2;                        // 福卡兑换商品Id
    // optional int32 curId                    = 3;                        // 当前福卡Id
    // optional int32 shoot                    = 4;                        // 当前发射数
    // optional int32 state                    = 5;                        // 状态 0-未完成 1-已完成 2-已领取 3-已结束
    // optional int32 total                    = 6;                        // 累计福卡数量
    // optional int64 endTime                  = 7;                        // 活动截止时间
    // repeated RewardInfo reward              = 8;                        // 奖品
    respones(protoId:number,data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }
        
        if(data.type == 0||data.type == 1){
            this.fukaData = data;
            this.curId = data.curId;
            this.updateUI(data);
        }else if(data.type == 3){
            if(!this.fukaData) return;
            
            this.fukaData.shoot = data.shoot;
            this.updateFireNum(true);
        }

        if(data.type == 1){
            this.isLuck = false;
        }
    }

    updateUI(data:any){
        this.updateState(data);

        // if((!this.isShow&&Number(this.fireNum.string) > 0)||this.isComplete){
        //     this.switchFuKaUI(this.coustonData);
        // }

        if(!this.isShow || this.isComplete){
            if(this.getLuckNum() > 0 && this.fukaData.state == 1){

            }else{
                this.switchFuKaUI(this.coustonData);
                this.coustonData = null;
            }
            
        }
    }

    updateFireNum(isType3:boolean){
        let fukaConf = GlobalCsvData.getInstance().getFuKaConfById(this.curId);
        let player = GameScene.getInstance().getPlayerSelf();
        if(!player||!fukaConf) return;
        let num = Math.ceil((fukaConf.needShoot - this.fukaData.shoot) / (player.getBetChips()/fukaConf.gunShoot));
        this.fireNum.string = num < 0 ? "0" : num + "" ;
        if(num <= 0){
            if(!this.startN.active){

            }else{
                this.showFuKaAnima(isType3);
            }
            // this.updateState({ state : 3 });
        }else{

        }
    }

    updateState(data){

    }

    updateTime(endTime:number){
        let scheduleIdx = ()=>{
            if(!cc.isValid(this.node)) return;
            cc.director.getScheduler().unschedule(scheduleIdx,this);
            let countDown = getCountDown(Number(endTime),Number(window["gameData_ctr"].getSystemOffsetMs()));
            this.time.string = cc.js.formatStr(i18nMgr._getLabel("fuka_countdown"),countDown.d,countDown.h)
            // GamePeriManager.getInstance().hideFuKaUI(true);
            if(countDown.seconds <= 0){
                // GamePeriManager.getInstance().hideFuKaUI(false);
                this.node.removeFromParent();
                this.isOver = true;
            }
        };
        scheduleIdx();
        this.schedule(scheduleIdx,1);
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

    switchFuKaUI(coustonData?){
        if(coustonData && this.isRun) return;

        if(this.isComplete && this.fukaData && coustonData){
            PopupManager.getInstance().showExchangeUI({isHall:true});
            return;
        }
        if (this.isShow||this.isComplete) {
            this.isShow = false;
            cc.tween(this.node)
                .to(0.2 , { x : -this.node.width} )
                .call(()=>{
                    this.node.active = false;
                })
                .start();
        }else{
            if(this.isOver) return;
            this.node.active = true;
            this.isShow = true;
            cc.tween(this.node).to(0.2 , { x : 0 }).start();
        }
    }

    showFuKaUI(){
        if(!PopupManager.getInstance().checkInterval(false)) return;

        PopupManager.getInstance().showFuKaUI();
    }

    showFuKaAnima(isType3:boolean){
        if(this.isComplete || !this.fukaData || this.isOver || this.getLuckNum() <= 0) return;

        this.fukaData.state = 1;

        if(this.isLuck) return;
        this.isLuck = true;

        if(!isType3){
            if(this.isShow){
                this.switchFuKaUI();
            }
            return;
        }

        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_fuka_chuxian,true);
        
        this.isRun = true;

        this.fuKaAnima.removeFromParent();
        GamePeriManager.getInstance().node.addChild(this.fuKaAnima);
        this.fuKaAnima.setPosition(new cc.Vec2(780,360));
        this.fuKaAnima.active = true;
    }

    showFukaEffect(){

    }
}
