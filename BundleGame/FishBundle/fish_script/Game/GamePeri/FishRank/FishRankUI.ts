import BasePopup from "../../../Base/BasePopup";
import GlobalUserData from "../../../Data/GlobalUserData";
// import HeadImg from "../../../Hall/CustomControl/HeadImg";
// import TableView from "../../../Hall/CustomControl/TableView";
import PopupManager from "../../../Manager/PopupManager";
import TextConversManager from "../../../Manager/TextConversManager";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import MathUtil from "../../../Utils/MathUtils";
import { getCountDown } from "../../../Utils/TimeUtil";
import FishRankProxy from "./FishRankProxy";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FishRankUI extends BasePopup {
    @property(cc.Label)
    time_l:cc.Label = null;
    @property(cc.Label)
    roomName_l:cc.Label = null;
    @property(cc.Node)
    switch_Left:cc.Node = null;
    @property(cc.Node)
    switch_right:cc.Node = null;
    // @property(TableView)
    // rankTabelView:TableView = null;
    @property(cc.Node)
    myItem:cc.Node = null;
    @property(cc.Node)
    wanfa_Btn:cc.Node = null;
    /**排名图标 */
    @property(cc.SpriteFrame)
    rank_sL:cc.SpriteFrame[] = [];
    @property(cc.Node)
    noDataNode:cc.Node = null;

    hallType:number = 3;
    private _fishRankProxy: FishRankProxy = null;
    public get fishRankProxy(): FishRankProxy {
        if(!this._fishRankProxy){
            this._fishRankProxy = FishRankProxy.getInstance();
        }
        return this._fishRankProxy;
    }
    public set fishRankProxy(value: FishRankProxy) {
        this._fishRankProxy = value;
    }

    isOver:boolean = false;
    onLoad() {
        this.fishRankProxy.fishRankUI = this;
        this.switch_Left.on("click",this.onSwitch,this);
        this.switch_right.on("click",this.onSwitch,this);
        this.fishRankProxy.onLoad();
        this.wanfa_Btn.on("click",()=>{
            if(!PopupManager.getInstance().checkInterval()) return;

            PopupManager.getInstance().showPopUI("RANK_RULE_UI",null);
        });
    }

    onDestroy(){
        this.fishRankProxy.fishRankUI = null;
        this.fishRankProxy.onDestroy();
    }

    initRankList(){
        let rankInfo = this.fishRankProxy.activityData.get(this.hallType);
        if(!rankInfo){
            this.fishRankProxy.requestRankList(this.hallType);
            return;
        }
        this.roomName_l.string = TextConversManager.getInstance().getRoomNameById(this.hallType)?.[0];

        this.myItem.active = false;
        if(rankInfo.self.score > 0){
            this.myItem.active =  true;
            // if(this.rankTabelView.node.height != 262){
            //     this.rankTabelView.verticalScrollBar.node.height = this.rankTabelView.node.height = 262;
            //     this.rankTabelView.node.getChildByName("view").getComponent(cc.Widget).updateAlignment();
            //     this.rankTabelView.verticalScrollBar.node.getComponent(cc.Widget).updateAlignment();
            // }
            this.renderRankList(this.myItem,0,[rankInfo.self],true);
        }else{
            // if(this.rankTabelView.node.height != 355){
            //     this.rankTabelView.verticalScrollBar.node.height = this.rankTabelView.node.height = 355;
            //     this.rankTabelView.node.getChildByName("view").getComponent(cc.Widget).updateAlignment();
            //     this.rankTabelView.verticalScrollBar.node.getComponent(cc.Widget).updateAlignment();
            // }
        }
        // this.rankTabelView.init(rankInfo.rank,this.renderRankList.bind(this),null,null);
        this.noDataNode.active = rankInfo.rank.length <= 0;
    }

    renderRankList(node:cc.Node,index:number,data:{
                                                            rank:number,
                                                            url:string,
                                                            nickName:string,
                                                            score:number
                                                        }[],isMyRank:boolean = false){
        let _data = data[index];
        if(!isMyRank && !_data) return;                                                 
        
        let selfRank = this.fishRankProxy.activityData.get(this.hallType).self;
        if(!isMyRank){
            if((data.length <= 2 && selfRank.score > 0) || (data.length <= 3 && selfRank.score <= 0)){
                node.getChildByName("bg").width = 1081;
                node.x = 6;
            }else{
                node.getChildByName("bg").width = 1067;
                node.x = -0.6;
            }
        }

        node.active = true;
        let rankIcon = node.getChildByName("rankIcon");
        let rankNum = node.getChildByName("rankNum");
        rankIcon.active = false;
        rankNum.active = false;
        if(_data.rank > 0){
            if(_data.rank > 3){
                rankNum.active = true;
                rankNum.getComponent(cc.Label).string = _data.rank + "";
            }else{
                rankIcon.active = true;
                rankIcon.getComponent(cc.Sprite).spriteFrame = this.rank_sL[_data.rank - 1];
            }
        }
        node.getChildByName("name").getComponent(cc.Label).string = _data.nickName;
        node.getChildByName("score").getComponent(cc.Label).string = MathUtil.digitalConversion(_data.score) + "";

        // let headIco = node.getChildByName("headKuang").getChildByName("mask").getChildByName("headIco");
        // headIco.getComponent(HeadImg).setWXImg(_data.url,null);
    }

    onSwitch(button:cc.Button){
        if(!PopupManager.getInstance().checkInterval()) return;

        if(button.node == this.switch_Left){
            this.hallType--;
            if(this.hallType <= 0){
                this.hallType = 3;
            }
        }else if(button.node == this.switch_right){
            this.hallType++;
            if(this.hallType > 3){
                this.hallType = 1;
            }
        }

        this.initRankList();
    }

    async update(){
        if(this.fishRankProxy.fishRankSetting?.isOpen){
            // console.log("测试点 isOpen 999 ");
            let secondsInfo = getCountDown(Number(this.fishRankProxy.fishRankSetting.endTime) * 1000,Number(window["gameData_ctr"].getSystemOffsetMs()));
            if(secondsInfo.seconds >= 0){
                this.time_l.string = "倒數計時 " + secondsInfo.d + "日 剩餘" + (secondsInfo.h+"").padStart(2,"0") + ":" + (secondsInfo.m+"").padStart(2,"0") + ":" + (secondsInfo.s+"").padStart(2,"0");
            }else{
                if(!this.isOver){
                    this.isOver = true;
                    let popupWinNode = await PersistRootManager.getInstance().showPopWinUI();
                    popupWinNode.showTipsDlg("活動已結束",()=>{
                        let rankRule = PopupManager.getInstance().getPopupByName("RANK_RULE_UI")?.popup;
                        if(rankRule){
                            rankRule.hide().then(()=>{
                                // PopupManager.getInstance().getPopupByName("FISH_RANK_UI")?.popup.hide();
                            })
                        }else{
                            // PopupManager.getInstance().getPopupByName("FISH_RANK_UI")?.popup.hide();
                        }
                    })
                }
            }
        }
    }
}
