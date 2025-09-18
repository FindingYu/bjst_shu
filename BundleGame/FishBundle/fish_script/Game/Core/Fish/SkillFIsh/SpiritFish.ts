import { AUDIO_RES_PATH } from "../../../../Data/GlobalAudioDefine";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import AudioManager from "../../../../Manager/AudioManager";
import MathUtil from "../../../../Utils/MathUtils";
import { GameScene } from "../../../GameScene";
import { BatteryManager } from "../../Battery/BatteryManager";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import GameDefine from "../../../Define/GameDefine";
import SkillFishBase from "./SkillFishBase";

const {ccclass, property} = cc._decorator;

@ccclass
export default class SpiritFish extends SkillFishBase {

    /**旋涡节点 */
    cycloneNode:cc.Node = null;

    /**
     * 
     * @param data 展示精灵动画
     * @param player 
     */
    show(data:any) {
        let player = GameScene.getInstance().getPlayerByUid(data.playerId);
        let skillFishInfo = player.getFishSkillFishInfo(data.weaponType);
        if (!skillFishInfo) return

        super.show(data);
        
        let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
        let pos = new cc.Vec3(batteryPos.x,batteryPos.y);
        player.getBatteryPosId() > 1 ? pos.y -=  250 : pos.y +=  250;
        this.setCyclonePos(new cc.Vec3(pos.x,pos.y)).then((cyclone:cc.Node)=>{
            AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_xuanfengyu_xuanfeng,true);
            cc.tween(cyclone)
                .delay(0.96)
                .to(0.64 , { angle : 45 })
                .to(0.128 , { scale : 0 })
                .delay(0.1)
                .call(()=>{
                    SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.CYCLONE_FISH,data.weaponType,true)
                })
                .start();
            for (const fishInfo of Array.from(player.getFishSkillFishInfoMap().values())) {
                if(fishInfo.id == data.weaponType){
                    let fish = NormalFishManager.getInstance().getFishByOrdinal(fishInfo.id);
                    if (fish != undefined) {
                        let fishNode:cc.Node = fish.node;
                        let endPos = fishNode.parent.convertToNodeSpaceAR(cyclone.parent.convertToWorldSpaceAR(cyclone.position));

                        fishNode.zIndex = -1;
                        cc.tween(fishNode as cc.Node)
                            .to(0.96 , { position : new cc.Vec3(endPos.x,endPos.y)})
                            .by(0.64 , { angle : 45 })
                            .delay(0.1)
                            .call(()=>{
                                fish.playDeathAnimation();
                            })
                            .start();
                    } 
                }
            }
            for (let index = 0; index < data.bonusInfo.length; index++) {
                let info = data.bonusInfo[index];
                let fish = NormalFishManager.getInstance().getFishByOrdinal(info.id);
                if (fish != undefined) {
                    fish.setFishPseudoDead(true,skillFishInfo.deadTime);

                    let fishNode:cc.Node = fish.node;
                    let endPos = fishNode.parent.convertToNodeSpaceAR(cyclone.parent.convertToWorldSpaceAR(cyclone.position));
                    cc.tween(fishNode)
                        .to(0.96 , { position : new cc.Vec3( MathUtil.GetRandomNum(endPos.x - 40,endPos.x + 40) ,MathUtil.GetRandomNum(endPos.y - 40,endPos.y + 40) )})
                        .by(0.64 , { angle : 45 })
                        .delay(0.1)
                        .call(()=>{
                            fish.playDeathAnimation();
                        })
                        .start();
                }
            }
        },()=>{
            // console.log("加载旋涡动画失败");
        });
    }

    cycloneAddChild(fishNode:cc.Node,patent:cc.Node){
        fishNode.removeFromParent();
        patent.addChild(fishNode);
    }

    /**
     * 
     * @param pos 克隆漩涡
     * @returns 
     */
    setCyclonePos(pos:cc.Vec3):Promise<cc.Node>{
        return new Promise<cc.Node>((resolve, reject) => {
            this.cycloneNode = new cc.Node();
            this.cycloneNode.name = "cyclone";
            this.cycloneNode.scale = 2;
            this.cycloneNode.addComponent(sp.Skeleton);
            this.addChild(this.cycloneNode);
            this.cycloneNode.setPosition(pos);
            let spAnim = this.cycloneNode.getComponent(sp.Skeleton);
            spAnim.premultipliedAlpha = false;
            SkillFishManager.getInstance().loadSpine(this.cycloneNode,RES_PATH.VORTEX_SPINE).then(()=>{
                if(cc.isValid(this)){
                    spAnim.setAnimation(0,"animation",true);
                    resolve(this.cycloneNode)
                }
            },()=>{
                reject(null)
            })
        })
        
    }
}
