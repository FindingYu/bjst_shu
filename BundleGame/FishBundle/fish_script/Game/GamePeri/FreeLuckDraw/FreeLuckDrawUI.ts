import BasePopup from "../../../Base/BasePopup";
import GlobalCsvData, { IReward } from "../../../Data/GlobalCsvDatafish";
import { BUNDLE_HALL_LAYER, OPEN_UI_ID, PLAYER_INFO_ITEM, RES_PATH } from "../../../Data/GlobalDefine";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSpine } from "../../../i18n/i18nSpine";
import { i18nSprite } from "../../../i18n/i18nSprite";
import { BundleMgr } from "../../../Manager/BundleManager";
import PopupManager from "../../../Manager/PopupManager";
import TextConversManager from "../../../Manager/TextConversManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import MathUtil from "../../../Utils/MathUtils";
import { IRewardInfo } from "../../Define/GameInterface";

const {ccclass, property} = cc._decorator;

export interface IFreeDrawData{
    /**类型 0-获取数据 1-抽奖 2-兑换 */
    type    : number,
    /**抽奖/兑换Id */
    id      : number,
    /**当前鱼数量 */
    fishNum : number,
    /**当前奖池 */
    pool    : number,
    /**奖品 */
    reward  : IRewardInfo[],
    /**鱼券数 */
    drawCard : number,
    /**中奖位置 */
    drawPos : number,
    /**兑换库存 */
    stock : IRewardInfo[],
    /**福卡数 */
    fuKaNum : number,
    /**今日兑换库存 */
    stockToday : IRewardInfo[],
    /**购买次数 */
    buyNum : number,
    /**永久限购 */
    limit : IRewardInfo[],
    /**玩家已满足购买需求功能 */
    demand : number[],
    /**每周限购 */
    week : IRewardInfo[],
}

@ccclass
export default class FreeLuckDrawUI extends BasePopup {
    @property(cc.Label)
    rewardPool:cc.Label = null;
    @property(cc.Node)
    luckTitleItem:cc.Node = null;
    @property(cc.Node)
    luckItem:cc.Node = null;
    @property(cc.ProgressBar)
    rewardPro:cc.ProgressBar = null;
    @property(cc.Label)
    rewardL:cc.Label = null;
    @property(cc.Node)
    proBg:cc.Node = null;
    @property(cc.Node)
    tips:cc.Node = null;
    @property(cc.Label)
    luckBtnL:cc.Label = null;
    @property(cc.Node)
    select:cc.Node = null;
    @property(cc.Node)
    luckMask:cc.Node = null;
    @property(cc.Node)
    luckLayout:cc.Node = null;

    @property(cc.SpriteFrame)
    titleSelectS:cc.SpriteFrame[] = [];
    @property(cc.SpriteFrame)
    btnSprite:cc.SpriteFrame[] = [];
    @property(cc.SpriteFrame)
    luckItemS:cc.SpriteFrame[] = [];
    @property(cc.Node)
    itemLayout:cc.Node = null;

    @property(cc.Node)
    title:cc.Node = null;
    @property(cc.Node)
    rewarlable:cc.Node = null;
    @property(cc.Node)
    title_E:cc.Node = null;

    @property(cc.Node)
    wanfa:cc.Node = null;

    freeDrawData:IFreeDrawData = null;

    selectId:number = -1;

    lastSelectN:cc.Node = null;

    curLuckId:number = -1;

    isRun:boolean = false;
    isEndAnima:boolean = false;
    isSelect:boolean = false;
    /**限制鱼数量 */
    freeDrawFishNum:number = 0;

    itemNodeL:Map<number,cc.Node> = new Map<number,cc.Node>();

    luckDrawPos:number = 0;

    start(){

        this.sendDataEvent(0);
        this.freeDrawFishNum = GlobalCsvData.getInstance().activeConfigConf.freeDrawNum;

        this.initI18n();
    }

