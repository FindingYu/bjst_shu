import { RES_PATH } from "../../../../Data/GlobalDefine";
import { GameScene } from "../../../GameScene";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass, property} = cc._decorator;

@ccclass
export default class LaserFish extends SkillFishBase {
    attackMap:Map<string,cc.Node> = new Map<string,cc.Node>();

    attackPool:cc.NodePool = new cc.NodePool();

    init(data:any,recovery:boolean){
        this.name = "attackNode" + data.skillFish.id;
        this.setPosition(0,0)

        if(recovery){
            return;
        }
        
        let player = GameScene.getInstance().getPlayerByUid(data.playerId)
        let fish = NormalFishManager.getInstance().getFishByOrdinal(data.skillFish.id);
        SkillFishManager.getInstance().createSKillBullet(player,RES_PATH.LASER_CRAB,data.skillFish,fish.node.getPosition());
    }

    deleteAttack(id){
        let nodePos1 = this.attackMap.get(id + "_1");
        if(nodePos1){
            if(!nodePos1.getComponent(sp.Skeleton)){
                nodePos1.removeFromParent();
                return;
            }
            this.attackPool.put(nodePos1);
            this.attackMap.delete(id + "_1");
        }
        let nodePos2 = this.attackMap.get(id + "_2");
        if(nodePos2){
            if(!nodePos2.getComponent(sp.Skeleton)){
                nodePos2.removeFromParent();
                return;
            }
            this.attackPool.put(nodePos2);
            this.attackMap.delete(id + "_2");
        }
        let nodePos3 = this.attackMap.get(id + "_3");
        if(nodePos3){
            if(!nodePos3.getComponent(sp.Skeleton)){
                nodePos3.removeFromParent();
                return;
            }
            this.attackPool.put(nodePos3);
            this.attackMap.delete(id + "_3");
        }
    }

    clear(){
        this.attackMap.clear();
        this.attackPool.clear();
    }   
}
