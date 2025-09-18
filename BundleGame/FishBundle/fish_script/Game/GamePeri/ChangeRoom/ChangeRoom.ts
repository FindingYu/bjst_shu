
import PopupManager from "../../../Manager/PopupManager";
import TextConversManager from "../../../Manager/TextConversManager";
import GameData from "../../Core/Player/GameData";
import { GameScene } from "../../GameScene";

const {ccclass, property} = cc._decorator;

@ccclass
export default class ChangeRoom extends cc.Component {
    @property(cc.Label)
    roomName_l:cc.Label = null;
    @property(cc.Label)
    roomId_l:cc.Label = null;
    @property(cc.Label)
    roomBet_l:cc.Label = null;
    @property(cc.Node)
    changeBtn:cc.Node = null;

    onLoad(){
        
    }
    onEnable(): void {
        this.init();
        cc.game.on("flushRoomTip", this.init, this);
    }
    onDisable(): void {
        cc.game.off("flushRoomTip", this.init, this);
    }
    init(){
        let roomConf = window["config_ctr"].getFishRoomMsg();
        if(!roomConf){
            this.node.active = false;
        }
        if(roomConf){
            this.roomName_l.string = roomConf.name;
        }
        // console.log("测试点 roomConf ", roomConf);
        this.roomId_l.string = GameData.machineNo + "";
        this.roomBet_l.string = roomConf.cannon.split(";")[0] + " - " + roomConf.cannon.split(";")[roomConf.cannon.split(";").length - 1];

        this.changeBtn.on("click",async ()=>{
            window["DD_LOG"].addWithMsg("dd_fish21","捕鱼换房按钮")
            if(!PopupManager.getInstance().checkInterval()) return;



            // setTimeout(() => {
                if(GameScene.getInstance().requestChangeRoom()){
                    this.changeBtn.active = false;
                    cc.tween(this.node)
                        .delay(5)
                        .call(()=>{
                            this.changeBtn.active = true;
                        })
                        .start();
                } 
            // }, 3);
            
        })
    }
}