    initI18n(){
        this.title.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_LUCKYDRAW_TITLE);
        this.rewarlable.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_LUCKYDRAW_DQ);
        this.title_E.getComponent(i18nSpine).setI18nPath(RES_PATH.FREELUCKDRAW_EMFLQ,"animation",true);
        if(i18nMgr.getLanguage() == "en"){
            this.wanfa.x += 15;
        }
    }

    onDestroy(){
 
    }

    // optional int32 type                     = 1[default=0];             // 类型 0-获取数据 1-抽奖 2-兑换
    // optional int32 id                       = 2[default=0];             // 抽奖/兑换Id
    sendDataEvent(type:number,id:number = null){

    }

    // optional int32 type                     = 1;                        // 类型 0-获取数据 1-抽奖 2-兑换
    // optional int32 id                       = 2;                        // 抽奖/兑换Id
    // optional int32 fishNum                  = 3;                        // 当前鱼数量
    // optional int64 pool                     = 4;                        // 当前奖池
    // repeated RewardInfo reward              = 5;                        // 奖品
    respones(protoId:number,data:IFreeDrawData){
        if(!cc.isValid(this.node)){
            return;
        }
    }

    selectAnima(){
        this.isRun = true;
        this.isEndAnima = false;
        this.luckMask.active = true;
        this.luckMask.opacity = 0;
        cc.tween(this.luckMask)
            .to( 0.2 , { opacity : 255 } )
            .call(()=>{
                this.scheduleOnce(()=>{
                    if(cc.isValid(this.node)){
                        for (let index = 1; index <= 6; index++) {
                            let child = this.itemLayout.getChildByName("item" + index);
                            child.children.forEach((node)=>{
                                node.active = false;
                            })
                        }
        
                        let animationState:any = this.itemLayout.getComponent(cc.Animation).playAdditive("FreeLuckAnima");
                        animationState.on(cc.Animation.EventType.FINISHED,()=>{
                            this.isEndAnima = true;
                        },this);
                    }
                },1.5);
            })
            .start();

        let conf = GlobalCsvData.getInstance().getFreeDrawConfById(this.selectId);
        for (let index = 1; index <= 6; index++) {
            let child = this.itemLayout.getChildByName("item" + index);
            this.initLuckItem(child,conf.reward[index - 1]);
        }
    }

    initLuckItem(child:cc.Node,reward:IReward,isShow:boolean = true){
        if(!reward){
            // console.log("==免费抽奖=== bug" + this.luckDrawPos);
            child.active = false;
            return;
        }
        if(isShow){
            child.getComponent(cc.Sprite).spriteFrame = this.luckItemS[0];
            child.children.forEach((node)=>{
                node.active = true;
            })
        }
        
        let itemConf = GlobalCsvData.getInstance().getItemConfById(reward.id);
        let nameConfg = TextConversManager.getInstance().getItemNameById(reward.id)
        let path = RES_PATH.ITEM_ICO_PATH + itemConf.icon;
        let itemIco = child.getChildByName("itemIco");
        if(itemConf.id == PLAYER_INFO_ITEM.PACKET){
            path += "_1";
            itemIco.scale = 0.72;
        }else{
            itemIco.scale = 0.55;
        }
        window["AssetsUtil"].loadBundleImg("FishBundle", path, null, function(res: cc.SpriteFrame){
            if(cc.isValid(this.node)){
                child.getChildByName("itemName").getComponent(cc.Label).string = nameConfg[0];
                child.getChildByName("itemNum").getComponent(cc.Label).string = "x" + MathUtil.goldZhuangH(reward.count);
                child.getChildByName("itemIco").getComponent(cc.Sprite).spriteFrame = res;
                
                if(isShow) return;
                
                let scaleX = child.scaleX;
                cc.tween(child)
                    .to(0.15 , { scaleX :  0})
                    .call(()=>{
                        child.getComponent(cc.Sprite).spriteFrame = this.luckItemS[0];
                        child.children.forEach((node)=>{
                            node.active = true;
                        })
                    })
                    .to(0.15 , { scaleX : scaleX})
                    .call(()=>{
                        this.isRun = false;
                    })
                    .start();
            }
        }.bind(this));
    }

    onStratLuckAnima(){
        // if(!this.isRun){
        //     this.luckMask.active = false;
        //     this.isSelect = false;
        //     PopupManager.getInstance().showPrizeUI(this.freeDrawData.reward);
        // }
    }

    onSelect(event:cc.Event,data){
        if(!this.isEndAnima || this.isSelect) return;

        this.isSelect = true;
        let conf = GlobalCsvData.getInstance().getFreeDrawConfById(this.selectId);

        let posM:Map<number,number> = new Map<number,number>();
        posM.set(this.luckDrawPos,this.luckDrawPos);
        let getPos = ()=>{
            let pos = Math.ceil(MathUtil.GetRandomNum(0,5));
            if(posM.has(pos)){
                return getPos();
            }
            posM.set(pos,pos);
            return pos;
        }

        let item:cc.Node = event.target;
        item.setSiblingIndex(30);
        cc.tween(item)
            .to( 0.25 , { scale : 1.5 } ,{ easing : "expoOut" } )
            .call(()=>{
                this.initLuckItem(item,conf.reward[this.luckDrawPos],false);
            })
            .delay(0.6)
            .to( 0.25 , { scale : 1 })
            .delay(0.2)
            .call(()=>{
                for (let index = 1; index <= 6; index++) {
                    let child = this.itemLayout.getChildByName("item" + index);
                    if(child != item){
                        this.initLuckItem(child,conf.reward[getPos()],false);
                    }
                }
            })
            .delay(0.8)
            .call(()=>{
                if(!this.isRun){
                    let reward = this.freeDrawData.reward;
                    if(reward.length <= 0){
                        let conf = GlobalCsvData.getInstance().getFreeDrawConfById(this.selectId);
                        reward = [{
                            id:conf.reward[this.luckDrawPos].id,
                            num:conf.reward[this.luckDrawPos].count
                        }];
                    }
                    PopupManager.getInstance().showPrizeUI(reward);
                    this.scheduleOnce(()=>{
                        if(cc.isValid(this.node)){
                            this.luckMask.active = false;
                            this.isSelect = false;
                        }
                    },0.3)
                }
            })
            .start();
    }

    async onClick(){
        if(!PopupManager.getInstance().checkInterval()) return;

        if(this.luckBtnL.string == i18nMgr._getLabel("freeluck_djcj")){
            if(this.curLuckId != GlobalCsvData.getInstance().freeDrawConf.size){
                let freeDrawInfo = GlobalCsvData.getInstance().getFreeDrawConfById(this.curLuckId + 1)
                let nameConfg = TextConversManager.getInstance().getActiveFreedrawById(this.curLuckId + 1)
                let popupWinNode = await PersistRootManager.getInstance().showPopWinUI();
                let str = i18nMgr._getLabel("freeluck_tips").replace("%s",nameConfg[0]);
                str = str.replace("%s",(freeDrawInfo.condition - this.freeDrawData.pool) + "");
                popupWinNode.showTipsDlg(str,()=>{
                    this.sendDataEvent(1,this.selectId);
                },()=>{
                    
                })
            }else{
                this.sendDataEvent(1,this.selectId);
            }
        }else{
            PopupManager.getInstance().showImageBookUI();
        }
    }

    init(){
        this.initItemUI(1);
        this.initTitleItemUI();
    }

    initUIData(){
        this.getLuckType();
        this.updateRewardPro();
        this.switchSelect(this.itemNodeL.get(this.curLuckId),this.curLuckId);
    }
    /**更新奖池进度 */
    updateRewardPro(){
        if(!this.freeDrawData) return;
        this.rewardPool.string = this.freeDrawData.pool + "";
        if(this.freeDrawData.fishNum >= this.freeDrawFishNum){
            let freeLuckConf = GlobalCsvData.getInstance().getFreeDrawConfById(this.selectId);
            
            if(this.curLuckId <= this.selectId){
                this.tips.active = false ;
                this.proBg.active = true ;
                this.luckBtnL.string = i18nMgr._getLabel("freeluck_djcj");
                this.luckBtnL.node.color = cc.color(188,76,1);
                this.luckBtnL.node.parent.getComponent(cc.Sprite).spriteFrame = this.btnSprite[1];
                this.proBg.getChildByName("ico").active = true;
                this.proBg.getChildByName("desc").getComponent(cc.Label).string = i18nMgr._getLabel("freeluck_desc");
                let rewardStr = this.freeDrawData.pool + "/";
                if(this.curLuckId != this.selectId){
                    rewardStr += freeLuckConf.condition;
                    this.rewardPro.progress = this.freeDrawData.pool/freeLuckConf.condition;
                    this.luckBtnL.string = i18nMgr._getLabel("freeluck_ckjjy");
                    this.luckBtnL.node.color = cc.color(255,255,255);
                    this.luckBtnL.node.parent.getComponent(cc.Sprite).spriteFrame = this.btnSprite[0];
                }else{
                    let id = freeLuckConf.id + 1;
                    if(freeLuckConf.id + 1 >= GlobalCsvData.getInstance().freeDrawConf.size){
                        id = freeLuckConf.id;
                    }
                    let condition = GlobalCsvData.getInstance().getFreeDrawConfById(id).condition;
                    rewardStr += condition;
                    this.rewardPro.progress = this.freeDrawData.pool/condition;
                }
                this.rewardL.string = rewardStr;
                
            }else{
                this.tips.active = true ;
                this.proBg.active = false ;
                this.luckBtnL.string = i18nMgr._getLabel("freeluck_ckjjy");
                this.luckBtnL.node.color = cc.color(255,255,255);
                this.luckBtnL.node.parent.getComponent(cc.Sprite).spriteFrame = this.btnSprite[0];
            }
        }
        else{
            this.rewardPro.progress = this.freeDrawData.fishNum/this.freeDrawFishNum;
            this.rewardL.string = this.freeDrawData.fishNum + "/" + this.freeDrawFishNum;
            this.proBg.getChildByName("ico").active = false;
            this.proBg.getChildByName("desc").getComponent(cc.Label).string = i18nMgr._getLabel("freeluck_desc1");
            this.luckBtnL.string = i18nMgr._getLabel("freeluck_ckjjy");
            this.luckBtnL.node.color = cc.color(255,255,255);
            this.luckBtnL.node.parent.getComponent(cc.Sprite).spriteFrame = this.btnSprite[0];
        }
    }
    /**初始化标题 */
    initTitleItemUI(){
        GlobalCsvData.getInstance().freeDrawConf.forEach((conf,index) => {
            let luckTitleItem:cc.Node = null;
            if(index == 1){
                luckTitleItem = this.luckTitleItem;
            }else{
                luckTitleItem = cc.instantiate(this.luckTitleItem);
                this.luckTitleItem.parent.addChild(luckTitleItem);
            }
            if(this.curLuckId != -1){
                if(conf.id == this.curLuckId){
                    this.lastSelectN = luckTitleItem;
                    this.selectId = conf.id;
                }
            }
            luckTitleItem.on("click",()=>{
                if(!PopupManager.getInstance().checkInterval()||this.isRun) return;
                if(this.selectId == conf.id) return
                this.select.active = false;
                this.switchSelect(luckTitleItem,conf.id);
                this.selectId = conf.id;
                this.initItemUI(conf.id,true);
                this.updateRewardPro();
            },this);

            let nameConfg = TextConversManager.getInstance().getActiveFreedrawById(conf.id)
            luckTitleItem.getChildByName("name").getComponent(cc.Label).string = nameConfg[0];

            this.itemNodeL.set(conf.id,luckTitleItem);
        });

        if(this.selectId == -1){
            this.lastSelectN = this.luckTitleItem;
            this.selectId = 1;
        }

        this.switchSelect(this.luckTitleItem,this.selectId);
    }

    switchSelect(node:cc.Node,id:number){
        if(id <= 0) return;
        
        this.select.active = false;
        this.selectId = id;
        this.initItemUI(id,true);
        this.updateRewardPro();

        this.lastSelectN.getComponent(cc.Sprite).spriteFrame = this.titleSelectS[0];
        // this.lastSelectN.getChildByName("name").color = cc.color(255,253,243);
        node.getComponent(cc.Sprite).spriteFrame = this.titleSelectS[1];
        // node.getChildByName("name").color = cc.color(36,133,209);
        this.lastSelectN = node;
    }

    initItemUI(idx,isUpdate:boolean = false){
        let conf = GlobalCsvData.getInstance().getFreeDrawConfById(idx);
        conf.reward.forEach((item,index) => {
            let luckItem:cc.Node = null;
            if(!isUpdate){
                if(index == 0){
                    luckItem = this.luckItem;
                }else{
                    luckItem = cc.instantiate(this.luckItem);
                    this.luckItem.parent.addChild(luckItem);
                }
            }else{
                luckItem = this.luckItem.parent.children[index];
            }
            this.updateItemUI(luckItem,item);
        });
    }
    /**更新显示道具 */
    updateItemUI(luckItem:cc.Node,item:IReward){
        let itemConf = GlobalCsvData.getInstance().getItemConfById(item.id);
        let nameConfg = TextConversManager.getInstance().getItemNameById(item.id)
        luckItem.getChildByName("name").getComponent(cc.Label).string = nameConfg[0];
        luckItem.getChildByName("num").getComponent(cc.Label).string = "x" + MathUtil.goldZhuangH(item.count);
        window["AssetsUtil"].loadBundleImg("FishBundle", itemConf.icon, null, function(res: cc.SpriteFrame){
            if(cc.isValid(this.node)){
                luckItem.getChildByName("itemIco").getComponent(cc.Sprite).spriteFrame = res;
            }
        }.bind(this));
    }

    getLuckType(){
        for (let index = 6; index > 0; index--) {
            if(index == 1){
                if(this.freeDrawData.fishNum >= this.freeDrawFishNum){
                    this.curLuckId = index;
                    return;
                }
            }else{
                if(this.freeDrawData.pool >= GlobalCsvData.getInstance().getFreeDrawConfById(index).condition){
                    this.curLuckId = index;
                    return;
                }
            }
        }
    }

    showFreeLotteryUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        PopupManager.getInstance().showFreeLotteryUI({callBack:(time:number)=>{
            this.close(time)
        }});
    }

    showRuleDescriptionUI(){
        if(!PopupManager.getInstance().checkInterval()) return;
        PopupManager.getInstance().showRuleDescriptionUI(22);
    }

    close(time?:number){
        if(!cc.isValid(this.node)) return;
        if(time == null){
            if(!PopupManager.getInstance().checkInterval()) return;
        }
        if(this.isRun) return;

        this.hide(time);
    }
}
