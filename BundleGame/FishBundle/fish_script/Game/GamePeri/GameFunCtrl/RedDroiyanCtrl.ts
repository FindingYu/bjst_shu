
import { RES_PATH } from "../../../Data/GlobalDefine";
import { i18nSprite } from "../../../i18n/i18nSprite";
import PopupManager from "../../../Manager/PopupManager";


const {ccclass, property} = cc._decorator;

@ccclass
export default class RedDroiyanCtrl extends cc.Component {

    onLoad(){
        this.init();
        cc.game.on("1041", this.resPlayerState, this);//玩家状态变化
    }
    onDestroy(): void {
        cc.game.off("1041", this.resPlayerState, this);//玩家状态变化
    }
    resPlayerState(data: any){
        if(!cc.isValid(this.node)) return;
        if(data.type == 1){
            this.initState();
        }   
    }
    registListener() {

    }

    init(){
        this.node.on("click",()=>{
            if(!PopupManager.getInstance().checkInterval()){return}

            // HallManager.getInstance().enterRoom(ROOM_ID.FK_NEW_ROOM);
        },this);
        this.initI18n();
        this.initState();
    }

    initI18n(){
        this.node.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_HBDJZ);
    }
    
    initState(){
        // if(!GameData.getIsDiamondsRoom()){
            this.node.active = false;
        // }else{
        //     this.node.active = GlobalUserData.getProtect() >= 2;
        // }

        if(this.node.active){
            // GamePeriManager.getInstance().updateGrowthPlanPos();
        }
    }
}
