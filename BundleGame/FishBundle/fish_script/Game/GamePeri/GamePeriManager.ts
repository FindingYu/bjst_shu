import { GAME_MSG_TYPE } from "../../Config/MessageType";
import { BUNDLE_GAME, OPEN_UI_ID, PLAYER_INFO_ITEM, RES_PATH } from "../../Data/GlobalDefine";
import GlobalUserData from "../../Data/GlobalUserData";
import { BundleMgr } from "../../Manager/BundleManager";
import EventDispatcher from "../../Manager/EventDispatcher";
import PopupManager from "../../Manager/PopupManager";
import { Interface } from "../../Utils/Global";
import { GameScene } from "../GameScene";
import FishRankCtrl from "./GameFunCtrl/FishRankCtrl";

const {ccclass, property} = cc._decorator;

@ccclass
export default class GamePeriManager extends cc.Component {

    /**左侧按钮 */
    @property(cc.Node)
    LeftBtnPanle:cc.Node = null;

    /**右边侧拉按钮 */
    @property(cc.Node)
    RightBtnPanle:cc.Node = null;
    @property(cc.Node)
    outBtn:cc.Node = null;
    @property(cc.Node)
    fishBookBtn:cc.Node = null;
    @property(cc.Node)
    moreBtn:cc.Node = null;
    @property(cc.Node)
    backBtn:cc.Node = null;
    @property(cc.Node)
    rankBtn:cc.Node = null;
    /**切换房间 */
    changeRoomN:cc.Node = null;

    private static instance: GamePeriManager = null;
    public static getInstance(): GamePeriManager {
        return GamePeriManager.instance;
    }

    onLoad() {
        this.node.active = GlobalUserData.getGuidanceComplete()

        GamePeriManager.instance = this;
        this.registerListener();

        this.AtapterLeftPos();
        this.AtapterrightPos();

        this.initI18n();
        this.setChatTip()
    }

    onDestroy(){
        this.unRegisterListener();
    }

    initI18n(){
    }

    initUI(){
        this.swtichGetGold();
        this.showChangeRoom();
        // FreeRedManager.getInstance().checkDailyRed();
        // FreeRedManager.getInstance().checkOneRed(OPEN_UI_ID.FOOD_205_UI);
    }

    registerListener(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, this.response, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_SHOP_BUY,this.response,this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CHAT_TIPS, this.response, this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.response, this);

