import BasePopup from "../../../Base/BasePopup";
import MathUtil from "../../../Utils/MathUtils";
import FishRankProxy from "./FishRankProxy";

const {ccclass, property} = cc._decorator;

@ccclass
export default class RankRuleUI extends BasePopup {
    @property(cc.Label)
    time_l:cc.Label = null;
    @property(cc.Node)
    reward:cc.Node = null;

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
    
    onLoad(){
        this.fishRankProxy.rankRuleUI = this;
        this.init();
    }

    onDestroy(){
        this.fishRankProxy.rankRuleUI = null;
    }

    init(){
        if(this.fishRankProxy.fishRankSetting){
            let rewardL = [];
            for (let index = 0; index < this.fishRankProxy.fishRankSetting.reward.length; index++) {
                rewardL = [...rewardL,...this.fishRankProxy.fishRankSetting.reward[index].split(",")]
            }

            rewardL.forEach((reward,idx)=>{
                this.reward.children[idx].getComponent(cc.Label).string = MathUtil.digitalConversion(reward);
            })
            let startTiem = new Date(this.fishRankProxy.fishRankSetting.startTime * 1000);
            let endTiem = new Date(this.fishRankProxy.fishRankSetting.endTime * 1000);
            this.time_l.string = startTiem.getFullYear() + "/" + String(startTiem.getMonth() + 1).padStart(2,'0') + "/" + String(startTiem.getDate()).padStart(2,'0') + " ~ ";
            this.time_l.string +=endTiem.getFullYear() + "/" + String(endTiem.getMonth() + 1).padStart(2,'0') + "/" + String(endTiem.getDate()).padStart(2,'0');
            }else{
                this.fishRankProxy.requestRankSetting();
            }
    }
}
