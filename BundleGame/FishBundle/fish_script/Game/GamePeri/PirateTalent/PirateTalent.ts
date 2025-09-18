import BaseEvent from "../../../Base/BaseEvent";
import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { RES_PATH, ROOM_ID } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import PopupManager from "../../../Manager/PopupManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import MathUtil from "../../../Utils/MathUtils";
import { GameScene } from "../../GameScene";

const {ccclass, property} = cc._decorator;

@ccclass
export default class PirateTalent extends BaseEvent {
    @property(cc.Node)
    layout:cc.Node = null;

    @property(cc.Node)
    title:cc.Node = null;

    @property(cc.Button)
    rank_b:cc.Button = null;

    @property(cc.SpriteFrame)
    fkIcon:cc.SpriteFrame = null;

    playerInfo:any[] = [];

    tween0:cc.Tween = null;
    tween1:cc.Tween = null;
    tween2:cc.Tween = null;
    tween3:cc.Tween = null;

    roomId:number = ROOM_ID.FK_BIG_FIGHT;

    onLoad(){

        
        this.addEventListener(GAME_MSG_TYPE.EVENT_RESTORE_GAME,this.onRestoreGame,this);
        this.addEventListener(GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM,this.onRestoreGame,this);
        this.addEventListener(GAME_MSG_TYPE.EVENT_GOIN_GAME_ROOM,this.onRestoreGame,this);
        
        this.roomId = window["net_ctr"].getRoomType();
    }

    onDestroy(){
        super.onDestroy()

    }

    start(){
        this.sendData();

        if(this.roomId == ROOM_ID.FK_BIG_FIGHT){
            this.title.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_PIRATE_FK);

            this.layout.children.forEach((childNode,index)=>{
                childNode.getChildByName("ico").getComponent(cc.Sprite).spriteFrame = this.fkIcon;
            })
            this.rank_b.enabled = false;
        }else{
            this.title.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_PIRATE);
        }
    }

    onRestoreGame(name: string, data: any){
        if(!cc.isValid(this.node)) return;

        if(name == GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM){
            if(data == GameScene.getInstance().getPlayerSelf().getPlayId()){
                return;
            }
        }
        this.sendData();
    }

    // 玩家PK金额
    // message C2SFishPlayerPKGold { // proto=FishPlayerPKGold
    //     optional int32 type                     = 1;                        // 类型 0-获取数据 1-推送
    // }
    sendData(){

    }
    // message S2CFishPlayerPKGold {
    //     optional int32 type                     = 1;                        // 类型 0-获取数据 1-推送
    //     repeated PlayerPKGold pkGold            = 2;                        // 玩家PK金币
    // }
    
    // 玩家PK金额
    // message PlayerPKGold {
    //     optional int32 playerId                 = 1;                    // 玩家Id
    //     optional int64 pkGold                   = 2;                    // pk金币
    // }

    recivedMsg(cmd: number, data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }

        if(data.type == 0){
            if(this.roomId == ROOM_ID.FK_BIG_FIGHT){
                this.playerInfo = data.pkFokka || [];
            }else{
                this.playerInfo = data.pkGold || [];
            }
        }
        this.updateUI(data.type,data);
        if(this.roomId == ROOM_ID.FK_BIG_FIGHT){
            this.playerInfo = data.pkFokka;
        }else{
            this.playerInfo = data.pkGold;
        }
    }

    updateUI(type:number,data:any){
        let dataInfo = null;
        if(this.roomId == ROOM_ID.FK_BIG_FIGHT){
            dataInfo = data.pkFokka;
        }else{
            dataInfo = data.pkGold;
        }
        if(!dataInfo){
            return;
        }
        dataInfo.sort((a,b)=>{
            if(this.roomId == ROOM_ID.FK_BIG_FIGHT){
                return b.pkFokka - a.pkFokka;
            }else{
                return b.pkGold - a.pkGold;
            }
            
        })
        this.layout.children.forEach((childNode,index)=>{
            if(dataInfo[index]){
                let player = GameScene.getInstance().getPlayerByUid(dataInfo[index].playerId);
                if(!player) return;
                childNode.active = true;
                let name = childNode.getChildByName("name");
                name.getComponent(cc.Label).string = MathUtil.strClamp(player.getPlayName(),6,"...");
                let gold = childNode.getChildByName("gold");
                gold.stopAllActions();
                gold.scale = 1;
                let dataNum = this.roomId == ROOM_ID.FK_BIG_FIGHT ? MathUtil.goldtoFixed(dataInfo[index].pkFokka) : MathUtil.goldtoFixed(dataInfo[index].pkGold);
                if(type == 0){
                    gold.getComponent(cc.Label).string = dataNum + "";
                }else{
                    let find = false;
                    for (let x = 0; x < this.playerInfo.length; x++) {
                        const element = this.playerInfo[x];
                        if(element.playerId == dataInfo[index].playerId){
                            let playerNum = this.roomId == ROOM_ID.FK_BIG_FIGHT ? MathUtil.goldtoFixed(this.playerInfo[x].pkFokka) : MathUtil.goldtoFixed(this.playerInfo[x].pkGold);
                            gold.getComponent(cc.Label).string = playerNum + "";
                            find = true;
                            break;
                        }
                    }

                    if(!find){
                        gold.getComponent(cc.Label).string = dataNum + "";
                    }else{
                        let obj = {a:Number(gold.getComponent(cc.Label).string)}
                        if(this["tween" + index]){
                            this["tween" + index].stop();
                        }
                        
                        if(Number(dataNum) == obj.a) return;

                        this["tween" + index] = cc.tween(obj)
                                                    .to(0.5, { a : Number(dataNum) } ,{progress : (start, end, current, t) => {
                                                            let val =  MathUtil.goldtoFixed(start + (end - start) * t);
                                                            if(!cc.isValid(this.node)) return;
                                                            gold.getComponent(cc.Label).string = val + "";
                                                        }})
                                                    .call(()=>{
                                                        if(!cc.isValid(this.node)) return;
                                                        cc.tween(gold)
                                                            .to(0.1,{ scale : 1.2 })
                                                            .to(0.1,{ scale : 1 })
                                                            .start();
                                                    })
                        this["tween" + index].start();
                    }
                }
                
                let rank = childNode.getChildByName("rank");
                rank.getComponent(cc.Label).string = (index + 1) + "";
            }else{
                childNode.active = false;
            }
        })
    }

    showBigFightRankingUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        PopupManager.getInstance().showBigFightRankingUI();
    }
}
