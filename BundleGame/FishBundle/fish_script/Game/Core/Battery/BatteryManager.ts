import SkillBatteryBase from "./SkillBattery/SkillBatteryBase";
import CommonBattery from "./NormalBattery/CommonBattery";
import Player from "../Player/Player";
import { GameScene } from "../../GameScene";
import { EBatteryState, FireInfo, IFishInfo } from "../../Define/GameInterface";
import { BUNDLE_GAME, EBackpack, GameType, MAX_ZINDEX, PLAYER_INFO_ITEM, RES_PATH } from "../../../Data/GlobalDefine";
import { BundleMgr } from "../../../Manager/BundleManager";
import GameDefine from "../../Define/GameDefine";
import { GameInterface } from "../../../Utils/Global";
import BulletManager from "../Bullet/BulletManager";
import GlobalDataCenter from "../../../Data/GlobalDataCenter";
import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import SweepEndBattery from "./SkillBattery/SweepEndBattery";
import EventDispatcher from "../../../Manager/EventDispatcher";
import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import NukeBombBattery from "./SkillBattery/NukeBombBattery";
import GlobalUserData from "../../../Data/GlobalUserData";
import PoolManager from "../../../Manager/PoolManager";
import MathUtil from "../../../Utils/MathUtils";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import AudioManager from "../../../Manager/AudioManager";
import GameData from "../Player/GameData";
import { i18nSprite } from "../../../i18n/i18nSprite";
import AIPlayerManager from "../Player/AIPlayerManager";
import PopupManager from "../../../Manager/PopupManager";
import { BatteryBetInfo } from "./BatteryInfo/BatteryBetInfo";
const { ccclass, property } = cc._decorator;

@ccclass()
export class BatteryManager extends cc.Component {

    //每个位置等待玩家加入节点数组
    @property(cc.Sprite)
    waitCompArray: cc.Sprite[] = [];

    @property(cc.Prefab)
    norBatteryPrefab: cc.Prefab = null;

    @property(cc.Prefab)
    expressionPrefeb:cc.Prefab = null;

    private norBatteryArray: { [index: number]: CommonBattery } = {}
    /**特殊炮台 */
    private specialBatteryArray: { [index: number]: SkillBatteryBase } = {} 
    /**横扫末日 */
    private sweepEndBatteryArray: { [index: number]: SweepEndBattery } = {} 
    /**核弹炮台 */
    private nukeBombBatteryArray: { [index: number]: NukeBombBattery } = {} 

    private _batteryPosArray: cc.Vec2[] = [];
    public get batteryPosArray(): cc.Vec2[] {
        return this._batteryPosArray;
    }

    private static instance: BatteryManager = null;
    public static getInstance(): BatteryManager {
        return BatteryManager.instance;
    }

