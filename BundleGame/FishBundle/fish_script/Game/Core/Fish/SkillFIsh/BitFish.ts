import { RES_PATH } from "../../../../Data/GlobalDefine";
import GameDefine from "../../../Define/GameDefine";
import { GameScene } from "../../../GameScene";
import { NormalFishManager } from "../NormalFishManager";
import SkillFishManager from "../SkillFishManager";
import SkillFishBase from "./SkillFishBase";

const {ccclass, property} = cc._decorator;

@ccclass
export default class BitFish extends SkillFishBase {

    init(data:any,recovery:boolean){
        if(recovery){
            SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.BIT_FISH,data.skillFish.id);
            return;
        }
        let player = GameScene.getInstance().getPlayerByUid(data.playerId)
        let fish = NormalFishManager.getInstance().getFishByOrdinal(data.skillFish.id);
        SkillFishManager.getInstance().createSKillBullet(player,RES_PATH.BIT_CRAB,data.skillFish,fish.node.getPosition());
        SkillFishManager.getInstance().delSkillFish(GameDefine.SKILLFISHTYPE.BIT_FISH,data.skillFish.id);
    }
}
