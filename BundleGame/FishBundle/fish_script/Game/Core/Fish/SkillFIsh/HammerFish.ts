import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import GameDefine from "../../../Define/GameDefine";
import { GameScene } from "../../../GameScene";
import { MapManager } from "../../../Map/MapManager";
import ShakeAction from "../../../Map/ShakeAction";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass} = cc._decorator;

@ccclass
export default class HammerFish extends SkillFishBase {
    /**爆炸闪电 */
    private bombSpine: cc.Node = null
    private attackNum:cc.Node = null; //攻击次数
    private attackNum_1:cc.Node = null; //攻击次数

    private curAttackNum:number = 0  /**当前播放次数 */
    private totalAttackNum:number = 0  /**当前播放次数 */
    private regionArray:cc.Vec3[] = [] /**攻击区域列表 x,y;x,y */
    private skillFishInfo:any = null

    private bombSpineTween:cc.Tween = null;
    private attackNumTween:cc.Tween = null;
    private attackNum_1Tween:cc.Tween = null;
    
    /**清理 */
    clear(){
        this.bombSpineTween?.stop()
        this.attackNumTween?.stop()
        this.attackNum_1Tween?.stop()
    }

    /**这是连环数据 */
    init(data :any,recovery:boolean = false){
        this.skillFishInfo = data

        let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFishInfo.skillFish.id);
        this.position = fish.node.position
        this.totalAttackNum = this.skillFishInfo.skillFish.totalAttackNum
        this.regionArray = []
        if (this.skillFishInfo.skillFish.regionArray != "") {
            let regionArrays = this.skillFishInfo.skillFish.regionArray.split(";");
            for (let i = 0; i < regionArrays.length; i++) {
                let point = regionArrays[i].split(",");

                let pos = cc.v3(parseFloat(point[0]) + cc.view.getDesignResolutionSize().width/2, 
                    parseFloat(point[1]) + cc.view.getDesignResolutionSize().height/2);
                this.regionArray.push(this.convertToNodeSpaceAR(pos));
            }
        }

