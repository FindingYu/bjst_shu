import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
// import RechargeManager from "../../../Hall/HallPop/Shop/RechargeManager";
import { i18nMgr } from "../../../i18n/i18nMgr";
import TextConversManager from "../../../Manager/TextConversManager";
import PopupWindow from "../../../PersistNode/MemberNode/PopupWindow";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import Player from "../../Core/Player/Player";
import TipsNot from "../../GamePeri/Tips/TipsNot";
import { GameScene } from "../../GameScene";
import SkillManager from "../SkillManger";

const { ccclass, property } = cc._decorator;
@ccclass()
export class SkillBase extends cc.Component {

    @property(cc.Integer)   //技能类型
    type: number = 0;

    @property(cc.ProgressBar)   //CD进度
    progressComp: cc.ProgressBar = null;

    @property(cc.Node)   //道具个数背景
    itemNumBg: cc.Node = null;

    @property(cc.Label)        //道具个数
    itemNumComp: cc.Label = null;

    @property(cc.Node)  //锁定未开放
    lock: cc.Node = null

    @property(cc.Node)        //购买花费
    payItemBg: cc.Node = null;
    @property(cc.Sprite)        //购买花费
    payIcon: cc.Sprite = null;
    @property(cc.Label)        //购买花费
    payNum: cc.Label = null;

    player:Player = null;
    protected LONG_TOUCH:number = 1.0  //长安CD时间
    protected timer: number = 1;       //CD总进度1
    protected cd: boolean = true;      //可以使用技能
    protected speed: number = 0;
    protected touchTimes: number = 0;
    protected touchStart: boolean = false;
    protected itemNum:number = 0;
    protected responseReq = true; //收到响应才发下一次技能
    protected autoBuffer: boolean = false;
    protected skillLevelPopupCount:number = 1; //等级够没 自动 每次只弹一次

    protected orinSize:cc.Size = cc.size(0,0);
    roomConf:any;

    onLoad() {
        this.roomConf = window["config_ctr"].getFishRoomMsg();
        this.timer = 0;
        this.touchTimes = 0;
        this.touchStart = false;
        this.responseReq = true;
        this.lock.active = false
        this.progressComp.progress = this.timer;
        this.speed = 0;
        this.orinSize = this.itemNumBg.getContentSize()
        this.setItemNum(0);
        // this.node.on(cc.Node.EventType.TOUCH_START, this.touchEvent, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.touchEvent, this);
        // this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.touchEvent, this);
    }

    getPlayer(){
        if(!this.player){
            this.player = GameScene.getInstance().getPlayerSelf();
        }

        return this.player;
    }
    
    setPlayer(player){
        this.player = player;
    }

    onDestroy(){
    }

    touchEvent(touch: cc.Event.EventTouch): void {
        if (touch.type == "touchstart") {
            this.proTouchStart();
        } else if (touch.type == "touchend") {
            this.proTouchEnd();
        } else if (touch.type == "touchcancel") {
            this.touchStart = false;
        }
    }

    proTouchStart() {
        
    }

    proTouchEnd() {
        this.proSkill()
    }

    proSkill(){
        
    }

    lackSkillItem(callback:Function){
        let itemBuyConf = GlobalCsvData.getInstance().getItemBuyConfById(this.type);
        if(GlobalUserData.getPlayerInfo().vip >= itemBuyConf.limitVip){
            if(!GlobalUserData.getAutoBuySKill()){
                if(this.autoBuffer){
                    if(GlobalUserData.getPlayerInfo().level >= GlobalCsvData.getInstance().activeConfigConf.skillLevel){
                        if(this.skillLevelPopupCount > 0){
                            this.skillLevelPopupCount -= 1
                            this.buySkillTip(callback)
                        }else{
                            this.buySkillUseItem(callback)
                        }
                    }else{
                        this.buySkillTip(callback)
                    }
                }else{
                    this.buySkillTip(callback)
                }
            }else{
                this.buySkillUseItem(callback)
            }
        }else{
            PersistRootManager.getInstance().showTips(cc.js.formatStr(i18nMgr._getLabel("tips_viplimitbuy"), itemBuyConf.limitVip));
            this.setAutoBuffer(false);
        }
    }

