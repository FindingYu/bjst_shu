import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import AudioManager from "../../../../Manager/AudioManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { IFishSkillFishInfo } from "../../../Define/GameInterface";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class Turntable extends cc.Component {
    isRun:boolean = false;
    isClick:boolean = false;
    /**服务器当前次数可能本客户端慢，拥有者已经开始下一轮 */
    serverCurAttackNum:number = null;
    /**待机时间 */
    awaitTime: number = 0;
    /**旋转时间 */
    runTime:number = 0;
    /**旋转停止前时间 */
    stopRunTime:number = 0;
    /**旋转停止时的时间 */
    stopTime:number = 0;
    /**旋转停止时的角度 */
    stopAngle:number = 0;
    /**目标角度 */
    targetAngle:number = 0;
    /**旋转加速度 */
    rotationA:number = 0;
    /**旋转速度 */
    rotationSpeed:number = 500;
    
    player:Player = null;
    recovery:boolean = false;
    skillFish:IFishSkillFishInfo = null;

    @property(cc.SpriteFrame)
    selectSprite:cc.SpriteFrame[] = [];
    @property(cc.Node)
    turnTable:cc.Node[] = [];
    @property(cc.Node)
    tip:cc.Node = null;
    /**指针 */
    @property(cc.Node)
    pointer:cc.Node = null;
    @property(cc.Node)
    glow:cc.Node = null;
    @property(cc.Node)
    turntableEffect:cc.Node = null;
    @property(cc.Node)
    turntableEffect1:cc.Node = null;

    onLoad(){
        this.initI18n();
    }

    initI18n(){
        this.tip.getChildByName("lable").getComponent(i18nSprite).setI18nPath(RES_PATH.TURNTABLE_DJTZ);
    }

    init(skillFish:IFishSkillFishInfo,player:Player,recovery:boolean){
        this.skillFish = skillFish;
        this.player = player;
        this.recovery = recovery;
        if(!this.player.getIsPlayerSelf()){//如果是自己 隐藏提示
            this.tip.active = false;
        }
        cc.tween(this)
            .delay(0.5)
            .call(()=>{
                if(!cc.isValid(this.node)){
                    return;
                }
                this.swtichNum(true);
                this.initTurntable();
            })
            .start();
    }

     /**更新待机时间 */
     updateAwaitTIme(){
        if(this.recovery){
            this.recovery = false;
            return;
        }
        this.awaitTime = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).awaitTime;
    }
    
    
    swtichNum(visiable:boolean = true){
        if(this.recovery){
            let awaitTime = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFish.fishId).awaitTime + 0.66;//0.66 "lizi"动画时间
            if(this.skillFish.state == 0){//一直没有操作
                let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFish.deadTime)/1000;
                this.skillFish.curAttackNum = Math.floor((deliver - 0.8 - 0.66 - 0.15)/awaitTime);//0.8 移动到炮台时间，0.66鱼死亡动画时间
                this.awaitTime = awaitTime - (deliver - 0.8 - 0.5)%awaitTime;
            }else{
                let deliver = (Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFish.updateTime)/1000;
                if(this.skillFish.curAttackNum == 0){
                    deliver = deliver - (0.8 + 0.66 + 0.15);
                }
                this.skillFish.curAttackNum += Math.floor(deliver/awaitTime) + 1;//0.8 移动到炮台时间，0.5鱼死亡动画时间
                this.awaitTime = awaitTime - deliver%awaitTime;
            }
            if(this.awaitTime < 0.1){//如果等待时间太短直接开始下一轮
                this.awaitTime = awaitTime;
                this.skillFish.curAttackNum += 1;
            }
        }

        if(this.skillFish.curAttackNum > this.skillFish.totalAttackNum - 1){
            this.sendDataEvent();
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE,this.skillFish.id);
            return;
        }

        if(this.skillFish.curAttackNum == 0){
            this.skillFish.curAttackNum += 1;
        }

        for (const node of this.turnTable) {
            node.children.forEach(children => {
                if(children.name.split("_")[0] == "num"){
                    children.active = visiable;
                }
            });
        }

        for (let index = 0; index < this.skillFish.curAttackNum - 1; index++) {
            let item = this.turnTable[index].getChildByName("select_" + this.skillFish.ratio[index]);
            item.active = true;
            this.turnTable[index].angle = -item.angle;
        }
    }

    swtichTip(opacity:number){
        cc.tween(this.tip)
            .to( 0.2 , { opacity : opacity } )
            .start();
        this.glow.active = true;
        if(this.skillFish.curAttackNum == 1){
            this.glow.scale = 1.4;
            this.glow.opacity = 170;
        }else if(this.skillFish.curAttackNum == 2){
            this.glow.scale = 1;
            this.glow.opacity = 210;
        }else if(this.skillFish.curAttackNum == 3){
            this.glow.scale = 0.8;
            this.glow.opacity = 255;
        }else{
            this.glow.active = false;
        }
    }

    initTurntable(){
        if(this.skillFish.curAttackNum > this.skillFish.totalAttackNum - 1){
            this.turntableEffect.active = true;
            this.scheduleOnce(()=>{
                this.sendDataEvent();
                console.log("隐藏转盘")
                if(!cc.isValid(this.node)){
                    return;
                }
                this.turntableEffect.getComponent(sp.Skeleton).setAnimation(1,"jieshu",false);
                this.scheduleOnce(()=>{
                    if(!cc.isValid(this.node)){
                        return;
                    }
                    SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE,this.skillFish.id);
                },0.6)
            },0.5)
            return;
        }
        this.turntableEffect.active = true;
        this.turntableEffect.getComponent(sp.Skeleton).setAnimation(1,"lizi",false);//0.66
        this.turntableEffect.getComponent(sp.Skeleton).setCompleteListener((trackEntry) => {
            let animationName = trackEntry.animation ? trackEntry.animation.name : "";
            if(animationName == "lizi"){
                if(this.skillFish.curAttackNum == 4&&this.isRun){
                    return;
                }
                this.updateAwaitTIme();
                this.isRun = true;
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zhuanpan_xuanzhuan,true);
                this.isClick = false;
                this.runTime = 0;
                this.stopRunTime = 0;
                this.stopTime = 0;
                this.stopAngle = 0;
                this.rotationA = 0;
                this.swtichTip(255);
                if(this.serverCurAttackNum){
                    if(this.serverCurAttackNum >= this.skillFish.curAttackNum - 1){
                        this.onClick();
                    }
                }
                if(this.skillFish.curAttackNum == 4){
                    this.turntableEffect.getComponent(sp.Skeleton).setAnimation(1,"zq",true);
                }
            }else if(animationName == "jieshu"){
                
                return;
            }else if(animationName == "zq"){
                this.turntableEffect1.active = true;
                this.turntableEffect1.getComponent(sp.Skeleton).setAnimation(1,"lizi",false);
            }
        })
    }

    next(){
        if(!cc.isValid(this.node)){
            return;
        }
        this.glow.active = false;
        this.isRun = false;
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zhuanpan_xuanzhong,true);
        let select = this.turnTable[this.skillFish.curAttackNum - 1].getChildByName("select_" + this.skillFish.ratio[this.skillFish.curAttackNum - 1]);
        select.active = true;
        let animaState = select.getChildByName("select_effect")?.getComponent(cc.Animation).playAdditive();
        let delayTime = 0
        if(this.skillFish.curAttackNum != 4){
            animaState.repeatCount = 2;
            delayTime = animaState.duration * 2;
        }
        
        this.scheduleOnce(()=>{
            
            this.skillFish.curAttackNum += 1;
            this.initTurntable();
        },delayTime)
    }

    update(dt:number){
        if(this.isRun&&cc.isValid(this.turnTable[this.skillFish.curAttackNum - 1])){
            if(this.isClick&&this.rotationA == 0){
                this.targetAngle = 0;
                if(this.skillFish.curAttackNum%2 == 0){//逆时针
                    let select = this.turnTable[this.skillFish.curAttackNum - 1].getChildByName("select_" + this.skillFish.ratio[this.skillFish.curAttackNum - 1]);
                    if(!select){
                        // console.log("没有找到对应倍数===》》" + this.skillFish.ratio);
                        // console.log(this.skillFish.ratio);
                        // console.log(this.skillFish.curAttackNum - 1);
                        return;
                    }
                    let angle = -select.angle;//目标数值角度
                    if(angle < 0){
                        angle = 180 + 180 + angle;
                    }
                    let randomAngle = 80;
                    if(this.skillFish.curAttackNum == 1){
                        randomAngle = 62;
                    }
                    angle += MathUtil.GetRandomNum(-randomAngle/2,randomAngle/2) + 720;
                    this.targetAngle = angle;
                    this.stopAngle =  Math.abs(this.turnTable[this.skillFish.curAttackNum - 1].angle%360);//当前转盘角度
                    this.stopRunTime = (angle - this.stopAngle)/(this.rotationSpeed - this.rotationSpeed/2);
                    this.rotationA = this.rotationSpeed/this.stopRunTime;
                    this.stopTime = this.runTime;
                }else{
                    let select = this.turnTable[this.skillFish.curAttackNum - 1].getChildByName("select_" + this.skillFish.ratio[this.skillFish.curAttackNum - 1]);
                    if(!select){
                        // console.log("没有找到对应倍数===》》");
                        // console.log(this.skillFish.ratio);
                        // console.log(this.skillFish.curAttackNum - 1);
                        return;
                    }
                    let angle = -select.angle;//目标数值角度
                    if(angle > 0){
                        angle = -(180 + 180 - angle);
                    }
                    let randomAngle = 90;
                    if(this.skillFish.curAttackNum == 1){
                        randomAngle = 72;
                    }
                    angle += MathUtil.GetRandomNum(-randomAngle/2,randomAngle/2) - 720;
                    this.targetAngle = angle;
                    this.stopAngle =  this.turnTable[this.skillFish.curAttackNum - 1]?.angle%360;//当前转盘角度
                    this.stopRunTime = Math.abs(angle - this.stopAngle)/(this.rotationSpeed - this.rotationSpeed/2);
                    this.rotationA = this.rotationSpeed/this.stopRunTime;
                    this.stopTime = this.runTime;
                }
                
            }else{
                this.runTime += dt;
            }
            if(this.rotationA != 0){
                let time = this.runTime - this.stopTime;
                if(this.isClick&&this.stopRunTime <= time){
                    this.turnTable[this.skillFish.curAttackNum - 1].angle = this.targetAngle;
                    this.next();
                    return;
                }
                
                if(this.skillFish.curAttackNum%2 == 0){
                    this.turnTable[this.skillFish.curAttackNum - 1].angle = this.stopAngle + (this.rotationSpeed * time - ( this.rotationA * Math.pow(time,2) )/2);
                }else{
                    this.turnTable[this.skillFish.curAttackNum - 1].angle = this.stopAngle - (this.rotationSpeed * time - ( this.rotationA * Math.pow(time,2) )/2);
                }
            }else{
                if(this.skillFish.curAttackNum%2 == 0){
                    this.turnTable[this.skillFish.curAttackNum - 1].angle = this.rotationSpeed * this.runTime;
                }else{
                    this.turnTable[this.skillFish.curAttackNum - 1].angle = -(this.rotationSpeed * this.runTime);
                }
            }

            if(!this.isClick){
                this.awaitTime -= dt;
                if(this.awaitTime <= 0){
                    this.onClick();
                }
            }
        }
    }

    clickover(){
        console.log("三次点击清除")
        if(this.clicktimer){
            this.unschedule(this.clicktimer)
            this.clicktimer = null
        }
        this.skillFish.curAttackNum = 5
        this.clicknum = 0
        this.isover = true
        // 

        let hitFishObj = {
            playerId: this.player.getPlayId(),
            // attackNum: this.skillFish.curAttackNum,
            attackNum: 5,
            id: this.skillFish.id,
            fishId: null,
            hitPlayerId:null
        }
        console.log("测试点 大转盘 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);

        SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.LUCKY_TURNTABLE,this.skillFish.id);
    }

    clicknum = 0
    clicktimer = null
    isover = false
    onClick(data?:any,customData?:number){
        // if(customData){
        //     // if(!this.player.getIsPlayerSelf()) return;
        //     console.log("测试点 大转盘 111");
        //     return;
        // }

        if(this.clicktimer){
            this.unschedule(this.clicktimer)
            this.clicktimer = null
        }

        console.log("测试点 大转盘 222");
        this.serverCurAttackNum = data?.skillFish?.curAttackNum;
        if(this.serverCurAttackNum != null){
            console.log("测试点 大转盘 333");
            if(this.skillFish.curAttackNum != this.serverCurAttackNum){
                console.log("测试点 大转盘 444");
                return;
            }
        }

        

        this.clicknum = this.clicknum + 1
        this.clicktimer = this.scheduleOnce(function(){
            this.clicknum = 0
            // this.isover = false
        }.bind(this),1)

        if(this.clicknum >= 3){
            this.clickover()

            return
        }
        
        console.log("测试点 大转盘 555");
        if(!this.isRun||this.isClick) return;    
        console.log("测试点 大转盘 666");
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_zhuanpan_dianji,true);
        if(this.player.getIsPlayerSelf()){
            console.log("测试点 大转盘 777");
            this.sendDataEvent();
        }
        console.log("测试点 大转盘 888");
        this.isClick = true;
        this.swtichTip(0);
        let posY = this.pointer.y;
        cc.tween(this.pointer)
            .to(0.1 , { y : posY - 15 })
            .to(0.1 , { y : posY })
            .start();


        
    }

    sendDataEvent(){
        if(this.isover){
            let hitFishObj = {
                playerId: this.player.getPlayId(),
                // attackNum: this.skillFish.curAttackNum,
                attackNum: 5,
                id: this.skillFish.id,
                fishId: null,
                hitPlayerId:null
            }
            console.log("测试点 大转盘 ", hitFishObj);
            SkillFishManager.getInstance().sendDataEvent(hitFishObj);
        }
        else{
            let hitFishObj = {
                playerId: this.player.getPlayId(),
                attackNum: this.skillFish.curAttackNum,
                // attackNum: 5,
                id: this.skillFish.id,
                fishId: null,
                hitPlayerId:null
            }
            console.log("测试点 大转盘 ", hitFishObj);
            SkillFishManager.getInstance().sendDataEvent(hitFishObj);
        }
        

    }
}
