import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { MAX_ZINDEX, PLAYER_INFO_ITEM } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import PoolManager from "../../../Manager/PoolManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import { BatteryManager } from "../../Core/Battery/BatteryManager";
import NukeBombBattery from "../../Core/Battery/SkillBattery/NukeBombBattery";
import GameDefine from "../../Define/GameDefine";
import { EBatteryState } from "../../Define/GameInterface";
import { GameProxy } from "../../GameProxy";
import { GameScene } from "../../GameScene";

const {ccclass, property} = cc._decorator;

@ccclass
export default class NukeAimManeger extends cc.Component {

    @property(cc.Prefab)
    aimPrefab: cc.Prefab = null;

    private aimMap: Map<number,cc.Node> = new Map<number,cc.Node>();
    private bombDataMap: Map<number,any> = new Map<number,any>();
    private lastTime:number = 0;
    private allowSetup:boolean = false;
    
    private static instance: NukeAimManeger = null!;
    public static getInstance(): NukeAimManeger {
        return NukeAimManeger.instance;
    }

    onLoad () {
        NukeAimManeger.instance = this;
        this.node.active = false
        this.node.zIndex = MAX_ZINDEX - 1;
    }

    onDestroy(){
        PoolManager.getInstance().clearPool(this.aimPrefab.name);
    }

    registerTouch(){
        this.allowSetup = true
        this.node.on(cc.Node.EventType.TOUCH_START, this.touchEventCallFunc, this);
        this.node.on(cc.Node.EventType.TOUCH_MOVE, this.touchEventCallFunc, this);
        this.node.on(cc.Node.EventType.TOUCH_END, this.touchEventCallFunc, this);
        this.node.on(cc.Node.EventType.TOUCH_CANCEL, this.touchEventCallFunc, this);
    }

    unregisterTouch(){
        this.node.off(cc.Node.EventType.TOUCH_START, this.touchEventCallFunc, this);
        this.node.off(cc.Node.EventType.TOUCH_MOVE, this.touchEventCallFunc, this);
        this.node.off(cc.Node.EventType.TOUCH_END, this.touchEventCallFunc, this);
        this.node.off(cc.Node.EventType.TOUCH_CANCEL, this.touchEventCallFunc, this);
    }

    private touchEventCallFunc(touch: cc.Event.EventTouch) {
        let touchPos = touch.getLocation();
        switch (touch.type) {
            case cc.Node.EventType.TOUCH_START:
                if (this.checkTouchEnable()) {
                    this.setAimPos(window["net_ctr"].getPlayId(),touchPos)
                    GameProxy.getInstance().fishSynFrame({context:touchPos.x + "|" + touchPos.y })
                }
                break;
            case cc.Node.EventType.TOUCH_MOVE:
                if (this.checkTouchEnable()) {
                    this.setAimPos(window["net_ctr"].getPlayId(),touchPos)

                    if(this.canfishSynFrame()){
                        GameProxy.getInstance().fishSynFrame({context:touchPos.x + "|" + touchPos.y })
                    }
                }
                break;
            case cc.Node.EventType.TOUCH_END:
                if (this.checkTouchEnable()) {
                    GameProxy.getInstance().fishSynFrame({context:touchPos.x + "|" + touchPos.y })
                    this.selfSetUp()
                }
                break;
        }
    }

    canfishSynFrame() {
        let player = GameScene.getInstance().getPlayerSelf()

        let batteryConf = window["config_ctr"].getBatteryConfById(player.getBatteryId())
        if (batteryConf) {
            let shootSpeed = 1/batteryConf.fireSpeed

            let currTime = new Date().getTime();
            if (currTime - this.lastTime >= shootSpeed*1000) {
                this.lastTime = currTime;
                return true;
            }
        }
        
        return false;
    }


    /**允许触摸 */
    checkTouchEnable()
    {
        let player = GameScene.getInstance().getPlayerSelf()
        return cc.isValid(this.aimMap.get(window["net_ctr"].getPlayId())) && BatteryManager.getInstance().getBatteryState(player.getBatteryPosId(),GameDefine.EBatteryType.NUKEBOMB) < EBatteryState.RUNNING
    }

    /**自己发射 */
    selfSetUp(){
        if(this.allowSetup){
            this.allowSetup = false
            // console.log("发射++++++++")
            let bombData = this.bombDataMap.get(window["net_ctr"].getPlayId())
            let bombObj = {
                state: GameDefine.BombUseState.SETUP,
                bombId: bombData.bombId,
                num: bombData.num
            } 
            GameProxy.getInstance().sendDataEvent(ProtoId.FISH_USE_BOMB,bombObj);
        }
    }

