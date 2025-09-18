import { ProtoId } from "../../../../Config/ProtoMsgTypefish";
import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { PLAYER_INFO_ITEM, RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import MathUtil from "../../../../Utils/MathUtils";
import GameDefine from "../../../Define/GameDefine";
import { EBatteryState, IBattery } from "../../../Define/GameInterface";
import NukeAimManeger from "../../../GamePeri/TacticalNuke/NukeAimManeger";
import { GameProxy } from "../../../GameProxy";
import { NormalFishManager } from "../../Fish/NormalFishManager";
import SkillFishManager from "../../Fish/SkillFishManager";
import Player from "../../Player/Player";
import { BatteryManager } from "../BatteryManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class NukeBombBattery extends cc.Component implements IBattery{

    @property(cc.Prefab)
    buttleLaunchPrefab:cc.Prefab

    @property(cc.Prefab)
    bulletFallPrefab:cc.Prefab
    
    @property(cc.Node)
    awaitTime:cc.Node = null;
    @property(cc.Node)
    battery:cc.Node = null;

    @property(cc.Node)
    bullet:cc.Node = null;

    @property(cc.Node)
    bulletLaunchParent:cc.Node = null;

    state:EBatteryState = EBatteryState.NONE;
    originFirePos:cc.Vec2 = null;
    player:Player = null;
    nodeTween:cc.Tween = null;
    bulletLaunchTween:cc.Tween[] = []

    private nukeBombData:any = null;
    private cdTime:number = 0;
    private awaitTimeTimer:any = null;
    private bombNum:number = 0;
    private bombWorldPos:any = null;

    onDestroy(){
        this.nodeTween?.stop()
        this.awaitTimeTimer && clearInterval(this.awaitTimeTimer);

        for (let index = 0; index < this.bulletLaunchTween.length; index++) {
            this.bulletLaunchTween[index].stop();
        }
        this.bulletLaunchTween = []
    }
    
    bindPlayer(player:Player){
        this.player = player;
        let spinebullet = this.bullet.getComponent(sp.Skeleton)
        this.setBombSkin(spinebullet)
    }

    setBombSkin(spinebullet:any){
        switch (this.player.getNukeBombId()) {
            case PLAYER_INFO_ITEM.NORMOLBOMB:
                spinebullet.setSkin("a")
                break;
            case PLAYER_INFO_ITEM.SCARCEBOMB:
                spinebullet.setSkin("b")
                break;
            case PLAYER_INFO_ITEM.EPICBOMB:
                spinebullet.setSkin("c")
                break;
            case PLAYER_INFO_ITEM.LEGENDBOMB:
                spinebullet.setSkin("d")
                break;
            default:
                break;
        }
    }

    setOriginFirePos(pos:cc.Vec2){
        this.originFirePos = pos;
    }

    /**获得炮台精灵的位置 */
    getBatteryPos(): cc.Vec3 {
        let tempWorldPos = this.node.convertToWorldSpaceAR(this.battery.position);
        let pos = this.node.parent.convertToNodeSpaceAR(tempWorldPos);
        return pos;
    }

    /**添加倒计时 */
    initBombData(data:any){
        this.nukeBombData = data

        /**自己倒计时自动发射 */
        if(this.player.getIsPlayerSelf()){
            this.cdTime = GlobalCsvData.getInstance().getBombSkillConfById(this.nukeBombData.bombId).obtainTime

            this.awaitTime.getComponent(cc.Label).string = this.cdTime.toString();
            this.awaitTimeTimer = setInterval(() => {
                this.cdTime -= 1
                if (this.cdTime < 0) {
                    this.awaitTimeTimer && clearInterval(this.awaitTimeTimer);
                    NukeAimManeger.getInstance().selfSetUp()
                }else{
                    this.awaitTime.getComponent(cc.Label).string = this.cdTime.toString();
                }
            }, 1000);
        }
    }

    /**发射 */
    setupAim(worldPos:any,num:number){
        for (let index = 0; index < this.bulletLaunchTween.length; index++) {
            this.bulletLaunchTween[index].stop();
        }
        this.bulletLaunchTween = []
        this.bulletLaunchParent.removeAllChildren()

        this.bullet.active = false
        this.state = EBatteryState.RUNNING;
        this.awaitTime.parent.active = false
        this.awaitTimeTimer && clearInterval(this.awaitTimeTimer);

        this.bombWorldPos = worldPos
        this.bombNum = num
        let pos = this.bulletLaunchParent.convertToNodeSpaceAR(this.bombWorldPos);
        let range = GlobalCsvData.getInstance().getBombSkillConfById(this.nukeBombData.bombId).range
        for (let index = 0; index < num; index++) {
            let bulletLaunch = cc.instantiate(this.buttleLaunchPrefab);
            this.scheduleOnce(()=>{
                let spinebullet = bulletLaunch.getChildByName("buttleLaunch").getComponent(sp.Skeleton)
                this.setBombSkin(spinebullet)
            })

            bulletLaunch.position = cc.v3(0,0) 
            this.bulletLaunchParent.addChild(bulletLaunch)

            let randomPos = cc.v2(0,0)
            if(index > 0){
                let theta = Math.random()*2*Math.PI
                let r = range*Math.sqrt(Math.random())
                randomPos.x = pos.x + r* Math.cos(theta)
                randomPos.y = pos.y + r* Math.sin(theta)
            }else{
                randomPos = pos
            }

            this.bulletLaunchTween.push(this.setupBomb(bulletLaunch,randomPos,index))
        }
    }

    setupBomb(bulletLaunch:cc.Node,randomPos:any,idx:number): cc.Tween{
        return cc.tween(bulletLaunch).delay(0.25 + idx*0.25).call(()=>{
                AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hedan_fashe,true);
            }).to(1.0,{y: 720 + this.bullet.getContentSize().height*2}).delay(1.25).call(async ()=>{
                let bulletFall = cc.instantiate(this.bulletFallPrefab);
                this.scheduleOnce(()=>{
                    let spinebullet = bulletFall.getChildByName("buttle").getComponent(sp.Skeleton)
                    this.setBombSkin(spinebullet)
                })

                this.bulletLaunchParent.addChild(bulletFall)
                let srcPos = cc.v3(randomPos.x,bulletLaunch.position.y)
                bulletFall.position = srcPos
                bulletFall.angle = this.getAngle(srcPos, randomPos)

                bulletLaunch.destroy()
                cc.tween(bulletFall).to(0.75,{position: randomPos}).call(()=>{
                    let posWorld = this.bulletLaunchParent.convertToWorldSpaceAR(bulletFall.position);
                    bulletFall.destroy()

                    this.shwoBomb(posWorld,()=>{
                        if(idx == this.bombNum - 1){
                            if(this.player.getIsPlayerSelf()){
                                let rangePos = NormalFishManager.getInstance().node.convertToNodeSpaceAR(posWorld);
                                let range = GlobalCsvData.getInstance().getBombSkillConfById(this.nukeBombData.bombId).range
                                let fishIdList = SkillFishManager.getInstance().getFishByRange(rangePos,range,GameDefine.HitRangeType.CIRCLE);
                                let bombObj = {
                                    state: GameDefine.BombUseState.HIT,
                                    bombId: this.nukeBombData.bombId,
                                    num: this.nukeBombData.num,
                                    fishId: fishIdList
                                } 
                                GameProxy.getInstance().sendDataEvent(ProtoId.FISH_USE_BOMB,bombObj);
                            }
                        }
                    })
                }).start()
        }).start()
    }

    shwoBomb(pos:cc.Vec3,call:Function){
        let showAnim = (spAnim:sp.Skeleton)=>{
            call();
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t2_zhadanxie_baozha,true);
            spAnim.setAnimation(0,"baozha",false);
            spAnim.setCompleteListener((trackEntry:any) => {
                spAnim.node.destroy()
            });
        }
        let bomb = new cc.Node();
        bomb.addComponent(sp.Skeleton);
        this.node.parent.addChild(bomb);
        let _pos = this.node.parent.convertToNodeSpaceAR(pos);
        bomb.setPosition(_pos);
        let spAnim = bomb.getComponent(sp.Skeleton);
        spAnim.premultipliedAlpha = false;
        let bombSpineName = RES_PATH.NUKE_BOMB_SPINE + "effect_hd_bz1"
        switch (this.player.getNukeBombId()) {
            case PLAYER_INFO_ITEM.NORMOLBOMB:
                bombSpineName = RES_PATH.NUKE_BOMB_SPINE + "effect_hd_bz1"
                break;
            case PLAYER_INFO_ITEM.SCARCEBOMB:
                bombSpineName = RES_PATH.NUKE_BOMB_SPINE + "effect_hd_bz2"
                break;
            case PLAYER_INFO_ITEM.EPICBOMB:
                bombSpineName = RES_PATH.NUKE_BOMB_SPINE + "effect_hd_bz3"
                break;
            case PLAYER_INFO_ITEM.LEGENDBOMB:
                bombSpineName = RES_PATH.NUKE_BOMB_SPINE + "effect_hd_bz4"
                break;
            default:
                break;
        }
        SkillFishManager.getInstance().loadSpine(bomb,bombSpineName).then(()=>{
            showAnim(spAnim);
        },()=>{
            // console.log("加载爆炸动画失败");
        })
    }

    getAngle(srcPos: cc.Vec3, destPos: cc.Vec3) {
        let slope = MathUtil.getSlope(srcPos, destPos); //斜率
        let degree = Math.atan(slope) * 180 / Math.PI; //角度
        degree = 90 + degree;
        return degree;
    }

    /**改变炮台到普通炮台 */
    changeBatteryToCom(){
        if (this.player.getBatteryType() == GameDefine.EBatteryType.NUKEBOMB) {
            this.player.setBatteryType(GameDefine.EBatteryType.COMMOM);
            BatteryManager.getInstance().changeBattery(this.player);
        }
    }

    resetNukeBombBattery(){
        this.awaitTimeTimer && clearInterval(this.awaitTimeTimer);
        this.state = EBatteryState.NONE;
        this.awaitTime.getComponent(cc.Label).string = 0 + "";
    }

    // ======================================================
    show(pos?:cc.Vec3):Promise<void>{
        return new Promise((resolve)=>{
            if(this.state != EBatteryState.INIT && this.state != EBatteryState.NONE){
                resolve();
                return;
            }
            this.node.active = true;
            this.bullet.active = !pos

            this.nodeTween?.stop()
            this.nodeTween = cc.tween(this.node)
                .to(0.3 , { y : this.originFirePos.y})
                . call(()=>{
                    this.state = EBatteryState.READYING;
                    this.awaitTime.parent.active = this.player.getIsPlayerSelf();
                    resolve();
                })
                .start();
        })
    }

    hide():Promise<void>{
        return new Promise((resolve)=>{
            for (let index = 0; index < this.bulletLaunchTween.length; index++) {
                this.bulletLaunchTween[index].stop();
            }
            this.bulletLaunchTween = []
            this.bulletLaunchParent.removeAllChildren()

            this.nodeTween?.stop()
            this.nodeTween = cc.tween(this.node)
                .delay(0.5)
                .to(0.3 , { y : this.player.getBatteryPosId() > 1 ? 720 + this.node.height + 10 : 0 - this.node.height - 10})
                . call(()=>{
                    this.state = EBatteryState.NONE;
                    this.node.active = false;
                    this.node.angle = 0;
                    this.resetNukeBombBattery()
                    resolve();
                })
                .start();
        })
    }

    quickShow(pos?:cc.Vec3){
        if(this.state != EBatteryState.INIT && this.state != EBatteryState.NONE){
            return;
        }
        this.node.active = true;
        this.bullet.active = !pos

        this.node.position = cc.v3(this.node.position.x,this.originFirePos.y)
        this.state = EBatteryState.READYING;
        this.awaitTime.parent.active = this.player.getIsPlayerSelf();
    }

    quickHide(){
        this.resetNukeBombBattery()
        this.node.position = cc.v3(this.node.position.x,this.player.getBatteryPosId() > 1 ? 720 + this.node.height + 10 : 0 - this.node.height - 10) 
        this.node.active = false;
        this.node.angle = 0;

        for (let index = 0; index < this.bulletLaunchTween.length; index++) {
            this.bulletLaunchTween[index].stop();
        }
        this.bulletLaunchTween = []
        this.bulletLaunchParent.removeAllChildren()
    }
}