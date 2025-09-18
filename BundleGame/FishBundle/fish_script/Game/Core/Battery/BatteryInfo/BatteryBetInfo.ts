import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { ProtoId } from "../../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, PLAYER_INFO_ITEM, RES_PATH } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
import { i18nFont } from "../../../../i18n/i18nFont";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import PopupManager from "../../../../Manager/PopupManager";
import GuidanceManager from "../../../../PersistNode/MemberNode/PlayerGuidance/GuidanceManager";
import PersistRootManager from "../../../../PersistNode/PersistRootManager";
import TriggerGuideIdMgr from "../../../GamePeri/TriggerGuide/TriggerGuideIdMgr";
import { GameProxy } from "../../../GameProxy";
import { GameScene } from "../../../GameScene";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import CommonBattery from "../NormalBattery/CommonBattery";

const { ccclass, property } = cc._decorator;

/**房间状态 */
export const enum EFONT_TYPE {
    /**选择 */
    CHOOSE = "pb_num_40_2",
    /**未选择 */
    COMMON = "pb_num_40_1",
}

@ccclass()
export class BatteryBetInfo extends cc.Component {
    @property(cc.Node)
    chooseBack: cc.Node = null;

    @property(cc.Node)
    chooseParent: cc.Node = null;

    @property(cc.Node)
    autoButton: cc.Node = null;

    @property(cc.Node)
    addBetLvButton: cc.Node = null

    @property(cc.Node)
    cancleAutoButton: cc.Node = null;

    @property(cc.Node)
    lockBet:cc.Node = null;

    //炮倍数
    @property(cc.Node)
    currBetlvLabel: cc.Node = null;

    private chooseItem: cc.Node[] = null;
    private currIdx: number = 0;
    private cannon:number[] = []
    private _commonFont:cc.Font = null;
    private _chooseFont:cc.Font = null;
    private _choosePalOut = false;
    private realCannon:number[] = [];
    /**大乱斗房匹配的中间炮倍索引 */
    private betIdx:number = -1;
    private player:Player = null;
    private roomId:number = null;
    private guideFun:Function = null;

    onLoad() {
        this.chooseItem = this.chooseParent.children;
        this.roomId = window["net_ctr"].getRoomType();
        this.initI18n();

        let roomCfg = window["config_ctr"].getFishRoomMsg();
        this.realCannon = this.cannon = roomCfg.cannon.split(";")
        this.setBetLvInfo(this.realCannon,true);
        this.autoButton.active = false
        this.cancleAutoButton.active = false

        this.init();
    }

    start(){
        if(!this.player){
            this.player = this.node.parent.parent.getComponent(CommonBattery).player;
        }
        this.checkAuto();
        this.registListener();
    }

    onDestroy(){
        this.unRegistListener();
    }