        this.outBtn.on("click",this.onClick,this);
        this.fishBookBtn.on("click",this.onClick,this);
        this.moreBtn.on("click",this.onClick,this);
        this.backBtn.on("click",this.onClick,this);
        this.rankBtn.on("click",this.onClick,this);
    }

    unRegisterListener(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_SHOP_BUY, this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CHAT_TIPS,this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE,this);
        EventDispatcher.remove(GAME_MSG_TYPE.MSG_RED_ENVELOPES_CHANGE,this);
    }

    async onClick(button: cc.Button){
        if(!PopupManager.getInstance().checkInterval()) return;

        if(button.node == this.outBtn){
            window["DD_LOG"].addWithMsg("dd_fish3","捕鱼退出房间按钮")
            // GameScene.getInstance().requestQuitGame();
            window["net_ctr"].askMsg(6002, {});
            window["net_ctr"].setRoomId(-1);
            GameScene.getInstance()?.resetScene();
            GameScene.getInstance()?.clearLockData();
            window["AssetsUtil"].deleBundleUi("pre_fish_main");
            window["AssetsUtil"].showSecondUi("pre_choose_fishRoom");
            cc.game.emit("flushHallMoney");
            console.log("离开房间请求更新金币")
            window["net_ctr"].askPlayInfo();
            // cc.director.loadScene("HallScene");

        }else if(button.node == this.fishBookBtn){
            window["DD_LOG"].addWithMsg("dd_fish4","捕鱼规则按钮")
            PopupManager.getInstance().showPopUI("GAME_RULE_UI",null);
        }else if(button.node == this.moreBtn){
            window["DD_LOG"].addWithMsg("dd_fish5","捕鱼更多按钮")
            this.switchMore(true);
        }else if(button.node == this.backBtn){
            window["DD_LOG"].addWithMsg("dd_fish6","捕鱼取消更多按钮")
            this.switchMore(false);
        }else if(button.node == this.rankBtn){
            // PopupManager.getInstance().showPopUI("FISH_RANK_UI",null);
        }
    }

    response(eventName:string,data:any){
        if(!cc.isValid(this.node)) return;
        
        if (eventName == GAME_MSG_TYPE.EVENT_SHOP_BUY) {
        }else if(eventName == GAME_MSG_TYPE.EVENT_CLICK_START){
            this.switchMore(false);
        }else if(eventName == GAME_MSG_TYPE.EVENT_CHAT_TIPS){
            this.setChatTip()
        }else if(eventName == GAME_MSG_TYPE.EVENT_PROP_CHANGE){
            if (data.playerId != window["net_ctr"].getPlayId()) {
                return;
            }
    
            switch (data.changeIndex) {
                case PLAYER_INFO_ITEM.PACKET:
                    break;
            }
        }
    }

    AtapterLeftPos(){
        if(!cc.isValid(this.node)) return;
        Interface.setPosition(this.node,this.LeftBtnPanle,cc.v2(this.LeftBtnPanle.width/2 + Interface.getBangsWidth() + 40,this.LeftBtnPanle.y));
    }

    AtapterrightPos(){
        if(!cc.isValid(this.node)) return;
        this.scheduleOnce(()=>{
            Interface.setPosition(this.node,this.RightBtnPanle,cc.v2(cc.view.getVisibleSize().width - this.RightBtnPanle.width/2 - 10,this.RightBtnPanle.y));
        })
    }

    // optional int64 levelExp                 = 1;                    // 当前经验
    updateLevel(data:any){
        GlobalUserData.getPlayerInfo().experience = data.levelExp;
    }

    GetShopGold(){

    }

    swtichGetGold(){
    }

    showHongFuGZUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        PopupManager.getInstance().showHongFuGZUI();
    }

    showChangeRoom(){
        if(this.changeRoomN){
            return;
        }

        this.loadPrefab(RES_PATH.CHANGE_ROOM).then((node:cc.Node)=>{
            if(this.changeRoomN){
                return;
            }
            this.changeRoomN = cc.instantiate(node);
            this.node.addChild(this.changeRoomN);
            this.changeRoomN.setPosition(780,680);
        })
    }

    loadPrefab(path:string):Promise<cc.Node>{
        return new Promise<cc.Node>((resolve) => {
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", path, function(res: cc.Prefab){
                resolve(cc.instantiate(res));
            }.bind(this));
        })
    }

    switchMore(isShow:boolean){
        if(isShow){
            this.moreBtn.active = false;
            let showNum:number = -1;
            this.rankBtn.parent.children.forEach((childNode)=>{
                if(childNode.name == "rank"){
                    if(childNode.getComponent(FishRankCtrl).isOpen){
                        // console.log("测试点 isOpen 888 ");
                        childNode.active = true;
                        childNode.opacity = 0;
                        showNum++;
                    }
                }else{
                    childNode.active = true;
                    childNode.opacity = 255;
                    showNum++;
                }
            })
            this.rankBtn.parent.height = (showNum - 1) * 100;
            let posL:number[] = [];
            for (let index = 0; index < showNum; index++) {
                posL.push(this.rankBtn.parent.height/2 - (index * 100))
            }
            let _idx = 0;
            this.rankBtn.parent.children.forEach((childNode,idx)=>{
                if(childNode == this.backBtn || !childNode.active){
                    return;
                }
                if(!childNode){
                    return;
                }
                if(!cc.isValid(childNode, true)){
                    return;
                }
                if(posL[_idx] == 0){

                }else{
                    if(!posL[_idx]){
                        return;
                    }
                }
                // console.log("测试点 ", posL[_idx]);
                cc.tween(childNode)
                    .to(0.3 , { opacity : 255 , y : posL[_idx]})
                    .start();
                _idx++;
            })  
            this.backBtn.stopAllActions();
            cc.tween(this.backBtn)
                .to(0.3 , { opacity : 255 , x : -70})
                .start(); 
        }else{
            if(this.moreBtn.active) return;

            cc.tween(this.outBtn)
                .to(0.3 , { opacity : 0 , y : 0})
                .start();
            cc.tween(this.fishBookBtn)
                .to(0.3 , { opacity : 0 , y : 0})
                .start();
            cc.tween(this.rankBtn)
                .to(0.3 , { opacity : 0 , y : 0})
                .start();
            this.backBtn.stopAllActions();
            cc.tween(this.backBtn)
                .to(0.3 , { opacity : 0 , x : 0})
                .call(()=>{
                    this.rankBtn.active = this.fishBookBtn.active = this.backBtn.active = this.outBtn.active = false;
                    this.moreBtn.active = true;
                })
                .start();    
        }
    }

    /**打开聊天 */
    openChat(){
        PopupManager.getInstance().showChat({room:true})
    }

    /**聊天提示红点 */
    setChatTip(){
    }

    showRightBtnPanle(num:number){
        this.RightBtnPanle.active = num <= 0;
    }

    showRightBtnPanle1(){
        this.RightBtnPanle.active = true
    }

    hideRightBtnPanle1(){
        this.RightBtnPanle.active = false
    }

    getRightBtnPanle(){
        return this.RightBtnPanle;
    }
}