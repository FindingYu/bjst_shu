import { SCENE_NAME } from "../Base/BaseScene";
import { RES_PATH } from "../Data/GlobalDefine";
import GlobalUserData from "../Data/GlobalUserData";
// import TipShowUI from "../Hall/CustomControl/TipShowUI";
// import { NoticeBar } from "../Hall/HallLayer/NoticeBar/NoticeBar";
import PopupManager from "../Manager/PopupManager";
import { LoadingResource } from "./MemberNode/LoadingResource";
import PlayerGuidanceUI from "./MemberNode/PlayerGuidance/PlayerGuidanceUI";
import { PopLoading } from "./MemberNode/PopLoading";
import PopupWindow from "./MemberNode/PopupWindow";

const {ccclass} = cc._decorator;

@ccclass
export default class PersistRootManager {

    /**常驻节点 */
    public persistRootNode:cc.Node = null;

    /**网络提示重连节点 */
    public netWorkTips:cc.Node = null;
    /**资源进度加载界面 */
    public LoadingNode:cc.Node = null;
    /**公共弹窗界面 */
    public popupWinNode:cc.Node = null;
    /**点击特效界面 */
    public clickWinNode:cc.Node = null;
    /**弹窗加载界面 */
    public PopLoadingNode:cc.Node = null;
    /**新手引导界面 */
    public GuidanceNode:cc.Node = null;
    /**走马灯节点 */
    private noticeBar:cc.Node = null;

    private zIndexLoading = 1;

    private static instance: PersistRootManager = null!;
    public static getInstance(): PersistRootManager {
        return this.instance;
    }

    /**初始化常驻节点 */
    constructor(){
        PersistRootManager.instance = this;
        let visibleSize = cc.view.getVisibleSize();
        this.persistRootNode = new cc.Node();
        this.persistRootNode.name = "PersistRootNode"
        this.persistRootNode.setContentSize(visibleSize);
        this.persistRootNode.setPosition(cc.v2(visibleSize.width/2,visibleSize.height/2));
        cc.game.addPersistRootNode(this.persistRootNode);
        this.regNoticeBar();
    }

    init(){
        return new Promise<any>(async (resolve)=>{
            await this.clickWindow()
            await this.initNetWorkTipsNode()
            resolve(true)
        })
    }

