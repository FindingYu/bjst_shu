
import FishRankProxy from "../FishRank/FishRankProxy";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FishRankCtrl extends cc.Component {
    isOpen:boolean = false;

    onLoad() {
        FishRankProxy.getInstance().requestRankSetting();
        this.init();
    }

    onDestroy(){

    }

    init(){
        if(FishRankProxy.getInstance().fishRankSetting){
            this.isOpen = this.node.active = FishRankProxy.getInstance().fishRankSetting.isOpen;
        }
    }

    recivedMsg(cmd: number, data: any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            return;
        }
    }

}
