import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import MathUtil from "../../../Utils/MathUtils";
import GameDefine from "../../Define/GameDefine";
import { GameScene } from "../../GameScene";

const {ccclass, property} = cc._decorator;

@ccclass
export default class KillBossShowUI extends cc.Component {
    @property(sp.Skeleton)
    light_sp:sp.Skeleton = null;
    @property(sp.Skeleton)
    fish_sp:sp.Skeleton = null;
    @property(sp.Skeleton)
    score_sp:sp.Skeleton = null;
    @property(cc.Node)
    star_n:cc.Node = null;
    @property(cc.Label)
    score_l:cc.Label = null;
    @property(cc.Node)
    mask:cc.Node = null;

    isRun:boolean = false;
    /**1：分数滚动 2：滚动结束 */
    runState:number = -1;
    data:{fishId:number,scoreNum:number,multi:number,cb:Function}[] = [];
    scoreTween:cc.Tween = null;
    curdata:any = {};

    onLoad(){
        this.mask.on("click",()=>{
            if(this.runState == -1) return;

            if(this.runState == 1){
                this.scoreTween?.stop();
                this.scoreTween = null;
                this.score_l.string = MathUtil.digitalConversion(this.curdata.scoreNum);
                this.runState = 2;
            }else if(this.runState == 2){
                this.star_n.children.forEach((node)=>{
                    node.stopAllActions();
                })
                this.score_l.node.stopAllActions();
                this.node.stopAllActions();
                this.next();
            }
        })
    }

    clearn(){
        console.log("断线清除BOSS动画")
        this.runState = -1;
        
        this.scoreTween?.stop();
        this.scoreTween = null;

        this.star_n.children.forEach((node)=>{
            node.stopAllActions();
        })
        this.score_l.node.stopAllActions();
        this.node.stopAllActions();
        this.node.active = false;
        this.data = []
        // this.next();
    }

    init(fishId:number,scoreNum:number,multi:number,cb:Function){
        if(this.isRun){
            this.data.push({fishId:fishId,scoreNum:scoreNum,multi:multi,cb:cb})
        }else{
            this.showAnima(fishId,scoreNum,multi,cb);
        }
    }

    showAnima(fishId:number,scoreNum:number,multi:number,cb:Function){
        console.log("播放BOSS动画")
        this.isRun = true;
        this.runState = -1;
        this.node.active = true;
        this.curdata = {scoreNum:scoreNum,cb:cb};
        this.light_sp.setAnimation(0,"Start",false);
        this.light_sp.setCompleteListener((trackEntry) => {
            let animationName = trackEntry.animation ? trackEntry.animation.name : "";
            if(animationName == "Start"){
                this.light_sp.setAnimation(0,"Loop",true);
            }
        })
        this.fish_sp.setAnimation(0,"Start_" + fishId,false);
        this.fish_sp.setCompleteListener((trackEntry) => {
            let animationName = trackEntry.animation ? trackEntry.animation.name : "";
            if(animationName == "Start_" + fishId){
                this.fish_sp.setAnimation(0,"Loop_" + fishId,true);
            }
        })
        this.score_sp.setAnimation(0,"Start_" + fishId,false);
        this.score_sp.setCompleteListener((trackEntry) => {
            let animationName = trackEntry.animation ? trackEntry.animation.name : "";
            if(animationName == "Start_" + fishId){
                this.score_sp.setAnimation(0,"Loop_" + fishId,true);
            }
        })
        let showNum = 0;
        let fishInfo = GlobalCsvData.getInstance().getFishInfoById(fishId);
        if(typeof(fishInfo.bigWinStar) == 'string'){
            fishInfo.bigWinStar = fishInfo.bigWinStar.split(";");
            for(let i in fishInfo.bigWinStar){
                fishInfo.bigWinStar[i] -= 0;
            }
        }
        for (let index = 0; index < fishInfo.bigWinStar.length; index++) {
            const element = fishInfo.bigWinStar[index];
            if(multi >= element){
                showNum++;
            }
        }

        this.star_n.children.forEach((starNode,idx)=>{
            if(idx <= showNum){
                starNode.active =  true;
                starNode.opacity = 0;
            }else{
                starNode.active = false;
            }
        })
        let showStar = (idx:number)=>{
            if(this.star_n.children[idx] && this.star_n.children[idx].active){
                this.star_n.children[idx].opacity = 255;
                this.star_n.children[idx].getComponent(sp.Skeleton).setAnimation(0,"Add",false);
                this.star_n.children[idx].getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
                    let animationName = trackEntry.animation ? trackEntry.animation.name : "";
                    if(animationName == "Add"){
                        this.star_n.children[idx]?.getComponent(sp.Skeleton)?.setAnimation(0,"Loop",true);
                    }
                })
                cc.tween(this.star_n.children[idx])
                    .delay(0.2)
                    .call(()=>{
                        idx++;
                        showStar(idx)
                    })
                    .start();
            }
        }
        showStar(0);
        this.score_l.node.scale = 0;
        this.score_l.string = "0";
        this.score_l.node.stopAllActions();
        cc.tween(this.score_l.node)
            .delay(0.5)
            .call(()=>{
                this.runState = 1;
                // console.log("测试点 boss金币 ", scoreNum);
                this.score_l.string = window["Util"].numToRmb(Math.floor(scoreNum));
                // this.scoreTween?.stop();
                // this.scoreTween = null;
                // this.scoreTween = cc.tween({num: 0})
                //                         .to(1, {num: scoreNum}, {progress: (start, end, current, t) => {
                //                             if(cc.isValid(this.score_l)){
                //                                 let _num = (start + (end - start) * t);
                //                                 console.log("测试点 boss金币 ", _num);
                //                                 this.score_l.string = window["Util"].numToRmb(Math.floor(_num));
                //                             }
                //                         }})
                //                         .call(()=>{
                //                             this.runState = 2;
                //                         })
                //                         .start();
            })
            .to(0.3, { scale: 1.01 })
            .to(0.1, { scale: 1 })
            .delay(0.6)
            .call(()=>{
                cc.tween(this.score_l.node)
                    .to(1, { scale: 1.02 })
                    .to(1, { scale: 1 })
                    .union()
                    .repeatForever()
                    .start();
            })
            .start();

        let checkNext = ()=>{
            if(this.isRun == false) return;

            let player = GameScene.getInstance().getPlayerSelf();
            let isTurnTable:boolean = false;
            player.getFishSkillFishInfoMap().forEach((skillFishInfo)=>{
                if(skillFishInfo.fishId == GameDefine.FISHID.LUCKY_TURNTABLE){
                    isTurnTable = true;
                }
            })

            if(isTurnTable){
                this.scheduleOnce(()=>{
                    checkNext();
                },0.5);
            }else{
                cc.tween(this.node)
                    .delay(4)
                    .call(()=>{
                        this.next();
                    })
                    .start();
            }
        }
        
        cc.tween(this.node)
            .delay(2)
            .call(()=>{
                checkNext();
            })
            .start();
    }

    next(){
        this.curdata.cb?.();
        if(this.data.length > 0){
            let info = this.data.shift();
            this.isRun = false;
            this.init(info.fishId,info.scoreNum,info.multi,info.cb);
        }else{
            this.node.active = false;
            this.isRun = false;
        }
    }
}