import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FishBossComing extends cc.Component {

    @property(cc.Label)
    min_l:cc.Label = null;
    @property(cc.Label)
    max_l:cc.Label = null;
    @property(sp.Skeleton)
    effect:sp.Skeleton = null;

    defaultFishId = 0;//默认鱼id

    
    run:boolean = false;
    fishComingList:any[] = [];

    showAction(data:any){
        if(this.run&&data){
            this.fishComingList.push(data);
            return;
        }
        if(!data||!data.fishId){
            // console.error("[FishBossComing]  鱼来了没有鱼数据")
            // console.log(data);
            return;
        }

        this.run = true;
        this.node.active = true;
        let fishConf = GlobalCsvData.getInstance().getFishInfoById(data.fishId);
        this.min_l.string = fishConf.ratioMin + "";
        this.max_l.string = fishConf.ratioMax + "";
        this.effect.setAnimation(0,"NoticeBoard_" + data.fishId,false);
        this.effect.setCompleteListener(()=>{
            this.run = false;
            this.next();
        });
        this.min_l.node.parent.opacity = 0;
        this.min_l.node.parent.stopAllActions();
        cc.tween(this.min_l.node.parent)
            .to(0.33,{opacity : 255})
            .delay(1.3)
            .to(0.33,{opacity : 0})
            .start();
    }

    next(){
        if(this.fishComingList.length > 0){
            this.showAction(this.fishComingList.shift());
        }else{
            this.node.active = false;
        }
    }
}
