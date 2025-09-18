
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import GlobalUserData from "../../../Data/GlobalUserData";
import GameData from "../../Core/Player/GameData";

const {ccclass, property} = cc._decorator;

@ccclass
export default class HongFuPro extends cc.Component {
    @property(cc.ProgressBar)
    progress:cc.ProgressBar = null;

    onLoad(){

    }

    onDestroy(){
       
    }
    
    /**抽奖 */// 类型 1-抽奖 2-上报
    requestC2SGreatDraw(type:number){

    }

    LuckRecivedMsg(cmd: number, data:any){
        if(!cc.isValid(this.node)){
            return;
        }
    }
    
    updatePro(){
        let conF = GlobalCsvData.getInstance().getGreatAwardConfById(window["net_ctr"].getRoomType());
        if(!conF) return;

        this.progress.progress = GameData.greatProgress/conF.progressValue;

        if(this.progress.progress >= 1){
            this.requestC2SGreatDraw(1);
        }
    }
}