    /**购买技能提示 */
    buySkillTip(callback:Function){
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.TIPS_NOT_UI, async function(res: cc.Prefab){
            if(cc.isValid(this.node)){
                let popupWinNode:PopupWindow = await PersistRootManager.getInstance().showPopWinUI();
                let node = cc.instantiate(res);
                let TipsNotComp = node.getComponent(TipsNot);
                TipsNotComp.setInfo(i18nMgr._getLabel("tipswin_skill"))
                popupWinNode.showNodeDlg(node,()=>{
                    GlobalUserData.setAutoBuySKill(TipsNotComp.isCheck())
                    this.buySkillUseItem(callback)
                },()=>{
                    this.setAutoBuffer(false);
                })
            }
        }.bind(this));
    }

    /**购买技能 */
    buySkillUseItem(callback:Function){
        let itemBuyConf = GlobalCsvData.getInstance().getItemBuyConfById(this.type);
        if(itemBuyConf.payItem == PLAYER_INFO_ITEM.DIAMOND){
            if (GlobalUserData.getPlayerInfo().diamond < itemBuyConf.payNum) {
                PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_luckturn").replace("%s",TextConversManager.getInstance().getItemNameById(PLAYER_INFO_ITEM.DIAMOND)[0]));
                this.scheduleOnce(()=>{
                    // RechargeManager.getInstance().automaticDimond(itemBuyConf.payNum)
                },0.8);
                this.setAutoBuffer(false);
            }else{
                callback && callback()
            }
        }else{
            this.setAutoBuffer(false);
        }
    }

    setAutoBuffer(auto: boolean) {
        if(!auto){
            this.responseReq = true
            this.skillLevelPopupCount = 1
        }
    }

    setItemNum(num: number) {
        this.itemNum = num
        this.itemNumBg.active = false
        // this.payItemBg.active = false
        this.lock.active = false

        // if(this.itemNum > 0){
        //     this.itemNumBg.active = true
        //     this.itemNumComp.string = num.toString();
        //     // @ts-ignore
        //     this.itemNumComp._forceUpdateRenderData();
        //     let width = Math.max(this.itemNumComp.node.getContentSize().width + 6,this.orinSize.width)
        //     this.itemNumBg.setContentSize(cc.size( width,this.orinSize.height))
        //     this.itemNumComp.node.position = cc.v3(-this.itemNumBg.getContentSize().width/2,0)
        // }else{
        //     let itemBuyConf = GlobalCsvData.getInstance().getItemBuyConfById(this.type);
        //     if(itemBuyConf.limitVip > 0 && GlobalUserData.getPlayerInfo().vip < itemBuyConf.limitVip){
        //         this.lock.active = true
        //     }else{
        //         this.payItemBg.active = true
        //         let path = RES_PATH.ITEM_ICO_PATH + "icon_" + itemBuyConf.payItem;
        //         BundleMgr.getInstance().loadRes4Bundle(BUNDLE_HALL_LAYER,path,cc.SpriteFrame,(error,res:cc.SpriteFrame)=>{
        //             if(!error){
        //                 if(cc.isValid(this.node)){
        //                     this.payIcon.spriteFrame = res;
        //                 }
        //             }else{
        //                 // console.error("没有加载到对应的物品" + path);
        //             }
        //         })
        //         this.payNum.string = MathUtil.goldZhuangH(itemBuyConf.payNum) 
        //     }
        // }

        // if(!GlobalUserData.getGuidanceComplete() || !this.roomConf.propsUse.includes(this.type)){
        //     this.setLockState(true)
        //     this.payItemBg.active = false
        // }
    }

    getItemNum(){
        return this.itemNum
    }

    startSkill(coolDown:number,remainTime: number = 0) {
        this.responseReq = true
        this.cd = false;
        this.timer = remainTime/coolDown;
        this.speed = 1 / coolDown;
    }
  
    //处理buffer CD
    proBufferCD(dt: number) {
        if (this.cd) return;
        this.timer -= this.speed * dt;
        if (this.timer <= 0) {
            this.cd = true;
            SkillManager.getInstance().stopFrenzyAudio();
        }

        this.timer = this.timer >= 1 ? 1 : this.timer;
        this.progressComp.progress = this.timer;
    }

    update(deltaTime: number) {
        this.proBufferCD(deltaTime);
    }

    addItemTips(){
        cc.tween(this.node).to(0.192, { scale:1.1}).
            to(0.192, { scale: 1.0 }).to(0.192, { scale: 1.1 }).to(0.192, { scale: 1.0 }).start();
    }

    /**设置锁定显示 */
    setLockState(active:boolean){
        this.lock.active = active 
    }

    getAutoBuffer(){
        return this.autoBuffer
    }
}