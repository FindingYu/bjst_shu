import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { RES_PATH } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class GreatReward extends cc.Component {

    @property(cc.Node)
    hongfu: cc.Node = null;
    @property(cc.Node)
    morehonfu: cc.Node = null;
    
    @property(cc.Label)
    hongfuJu: cc.Label = null;
    @property(cc.Label)
    hongfuDa: cc.Label = null;
    @property(cc.Label)
    hongfuZhong: cc.Label = null;
    @property(cc.Label)
    hongfuJuShow: cc.Label = null;

    @property(cc.Node)
    imgRecord: cc.Node = null
    @property(cc.Node)
    superprize: cc.Node = null
    @property(cc.Node)
    bigprize: cc.Node = null
    @property(cc.Node)
    midprize: cc.Node = null
    @property(cc.Node)
    superEnterprize: cc.Node = null

    private hongfuTween:any = null
    private morehonfuTween:any = null

    pool:number = 0;

    onLoad(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, this.hideMoreHonfu, this);

        this.requestData();

        this.imgRecord.getComponent(i18nSprite).setI18nPath(RES_PATH.HONGFU_RECORD);
        this.superprize.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_HONGFUSUPER);
        this.bigprize.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_HONGFUBIG);
        this.midprize.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_HONGFUMID);
        this.superEnterprize.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_HONGFUSUPER);
    }

    onDestroy(){
        this.hongfuTween?.stop()
        this.morehonfuTween?.stop()

        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);

    }

    requestData(){

    }

    LuckRecivedMsg(cmd: number, data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }

        if(data.type == window["net_ctr"].getRoomType()){
            this.pool = data.pool;
            this.initUI();
        }
    }

    initUI(){

    }

    /**切换洪福巨奖 */
    showGreatReward(callBack :Function){
        this.node.position = cc.v3(cc.view.getDesignResolutionSize().width/2, cc.view.getDesignResolutionSize().height)
        this.hongfu.position = cc.v3(0,this.hongfu.getContentSize().height)

        this.hongfuTween?.stop()
        this.node.opacity = 255;
        this.node.active = true;
        this.hongfuTween = cc.tween(this.hongfu).to(0.2,{position: cc.v3(0,0)}).call(()=>{
                                callBack && callBack()
                            }).start() 
    }

    /**隐藏洪福巨奖 */
    clearGreatReward(callback:Function){
        this.hongfuTween?.stop()
        this.hongfuTween = cc.tween(this.hongfu).to(0.2,{position: cc.v3(0,this.hongfu.getContentSize().height)}).call(()=>{
                this.hongfuTween = null;
                callback && callback()
                this.node.opacity = 0;
                this.node.active = false;
        }).start()    
    }

    showMoreHonfu(){
        this.hongfuTween?.stop()
        this.hongfuTween = cc.tween(this.hongfu).to(0.2,{position: cc.v3(0,this.hongfu.getContentSize().height)}).call(()=>{
            this.hongfuTween = null;
            this.morehonfuTween?.stop()
            this.morehonfuTween = cc.tween(this.morehonfu).to(0.2,{position: cc.v3(0,-this.morehonfu.getContentSize().height/2)}).start() 
        }).start() 
    }

    hideMoreHonfu(){
        if(this.hongfu.position.y == this.hongfu.getContentSize().height){
            this.morehonfuTween?.stop()
            this.morehonfuTween = cc.tween(this.morehonfu).to(0.2,{position: cc.v3(0,this.morehonfu.getContentSize().height/2)}).call(()=>{
                this.morehonfuTween = null;
                if(!this.hongfuTween){
                    this.hongfuTween?.stop()
                    this.hongfuTween = cc.tween(this.hongfu).to(0.2,{position: cc.v3(0,0)}).start() 
                }
            }).start() 
        }
    }

    showHongFuRecordUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        PopupManager.getInstance().showHongFuRecordUI();
    }

    showHongFuGZUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        PopupManager.getInstance().showHongFuGZUI();
    }
}
