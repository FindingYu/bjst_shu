import { GAME_MSG_TYPE } from '../Config/MessageType';
import EventDispatcher from '../Manager/EventDispatcher';
import PopupManager from '../Manager/PopupManager';
import BaseEvent from './BaseEvent';
const { ccclass, property } = cc._decorator;

//场景名称配置
export const SCENE_NAME = {
    /**热更场景 */
    UPDATE_SCENE: "UpdateScene",
    /**登录场景 */
    LOGIN_SCENE: "LoginScene",
    /**大厅场景 */
    HALL_SCENE: "HallScene",  
    /**游戏场景 */
    GAME_SCENE: "GameScene",  
    /**游戏预览场景 */
    GAME_VIEW_SCENE: "GameViewScene",
    /**捕鱼房间选择场景 */
    FISH_ROOM_SCENE: "FishRoomScene",
    /**德州游戏场景 */
    DZ_SCENE: "DzScene",
    /**德州房间选择场景 */
    DZ_ROOM_SCENE: "DzRoomScene",
    /**福卡场房间选择场景 */
    FK_ROOM_SCENE: "FuKaRoomScene",
    /**选择小游戏场景 */
    SUB_GAME_ROOM_SCENE: "SubGameScene",
}

@ccclass()
export class BaseScene extends BaseEvent {

    /**走马灯节点 */
    // private noticeBar:cc.Node = null;
    
    onLoad() {   
        //网络变化提示事件注册     
        cc.systemEvent.on(cc.SystemEvent.EventType.KEY_DOWN, this.onKeyDown, this);
        this.addEventListener(GAME_MSG_TYPE.MSG_LOGIN_GAME,this.loginResponse,this);
        this.addEventListener(GAME_MSG_TYPE.EVENT_PAUSE_GAME,this.onPauseGame,this);
        this.addEventListener(GAME_MSG_TYPE.EVENT_RESTORE_GAME,this.onRestoreGame,this);

        // @ts-ignore
        // GlobalUserData.curSceneName = this.__classname__;
        // if(cc.view.getFrameSize().width/cc.view.getFrameSize().height < 1.78 && cc.view.getFrameSize().width/cc.view.getFrameSize().height > 1.775){
        // }else{
        //     cc.Canvas.instance.fitWidth = true;
        // }
    }

    onDestroy() {
        super.onDestroy();

        PopupManager.getInstance().clear();
        // @ts-ignore
        // GlobalUserData.lastSceneName = this.__classname__;
        // cc.systemEvent.off(cc.SystemEvent.EventType.KEY_DOWN, this.onKeyDown, this);

    }

    onPauseGame(): void {
        
    }

    onRestoreGame(): void {

    }

    onKeyDown(event:any){
        switch(event.keyCode) {
            case cc.macro.KEY.escape:
            case cc.macro.KEY.back:
                window.ExitGame()
                break;
        }
    }
    // }
    
    //登录成功监听
    async loginResponse(cmd:any,data:any){
        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA);
    }

    //恢复充值弹窗
    restorePopup(data:any){

    }
}