import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import FishRankUI from "./FishRankUI";
import RankRuleUI from "./RankRuleUI";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FishRankProxy {
    private static _instance: FishRankProxy = null!;
    public static getInstance(): FishRankProxy {
        if (this._instance == null) {
            this._instance = new FishRankProxy();
        }
        return this._instance;
    }

    activityData:Map<number,{hallType:number,self:{
        rank:number,
        url:string,
        nickName:string,
        score:number
    },rank:{
        rank:number,
        url:string,
        nickName:string,
        score:number
    }[]}> = new Map();

    fishRankSetting:{isOpen:boolean,startTime:number,endTime:number,reward:string[]} = null;

    fishRankUI:FishRankUI = null;
    rankRuleUI:RankRuleUI = null;

    onLoad() {
        this.requestRankList(1);
        this.requestRankList(2);
        this.requestRankList(3);
        this.requestRankSetting();
    }

    onDestroy(){

    }

    recivedMsg(cmd: number, data: any){
        if(!cc.isValid(this.fishRankUI?.node)){
            return;
        }
        if (typeof data === "number") {
            return;
        }

        if(cmd == ProtoId.FISH_RANG_LIST){
            this.activityData.set(data.hallType,data);
            
            if(this.fishRankUI.hallType == data.hallType){
                this.fishRankUI.initRankList();
            }
        }else if(cmd == ProtoId.FISH_RANG_SETTING){
            this.fishRankSetting = data;
            this.rankRuleUI?.init();
        }
    }

    // optional int32 hallType                 = 1;                        // 游戏房间 1-体验 2-一般 3-高手
    // optional int64 startTime                = 2;                        // 开始时间
    requestRankList(hallType:number){

    }

    requestRankSetting(){
      
    }
}
