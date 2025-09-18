import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { ROOM_ID } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import { i18nMgr } from "../../../i18n/i18nMgr";
import AudioManager from "../../../Manager/AudioManager";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import MathUtil from "../../../Utils/MathUtils";
import { BatteryManager } from "../../Core/Battery/BatteryManager";
import { IRewardInfo } from "../../Define/GameInterface";
import { GameScene } from "../../GameScene";
import CoinManager, { ECoinType } from "../../Notice/CoinTips/CoinManager";
import TriggerGuideIdMgr from "../TriggerGuide/TriggerGuideIdMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class LuckFuka extends cc.Component {

    @property(cc.SpriteFrame)
    fuka_sL:cc.SpriteFrame[] = [];
    @property(cc.Node)
    mask:cc.Node = null;
    @property(cc.RichText)
    luckNum:cc.RichText = null;
    @property(cc.Label)
    luckName:cc.Label;
    @property(cc.Node)
    wanfa:cc.Node = null;
    @property(cc.Sprite)
    fukaIcon:cc.Sprite = null;
    @property(cc.Node)
    getLuckFuka:cc.Node = null;
    @property(cc.Label)
    fukaNum:cc.Label = null;
    @property(cc.SpriteFrame)
    getFuka_SL:cc.SpriteFrame[] = [];
    @property(cc.SpriteFrame)
    openFuka_S:cc.SpriteFrame = null;
    @property(cc.Node)
    desc1:cc.Node = null;
    @property(cc.Node)
    upgradeBattery:cc.Node = null;

    data:{type:number,shoot:number,reward:IRewardInfo,bullet:number} = null;

    luckIdx:number = 0;
    luckNum_txt:string = "";
    rewardData:{
        reward:IRewardInfo,
        index:number,
        isDataVoid:boolean
    }[] = [];
    isShowGuide:boolean = false;
    objTween:cc.Tween = null;
    isRun:boolean = false;
    animaTween:cc.Tween = null;
    oldPos:cc.Vec3 = cc.v3(0,0,0);
    isRequestGet:boolean = false;
    rewardInfo:{
        reward:IRewardInfo,
        index:number,
        isDataVoid:boolean
    } = null;

    onLoad(){
        this.registListener();
    }

    onDestroy(){
        this.unRegistListener();
    }

    registListener(){

        EventDispatcher.register(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA,this.response,this);
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_CLICK_START, this.response, this);

        this.sendDataEvent(0);
    }

    unRegistListener(){

        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA,this);
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_CLICK_START, this);
    }

    response(eventName:string,data:any){
        if (eventName == GAME_MSG_TYPE.EVENT_PLAYER_GET_DATA) {
            this.rewardData.forEach((reward)=>{
                reward.isDataVoid = true;
            })
            if(this.rewardInfo){
                this.rewardInfo.isDataVoid = true;
            }
        }else if (eventName == GAME_MSG_TYPE.EVENT_CLICK_START) {
            if(this.fukaNum.node.active && this.getLuckFuka.active){
                this.hideUI();
            }
        }
    }

    //optional int32 type                     = 1[default=0];             // 类型 0-获取数据 1-抽奖
    sendDataEvent(type:number){

    }

    // optional int32 type                     = 1;                        // 类型 0-获取数据 1-抽奖 3-推送
    // optional int32 shoot                    = 2;                        // 当前发射数
    // repeated RewardInfo reward              = 3;                        // 奖品
    // optional int32 index                    = 4;                        // 奖励编号 1-3
    recivedMsg(cmd: number, data:any){
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }

        if(data.type == 1){
            this.isRequestGet = false;
            this.rewardData.push({reward:data.reward[0],index:data.index,isDataVoid:false});
            
            if(this.getLuckFuka.active){
                this.openGetFuKa();
            }else{
                this.showGetFuKaAnima();
            }

            this.hideLuckFKGuide2();
            if(this.isShowGuide){
                TriggerGuideIdMgr.getInstance().getLuckFKGuide().hideUI();
            }
            TriggerGuideIdMgr.getInstance().hideTrigerGudance(13);
            if(!GlobalUserData.getFkLuckGuide().has(3+"")){
                GlobalUserData.setFkLuckGuide(Array.from(GlobalUserData.getFkLuckGuide().add("3").values()).join("|"));
            }
        }else if(data.type == 3){
            if(!this.data){
                this.data = data;
            }
            if(data.reward.length > 0){
                PopupManager.getInstance().showPrizeUI(data.reward);
                this.hideLuckFKGuide2();
            }
            this.data.shoot = data.shoot;
        }

        if(data.type != 3){
            this.data = data;
        }

        this.updateUI();
    }
    
    init(){
        this.luckIdx = (window["net_ctr"].getRoomType())%10 - 1;
        this.oldPos = this.node.getChildByName("node").position;
        this.luckNum_txt = i18nMgr._getLabel("luckfuka_txt1");
        this.luckName.string = i18nMgr._getLabel("luckfuka_name" + (this.luckIdx + 1));
        this.fukaIcon.spriteFrame = this.fuka_sL[this.luckIdx];

        this.node.on("click",()=>{
            if(!PopupManager.getInstance().checkInterval()) return;

            if(this.isShowGuide){
                return;
            }

            this.showLuckFuKaGZUI();
        })
        this.wanfa.on("click",()=>{
            if(!PopupManager.getInstance().checkInterval()) return;

            if(this.isShowGuide){
                return;
            }

            this.showLuckFuKaGZUI();
        })

        this.showLuckFKGuide2();
        this.initi18n();
    }

    initi18n(){
        if(i18nMgr.getLanguage() == "en"){
            this.luckNum.lineHeight = 17
            this.luckName.fontSize = 16;
            this.luckName.overflow = cc.Label.Overflow.RESIZE_HEIGHT;
            this.luckName.node.width = 60;
        }
    }

    updateUI(isShowTips:boolean = false){
        if(!this.data){
            return;
        }
        let needNum = 0;
        let luckFuKaList = Array.from(GlobalCsvData.getInstance().luckFuKaConf.values());
        if(this.data.shoot < luckFuKaList[this.luckIdx].needShoot){
            let ratio = GameScene.getInstance().getPlayerSelf().getBetChips()/luckFuKaList[this.luckIdx].gunShoot;
            needNum = Math.ceil((luckFuKaList[this.luckIdx].needShoot - this.data.shoot)/ratio);
            this.luckNum.string = this.luckNum_txt.replace("%s",needNum + "");
            this.mask.width = this.mask.children[0].width * (this.data.shoot/luckFuKaList[this.luckIdx].needShoot);
        }else{
            this.luckNum.string = this.luckNum_txt.replace("%s","0");
            this.sendDataEvent(1);
        }
        if(isShowTips){
            cc.tween(this.luckNum.node)
                .to(0.2 , {scale : 1.2})
                .to(0.2 , {scale : 1})
                .start();
        }
    }

    showGetFuKaAnima(){
        if(this.getLuckFuka.active){
            return;
        }
        this.isRun = true;
        this.getLuckFuka.active = true;
        let light = this.getLuckFuka.getChildByName("light");
        light.active = false;
        this.getLuckFuka.scale = 0.1;
        this.getLuckFuka.setPosition(97.508,-31.8);
        this.fukaNum.node.active = false
        this.getLuckFuka.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = this.getFuka_SL[(window["net_ctr"].getRoomType())%10 - 1];
        this.getLuckFuka.getChildByName("icon").getComponent(cc.Animation).play();
        light.getComponent(cc.Animation).play();
        this.getLuckFuka.off("click");
        this.getLuckFuka.on("click",()=>{
            if(this.fukaNum.node.active){
                this.hideUI();
                return;
            }
            if(light.active = true){
                this.openGetFuKa();
            }
        })

        cc.tween(this.getLuckFuka)
            .parallel(
                cc.tween().to(0.5,{position : cc.v3(0,-360)}),
                cc.tween().to(0.5,{scale : 1})
            )
            .call(()=>{
                light.active = true;
            })
            .delay(1)
            .call(()=>{
                if(!this.fukaNum.node.active){
                    this.openGetFuKa();
                }
            })
            .start();
    }

    openGetFuKa(){
        if(this.rewardData.length <= 0){
            return;
        }
        this.rewardInfo = this.rewardData.shift();
        let icon = this.getLuckFuka.getChildByName("icon");
        icon.setPosition(0,0);
        icon.getComponent(cc.Sprite).spriteFrame = this.openFuka_S;
        this.fukaNum.node.active = true;
        this.fukaNum.string = "0";
        this.objTween?.stop();
        let obj = {a:0};
        this.objTween = cc.tween(obj)
            .to(0.5,{a:Number(this.rewardInfo.reward.num)} ,{progress : (start:any, end:any, current:any, t:any) => {
                    if(this.fukaNum && cc.isValid(this.fukaNum.node)){
                        let val =  Number.parseInt((start + (end - start) * t) + "");
                        this.fukaNum.string = val + "";
                    }
                }})
            .delay(0.5)
            .call(()=>{
                this.isRun = false;

                cc.tween(this.node)
                    .delay(0.5)
                    .call(()=>{
                        if(this.fukaNum.node.active){
                            this.hideUI();
                            return;
                        }
                    })
                    .start();
            })
            .start();
    }

    showLuckFuKaGZUI(){
        PopupManager.getInstance().showLuckFuKaGZUI();
    }

    showLuckFKGuide3(){
        if(!this.isShowGuide && !GlobalUserData.getFkLuckGuide().has(3 + "")){
            let parentNode = this.node.parent;
            this.isShowGuide = true;
            TriggerGuideIdMgr.getInstance().showLuckFKGuide(3,()=>{
                if(!cc.isValid(this.node)){
                    return;
                }
                this.isShowGuide = false;
                let pos = this.node.parent.convertToWorldSpaceAR(this.node.position);
                this.node.removeFromParent();
                parentNode.addChild(this.node);
                this.node.setPosition(parentNode.convertToNodeSpaceAR(pos));
                this.showLuckFKGuide2();
            }).then((node:cc.Node)=>{
                let pos = parentNode.convertToWorldSpaceAR(this.node.position);
                this.node.removeFromParent();
                node.addChild(this.node);
                this.node.setPosition(node.convertToNodeSpaceAR(pos));
                this.desc1.active = false;
            })
        }
    }

    showLuckFKGuide2(){
        if(!GlobalUserData.getFkLuckGuide().has(2 + "")){
            this.desc1.active = true;
            this.desc1.children[0].getComponent(cc.Label).string = i18nMgr._getLabel("luck_fk_guide_txt2");
            // @ts-ignore
            this.desc1.children[0].getComponent(cc.Label)._forceUpdateRenderData();
            this.desc1.width = this.desc1.children[0].width + 50;
            cc.tween(this.desc1)
                .repeat(4,
                    cc.tween()
                        .to(1 , { y : -186 + 15 })
                        .to(1 , { y : -186 })
                )
                .call(()=>{
                    this.hideLuckFKGuide2();
                })
                .start();
        }
    }

    hideLuckFKGuide2(){
        if(!GlobalUserData.getFkLuckGuide().has(2 + "")){
            GlobalUserData.setFkLuckGuide(Array.from(GlobalUserData.getFkLuckGuide().add("2").values()).join("|"));
        }
        this.desc1.active = false;
    }

    hideUI(){
        if(this.isRun || !this.rewardInfo){
            return;
        }
    }

    hide(callback:Function){
        this.desc1.opacity = 0;
        this.animaTween?.stop()
        let moveNode = this.node.getChildByName("node");
        this.animaTween = cc.tween(moveNode).to(0.2,{position: cc.v3(this.oldPos.x,this.oldPos.y + moveNode.getContentSize().height)}).call(()=>{
                moveNode.active = false;
                callback && callback()
            }).start()    
    }

    show(callback:Function){
        this.desc1.opacity = 255;
        let moveNode = this.node.getChildByName("node");
        moveNode.active = true;
        this.animaTween?.stop()
        this.animaTween = cc.tween(moveNode).to(0.2,{position: cc.v3(this.oldPos.x,this.oldPos.y)}).call(()=>{
                callback && callback()
            }).start()    
    }

}