    registListener(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, this.hideUI, this);
    }

    unRegistListener(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);
    }
    
    initI18n(){
        this.chooseItem.forEach((itemNode)=>{
            itemNode.getChildByName("Label").getComponent(i18nFont).setI18nPath(RES_PATH.FONT_PBNUM_40);
            itemNode.on(cc.Node.EventType.TOUCH_END, this.touchEvent, this);
        })
    }

    init(){
        let height = 447;
        if(GameData.getIsBigFight()){
            //447 581
            height = 581;
        }else{
            height += (54 + 13) * (this.realCannon.length - 5);
        }

        this.chooseBack.height = height;
        this.chooseBack.getChildByName("bg1").height = height;
        this.chooseBack.getChildByName("bg2").height = height;
        this.updateBetLock();
        this.scheduleOnce(()=>{
            this.showGuidance();
        },0.5);
    }

    setPlayer(player:Player){
        this.player = player;
    }

    setBetLvInfo(bets:number[],isUpdate:boolean = false) {
        if(this.cannon.length == 0){
            return;
        }

        if(!this.player){
            this.player = this.node.parent.parent.getComponent(CommonBattery).player;
        }

        if(isUpdate){
            this.player.setCannon();
        }

        if(GameData.getIsBigFight()){
            if(!this.player){
                return
            }
            let _bets = GameScene.getInstance().getPlayerSelf().getCannon();
            // console.log("测试点 setBetLvInfo ", _bets);
            if(this.betIdx == _bets[_bets.length - 1]){
                return
            }
            this.betIdx = _bets[_bets.length - 1];
            bets = this.realCannon = _bets;
        }

        if(isUpdate){
            for (let i = 0; i < this.chooseItem.length; i++) {
                if(bets[bets.length - 1 - i]){
                    this.chooseItem[i].getChildByName("Label").getComponent(cc.Label).string = bets[bets.length - 1 - i] + "";
                    this.chooseItem[i].getChildByName("frame").active = false
                    this.chooseItem[i].active = true;
                }else{
                    this.chooseItem[i].active = false;
                }
            }
        }
        
    }

    //倍数切换
    touchEvent(event:any) {
        let node:cc.Node = event.target;
        if(node.getChildByName("lock").active){

        }
        let lastIdx = this.currIdx

        this.setPanelIn()
        
        this.chooseItem[lastIdx].getChildByName("frame").active = false
        let name = parseInt(event.currentTarget['_name']);
        this.currIdx = name;
        event.propagationStopped = true;
        GameProxy.getInstance().sendDataEvent(ProtoId.CHANGE_MULTI,{multi: this.getChooseBetlv()-0,playerId: window["net_ctr"].getPlayId()});
    }

    //按钮点击
    touchBtnEvent(event: any) {
        // console.log("event.type",event.type)
        if (event.currentTarget.name == 'AutoButton') {
            TriggerGuideIdMgr.getInstance().hideTrigerGudance(11)

            if(GlobalUserData.checkAutoFire()){
                this.openAuto()
            }else{
                if(GlobalUserData.getWeekCard().valid <= 0){
                    PopupManager.getInstance().showWeekCardUI({callback : ()=>{
                        if(!GlobalUserData.checkAutoFire()){
                            PopupManager.getInstance().showMonthlyCardUI();
                        }
                    }});
                }else{
                    PopupManager.getInstance().showMonthlyCardUI();
                }
            }
        } else if (event.currentTarget.name == 'AutoCloseButton') {
            this.hideAuto()
        } else if (event.currentTarget.name == 'AddBetLvButton') {
            this.checkBet(true);
        } else if (event.currentTarget.name == 'subBetLvButton') {
            this.checkBet(false);
        }
    }

    checkBet(isAdd:boolean){
        let cannon = this.player.getCannon();
        // console.log("测试点 checkBet ", cannon);
        let idx = cannon.indexOf(this.player.getBetChips());
        if(idx < 0){
            idx = 0;
        }
        if(isAdd){
            idx += 1;
        }else{
            idx -= 1;
        }
        
        if(idx > cannon.length - 1){
            idx = 0;
        }
        if(idx < 0){
            idx = cannon.length - 1;
        }
        GameProxy.getInstance().sendDataEvent(ProtoId.CHANGE_MULTI,{multi:cannon[idx]-0,playerId:this.player.getPlayId()});
    }

    checkAuto(){
        // if(this.player.getIsPlayerSelf() && GlobalUserData.checkAutoFire() && !this.player.getIsBankruptcy()){
        //     if(GlobalUserData.getTrigger()[11] && GlobalUserData.getTrigger()[11]["key"] && !GlobalUserData.getNewState() && GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType()).roomType == ERoomType.DIAMONDS){
        //         this.openAuto();
        //     }
        // }
    }

    //开启自动
    openAuto(){
        // this.autoButton.active = false;
        // this.cancleAutoButton.active = true;

        // GameScene.getInstance().getPlayerSelf()?.setOpenAutoShoot(true);
    }

    //隐藏自动
    hideAuto(){
        // this.autoButton.active = true
        // this.cancleAutoButton.active = false

        // GameScene.getInstance().getPlayerSelf()?.setOpenAutoShoot(false);
    }

    hidePaneL(){
        if(this._choosePalOut){
            this.setPanelOut();
        }
    }

    setPanelOut() {
        if (this._choosePalOut) {
            this._choosePalOut = false
            cc.tween(this.chooseBack).to(0.2, { position: cc.v3(0, -this.chooseBack.getContentSize().height) }).start();
        }else{
            this._choosePalOut = true;
            
            if(GameData.getIsBigFight()){
                this.setBetLvInfo(this.realCannon,true);
            }
            
            cc.tween(this.chooseBack).to(0.2, { position: cc.v3(0, this.chooseBack.getContentSize().height) }).call(async ()=>{
                if(GlobalUserData.getGuidanceComplete()) return

                let guidanceConf = GlobalCsvData.getInstance().getGuidanceConfById(GuidanceManager.getInstance().getStep())
                let _guidanceConf = guidanceConf.sound.split(";")
                AudioManager.getInstance().playEffectSync("Hall/Guidance/" + _guidanceConf[0],true)

                let chooseItemPos =  this.chooseParent.convertToWorldSpaceAR(cc.v2(this.chooseItem[0].x, this.chooseItem[0].y));
                GuidanceManager.getInstance().showGuidance(this.chooseItem[0],cc.v3(chooseItemPos.x,chooseItemPos.y))
            }).start();
        }
    }

    async setPanelIn() {
        if(this.guideFun){
            return;
        }
        this.lockBet.active = false;
        if(this._choosePalOut){
            this._choosePalOut = false
            cc.tween(this.chooseBack).to(0.2, { position: cc.v3(0, -this.chooseBack.getContentSize().height/2) }).start();

            if(GlobalUserData.getGuidanceComplete()) return
            
            let guidanceConf = GlobalCsvData.getInstance().getGuidanceConfById(GuidanceManager.getInstance().getStep() - 1)
            let _guidanceConf = guidanceConf.sound.split(";")
            AudioManager.getInstance().playEffectSync("Hall/Guidance/" + _guidanceConf[1],true)

            GuidanceManager.getInstance().hideGuidance()
            GuidanceManager.getInstance().showGuidance()
        }   
    }

    setPanelQuickIn() {
        this._choosePalOut = false
        this.chooseBack.y = -this.chooseBack.getContentSize().height/2
    }

    setChooseBetlv(betlv:number) {
        for (let index = 0; index < this.realCannon.length; index++) {
            if (betlv == this.realCannon[index]) {
                this.currIdx = (this.realCannon.length - 1) - index;
                // this.chooseItem[this.currIdx].getChildByName("frame").active = true;
            }else{
                // this.chooseItem[(this.realCannon.length - 1) - index].getChildByName("frame").active = false;
            }
        }
    }

    getChooseBetlv() {
        return (this.realCannon[(this.realCannon.length - 1) - this.currIdx])-0;
    }

    updateBetLock(lastBullet:number = 0,id:number = null){
        // if(!this.player?.getIsPlayerSelf()){
        //     return;
        // }
        // if(!GameData.getIsDiamondsRoom() || !this.chooseItem){
        //     return;
        // }
        // let findBet = false;
        // for (let index = 0; index < this.chooseItem.length; index++) {
        //     const element = this.chooseItem[index];
        //     element.getChildByName("lock").active = Number(element.getChildByName("Label").getComponent(cc.Label).string) > GameData.getCurBullet();

        //     if(!findBet){
        //         findBet = Number(element.getChildByName("Label").getComponent(cc.Label).string) == GameData.getCurBullet();
        //     }
        // }
        // let roomInfo = GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType());
        // let idx = (id - 1)%(roomInfo.cannon.length - 1);
        // if(idx == 0){
        //     idx = roomInfo.cannon.length - 1;
        // }
        // if(idx > roomInfo.autoBattery || roomInfo.autoBattery == 0){
        //     return;
        // }

        // if(lastBullet == 0 || !findBet){
        //     return;
        // }
        // let player = GameScene.getInstance().getPlayerSelf();

        // BatteryManager.getInstance().setBatteryBetLv(player.getBatteryPosId(),GameData.getCurBullet());
        // BatteryInfoManager.getInstance().chooseChipBetlv({playerId:player.getPlayId(),multi:GameData.getCurBullet()});
        // GameProxy.getInstance().sendDataEvent(ProtoId.CHANGE_MULTI,{multi:GameData.getCurBullet(),playerId:player.getPlayId()});
        // cc.tween(this.currBetlvLabel)
        //     .to(0.2 , { scale : 1.3 })
        //     .to(0.2 , { scale : 1 })
        //     .start();
    }

    showGuidance(){
        // if(GlobalUserData.getFkLuckGuide().has("1")){
        //     let parent = this.autoButton.parent;
        //     let pos = this.autoButton.position;
        //     TriggerGuideIdMgr.getInstance()?.addTrigerMaskGudance(11,this.autoButton,()=>{
        //         this.autoButton.removeFromParent();
        //         if(cc.isValid(parent)){
        //             parent.addChild(this.autoButton);
        //             this.autoButton.setPosition(pos);
        //         }
        //     })
        // }
    }

    hideUI(){
        if(!this.guideFun){
            this.lockBet.active = false;
            return;
        }
    }
}

