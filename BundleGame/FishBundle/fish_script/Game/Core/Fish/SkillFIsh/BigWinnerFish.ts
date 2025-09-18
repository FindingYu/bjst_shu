import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo } from "../../../Define/GameInterface";
import { GameScene } from "../../../GameScene";
import { BatteryManager } from "../../Battery/BatteryManager";
import Player from "../../Player/Player";
import SkillFishManager from "../SkillFishManager";
import BigWinner from "./BigWinner";
import SkillFishBase from "./SkillFishBase";

const {ccclass, property} = cc._decorator;

@ccclass
export default class BigWinnerFish extends SkillFishBase {
    player:Player = null;
    recovery:boolean = false;
    skillFish:IFishSkillFishInfo = null;
    bigWinner:BigWinner = null;

    init(data:any,recovery:boolean){
        this.skillFish = data.skillFish;
        this.recovery = recovery;
        this.player = GameScene.getInstance().getPlayerByUid(data.playerId);

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM,this.eventMessage,this);
        
        if(!this.player.getIsPlayerSelf()){
            this.loadBigWinnerText();
            return;
        }
        this.loadBigWinner();
    }

    eventMessage(name: string, playerId: any){
        if(this.player.getPlayId() == playerId){
            // console.log("玩家 》" + playerId + "退出房间删除竞猜大赢家")
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.BIG_WINNER,this.skillFish.id,false);
        }
    }
    
    loadBigWinner(){
        window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.BIG_WINNER, function(res: cc.Prefab){
            if(cc.isValid(this)){
                let node = cc.instantiate(res);
                this.addChild(node);
                this.bigWinner = node.getComponent(BigWinner);
                this.bigWinner.node.setPosition(0,0);
                this.bigWinner.startGame(this.skillFish,this.player,this.recovery);
            }
        }.bind(this));
    }

    /**其他玩家看到的文字 */
    loadBigWinnerText(){
        let batteryPos = BatteryManager.getInstance().batteryPosArray[this.player.getBatteryPosId()];
        let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
        this.player.getBatteryPosId() > 1 ? pos.y -=  180 : pos.y +=  180;
        i18nMgr._getSprite(RES_PATH.BIG_WINNER_TEXT,(res)=>{
            if(cc.isValid(this)&&res){
                let node = new cc.Node();
                node.addComponent(cc.Sprite);
                node.getComponent(cc.Sprite).spriteFrame = res;
                this.addChild(node);
                node.setPosition(pos);
            }
        })
    }

    clear(){
        this.bigWinner?.clear();
    }
}