        if (recovery) { //第一节点动画时长1.5 第二阶段动画时长1.03 总共2.53
            let deliver = Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFishInfo.skillFish.deadTime;
            let attackNum = Math.max(Math.floor(deliver/(1000*2.53)),0) ;
            if (attackNum > this.totalAttackNum - 1) {
                this.curAttackNum = this.totalAttackNum;
                this.sendDataEvent(GameScene.getInstance().getPlayerByUid(this.skillFishInfo.playerId),[],[]);
                SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.HAMMER_FISH,this.skillFishInfo.skillFish.id);
            }else{
                this.curAttackNum =  attackNum;
                this.showHammerAni();
            }
        }else{
            this.curAttackNum = this.skillFishInfo.skillFish.curAttackNum;
            this.showHammerAni();
        }
    }

    /**炸弹蟹击杀鱼 */
    bombKillFish(pos:any,idx:any){
        let skillFishInfo = GlobalCsvData.getInstance().getFishSkillConfById(this.skillFishInfo.skillFish.fishId);
        let player = GameScene.getInstance().getPlayerByUid(this.skillFishInfo.playerId);
        let range = skillFishInfo.rangeParameter[idx].match(/\[(\S*)\]/)[1]; //[-1,300];[-1,500]2;2
        let rangeType = skillFishInfo.rangeType[idx];

        let fishIdList = null;
        let playerIdL = [];
        if(GameData.getIsBigFight()){
            playerIdL = BigFightMgr.getInstance().checkIntersection(player,GameDefine.HitRangeType.CIRCLE,pos,Number(range));
        }

        if(player.getIsPlayerSelf() || (player.getAsRobot() && AIPlayerManager.getInstance().controlPower)){
            fishIdList = SkillFishManager.getInstance().getFishByRange(pos,range,rangeType);
        }else{
            playerIdL = [];
        }

        this.sendDataEvent(player,fishIdList,playerIdL);
    }


    sendDataEvent(player:Player,fishIdList:number[],playerIdL:number[]){
        let hitFishObj = {
            playerId: player.getPlayId(),
            attackNum: this.curAttackNum,
            id: this.skillFishInfo.skillFish.id,
            fishId: fishIdList,
            hitPlayerId:playerIdL
        }
        // console.log("测试点 炸弹蟹击杀鱼 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }
    
    showHammerAni(){
        if (this.regionArray[this.curAttackNum]) {
            EventDispatcher.notify(GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE, {playerId:this.skillFishInfo.playerId});
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chuizi_xuanzhuan,true);
            let pos = this.regionArray[this.curAttackNum]
            if (!this.bombSpine) {
                this.bombSpine = new cc.Node();
                this.bombSpine.addComponent(sp.Skeleton);
                this.addChild(this.bombSpine);
                this.bombSpine.position = cc.v3(0,0)

                let spAnim = this.bombSpine.getComponent(sp.Skeleton);
                spAnim.premultipliedAlpha = false;
                
                SkillFishManager.getInstance().loadSpine(this.bombSpine,RES_PATH.HAMMER_BOMB_SPINE).then(()=>{
                    this.showMove(pos)
                },()=>{
                    // console.log("加载爆炸动画失败")
                })
            }else{
                this.showMove(pos)
            }
        }else{
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.HAMMER_FISH,this.skillFishInfo.skillFish.id);
        }
    }

    /**
    * 移动
    */
    showMove(pos:any){
        let spAnim = this.bombSpine.getComponent(sp.Skeleton);
        // @ts-ignore
        let animations = spAnim.attachUtil._skeleton.data.animations
        let durtion = animations[0].duration;

        this.bombSpineTween?.stop()
        this.bombSpineTween = cc.tween(this.bombSpine).to(durtion, { position:pos}).start();
        spAnim.setAnimation(0,animations[0].name,false);
        spAnim.setCompleteListener((trackEntry:any) => {
            MapManager.getInstance().node.getComponent(ShakeAction).startShake3()
            this.curAttackNum += 1;
            this.bombKillFish(this.convertToWorldSpaceAR(pos),0)
            this.showAttackNum(pos)
            this.showBomb(pos)
        });
    }

    /**爆炸 */
    showBomb(pos:any){
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_chuizi_zadi,true);
        let spAnim = this.bombSpine.getComponent(sp.Skeleton);
        // @ts-ignore
        let animations = spAnim.attachUtil._skeleton.data.animations

        spAnim.setAnimation(0,animations[1].name,false);
        spAnim.setCompleteListener((trackEntry:any) => {
            this.showHammerAni()
        });
    }

    /**显示攻击次数 */
    showAttackNum(pos:any){
        let anima = ()=>{
            this.attackNum.scale = 6;
            this.attackNum.opacity = 0;
            this.attackNum_1.scale = 0;
            this.attackNum_1.opacity = 0;
            this.attackNumTween?.stop()
            this.attackNumTween = cc.tween(this.attackNum)
              .call(()=>{
                this.attackNum.opacity = 255;
                this.attackNum_1.opacity = 255;
              })
              .to( 0.2 , { scale : 1.5 } )
              .call(()=>{
                    this.attackNum_1Tween?.stop()
                        this.attackNum_1Tween = cc.tween(this.attackNum_1)
                          .parallel(
                              cc.tween().to( 0.2 , { scale : 6 } ),cc.tween().to( 0.2 , { opacity : 0 } )
                          )
                          .start();
              })
              .delay(0.8)
              .to( 0.1 , { opacity : 0 } )
              .start();
        }

        if(this.attackNum){
            this.attackNum.getComponent(cc.Label).string = "x" + this.curAttackNum;
            this.attackNum_1.getComponent(cc.Label).string = "x" + this.curAttackNum;
            this.attackNum.setPosition(cc.v2(pos.x,pos.y + 180));
            this.attackNum_1.setPosition(cc.v2(pos.x,pos.y + 180));
            anima();
        }else{
            window["AssetsUtil"].loadBundleFont("FishBundle", RES_PATH.FONT_FORTUNECAT, function(asset: cc.Font){
                if (cc.isValid(this)) {
                    this.attackNum = new cc.Node();
                    this.addChild(this.attackNum);
                    this.attackNum.setPosition(cc.v2(pos.x,pos.y + 180));
                    this.attackNum.addComponent(cc.Label);
                    let label = this.attackNum.getComponent(cc.Label);
                    label.lineHeight = 100;
                    label.spacingX = - 20;
                    label.horizontalAlign = cc.Label.HorizontalAlign.CENTER;
                    label.verticalAlign = cc.Label.VerticalAlign.TOP;
                    label.fontSize = 1;
                    label.font = asset;
                    this.attackNum.getComponent(cc.Label).string = "x" + this.curAttackNum;

                    this.attackNum_1 = cc.instantiate(this.attackNum);
                    this.attackNum_1.setPosition(cc.v2(pos.x,pos.y + 180));
                    this.addChild(this.attackNum_1);
                    anima();
                }
            }.bind(this));
        }
    }
}