    onLoad() {
        BatteryManager.instance = this;
        this.initBatteryType();
        this.initBatteryPos();
        this.initWaitCompPos();

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_USER_PLAYER_SHARE, this.response, this);
    }
    
    onDestroy() {
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_USER_PLAYER_SHARE, this);
        if(this.expressionPrefeb){
            PoolManager.getInstance().clearPool(this.expressionPrefeb.name);
        }
        
    }

    response(eventName:string,data:any){
        if (eventName == GAME_MSG_TYPE.EVENT_USER_PLAYER_SHARE) {
            this.invitationFriend()
        }
    }

    initBatteryPos(): void { //620
        let middleW = cc.view.getDesignResolutionSize().width / 2;//屏幕中间x坐标
        let surplusWidth = middleW - (cc.Canvas.instance.fitWidth ? cc.view.getDesignResolutionSize().width : cc.view.getVisibleSize().width) / 2 + 170 + 236;//超出的宽度 236 头像宽度 170 炮台宽度的一半
        let addWidth = cc.Canvas.instance.fitWidth ? 43 : 0;

        this._batteryPosArray[0] = cc.v2( surplusWidth + addWidth, 0 );
        this._batteryPosArray[1] = cc.v2( middleW * 2 - surplusWidth - addWidth - 45, 0 ); 
        this._batteryPosArray[2] = cc.v2( surplusWidth + addWidth, 720 );
        this._batteryPosArray[3] = cc.v2( middleW * 2 - surplusWidth - addWidth - 45, 720 );
    }

    initBatteryType(): void {
        this.norBatteryArray = {};
        this.specialBatteryArray = {};
        this.sweepEndBatteryArray = {};
        this.nukeBombBatteryArray = {};
    }

    initWaitCompPos(): void {
        for (let index = 0; index < 4; index++) {
            this.waitCompArray[index].node.setPosition(this._batteryPosArray[index].x,this.waitCompArray[index].node.y);
        }
        this.invitationFriend()
    }

    initBatteryRoom(posId: number): void {
        this.waitCompArray[posId].node.active = true;
        
        this.removeBattery(posId);
    }

    removeBattery(posId: number): void {
        // console.log(`移除${posId}位置所有炮台`)
        if (this.norBatteryArray[posId]) {
            this.norBatteryArray[posId].node.destroy();
            this.norBatteryArray[posId] = null;
        }
        if(this.specialBatteryArray[posId]){
            this.specialBatteryArray[posId].node.destroy();
            this.specialBatteryArray[posId] = null;
        }
        if(this.sweepEndBatteryArray[posId]){
            this.sweepEndBatteryArray[posId].node.destroy();
            this.sweepEndBatteryArray[posId] = null;
        }
        if(this.nukeBombBatteryArray[posId]){
            this.nukeBombBatteryArray[posId].node.destroy();
            this.nukeBombBatteryArray[posId] = null;
        }
    }

    clearAllBattery() {
        // console.log("测试点 清理炮台信息框");
        for(let i in this.norBatteryArray){
            if(this.norBatteryArray[i]){
                this.norBatteryArray[i].node.destroy();
                this.norBatteryArray[i] = null;
            }
        }
        for(let i in this.specialBatteryArray){
            if(this.specialBatteryArray[i]){
                this.specialBatteryArray[i].node.destroy();
                this.specialBatteryArray[i] = null;
            }
        }
        for(let i in this.sweepEndBatteryArray){
            if(this.sweepEndBatteryArray[i]){
                this.sweepEndBatteryArray[i].node.destroy();
                this.sweepEndBatteryArray[i] = null;
            }
        }
        for(let i in this.nukeBombBatteryArray){
            if(this.nukeBombBatteryArray[i]){
                this.nukeBombBatteryArray[i].node.destroy();
                this.nukeBombBatteryArray[i] = null;
            }
        }
        for(let i in this.nukeBombBatteryArray){
            if(this.waitCompArray[i]){
                this.waitCompArray[i].node.active = true;
            }
        }
        // for (let i = 0; i < GameDefine.TOTAL_BATTERY_NUMBER; i++) {
        //     if (this.norBatteryArray[i]) {
        //         this.norBatteryArray[i].quickHide()
        //     }
        //     if(this.specialBatteryArray[i]){
        //         this.specialBatteryArray[i].quickHide()
        //     }
        //     if(this.sweepEndBatteryArray[i]){
        //         this.sweepEndBatteryArray[i].quickHide()
        //     }
        //     if(this.nukeBombBatteryArray[i]){
        //         this.nukeBombBatteryArray[i].quickHide()
        //     }
        //     if (this.waitCompArray[i]) {
        //         this.waitCompArray[i].node.active = true;
        //     }
        // }
    }

    getNorBatteryArray(){
       return this.norBatteryArray 
    }

    public bindPlayer2Battery(player: Player, posId: number): Promise<any> {
        return new Promise((resolve)=>{
            this.waitCompArray[posId].node.active = false;
            this.createBattery(player,resolve);    
        })
    }

    async createBattery(player: Player, resolve: Function) {
        let posId = player.getBatteryPosId();
        let create = ()=>{
            this.createNorBatteryUI(player).then(()=>{
                this.changeBattery(player, true);
                resolve && resolve(true)
            });
        }
        
        let batteryNode = cc.instantiate(this.norBatteryPrefab);
        this.norBatteryArray[posId] = batteryNode.getComponent(CommonBattery);
        this.node.addChild(batteryNode);
        if(!player.getIsPlayerSelf()){
            if(GameScene.getInstance().getPlayerSelf()){
                let myBattery = this.getBatteryByPosID<CommonBattery>(GameScene.getInstance().getPlayerSelf().getBatteryPosId())?.node;
                if(myBattery){
                    batteryNode.setSiblingIndex(myBattery.getSiblingIndex() - 1);
                }
            }
            
        }
        create();
    }

    createNorBatteryUI(player: Player): Promise<any> {
        return new Promise((resolve)=>{
            let posId = player.getBatteryPosId();
            this.setBatteryState(posId,EBatteryState.INIT);
            this.norBatteryArray[posId].setPlayer(player).then(()=>{
                // console.log("测试点 设置炮台 createNorBatteryUI");
                this.norBatteryArray[posId].showbetlnfo();
                this.setBatteryBetLv(posId, player.getBetChips())
                let batteryNode = this.getBatteryByPosID<CommonBattery>(posId).node;
                let skillTip = this.getBatteryByPosID<CommonBattery>(posId).skillTip
                let broke = this.getBatteryByPosID<CommonBattery>(posId).broke
                let currBetlv = this.getBatteryByPosID<CommonBattery>(posId).currBetlvLabel
                batteryNode.zIndex = 1;
                this.getBatteryAttribute(posId,(pos:cc.Vec2,scaleY:number)=>{
                    batteryNode.setPosition(pos);
                    batteryNode.getChildByName("Ctrl").position = cc.v3(0,- batteryNode.getChildByName("Ctrl").height);
                    batteryNode.setScale(1, scaleY);
                    skillTip.setScale(1, scaleY);
                    broke.setScale(1, scaleY);
                    currBetlv.node.setScale(currBetlv.node.scale, scaleY*currBetlv.node.scale);
                    if(scaleY == -1){
                        currBetlv.node.setPosition(currBetlv.node.x,1.5)
                    }
                    resolve(true);
                })
            });
        })
    }

    createBitBatteryUI(player: Player,immediate:boolean):Promise<any>{
        return new Promise<any>((resolve, reject) => {
            let posId = player.getBatteryPosId();
            let type = player.getBatteryType();
            let setBatteryAttribute = (node:cc.Node)=>{
                this.setBatteryState(posId,EBatteryState.INIT,type);
                this.getBatteryAttribute(posId,(pos:cc.Vec2,scaleY:number)=>{
                    let _initPos = new cc.Vec2(pos.x,pos.y);
                    _initPos.y = posId > 1 ? 720 + node.height : 0 - node.height;
                    node.setPosition(_initPos);
                    node.setScale(1,scaleY);
                    this.specialBatteryArray[posId].setOriginFirePos(new cc.Vec2(pos.x,posId > 1 ? 720 : 0));
                })
                this.specialBatteryArray[posId].bindPlayer(player);

                if(player.getBatteryType() != GameDefine.EBatteryType.BIT && 
                    player.getBatteryType() != GameDefine.EBatteryType.LASER){//加载好炮台后炮台类型变了
                    this.specialBatteryArray[posId].quickHide();
                }else{
                    if (immediate) {
                        this.specialBatteryArray[posId].quickShow()
                        resolve(this.specialBatteryArray[posId]);
                    }else{
                        this.specialBatteryArray[posId].show().then(()=>{
                            resolve(this.specialBatteryArray[posId]);
                        });
                    }
                }                
            }
            if(this.specialBatteryArray[posId]){
                if(this.specialBatteryArray[posId].state == EBatteryState.NONE){
                    setBatteryAttribute(this.specialBatteryArray[posId].node);
                    return;
                }else{
                    resolve(this.specialBatteryArray[posId]);
                    return;
                }
            }
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.BITCONNON_CRAB, function(res:cc.Prefab){
                if (cc.isValid(this.node)) {
                    if(this.specialBatteryArray[posId] && cc.isValid(this.specialBatteryArray[posId].node)){
                        return;
                    }
                    let node = cc.instantiate(res);
                    this.node.addChild(node,-1);
                    this.specialBatteryArray[posId] = node.getComponent(SkillBatteryBase);
                    setBatteryAttribute(node);
                }
            }.bind(this));
        })
    }

    createSweepEndBatteryUI(player: Player,immediate: boolean, pos?:cc.Vec3):Promise<any>{
        return new Promise<any>((resolve, reject) => {
            let posId = player.getBatteryPosId();
            let type = player.getBatteryType();
            let setBatteryAttribute = (node:cc.Node)=>{
                this.setBatteryState(posId,EBatteryState.INIT,type);
                this.getBatteryAttribute(posId,(pos:cc.Vec2,scaleY:number)=>{
                    let _initPos = new cc.Vec2(pos.x,pos.y);
                    _initPos.y = posId > 1 ? 720 + node.height : 0 - node.height;
                    node.setPosition(_initPos);
                    node.setScale(1,scaleY);
                    this.sweepEndBatteryArray[posId].setOriginFirePos(new cc.Vec2(pos.x,posId > 1 ? 720 - 65 : 65));
                })
                this.sweepEndBatteryArray[posId].bindPlayer(player);

                if(player.getBatteryType() != GameDefine.EBatteryType.SWEEPEND){//加载好炮台后炮台类型变了
                    if(pos){
                        this.sweepEndBatteryArray[posId].node.active = false;
                    }else{
                        this.sweepEndBatteryArray[posId].quickHide();
                    }
                }else{
                    if(pos){
                        this.sweepEndBatteryArray[posId].node.setPosition(pos);
                        this.sweepEndBatteryArray[posId].move().then(()=>{
                            resolve(this.sweepEndBatteryArray[posId]);
                        });
                    }else{
                        if (immediate) {
                            this.sweepEndBatteryArray[posId].quickShow()
                            resolve(this.sweepEndBatteryArray[posId]);
                        }else{
                            this.sweepEndBatteryArray[posId].show().then(()=>{
                                resolve(this.sweepEndBatteryArray[posId]);
                            });
                        }
                    }
                }
            }
            if(this.sweepEndBatteryArray[posId]){
                if(this.sweepEndBatteryArray[posId].state == EBatteryState.NONE){
                    setBatteryAttribute(this.sweepEndBatteryArray[posId].node);
                    return;
                }else{
                    resolve(this.sweepEndBatteryArray[posId]);
                    return;
                }
            }
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.SWEEPEND_BATTERY, function(res:cc.Prefab){
                if (cc.isValid(this.node)) {
                    if(this.sweepEndBatteryArray[posId] && cc.isValid(this.sweepEndBatteryArray[posId].node)){
                        return;
                    }
                    let node = cc.instantiate(res);
                    this.node.addChild(node);
                    this.sweepEndBatteryArray[posId] = node.getComponent(SweepEndBattery);
                    setBatteryAttribute(node);
                }
            }.bind(this));

        })
    }

    createNukeBombBatteryUI(player: Player,immediate :boolean, pos?:cc.Vec3):Promise<any>{
        return new Promise<any>((resolve, reject) => {
            let posId = player.getBatteryPosId();
            let type = player.getBatteryType();
            let setBatteryAttribute = (node:cc.Node)=>{
                this.setBatteryState(posId,EBatteryState.INIT,type);
                this.getBatteryAttribute(posId,(pos:cc.Vec2,scaleY:number)=>{
                    let _initPos = new cc.Vec2(pos.x,pos.y);
                    _initPos.y = posId > 1 ? 720 + node.height : 0 - node.height;
                    node.setPosition(_initPos);
                    node.setScale(1,scaleY);
                    this.nukeBombBatteryArray[posId].setOriginFirePos(new cc.Vec2(pos.x,posId > 1 ? 720 - 65 : 65));
                })
                this.nukeBombBatteryArray[posId].bindPlayer(player);

                if(player.getBatteryType() != GameDefine.EBatteryType.NUKEBOMB){//加载好炮台后炮台类型变了
                    this.nukeBombBatteryArray[posId].quickHide();
                }else{
                    if (immediate) {
                        this.nukeBombBatteryArray[posId].quickShow(pos)
                        resolve(this.nukeBombBatteryArray[posId]);
                    }else{
                        this.nukeBombBatteryArray[posId].show(pos).then(()=>{
                            resolve(this.nukeBombBatteryArray[posId]);
                        });
                    }
                }
            }
            if(this.nukeBombBatteryArray[posId]){
                if(this.nukeBombBatteryArray[posId].state == EBatteryState.NONE){
                    setBatteryAttribute(this.nukeBombBatteryArray[posId].node);
                    return;
                }else{
                    resolve(this.nukeBombBatteryArray[posId]);
                    return;
                }
            }
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.NUKEBOMB_BATTERY, function(res:cc.Prefab){
                if (cc.isValid(this.node)) {
                    if(this.nukeBombBatteryArray[posId] && cc.isValid(this.nukeBombBatteryArray[posId].node)){
                        return;
                    }
                    let node = cc.instantiate(res);
                    this.node.addChild(node);
                    this.nukeBombBatteryArray[posId] = node.getComponent(NukeBombBattery);
                    setBatteryAttribute(node);
                }
            }.bind(this));
        })
    }

    getBatteryAttribute(posId:number,updateAttribute:Function){
        let scaleY = 1;
        let pos = cc.v2(0, 0);
        switch (posId) {
            case 0:
                pos = this.batteryPosArray[0];
                scaleY = 1;
                break;
            case 1:
                pos = this.batteryPosArray[1];
                scaleY = 1;
                break;
            case 2:
                pos = this.batteryPosArray[2];
                scaleY = -1;
                break;
            case 3:
                pos = this.batteryPosArray[3];
                scaleY = -1;
                break;
        }
        updateAttribute(pos,scaleY);
    }

    //根据位置ID和 类型 获取当前炮台
    //posID:炮台的位置ID如下
    //2 3
    //0 1
    getBatteryByPosID<T>(posID: number,type:number = GameDefine.EBatteryType.COMMOM): T {
        let battery = undefined;
        switch (type) {
            //普通炮台
            case GameDefine.EBatteryType.COMMOM:
                battery = this.norBatteryArray[posID];
                break;
            case GameDefine.EBatteryType.LASER:
            case GameDefine.EBatteryType.BIT:
                if(this.specialBatteryArray[posID]){
                    battery = this.specialBatteryArray[posID];
                }
                break;
            case GameDefine.EBatteryType.SWEEPEND:
                if(this.sweepEndBatteryArray[posID]){
                    battery = this.sweepEndBatteryArray[posID];
                }
                break;
            case GameDefine.EBatteryType.NUKEBOMB:
                if(this.nukeBombBatteryArray[posID]){
                    battery = this.nukeBombBatteryArray[posID];
                }
                break;
            default:
                break;
        }
        return battery;
    }
    /**获取炮台状态 */
    getBatteryState(posId:number,type:number = GameDefine.EBatteryType.COMMOM):number{
        switch (type) {
            //普通炮台
            case GameDefine.EBatteryType.COMMOM:
                if(this.norBatteryArray[posId]){
                    return this.norBatteryArray[posId].state;
                }
            case GameDefine.EBatteryType.LASER:
            case GameDefine.EBatteryType.BIT:
                return this.specialBatteryArray[posId]?.state;
            case GameDefine.EBatteryType.SWEEPEND:
                return this.sweepEndBatteryArray[posId]?.state;
            case GameDefine.EBatteryType.NUKEBOMB:
                return this.nukeBombBatteryArray[posId]?.state;
            default:
                break;
        }
        return null;
    }

    /**设置炮台状态 */
    setBatteryState(posId:number,state:GameInterface.EBatteryState,type:number = GameDefine.EBatteryType.COMMOM):number{
        switch (type) {
            //普通炮台
            case GameDefine.EBatteryType.COMMOM:
                if(this.norBatteryArray[posId]){
                    this.norBatteryArray[posId].state = state;
                }
                break;
            case GameDefine.EBatteryType.LASER:
            case GameDefine.EBatteryType.BIT:
                if(this.specialBatteryArray[posId]){
                    return this.specialBatteryArray[posId].state = state;
                }
                break;
            case GameDefine.EBatteryType.SWEEPEND:
                if(this.sweepEndBatteryArray[posId]){
                    return this.sweepEndBatteryArray[posId].state = state;
                }
                break;
            case GameDefine.EBatteryType.NUKEBOMB:
                if(this.nukeBombBatteryArray[posId]){
                    return this.nukeBombBatteryArray[posId].state = state;
                }
                break
            default:
                break;
        }
        return null;
    }

    //获得子弹路线的斜率
    getSlope(pos: cc.Vec3, aimPos: cc.Vec3) {
        return (aimPos.y - pos.y) / (aimPos.x - pos.x);
    }

    //获得炮台倾斜角度
    getSlopeDegree(pos: cc.Vec3, aimPos: cc.Vec3) {
        let self = this;
        let k = self.getSlope(pos, aimPos);
        return Math.atan(k) * 180 / Math.PI;
    }

    //获得炮台的位置
    getBatteryPosByType(posId: number,type:number = GameDefine.EBatteryType.COMMOM) {
        switch (type) {
            //普通炮台
            case GameDefine.EBatteryType.COMMOM:
                if (this.norBatteryArray[posId]) {
                    return this.norBatteryArray[posId].getBatteryPos();
                }
            //普通炮台
            case GameDefine.EBatteryType.LASER:
            case GameDefine.EBatteryType.BIT:
                if (this.specialBatteryArray[posId]) {
                    return this.specialBatteryArray[posId]?.getBatteryPos();
                }
            case GameDefine.EBatteryType.SWEEPEND:
                if (this.sweepEndBatteryArray[posId]) {
                    return this.sweepEndBatteryArray[posId]?.getBatteryPos();
                }
            case GameDefine.EBatteryType.NUKEBOMB:
                if (this.nukeBombBatteryArray[posId]) {
                    return this.nukeBombBatteryArray[posId]?.getBatteryPos();
                }
            default:
                return cc.v3(0, 0);
        }
    }

    //获得炮台垂直状态炮口高度
    getBatteryFirHeightByType(posId: number,type:number = GameDefine.EBatteryType.COMMOM) {
        switch (type) {
            //普通炮台
            case GameDefine.EBatteryType.COMMOM:
                if (this.norBatteryArray[posId]) {
                    return this.norBatteryArray[posId].getBatteryFirHeight();
                }
            case GameDefine.EBatteryType.SWEEPEND:
                    return this.sweepEndBatteryArray[posId]?.getBatteryFirHeight();
            default:
                return 0;
        }
    }

    //设置炮台角度
    setBatteryDegree(degree: number, posId: number,type:number = GameDefine.EBatteryType.COMMOM) {
        switch (type) {
            //普通炮台
            case GameDefine.EBatteryType.COMMOM:
                if (this.norBatteryArray[posId]) {
                    // console.log("测试点 普通炮台 ", posId);
                    this.norBatteryArray[posId].setBatteryDegree(degree);
                }
                break;
            case GameDefine.EBatteryType.LASER:
            case GameDefine.EBatteryType.BIT:
                if(this.specialBatteryArray[posId]){
                    this.specialBatteryArray[posId]?.setBatteryDegree(degree);
                }
                break;
            case GameDefine.EBatteryType.SWEEPEND:
                if(this.sweepEndBatteryArray[posId]){
                    this.sweepEndBatteryArray[posId]?.setBatteryDegree(degree);
                }
                break;
            default:
                break;
        }
    }

    shootSkillButtle(data: any) {
        // console.log("测试点 开火 ", data);
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if (!player) return;
        let fishType = GlobalCsvData.getInstance().getFishSkillConfById(data.fishId).type;
        switch (fishType) {
            case GameDefine.EBatteryType.BIT:
                let posId = player.getBatteryPosId();
                let battery =  this.specialBatteryArray[player.getBatteryPosId()];
                let bit = BulletManager.getInstance().getShootBitBulletArray()[posId];
                if(!battery||!bit){
                    // console.log("收到发射技能炮台，子弹或者炮台未创建");
                    return;
                }
                GlobalDataCenter.getInstance().clearDataByKey(ProtoId.FISHSKILLFISH_USE.toFixed() + data.id);
                battery.setBatteryDegree(data.angle);
                bit.setOriginFirePos(BulletManager.getInstance().node.convertToNodeSpaceAR(bit.node.parent.convertToWorldSpaceAR(bit.node.position)));
                bit.node.removeFromParent();
                BulletManager.getInstance().node.addChild(bit.node);
                bit.node.setPosition(bit.originFirePos);
                bit.Shoot(this.getBitBulletShootInfo(player,data.angle));

                this.setBatteryState(posId,GameInterface.EBatteryState.RUNNING,GameDefine.EBatteryType.BIT);
                battery.updateTime = Number(data.state);
                battery.updateDurationTime();
                break;
            case GameDefine.EBatteryType.LASER:
                let _posId = player.getBatteryPosId();
                let _battery =  this.specialBatteryArray[player.getBatteryPosId()];
                let _bit = BulletManager.getInstance().getShootLaserBulletArray()[_posId];
                if(!_battery||!_bit){
                    // console.log("收到发射技能炮台，子弹或者炮台未创建")
                    return;
                }
                GlobalDataCenter.getInstance().clearDataByKey(ProtoId.FISHSKILLFISH_USE.toFixed() + data.id);
                _bit.setPlayId(data.playerId);
                _battery.setBatteryDegree(data.angle);
                this.setBatteryState(_posId,GameInterface.EBatteryState.RUNNING,GameDefine.EBatteryType.LASER);
                _battery.updateTime = Number(data.state);
                _battery.updateDurationTime();
            case GameDefine.EBatteryType.SWEEPEND:
                /**其他正常玩家 和 不是我控制的机器人需要同步自己 */
                if (!player.getIsPlayerSelf()) {
                    if(!player.getAsRobot() || (player.getAsRobot() && !AIPlayerManager.getInstance().controlPower)){
                        let fireInfo = <FireInfo>{
                            degree: data.angle,
                            batteryPosId: player.getBatteryPosId(),
                            lockFishId: null,
                            bulletId: null,
                            lockFish: null
                        };
                        this.batteryShoot(fireInfo,false,false,GameDefine.EBatteryType.SWEEPEND); //子弹发射
                    }
                }
                break;
            default:
                break;
        }
    }

    getBitBulletShootInfo(player:Player,angle:number):any{
        let _angle = 90 - angle;
        let slope = 1;
        let direction = (2 > player.getBatteryPosId()) ? 2 : 3;
        if(_angle != 90){
            slope = Math.tan(_angle * Math.PI / 180);
            direction = angle >= 0 ? 1 : 0;
        }
        slope = (2 > player.getBatteryPosId()) ? slope : -slope;
        let shootInfo = {
            shootPos: null,
            slope: slope,
            direction: direction,
            bulletLevel: null,
            chips: null,
            userId: player.getPlayId(),
            isRobot: player.getAsRobot(),
            bulletId: null,
            posId: player.getBatteryPosId(),
        };
        return shootInfo;
    }

    batteryShoot(info: any, isWeapon: boolean = false, shortOfMoney:boolean = false,type:number = GameDefine.EBatteryType.COMMOM) {
        // console.log("测试点 batteryShoot 2222222 ", info);
        let localPos = this.getBatteryPosByType(info.batteryPosId, type);
        let firHeight = this.getBatteryFirHeightByType(info.batteryPosId, type);

        let angel = 90 - info.degree;
        // console.log("测试点 batteryShoot ", angel);
        // console.log("测试点 info degree ", info.degree);
        // console.log("测试点 info batteryPosId ", info.batteryPosId);
        // console.log("测试点 info bulletId ", info.bulletId);
        // console.log("测试点 info lockFishId ", info.lockFishId);
        let slope = Math.tan(angel * Math.PI / 180);
        let direction = info.degree > 0 ? 1 : 0;
        this.setBatteryDegree(info.degree, info.batteryPosId, type);
        let firePos = this.getFireEffectPos(info.degree, localPos, info.batteryPosId, firHeight);
        slope = (2 > info.batteryPosId) ? slope : -slope;
        let infoObj = <FireInfo>{
            firePos: firePos,
            direction: direction,
            degree: info.degree,
            batteryPosId: info.batteryPosId,
            slope: slope,
            lockFishId: info.lockFishId,
            lockFish: info.lockFish,
            bulletId: info.bulletId
        };
        this.createFireEffect(infoObj, isWeapon,shortOfMoney,type);
    }

    //创建开火动画 
    createFireEffect(info: FireInfo, isWeapon: boolean = false,shortOfMoney:boolean = false,type:number = GameDefine.EBatteryType.COMMOM) {
        switch (type) {
            //普通炮台
            case GameDefine.EBatteryType.COMMOM:
                if (this.norBatteryArray[info.batteryPosId]) {
                    this.norBatteryArray[info.batteryPosId].shootBullet(info, isWeapon, shortOfMoney);
                }
                break;
            case GameDefine.EBatteryType.SWEEPEND:
                if (this.sweepEndBatteryArray[info.batteryPosId]) {
                    this.sweepEndBatteryArray[info.batteryPosId].shootBullet(info);
                }
                break;
            default:
                break;
        }
    }

    //获得炮台口位置
    getFireEffectPos(degree: number, localPos: cc.Vec3, batteryPosId: number, firHeight: number) {
        // Debugger.Log("firePos angel: ",degree);
        let angel = 90 - degree;
        degree = angel * Math.PI / 180;
        let firePos = cc.v3(0, 0);
        if (2 > batteryPosId) {
            firePos.x = localPos.x + firHeight * Math.cos(degree);
            firePos.y = localPos.y + firHeight * Math.sin(degree);
        } else {
            firePos.x = localPos.x + firHeight * Math.cos(degree);
            firePos.y = localPos.y - firHeight * Math.sin(degree);
        }
        return firePos;
    }

    //设置炮台技能释放状态 
    setBatteryFlag(type: any, posId: number, time: number = 0,flag: boolean = false, action: boolean = false,fishInfo: IFishInfo = null,callBack:Function = null) {
        let battery = this.getBatteryByPosID<CommonBattery>(posId);
        if (battery) {
            battery.setBatteryFlag(type, time, flag, action,fishInfo,callBack);
        }
    }

    //设置炮台倍率
    setBatteryBetLv(posId: number, betlv: number) {
        // console.log("测试点 设置炮台倍率");
        let battery = this.getBatteryByPosID<CommonBattery>(posId);
        if (battery) {
            battery.setCurrBetLv(betlv);
        }
    }

    //设置炮台破产状态 
    setBatteryBankRupt(posId: number,bankRupt:boolean,bankruptTime:number) {
        let battery = this.getBatteryByPosID<CommonBattery>(posId);
        if (battery) {
            battery.setBankruptcy(bankRupt,bankruptTime);
        }
    }

    //设置聊天
    setBatteryChat(srcPosId: number,chatData:any) {
        if (chatData.type == GameDefine.ChatType.FOOD) {
            let battery = this.getBatteryByPosID<CommonBattery>(srcPosId);
            if (battery) {
                battery.setChatFood(chatData);
            }
        }else if(chatData.type == GameDefine.ChatType.EXPRESSION){
            let player = GameScene.getInstance().getPlayerByUid(Number(chatData.context));
            if(!player) return;
            let destPosId = player.getBatteryPosId()

            let srcBatteryPos = cc.v3(this._batteryPosArray[srcPosId].x,this._batteryPosArray[srcPosId].y)
            srcPosId > 1 ? srcBatteryPos.y -=  100 : srcBatteryPos.y +=  100;

            let destBatteryPos = cc.v3(this._batteryPosArray[destPosId].x,this._batteryPosArray[destPosId].y)
            destPosId > 1 ? destBatteryPos.y -=  100 : destBatteryPos.y +=  100;

            let expression = PoolManager.getInstance().getNode(this.expressionPrefeb);
            this.node.addChild(expression,MAX_ZINDEX)
            expression.position = cc.v3(srcBatteryPos.x,srcBatteryPos.y)

            let fileName = ""
            let audioName = ""
            if(chatData.itemId == PLAYER_INFO_ITEM.FLOWER){
                fileName = "flower/effect_wjhd_jb"
                audioName = "sd_t1_mofasuipian_jinbi"
                expression.angle = 0
            }else if(chatData.itemId == PLAYER_INFO_ITEM.ROTTEN_EGG){
                fileName = "egg/effect_wjhd_jidan"
                audioName = "sd_t1_mofasuipian_jidan"
                expression.angle = 0
            }else if(chatData.itemId == PLAYER_INFO_ITEM.FIRE_CRACKERS){
                fileName = "bomb/effect_wjhd_hj"
                audioName = "sd_t1_mofasuipian_yanhua"
                expression.angle = this.getAngle(srcBatteryPos,destBatteryPos,srcPosId)
            }else if(chatData.itemId == PLAYER_INFO_ITEM.SHIT){
                fileName = "shit/effect_wjhd_db"
                audioName = "sd_t1_mofasuipian_bianbian"
                expression.angle = 0
            }
            let skeleton = expression.getComponent(sp.Skeleton);
            window["AssetsUtil"].loadBundleSpine("FishBundle", fileName, function(asset: sp.SkeletonData){
                if (cc.isValid(this.node)) {
                    skeleton.skeletonData = asset;

                    let spineData: any = skeleton.skeletonData;
                    let animation = spineData._skeletonCache.animations[1]
                    skeleton.setAnimation(0,animation.name,true);
                    
                    cc.tween(expression)
                    .to(0.6 , { position : cc.v3(destBatteryPos.x,destBatteryPos.y)},{easing: 'sineIn'})
                    .call(()=>{
                        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH[audioName],true);
                        
                        let animation = spineData._skeletonCache.animations[0]
                        skeleton.setAnimation(0,animation.name,false);
                        if(chatData.itemId == PLAYER_INFO_ITEM.FLOWER){
                            expression.angle = MathUtil.GetRandomNum(0,360)
                        }else if(chatData.itemId == PLAYER_INFO_ITEM.FIRE_CRACKERS){
                            expression.angle = MathUtil.GetRandomNum(0,360)
                        }
                        skeleton.setTrackCompleteListener(skeleton.getCurrent(0),(trackEntry:any, loopCount:any) => {
                            PoolManager.getInstance().putNode(expression);
                        });

                        if(chatData.itemId == PLAYER_INFO_ITEM.FLOWER){
                            for (let index = 0; index < MathUtil.GetRandomNum(5,6); index++) {
                                let _expression = cc.instantiate(expression)
                                this.node.addChild(_expression,MAX_ZINDEX)
                                _expression.scale = MathUtil.GetRandomNum(6,10)/10
                                _expression.angle = MathUtil.GetRandomNum(0,360)
                                _expression.active = false


                                let randomPos = cc.v2(0,0)
                                let theta = Math.random()*2*Math.PI
                                let r = 80*Math.sqrt(Math.random())
                                randomPos.x = destBatteryPos.x + r* Math.cos(theta)
                                randomPos.y = destBatteryPos.y + r* Math.sin(theta)
                                _expression.position = cc.v3(randomPos.x,randomPos.y)

                                let _skeleton = _expression.getComponent(sp.Skeleton)
                                cc.tween(_expression).delay(index*0.15).call(()=>{
                                    _expression.active = true
                                    _skeleton.setAnimation(0,animation.name,false);
                                    _skeleton.setTrackCompleteListener(_skeleton.getCurrent(0),(trackEntry:any, loopCount:any) => {
                                        _expression.destroy()
                                    });
                                }).start()
                            }
                        }
                    })
                    .start();
                } 
            }.bind(this));
        }
    }

    getAngle(srcPos: cc.Vec3, destPos: cc.Vec3,batteryPosId:any) {
        let slope = MathUtil.getSlope(srcPos, destPos); //斜率
        let degree = Math.atan(slope) * 180 / Math.PI; //角度
        if (batteryPosId < 2) {
            if (destPos.x - srcPos.x > 0) {
                degree = -90 + degree;
            }else if (destPos.x - srcPos.x == 0) {
                degree = 90 - degree;
            } else {
                degree = 90 + degree;
            }
        } else {
            if (destPos.x - srcPos.x > 0) {
                degree = -90 + degree;
            }else if (destPos.x - srcPos.x == 0) {
                degree = 90 - degree;
            } else {
                degree = 90 + degree;
            }
        }

        return degree;
    }

    /**
     * 显示玩家基础信息
     * @param playerPos 玩家位置
     * @returns 
     */
    hideAllBasicInfo(battery?: CommonBattery) {
        for (let i = 0; i < GameDefine.TOTAL_BATTERY_NUMBER; i++) {
            if (cc.isValid(this.norBatteryArray[i])) {
                if (!battery ||  battery != this.norBatteryArray[i]) {
                    this.norBatteryArray[i].getComponent(CommonBattery).hideCheckBasicInfo();
                }
            }
        }
    }

    /**修改邀请好友 */
    invitationFriend(){
        // console.log(`今日累计分享次数${GlobalUserData.getShareCount()} 有奖分享次数${shareAllCount}`)
        for (let index = 0; index < 4; index++) {
            this.waitCompArray[index].node.getChildByName("Invitation").getComponent(i18nSprite).setI18nPath(RES_PATH.BATTERY_YQHY);
        }
    }

    /**更换炮台 
     * @param player 更换的玩家
     * @param immediate 直接更换还是有动作
     */
    changeBattery(player:Player,immediate:boolean = false,pos?:cc.Vec3):Promise<any>{
        return new Promise<any>((resolve, reject) => {
            let posId = player.getBatteryPosId();
            let type = player.getBatteryType();
            switch (type) {
                //普通炮台
                case GameDefine.EBatteryType.COMMOM:
                    this.waitCompArray[posId].node.active = false;
                    let show = ()=>{
                        if (immediate&&this.norBatteryArray[posId]) {
                            this.norBatteryArray[posId].quickShow()
                            resolve(this.norBatteryArray[posId]);
                        }else{
                            this.norBatteryArray[posId].show().then(()=>{
                                if(player.getBatteryType() != GameDefine.EBatteryType.COMMOM){
                                    this.norBatteryArray[posId].hide().then(()=>{
                                        resolve(this.norBatteryArray[posId]);
                                    });
                                }else{
                                    resolve(this.norBatteryArray[posId]);
                                }
                            });
                        }
                    }
                    this.hideSelfAllBattery(player,immediate).then(()=>{
                        show();
                    })
                    break;
                case GameDefine.EBatteryType.LASER:
                case GameDefine.EBatteryType.BIT:
                    this.waitCompArray[posId].node.active = false;
                    this.hideSelfAllBattery(player,immediate).then(()=>{
                        this.createBitBatteryUI(player,immediate).then((battery)=>{
                            resolve(battery);
                        });
                    })
                    break;
                case GameDefine.EBatteryType.SWEEPEND:
                    this.waitCompArray[posId].node.active = false;
                    this.hideSelfAllBattery(player,immediate).then(()=>{
                        this.createSweepEndBatteryUI(player,immediate,pos).then((battery)=>{
                            resolve(battery);
                        });
                    })
                    break;
                case GameDefine.EBatteryType.NUKEBOMB:
                    this.waitCompArray[posId].node.active = false;
                    this.hideSelfAllBattery(player,immediate).then(()=>{
                        this.createNukeBombBatteryUI(player,immediate,pos).then((battery)=>{
                            resolve(battery);
                        });
                    })
                    break;
                default:
                    break;
            }    
        })
    }

    hideSelfAllBattery(player:Player,immediate:boolean):Promise<void>{
        return new Promise<void>((resolve, reject) => {
            let posId = player.getBatteryPosId();
            let type = player.getBatteryType();
            let isBatteryShow = false;
            if(type != GameDefine.EBatteryType.COMMOM){
                if(this.norBatteryArray[posId] && this.norBatteryArray[posId].state != EBatteryState.NONE ){
                    isBatteryShow = true;
                    if (immediate) {
                        this.norBatteryArray[posId]?.quickHide()
                        resolve();
                        return;
                    }else{
                        this.norBatteryArray[posId]?.hide().then(()=>{
                            resolve();
                            return;
                        });
                    }
                }
            } 
            if(type != GameDefine.EBatteryType.LASER && type != GameDefine.EBatteryType.BIT){
                if(this.specialBatteryArray[posId] && this.specialBatteryArray[posId].state != EBatteryState.NONE ){
                    isBatteryShow = true;
                    if (immediate) {
                        this.specialBatteryArray[posId]?.quickHide()
                        resolve();
                        return;
                    }else{
                        this.specialBatteryArray[posId]?.hide().then(()=>{
                            resolve();
                            return;
                        });
                    }
                }
            }
            if(type != GameDefine.EBatteryType.SWEEPEND){
                if(this.sweepEndBatteryArray[posId] && this.sweepEndBatteryArray[posId].state != EBatteryState.NONE ){
                    isBatteryShow = true;
                    if (immediate) {
                        this.sweepEndBatteryArray[posId]?.quickHide()
                        resolve();
                        return;
                    }else{
                        this.sweepEndBatteryArray[posId]?.hide().then(()=>{
                            resolve();
                            return;
                        });
                    }
                }
            }
            if(type != GameDefine.EBatteryType.NUKEBOMB){
                if(this.nukeBombBatteryArray[posId] && this.nukeBombBatteryArray[posId].state != EBatteryState.NONE ){
                    isBatteryShow = true;
                    if (immediate) {
                        this.nukeBombBatteryArray[posId]?.quickHide()
                        resolve();
                        return;
                    }else{
                        this.nukeBombBatteryArray[posId]?.hide().then(()=>{
                            resolve();
                            return;
                        });
                    }
                }
            }
            
            if(!isBatteryShow){
                resolve();
            }
        })
    }
    // optional int32 playerId                 = 1;                    // 玩家Id
    // optional int32 type                     = 2;                    // 道具类型 3-炮台 4-翅膀 5 大乱斗称号
    // optional int32 curId                    = 3;                    // 当前id
    //optional int64 energy                   = 4;                    // 技能能量值
    changePlayerItem(data:any){
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player) return;
        if(data.type == EBackpack.BATTERY){
            player.setBatteryId(data.curId);
            this.getBatteryByPosID<CommonBattery>(player.getBatteryPosId()).refreshBatteryRes(data.curId);
        }else if(data.type == EBackpack.WING){
            player.setWingId(data.curId);
            player.setEnergy(data.energy);
            this.getBatteryByPosID<CommonBattery>(player.getBatteryPosId()).refreshWingRes(data.curId);
        }else if(data.type == EBackpack.BIG_FIGHT_TITLE){
            player.setTitleId(data.curId);
            this.getBatteryByPosID<CommonBattery>(player.getBatteryPosId()).refreshTitleRes(data.curId);
        }else if(data.type == EBackpack.SHIELD){
            player.setDefendTime(data.energy);
        }
    } 

    /**分享邀请 */
    shareOthers(){
        if(!GlobalUserData.getGuidanceComplete()) return
        
        if(GlobalUserData.getShowChat()){
            PopupManager.getInstance().showInvitationFUI({gameType:GameType.FISH,playerNum:GameScene.getInstance().getPlayerNum()});
        }else{
            PopupManager.getInstance().showShareUI();
        }
    }

    /**鸿福巨奖其他玩家看到的文字 */
    loadGameText(playerId:number){
        if(playerId == GameScene.getInstance().getPlayerSelf()?.getPlayId()){
            return;
        }
        let player = GameScene.getInstance().getPlayerByUid(playerId);
        this.getBatteryByPosID<CommonBattery>(player.getBatteryPosId()).loadGameText();
    }

    removeGameText(playerId:number){
        if(playerId == GameScene.getInstance().getPlayerSelf()?.getPlayId()){
            return;
        }
        let player = GameScene.getInstance().getPlayerByUid(playerId);
        this.getBatteryByPosID<CommonBattery>(player.getBatteryPosId()).removeGameText();
    }

    getGameText(playerId:number){
        let player = GameScene.getInstance().getPlayerByUid(playerId);
        return this.getBatteryByPosID<CommonBattery>(player.getBatteryPosId()).getGameText();
    }

    updateWingEnergy(player:Player,frenzy:number,isAdd:boolean = true){
        if(!player) return
        if(isAdd){
            player.setEnergy(player.getEnergy() + player.getBetChips() * frenzy);
        }
        
        this.getBatteryByPosID<CommonBattery>(player.getBatteryPosId()).updateWingEnergy();
    }
    
    updateUI(){
        if(GameData.getIsBigFight()){
            for (let key in this.norBatteryArray) {
                let battery = this.norBatteryArray[key];
                battery?.updateShield();
            }
        }
    }

    getBatteryBetInfoById(playerId:number):BatteryBetInfo{
        let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(GameScene.getInstance().getPlayerByUid(playerId)?.getBatteryPosId());
        if(battery){
            return battery.betlnfo.getComponent(BatteryBetInfo);
        }
        
        return null;
    }

    showAutoGuidance(){
        this.getBatteryBetInfoById(GameScene.getInstance().getPlayerSelf()?.getPlayId())?.showGuidance();
    }
    /**激光蟹和钻头蟹，玩家选择方向后自动释放 */
    reqShootBullet(){
        let player = GameScene.getInstance().getPlayerSelf();
        if(!player){
            return;
        }
        if(player.getBatteryType() == GameDefine.EBatteryType.BIT || player.getBatteryType() == GameDefine.EBatteryType.LASER){
            let battery = this.getBatteryByPosID<SkillBatteryBase>(player.getBatteryPosId(),GameDefine.EBatteryType.LASER);
            if (battery) {
                battery.reqShootBullet();
            }
        }
    }
}