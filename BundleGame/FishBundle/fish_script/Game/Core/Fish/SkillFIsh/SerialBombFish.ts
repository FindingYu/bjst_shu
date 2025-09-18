import { GAME_MSG_TYPE } from "../../../../Config/MessageType";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME, RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import { BundleMgr } from "../../../../Manager/BundleManager";
import EventDispatcher from "../../../../Manager/EventDispatcher";
import GameDefine from "../../../Define/GameDefine";
import { GameScene } from "../../../GameScene";
import BigFightMgr from "../../BigFight/BigFightMgr";
import AIPlayerManager from "../../Player/AIPlayerManager";
import GameData from "../../Player/GameData";
import Player from "../../Player/Player";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass} = cc._decorator;

@ccclass
export default class SerialBombFish extends SkillFishBase {

    /**上浮炸弹 */
    private bombSpineUp: cc.Node = null

    /**下降爆炸炸弹 */
    private bombSpineDown: cc.Node = null
   
    private curAttackNum:number = 0  /**当前播放次数 */
    private totalAttackNum:number = 0  /**当前播放次数 */
    private regionArray:cc.Vec3[] = [] /**攻击区域列表 x,y;x,y */
    private skillFishInfo:any = null
    private serialNumBombNode: cc.Node = null; //炮弹数字
    private serialNumFishNode: cc.Node = null; //鱼数字

    private bombSpineUpTween:cc.Tween = null;
    private serialNumBombNodeTween:cc.Tween = null;
    private serialNumFishNodeTween:cc.Tween = null;

    /**清理 */
    clear(){
        this.bombSpineUpTween?.stop()
        this.serialNumBombNodeTween?.stop()
        this.serialNumFishNodeTween?.stop()
    }

    /**这是连环数据 */
    init(data :any,recovery:boolean = false){
        this.skillFishInfo = data

        let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFishInfo.skillFish.id);
        this.position = fish.node.position;
        this.totalAttackNum = this.skillFishInfo.skillFish.totalAttackNum;

        this.regionArray = [];
        if (this.skillFishInfo.skillFish.regionArray != "") {
            let regionArrays = this.skillFishInfo.skillFish.regionArray.split(";");
            for (let i = 0; i < regionArrays.length - 1; i++) {
                let point = regionArrays[i].split(",");

                let pos = cc.v3(parseFloat(point[0]) + cc.view.getDesignResolutionSize().width/2, 
                    parseFloat(point[1]) + cc.view.getDesignResolutionSize().height/2)
                this.regionArray.push(this.convertToNodeSpaceAR(pos))
            }
        }

