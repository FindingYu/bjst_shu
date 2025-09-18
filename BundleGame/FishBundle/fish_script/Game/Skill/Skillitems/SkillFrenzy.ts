import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH } from "../../../Data/GlobalDefine";
import EventDispatcher from "../../../Manager/EventDispatcher";
import MathUtil from "../../../Utils/MathUtils";
import GameData from "../../Core/Player/GameData";
import { GameProxy } from "../../GameProxy";
import { GameScene } from "../../GameScene";
import { SkillBase } from "./SkillBase";

const { ccclass, property } = cc._decorator;
@ccclass()
export class SkillFrenzy extends SkillBase {
    @property(cc.Node)  //自动
    auto: cc.Node = null

    onLoad() {
        super.onLoad()
        this.setAutoBuffer(false);
        this.progressComp.node.active = false;
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this.playerPropertyChange, this);
        cc.game.on("6004", this.reviceData, this);//更换炮倍
    }

    onDestroy(){
        super.onDestroy()
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PROP_CHANGE, this);

        cc.game.off("6004", this.reviceData, this);//更换炮倍
    }

    reviceData(data: any) {
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        if(!player.getIsPlayerSelf()) return;
        
        this.setGoldNum();
    }

    /**玩家数据变化接口*/
    playerPropertyChange(name:string,itemData :any) {
        let item = GlobalCsvData.getInstance().getItemConfById(itemData.changeIndex);
        if(!item) return;
        if(window["net_ctr"].getPlayId() != itemData.playerId) return;
        switch (itemData.changeIndex) {
            case PLAYER_INFO_ITEM.VIP_LEVEL:
                this.setItemNum(this.itemNum);
                break;
        }
    }

    async setItemNum(num: number){
        super.setItemNum(num)

        await new Promise(res => {
            this.scheduleOnce(res,0);
        })

        if(!this.cd){
            if(this.lock.active){
                //显示钻石数
                this.itemNumBg.active = false
                this.lock.active = false

                let itemBuyConf = GlobalCsvData.getInstance().getItemBuyConfById(this.type);
                // this.payItemBg.active = true
                let path = RES_PATH.ITEM_ICO_PATH + "icon_" + itemBuyConf.payItem;
                window["AssetsUtil"].loadBundleImg("FishBundle", path, null, function(res: cc.SpriteFrame){
                   if(cc.isValid(this.node)){
                        this.payIcon.spriteFrame = res;
                    }
                }.bind(this));
                this.payNum.string = MathUtil.goldZhuangH(itemBuyConf.payNum)
            }
        }
    }

    proTouchStart() {
        if (this.autoBuffer) {
            this.setAutoBuffer(false);
        } else {
            this.touchStart = true;
        }
    }

    proTouchEnd() {
        // console.log("测试点 SkillFrenzy proTouchEnd");
        if(this.auto.active){
            GameProxy.getInstance().sendDataEvent(ProtoId.USER_FRENZY, {playerId:window["net_ctr"].getPlayId(),state:0});
            GameProxy.getInstance().proSkill(ProtoId.USER_FRENZY, { playerId: window["net_ctr"].getPlayId(), startTime: -1 });
            GameData.getLockSelectInfo().isFrenzy = false;
            
        }else{
            GameData.getLockSelectInfo().isFrenzy = true;
            GameProxy.getInstance().sendDataEvent(ProtoId.USER_FRENZY, {playerId:GameScene.getInstance().getPlayerSelf()?.getPlayId(),state:1});
        }
    }

    proSkill(){
        // console.log("测试点 SkillFrenzy proSkill");
        // if(GlobalUserData.getGuidanceComplete()){
        //     if (!GameScene.getInstance().getPlayerSelf()?.lpimitShoot() && GameScene.getInstance().getPlayerSelf()?.getPlayerIsProHit()) {
        //         GameProxy.getInstance().sendDataEvent(ProtoId.USER_FRENZY, {playerId:GameScene.getInstance().getPlayerSelf()?.getPlayId()});
        //     }else{
        //         let skillfishName = GameScene.getInstance().getPlayerSelf().getIsProHit()
        //         if (GameScene.getInstance().getPlayerSelf().getIsBankruptcy() || 
        //             GameScene.getInstance().getPlayerSelf().getShortOfMoney()) {
        //             PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_stopusefrenzy"))
        //         }else if (skillfishName != "") {
        //             PersistRootManager.getInstance().showTips(cc.js.formatStr(i18nMgr._getLabel("tips_useskillstopfrenzy"), skillfishName))
        //         }
    
        //         this.setAutoBuffer(false);
        //     }
        // }
    }

    setAutoBuffer(auto: boolean) {

    }

    startSkill(coolDown:number,remainTime: number) {
        super.startSkill(coolDown,remainTime)
        this.auto.active = remainTime > 0;
        if(this.auto.active){
            this.setGoldNum();
        }
    }

    //处理技能长按
    async proLongTouch(dt: number) {
    }

    proAutoBuffer() {
    }

    proBufferCD(dt: number) {
    }

    update(deltaTime: number) {
        this.auto.active = GameData.getLockSelectInfo().isFrenzy;
        if(this.auto.active){
            this.setGoldNum();
        }
    }

    setGoldNum(){
        if(this.auto.active){
            this.auto.getChildByName("num").getComponent(cc.Label).string = (GameScene.getInstance().getPlayerSelf().getBetChips() * 3) + "";
        }
    }
}

