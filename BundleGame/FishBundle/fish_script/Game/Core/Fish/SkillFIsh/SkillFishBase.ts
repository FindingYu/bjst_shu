import { IFishDeadNotice } from "../../../Define/GameInterface";
import BigFightMgr from "../../BigFight/BigFightMgr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class SkillFishBase extends cc.Node {
    init(data:any,recovery:boolean){

    }

    show(data:IFishDeadNotice){
        // BigFightMgr.getInstance().showBatteryAttack(data);
    }

    clear(){

    }
}