    /**显示引导界面 */
    showGuidanceUI():Promise<PlayerGuidanceUI>{
        return new Promise<any>((resolve)=>{
            if(cc.isValid(this.GuidanceNode)){
                resolve(this.GuidanceNode.getComponent(PlayerGuidanceUI));
            }
            else{
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.GUIDANCE_UI, function(asset: cc.Prefab){
                    this.GuidanceNode = cc.instantiate(asset);
                    this.GuidanceNode.zIndex = this.zIndexLoading
                    this.GuidanceNode.position = cc.v3(0,0)
                    this.persistRootNode.addChild(this.GuidanceNode);
                    resolve(this.GuidanceNode.getComponent(PlayerGuidanceUI));
                }.bind(this));
            }
        })
    }

    /**显示资源加载界面 */
    showLoadingUI():Promise<LoadingResource>{
        return new Promise<any>((resolve)=>{
            if(cc.isValid(this.LoadingNode)){
                resolve(this.LoadingNode.getComponent(LoadingResource));
            }
            else{
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.LOADINGRESOURCE_UI, function(asset: cc.Prefab){
                    this.LoadingNode = cc.instantiate(asset);
                    this.LoadingNode.zIndex = this.zIndexLoading + 1
                    this.LoadingNode.position = cc.v3(0,0)
                    this.persistRootNode.addChild(this.LoadingNode);
                    resolve(this.LoadingNode.getComponent(LoadingResource));
                }.bind(this));
            }
        })
    }

     /**弹窗界面资源加载 */
     showPopLoadingUI():Promise<PopLoading>{
        return new Promise<any>((resolve)=>{
            if(cc.isValid(this.PopLoadingNode)){
                resolve(this.PopLoadingNode.getComponent(PopLoading));
            }
            else{
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.POPLOADING_UI, function(asset: cc.Prefab){
                    this.PopLoadingNode = cc.instantiate(asset);
                    this.PopLoadingNode.zIndex = this.zIndexLoading + 2
                    this.persistRootNode.addChild(this.PopLoadingNode);
                    resolve(this.PopLoadingNode.getComponent(PopLoading));
                }.bind(this));
            }
        })
    }

    /**显示公用弹窗 */
    showPopWinUI(){
        return new Promise<PopupWindow>((resolve)=>{
            if(cc.isValid(this.popupWinNode)){
                resolve(this.popupWinNode.getComponent(PopupWindow));
            }else{
                window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.POPUPWINDOWN_UI, function(asset: cc.Prefab){
                    this.popupWinNode = cc.instantiate(asset);
                    this.popupWinNode.zIndex = this.zIndexLoading + 3
                    this.persistRootNode.addChild(this.popupWinNode);
                    resolve(this.popupWinNode.getComponent(PopupWindow));
                }.bind(this));
            }
        })
    }

    /**加载网络提示 */    
    initNetWorkTipsNode(){
        return new Promise((resolve, rejcet) => {
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.NETWORK_TIPS_UI, function(asset: cc.Prefab){
                this.netWorkTips = cc.instantiate(asset);
                this.netWorkTips.zIndex = this.zIndexLoading + 4
                this.persistRootNode.addChild(this.netWorkTips);
                resolve(true)
            }.bind(this));
        })
    }
    
    /**
     * 提示
     * @param content 显示内容
     */
    showTips(content:string = "",callBack:Function = null,showTime:number = 0.85,pos?:cc.Vec2){
        window["public_ctr"].showFloatTip(content);
    }

    /**
     * 快三提示
     * @param content 显示内容
     */
     showKSTip(content:string = "",callBack:Function = null,showTime:number = 1.5){
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.PREFAB_TIPSHOW, function(asset: cc.Prefab){
            
        }.bind(this));
            // if(!error){
            //     let tipsNode:cc.Node = cc.instantiate(asset);
            //     tipsNode.zIndex = this.zIndexLoading + 5
            //     this.persistRootNode.addChild(tipsNode);
            //     let tipShowUI = tipsNode.getComponent(TipShowUI)
            //     tipShowUI.showKSTip(content,callBack,showTime);
            // }
    }

    /**
     * 点击
     */
    clickWindow(){
        return new Promise<any>((resolve)=>{
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.CLICK_TIPSHOW_UI, function(asset: cc.Prefab){
                this.clickWinNode = cc.instantiate(asset);
                this.clickWinNode.zIndex = this.zIndexLoading + 6
                this.persistRootNode.addChild(this.clickWinNode);
                resolve(true)
            }.bind(this));
        })     
     }

    regNoticeBar(){
        window.addEventListener('message', (event)=>{
            if(!event.data){
                return;
            }
            let info = JSON.parse(event.data);
            if(info.act){
                return;
            }
            if (info.name === 'ShowMarquee') {
                let message = info.args[0];//走马灯显示的数据
                this.showNoticeBar(message);
            }
        });
    }

    showNoticeBar(data: any){
        // let roomConf = GlobalCsvData.getInstance().getRoomById(window["net_ctr"].getRoomType());
        // if(roomConf && roomConf.roomType == ERoomType.NEW){
        //     return;
        // }
        let sceneName = cc.director.getScene().name;
        if(sceneName == SCENE_NAME.LOGIN_SCENE || sceneName == SCENE_NAME.UPDATE_SCENE){
            return;
        }
        // let noticeInfo = GlobalCsvData.getInstance().getNoticBarStrByID(data.id,data.langParams);
        // if(!noticeInfo){
        //     noticeInfo = {};
        //     return;
        // }
        let noticeInfo  = { str : data};
        // if(cc.isValid(this.noticeBar)){
            // this.noticeBar.getComponent(NoticeBar).updateInfo(noticeInfo,false);
            return;
        // }
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.NOTICBAR_UI, function(asset: cc.Prefab){
            
        }.bind(this));
            // if(!error){
            //     if(cc.isValid(this.noticeBar)){
            //         this.noticeBar.getComponent(NoticeBar).updateInfo(noticeInfo,true);
            //         return;
            //     }
            //     if(!cc.isValid(this.persistRootNode)){
            //         return;
            //     }
            //     this.noticeBar = cc.instantiate(prefab);
            //     this.persistRootNode.addChild(this.noticeBar);
            //     this.noticeBar.zIndex = this.zIndexLoading;
            //     this.noticeBar.setPosition(0,230)
                
            //     this.noticeBar.getComponent(NoticeBar).updateInfo(noticeInfo,true);
            // }
    }

    removeNoticeBar(){
        if(cc.isValid(this.noticeBar)){
            // this.noticeBar.getComponent(NoticeBar).disableBar();
        }
    }

    setNoticeBarPos(pos:cc.Vec2){
        this.noticeBar?.setPosition(pos)
    }
}