    /**发射 */
    setupAim(playerId:number,num:number){
        let aim = this.aimMap.get(playerId)
        if (cc.isValid(aim)) {
            let spAnim = aim.getComponent(sp.Skeleton);
            // @ts-ignore
            let animations = spAnim.attachUtil._skeleton.data.animations
            aim.getComponent(sp.Skeleton).setMix(animations[1].name,animations[0].name,0.5);
            aim.getComponent(sp.Skeleton).setAnimation(0, animations[0].name, false);
            let player = GameScene.getInstance().getPlayerByUid(playerId)
            player.setBombNum(num)
            let pos = this.node.convertToWorldSpaceAR(aim.position);
            BatteryManager.getInstance().getBatteryByPosID<NukeBombBattery>(player.getBatteryPosId(),
                GameDefine.EBatteryType.NUKEBOMB).setupAim(pos,num);
        }
    }

    /**设置瞄准位置 */
    setAimPos(playerId:number,pos:any){
        let aim = this.aimMap.get(playerId)
        if (cc.isValid(aim)) {
            let player = GameScene.getInstance().getPlayerByUid(playerId)
            if(player.getIsPlayerSelf()){
                aim.position = pos
            }else{
                aim.stopAllActions()
                cc.tween(aim).to(0.1 , { position : pos}).start();
            }

            BatteryManager.getInstance().setBatteryState(player.getBatteryPosId(),EBatteryState.READY,
                GameDefine.EBatteryType.NUKEBOMB);
        }
    }

    /**展示一个瞄准器 */
    showAim(data:any){
        //console.log("新增瞄准器")
        this.node.active = true
        this.bombDataMap.set(data.playerId,data)
        if(!this.aimMap.get(data.playerId)){
            let aim = PoolManager.getInstance().getNode(this.aimPrefab);
            switch (data.bombId) {
                case PLAYER_INFO_ITEM.NORMOLBOMB:
                    aim.scale = 1.0
                    break;
                case PLAYER_INFO_ITEM.SCARCEBOMB:
                    aim.scale = 1.2
                    break;
                case PLAYER_INFO_ITEM.EPICBOMB:
                    aim.scale = 1.5
                    break;
                case PLAYER_INFO_ITEM.LEGENDBOMB:
                    aim.scale = 1.8
                    break;
                default:
                    break;
            }
            this.node.addChild(aim)
            let spAnim = aim.getComponent(sp.Skeleton);
            // @ts-ignore
            let animations = spAnim.attachUtil._skeleton.data.animations
            spAnim.setAnimation(0, animations[1].name, true);
            this.aimMap.set(data.playerId,aim)

            this.setAimPos(data.playerId,cc.v3(this.node.getContentSize().width/2,this.node.getContentSize().height/2))
            if (data.playerId == window["net_ctr"].getPlayId()) {
                this.registerTouch()
            }
        }
    }

    /**删除一个瞄准器 */
    deleteAim(playerId:number){
        let aim = this.aimMap.get(playerId)
        if (cc.isValid(aim)) {
            //console.log("删除瞄准器")
            PoolManager.getInstance().putNode(aim);
            this.aimMap.delete(playerId); 
            if (window["net_ctr"].getPlayId() == playerId) {
                this.unregisterTouch()
            }
        }

        if (this.aimMap.size <= 0) {
            this.node.active = false
        }
    }

    /**清理核弹发射 */
    clearNukeBomb(){
        //console.log("清理核弹发射")
        this.deleteAim(window["net_ctr"].getPlayId())
    }

    /**检测是否可以使用核弹 */
    checkSkillFish(){
        if (GameScene.getInstance().getPlayerSelf()?.getPlayerIsProHit()) {
            return true
        }else{
            if(GameScene.getInstance().getPlayerSelf().getBatteryType() == GameDefine.EBatteryType.COMMOM){
                //打死需要看放技能的功能鱼 限制射击
                let skillfishName = GameScene.getInstance().getPlayerSelf().getIsProHit()
                if (skillfishName != "") {
                    PersistRootManager.getInstance().showTips(`"${skillfishName}${i18nMgr._getLabel("tips_skillstopbomb")}`)
                    return false
                }
                else{
                    return true
                }
            }else{
                let batteryType = GameScene.getInstance().getPlayerSelf().getBatteryType();
                if(batteryType == GameDefine.EBatteryType.SWEEPEND){ //横扫末日
                    PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_sweepbatterystopbomb"))
                }else if(batteryType == GameDefine.EBatteryType.BIT){
                    PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_bitbatterystopbomb"))
                }else if(batteryType == GameDefine.EBatteryType.LASER){
                    PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_laserbatterystopbomb"))
                }else{
                    //新增功能炮台
                }

                return false
            }
        }
    }
}