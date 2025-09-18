/*****************************************
 * @file     BatteryPlayerInfo.ts
 * @brief    炮台信息 筹码 玩家信息等文本
 * @author
 *****************************************/
import { GAME_MSG_TYPE } from '../../../../Config/MessageType';
import { AUDIO_RES_PATH } from '../../../../Data/GlobalAudioDefine';
import { PLAYER_INFO_ITEM, ROOM_ID } from '../../../../Data/GlobalDefine';
import GlobalUserData from '../../../../Data/GlobalUserData';
// import HeadImg from '../../../../Hall/CustomControl/HeadImg';
import AudioManager from '../../../../Manager/AudioManager';
import EventDispatcher from '../../../../Manager/EventDispatcher';
import PopupManager from '../../../../Manager/PopupManager';
import MathUtil from '../../../../Utils/MathUtils';
import GameData from '../../Player/GameData';
import Player from '../../Player/Player';
const { ccclass, property } = cc._decorator;

const MAX = 6;

@ccclass()
export class BatteryPlayerInfo extends cc.Component {
    /**金币 */
    @property(cc.Label)
    textMoney: cc.Label = null;
    /*钻石 */
    @property(cc.Label)
    textDiamonds: cc.Label = null;
    /*福卡 */
    @property(cc.Label)
    textFuka: cc.Label = null;
    /*增加金币动画 */
    @property(cc.Node)
    addCoin_l: cc.Node = null;
    /*头像 */
    @property(cc.Sprite)
    headIcon:cc.Sprite = null;
    /*头像框 */
    @property(cc.Node)
    headK:cc.Node = null;
    
    @property(cc.Node)
    line:cc.Node = null;

    @property(cc.Node)
    Glod_Icon:cc.Node = null;

    @property(cc.Node)
    Diamond_Icon:cc.Node = null;
    @property(cc.Node)
    fuka_Icon:cc.Node = null;

    @property(cc.Font)
    font:cc.Font[] = [];

    @property(cc.Label)
    playerName_l:cc.Label = null;
    @property(cc.Label)
    level_l:cc.Label = null;
    @property(cc.Node)
    bg:cc.Node = null;

    private player: Player = null;
    public prePlayer: Player = null;
    private userCoin: number = 0;
    private _showCoin: number = 0;
    public set showCoin(value: number) {
        this._showCoin = value;
        this.textMoney.string = window["Util"].numToRmb(value-0);
    }
    private _showDiamonds: number = 0;
    public set showDiamonds(value: number) {
        this._showDiamonds = value;
        this.textDiamonds.string = Math.max(value,0).toString();
    }

    addCoin_l_Pool:cc.NodePool = new cc.NodePool();
    addCoinShowL:Map<string,cc.Node> = new Map<string,cc.Node>();
    coinValueL:{value:number,cb:Function,itemId:number}[] = [];
    lastRun = false;

    onLoad() {
        this.registerListener();
        this.init();
    }

