
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import PopupManager from "../../../Manager/PopupManager";
import { IFreeDrawData } from "./FreeLuckDrawUI";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FreeLuckDrawDesc extends cc.Component {
    @property(cc.Label)
    progressNum:cc.Label = null;
    @property(cc.ProgressBar)
    progress:cc.ProgressBar = null;
    @property(cc.Label)
    rewardL:cc.Label = null;
    @property(cc.Node)
    effect:cc.Node = null;
    @property(cc.Node)
    luck:cc.Node = null;
    @property(cc.Node)
    showProgress:cc.Node = null;

    isShow:boolean = false;
    /**限制鱼数量 */
    freeDrawFishNum:number = 0;

    freeDrawData:IFreeDrawData = null;

    hideCall:Function = null;

    start(){
        this.freeDrawFishNum = GlobalCsvData.getInstance().activeConfigConf.freeDrawNum;
        this.sendDataEvent(0);
    }

    onDestroy(){
       
    }

    // optional int32 type                     = 1[default=0];             // 类型 0-获取数据 1-抽奖 2-兑换
    // optional int32 id                       = 2[default=0];             // 抽奖/兑换Id
    sendDataEvent(type:number,id:number = null){

    }

    respones(protoId:number,data:IFreeDrawData){
        if(!cc.isValid(this.node)){
            return;
        }

    }

    initUI(data:IFreeDrawData){

    }

    switchFuKaUI(){
        this.unHide();
        if (this.isShow) {
            this.isShow = false;
            cc.tween(this.node)
                .to(0.2 , { x : 0} )
                .call(()=>{
                    this.node.active = false;
                })
                .start();
        }else{
            this.node.active = true;
            this.isShow = true
            cc.tween(this.node).to(0.2 , { x : this.node.width }).start();
            this.toHide();
        }
    }

    showFreeLuckDrawUI(){
        if(!PopupManager.getInstance().checkInterval()) return;

        PopupManager.getInstance().showFreeLuckDrawUI();
    }

    updateLuckName(){

    }

    toHide(){
        if(this.progress.progress >= 1&&this.isShow){
            this.unHide();
            this.hideCall = ()=>{
                if(this.progress.progress >= 1){
                    this.switchFuKaUI();
                }
            }
            this.scheduleOnce(this.hideCall,10);
        }
    }

    unHide(){
        if(this.hideCall){
            this.unschedule(this.hideCall);
            this.hideCall = null;
        }
    }
}