        if (recovery) { //第一节点动画时长2.544 第二阶段动画时长1.13 总共3.674
            let deliver = Number(new Date().getTime()) + Number(NormalFishManager.getInstance().getSystemOffsetMs()) - this.skillFishInfo.skillFish.deadTime;
            let attackNum = Math.max(Math.floor(deliver/(1000*3.674)),0) 
            if (attackNum > this.totalAttackNum - 1) {
                SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.SERIAL_BOMB,this.skillFishInfo.skillFish.id);
                let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFishInfo.skillFish.id);
                fish.notifyFishDeadEvent();
                this.curAttackNum = this.totalAttackNum;
                this.sendDataEvent(GameScene.getInstance().getPlayerByUid(this.skillFishInfo.playerId),[],[]);
            }else{
                this.curAttackNum =  attackNum;
                this.showUpBomb();
            }
        }else{
            this.curAttackNum = this.skillFishInfo.skillFish.curAttackNum;
            this.showUpBomb();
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
        // console.log("测试点 炸弹蟹击杀鱼 11111");
        if(player.getIsPlayerSelf() || (player.getAsRobot() && AIPlayerManager.getInstance().controlPower)){
            // console.log("测试点 炸弹蟹击杀鱼 22222");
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
        // console.log("测试点 炸弹蟹 ", hitFishObj);
        SkillFishManager.getInstance().sendDataEvent(hitFishObj);
    }

    showUpBomb(){
        if (this.regionArray[this.curAttackNum]) {
            let pos = this.regionArray[this.curAttackNum]
            if (!this.bombSpineUp) {
                this.bombSpineUp = new cc.Node();
                this.bombSpineUp.addComponent(sp.Skeleton);
                this.addChild(this.bombSpineUp);
                this.bombSpineUp.zIndex = 1;
                this.bombSpineUp.active = false;
                let spAnim = this.bombSpineUp.getComponent(sp.Skeleton);
                spAnim.premultipliedAlpha = false;
    
                SkillFishManager.getInstance().loadSpine(this.bombSpineUp,RES_PATH.SERIAL_BOMB_SPINE).then(()=>{
                    this.showMoveUpBomb(pos);
                },()=>{
                    // console.log("加载爆炸动画失败");
                })
            }else{
                this.showMoveUpBomb(pos);
            }
        }else{
            this.addFihsSerialNum(()=>{
                this.serialNumBombNodeTween?.stop()
                this.serialNumBombNodeTween = cc.tween(this.serialNumFishNode).delay(1.0).to(0.192,{scale: 2}).to(0.32,{opacity: 0}).delay(1.0).call(()=>{
                    SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.SERIAL_BOMB,this.skillFishInfo.skillFish.id);
                }).start()

                this.curAttackNum = this.totalAttackNum

                let fish = NormalFishManager.getInstance().getFishByOrdinal(this.skillFishInfo.skillFish.id);
                let player = GameScene.getInstance().getPlayerByUid(this.skillFishInfo.playerId);
                fish.setFishOwner(player);
                fish.setFishIsGetByPlayer(true);
                fish.playDeathAnimation(fish.node.position);
                SkillFishManager.getInstance().showCommonBomb(this.position,()=>{
                    this.bombKillFish(this.position,1)
                },true);
            })
        }      
    }

    /**
     * 移动爆炸
     */
    showMoveUpBomb(pos:any){
        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_SKILLFISH_TYPE, {playerId:this.skillFishInfo.playerId});
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_lianhuanzhadanxie_feixing,true);
        let spAnim = this.bombSpineUp.getComponent(sp.Skeleton);
        let spineData: any = spAnim.skeletonData;
        let durtion = spineData._skeletonCache.animations[0].duration;

        this.addFihsSerialNum(()=>{
            this.bombSpineUp.active = true
            this.bombSpineUp.position = cc.v3(0,0)

            this.bombSpineUpTween?.stop()
            this.bombSpineUpTween = cc.tween(this.bombSpineUp).to(durtion, { position:pos}).start();
            spAnim.setAnimation(0,"animation",false);
            spAnim.setCompleteListener((trackEntry:any) => {
                this.bombSpineUp.active = false
                this.showDownBomb()
            });
        })
    }

    showDownBomb(){
        let pos = this.regionArray[this.curAttackNum]
        if (!this.bombSpineDown) {
            this.bombSpineDown = new cc.Node();
            this.bombSpineDown.addComponent(sp.Skeleton);
            this.addChild(this.bombSpineDown);
            this.bombSpineDown.zIndex = 1
            let spAnim = this.bombSpineDown.getComponent(sp.Skeleton);
            spAnim.premultipliedAlpha = false;

            this.bombSpineDown.position = pos
            SkillFishManager.getInstance().loadSpine(this.bombSpineDown,RES_PATH.BOMB_CRAB_SPINE).then(()=>{
                this.showMoveDownBomb(pos)
            },()=>{
                // console.log("加载爆炸动画失败")
            })
        }else{
            this.showMoveDownBomb(pos)
        }
    }

    /**
     * 
     * @param pos 移动爆炸
     */
    showMoveDownBomb(pos:any){
        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_zhadanxie_baozha,true);
        this.bombSpineDown.active = true
        this.bombSpineDown.position = pos

        let spAnim = this.bombSpineDown.getComponent(sp.Skeleton);
        spAnim.setAnimation(0,"baozha",false);
        this.addBombSerialNum(pos)
        this.bombKillFish(this.convertToWorldSpaceAR(pos),0)
        spAnim.setCompleteListener((trackEntry:any) => {
            this.bombSpineDown.active = false
            this.showUpBomb()
        })
    }

    /**
     * 添加炮调数字
     * @param pos 
     */
    addBombSerialNum(pos:any){
        this.curAttackNum += 1
        if (!this.serialNumBombNode) {
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.SERIAL_BOMB_FONT, function(prefab: cc.Prefab){
                if(!cc.isValid(this)){
                    return;
                }
                this.serialNumBombNode = cc.instantiate(prefab)
                this.addChild(this.serialNumBombNode)
                this.serialNumBombNode.zIndex = 0

                this.serialNumBombNode.opacity = 255
                this.serialNumBombNode.scale = 1.0
                this.serialNumBombNode.getChildByName("num").getComponent(cc.Label).string = this.curAttackNum.toString()

                this.serialNumBombNodeTween?.stop()
                this.serialNumBombNodeTween = cc.tween(this.serialNumBombNode).to(0.192,{scale: 2}).to(0.32,{opacity: 0}).start()
                this.serialNumBombNode.position = pos
            }.bind(this));
        }else{
            this.serialNumBombNode.opacity = 255
            this.serialNumBombNode.scale = 1.0
            this.serialNumBombNode.getChildByName("num").getComponent(cc.Label).string = this.curAttackNum.toString()

            this.serialNumBombNodeTween?.stop()
            this.serialNumBombNodeTween = cc.tween(this.serialNumBombNode).to(0.192,{scale: 2}).to(0.32,{opacity: 0}).start()
            this.serialNumBombNode.position = pos
        }
    }

    /**
     * 
     * @param pos 添加鱼数字
     */
    addFihsSerialNum(callback :Function){
        if (!this.serialNumFishNode) {
            window["AssetsUtil"].preLoadBundlePrefab("FishBundle", RES_PATH.SERIAL_BOMB_FONT, function(prefab: cc.Prefab){
                if(!cc.isValid(this)){
                    return;
                }
                this.serialNumFishNode = cc.instantiate(prefab)
                this.addChild(this.serialNumFishNode)
                this.serialNumFishNode.zIndex = 0

                this.serialNumFishNode.scale = 1.0
                this.serialNumFishNode.getChildByName("num").getComponent(cc.Label).string = (this.curAttackNum + 1).toString()
                
                this.serialNumFishNodeTween?.stop()
                this.serialNumFishNodeTween = cc.tween(this.serialNumFishNode).to(0.16,{scale: 1.5}).delay(0.064).to(0.32,{scale: 1.0}).call(()=>{
                    if (callback) {
                        callback()
                    }
                }).start()
            }.bind(this));
        }else{
            this.serialNumFishNode.scale = 1.0
            this.serialNumFishNode.getChildByName("num").getComponent(cc.Label).string = (this.curAttackNum + 1).toString()

            this.serialNumFishNodeTween?.stop()
            this.serialNumFishNodeTween = cc.tween(this.serialNumFishNode).to(0.16,{scale: 1.5}).delay(0.064).to(0.32,{scale: 1.0}).call(()=>{
                if (callback) {
                    callback()
                }
            }).start()
        }
    }
}