    onDestroy() {
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this);
    }
    onEnable(): void {
        cc.game.on("flushCoin", this.flushCoin, this);
    }
    onDisable(): void {
        cc.game.off("flushCoin", this.flushCoin, this);
    }
    flushCoin(){
        if(this.player?.getPlayId() == window["gameData_ctr"].getPlayerInfo().playerId){
            let _gold = window["gameData_ctr"].getPlayerInfo().gold - 0;
            this.setUserCoin(_gold);
            this.player.setCoin(_gold);
        }
    }
    registerListener(){
        this.node.on(cc.Node.EventType.TOUCH_END,this.onTouch,this)

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.playerPropertyChange, this);
    }

    /**玩家数据变化接口*/
    playerPropertyChange(eventName:string,itemData :any) {
        if(eventName == GAME_MSG_TYPE.EVENT_PROP_CHANGE){
            if(!cc.isValid(this.node)){
                return;
            }

            if(this.player.getPlayId() != itemData.playerId) return;
            switch (itemData.changeIndex) {
                case PLAYER_INFO_ITEM.LEVEL:
                    this.updateLevel();
                    break;
            }
        }
    }
    
    init(){

    }

    //初始化玩家信息
    initPlayerInfo(player: Player): void {
        this.player = player;
        if(player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 255;
        }
        //因为当后台切换前台的时候 会进行重新获取玩家信息，这里可能已经不是当前玩家了。
        if (this.prePlayer) {
            if (this.prePlayer.getPlayId() != this.player.getPlayId()) {
                this.userCoin = 0;
            }
        } else {
            this.userCoin = 0;
        }
        this.prePlayer = player;
        this.setPlayerIcon()
        this.setUserCoin(player.getPlayCoin());
        this.changePos();
        this.updateLevel();
        this.playerName_l.string = MathUtil.strClamp(player.getPlayName(),6,"...");
    }

    changePos(){
        if(this.player.getBatteryPosId()%2 != 0){
            this.line.x = 16;
            this.headK.x = this.bg.width - 8; 
            this.bg.scaleX = -1;
        }
    }

    onTouch(){
        if(!PopupManager.getInstance().checkInterval()) return;
        if(!GlobalUserData.getGuidanceComplete()) return

        PopupManager.getInstance().showPlayerInfoUI({playerId:this.player.getPlayId()});
        // let battery = BatteryManager.getInstance().getBatteryByPosID<CommonBattery>(this.player.getBatteryPosId());
        // battery.showCheckBasicInfo()
    }
    
    //更新金币信息
    updateCoinText(value: number): void {
        if (this.player.getIsPlayerSelf()) {
            this.userCoin += value;
            this.userCoin = Number((this.userCoin).toFixed(2));
            let tempNum = this.userCoin;
            if (tempNum <= 0.0001) {
                tempNum = 0;
            }
        }
    }

    //更新金币信息动画
    updateCoinAnima(value: number): void {
        let info = {value:value,cb:(num:number)=>{
            this.player.updateCoin(num,this.player.getIsPlayerSelf());
            this.setUserCoin(this.player.getPlayCoin())
        },itemId:PLAYER_INFO_ITEM.GOLD};
        this.showAddAnima(info);
    }

    //更新福卡信息动画
    updateFKAnima(value: number): void {
        let info = {value:value,cb:(num:number)=>{
            this.player.updateFuka(num);
            this.setUserFuka(this.player.getFuka())
        },itemId:PLAYER_INFO_ITEM.PACKET};
        this.showAddAnima(info);
    }


    showAddAnima(info:{value:number,cb:Function,itemId:number}){
        if(!this.lastRun){
            this.lastRun = true;
            let addCoin:cc.Node = null;
            if(this.addCoin_l_Pool.size() > 0){
                addCoin = this.addCoin_l_Pool.get();
            }else{
                addCoin = cc.instantiate(this.addCoin_l);
                addCoin.name = "addCoin";
            }
            this.addCoinShowL.set(addCoin.uuid,addCoin);
            
            // let addCoinF = addCoin.getComponent(cc.Label);
            // addCoinF.font = this.font[(info.value < 0 ? 1 : 0)];
            // addCoinF.spacingX = info.value < 0 ? -2 : 0;
            // if(info.value < 0 || info.itemId == PLAYER_INFO_ITEM.PACKET || GameData.getIsGoldRoom()){
            //     // addCoinF.node.color = new cc.Color(255,0,0);
            //     // addCoinF.font = this.font[1];
            //     addCoinF.spacingX = -2;
            // }else{
            //     // addCoinF.node.color = new cc.Color(255,255,255);
            //     // addCoinF.font = this.font[0];
            //     addCoinF.spacingX = 0;
            // }

            this.node.addChild(addCoin);
            let norScaleY = 1;
            if(this.player.getBatteryPosId() > 1){
                addCoin.scaleY = -1.2;
                norScaleY = -1;
            }else{
                addCoin.scaleY = 1.2;
            }
            let scaleY = addCoin.scaleY;
            let posX = 84;
            if(this.player.getBatteryPosId()%2 != 0){
                posX = 45;
            }
            addCoin.setPosition(posX,53);
            addCoin.setScale(0,0);
            addCoin.active = true;
            addCoin.opacity = 255;
            let posY = addCoin.position.y;
            addCoin.getComponent(cc.Label).string = (info.value >= 0 ? "+" : "" ) + info.value;
            if(this.player.getIsPlayerSelf()){
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_principal_into_betarea,true);
            }
            let jumpNode = this.Glod_Icon;
            let addScale = 0;
            if(GameData.getIsGoldRoom() || info.itemId == PLAYER_INFO_ITEM.PACKET){
                jumpNode = this.fuka_Icon.parent;
                addScale = 0.2;
            }

            cc.tween(jumpNode)
                .to(0.15 , { scale : 1 + addScale })
                .to(0.15 , { scale : 0.8 + addScale })
                .call(()=>{
                    info.cb && info.cb(info.value);
                    this.lastRun = false;
                    if(this.coinValueL.length > 0){
                        let _info = this.coinValueL.shift();
                        this.showAddAnima(_info);
                    }
                })
                .start();

            cc.tween(addCoin)
                .to(0.1, { scaleX : 1, scaleY : scaleY } )
                .to(0.1, { scaleX : 1, scaleY : norScaleY } )
                .parallel(
                    cc.tween().to(0.5, { y : posY + 30 } ),
                    cc.tween().to(0.5, { opacity : 0 },{ easing : "expoIn" } )
                )
                .call(()=>{
                    addCoin.position.y = posY;
                    this.addCoinShowL.delete(addCoin.uuid);
                    if(this.addCoin_l_Pool.size() < 6){
                        this.addCoin_l_Pool.put(addCoin);
                    }else{
                        addCoin.removeFromParent();
                    }
                })
                .start();
        }else{
            this.coinValueL.push(info);
        }
    }

    //设置玩家头像
    setPlayerIcon(){
        window["AssetsUtil"].setSpriteFrame("head_" + this.player.getPlayIcon(), this.headIcon);
    }

    //设置玩家金币数量
    setUserCoin(money: number): void {
        // console.log("设置玩家金币数量 ", money);
        if(money < 0){
            money = 0;
        }
        this.showCoin = money;
        this.textMoney.string = window["Util"].numToRmb(money);
    }
    //设置玩家钻石数量
    setUserDiamonds(diamonds: number,showTips:boolean = false): void {
        this.showDiamonds = diamonds;

        if (showTips) {
            cc.tween(this.Diamond_Icon).to(0.1 , { scale : 1 }).to(0.1 , { scale : 0.8 }).start();
        }
    }

    //设置玩家福卡数量
    setUserFuka(num: number,showTips:boolean = false): void {
        if(num < 0){
            num = 0;
        }
        this.textFuka.string = num + "";

        if (showTips) {
            cc.tween(this.fuka_Icon.parent).to(0.1 , { scale : 1.2 }).to(0.1 , { scale : 1 }).start();
        }
    }

    updateLevel(){
        this.level_l.string = this.player.getPlayerLevel() + "";
    }
    
    clear(){
        this.node.children.forEach(node => {
            if(node.name == "addCoin"){
                node.stopAllActions();
                node.removeFromParent();
            }
        });

        this.node.active = false;
        this.addCoinShowL.clear();
        this.lastRun = false;
        this.coinValueL.length = 0;
        this.Glod_Icon.stopAllActions();
        this.fuka_Icon.parent.stopAllActions();
    }

    getShowCoin(): Map<string,cc.Node> {
        return this.addCoinShowL;
    }
}