window["ExitGame"] = async () => {
    if((cc.isValid(PersistRootManager.getInstance()?.netWorkTips) && 
        PersistRootManager.getInstance().netWorkTips.active) ||
        (cc.isValid(PersistRootManager.getInstance().LoadingNode) && 
        PersistRootManager.getInstance().LoadingNode.active) || 
        !window["LauchSuc"]) { //重连/加载界面/启动 返回接口屏蔽
        return
    }else if(cc.isValid(PersistRootManager.getInstance()?.popupWinNode) && 
        PersistRootManager.getInstance().popupWinNode.active) { //有系统模式弹窗显示优先隐藏弹窗
        if(PersistRootManager.getInstance().popupWinNode.getComponent(PopupWindow).cancle.active){
            PersistRootManager.getInstance().popupWinNode.getComponent(PopupWindow).showOtherPopWin()
        }
    }else if(PopupManager.getInstance().showQueue.length > 0){  //有功能弹窗队列 能点击空白处关闭的弹窗自动关闭
        if (!PopupManager.getInstance().current.popup || !PopupManager.getInstance().current.popup.isPopWin) return
        PopupManager.getInstance().hideCurrent();
    }else{
        if(GlobalUserData.getGuidanceComplete()){
            // if (GameScene.getInstance()) {
            //     if(GameData.getIsDiamondsRoom()){
            //         if(GlobalUserData.getGiftById(GIFT_ID.EXCLUSIVE_GIFT).num > 0){
            //             PopupManager.getInstance().showExchangeProUI();
            //         }else{
            //             if(!GlobalUserData.getGuideStr().has(SqlUtil_Guide_Key.SQL_NEW_OUTOPENEXPRO) && GlobalUserData.getIsOpenFK()){
            //                 GlobalUserData.setGuideStr(Array.from(GlobalUserData.getGuideStr().add(SqlUtil_Guide_Key.SQL_NEW_OUTOPENEXPRO).values()).join("|"));
            //                 PopupManager.getInstance().showExchangeProUI({isGuide:1,callback:()=>{
            //                     PopupManager.getInstance().showFKExclusiveUI({isShowBtn:true,isOut:true});
            //                 }});
            //             }else{
            //                 PopupManager.getInstance().showFKExclusiveUI({isShowBtn:true,isOut:true});
            //             }
            //         }
            //     }else if(GameData.getIsClassicRoom()){
            //         GameScene.getInstance().requestQuitGame();
            //     }else{
            //         PopupManager.getInstance().showExchangeProUI();
            //     }
            // }else if(FishRoomScene.getInstance()){
            //     HallManager.getInstance().loadHallScene();
            // }else if(DzRoomScene.getInstance()){
            //     HallManager.getInstance().loadSecenByName(SCENE_NAME.SUB_GAME_ROOM_SCENE);
            // }else if(FuKaRoomScene.getInstance()){
            //     HallManager.getInstance().loadHallScene();
            // }else if(DzScene.getInstance()){
            //     DzScene.getInstance().qiutGame()
            // }else if(GlobalUserData.curSceneName == SCENE_NAME.SUB_GAME_ROOM_SCENE){
            //     HallManager.getInstance().loadSecenByName(SCENE_NAME.HALL_SCENE);
            // }else{
            //     let popupWinNode = await PersistRootManager.getInstance()?.showPopWinUI();
            //     popupWinNode.exitTipsDlg(i18nMgr._getLabel("tipswin_exitgame"),()=>{
            //         cc.game.end();
            //     },()=>{})
            //     popupWinNode.node.active = !popupWinNode.node.active
            // }
        }
    }
}
