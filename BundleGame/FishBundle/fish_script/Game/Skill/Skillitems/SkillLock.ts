import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import PopupManager from "../../../Manager/PopupManager";
import GameData, { ILockSelelct } from "../../Core/Player/GameData";
import { GameProxy } from "../../GameProxy";
import { SkillBase } from "./SkillBase";
import SkillManager from "../../Skill/SkillManger";
const { ccclass, property } = cc._decorator;
@ccclass()
export class SkillLock extends SkillBase {
    @property(cc.Node)  //自动
    auto: cc.Node = null

    private useCount:number = 0

    onLoad() {
        super.onLoad()
        this.setAutoBuffer(false);
        this.progressComp.node.active = false;
    }
    onEnable(): void {
        // console.log("测试点 SkillLock onEnable");
        cc.game.on("finishLockSelect",this.finishLockSelect, this);
        cc.game.on("closeTheLock",this.stopProSkill, this);
    }
    onDisable(): void {
        // console.log("测试点 SkillLock onDisable");
        cc.game.off("finishLockSelect",this.finishLockSelect, this);
        cc.game.off("closeTheLock",this.stopProSkill, this);
    }
    proTouchStart() {
        if (this.autoBuffer) {
            this.setAutoBuffer(false);
        } else {
            this.touchStart = true;
        }
    }
    finishLockSelect(){
        // console.log("测试点 proTouchEnd 111 ");
        if(GameData.getLockSelectInfo().isOpen){
            // console.log("测试点 proTouchEnd 222 ");
            if(GameData.getLockSelectInfo().modelType == 1){
                // console.log("测试点 proTouchEnd 333 ");
                this.proSkill()
                // console.log("测试点 proTouchEnd 444 ");
            }else{
                // console.log("测试点 proTouchEnd 555 ");
                if(GameData.getLockSelectInfo().isFrenzy){
                    // console.log("测试点 proTouchEnd 666 ");
                    GameProxy.getInstance().sendDataEvent(ProtoId.USER_FRENZY, {playerId:this.getPlayer()?.getPlayId(),state:1});
                }
            }
        }
    }
    proTouchEnd() {
        console.log("测试点 点击锁定按钮 ");
        
        SkillManager.getInstance().isLockFish = false;
        if(this.auto.active){
            window["DD_LOG"].addWithMsg("dd_fish2","取消锁定按钮")
            this.stopProSkill();
            
        }else{
            //
            window["DD_LOG"].addWithMsg("dd_fish1","点击锁定按钮")
            window["AssetsUtil"].loadBundlePrefab("FishBundle", "LockSelectUI");
        }
    }

    async setItemNum(num: number){
        super.setItemNum(num);
        // this.payItemBg.active = true;
    }
    stopProSkill(){
        console.log("取消锁定")
        // GameData.getLockSelectInfo().isLockOpen = false;
        GameData.getLockSelectInfo().isOpen = false;
        GameData.getLockSelectInfo().shootbulletNum = 0;
        GameData.getLockSelectInfo().bigRewardNum = 0;
        GameData.getLockSelectInfo().autoPos = null;
        GameProxy.getInstance().sendDataEvent(ProtoId.USER_LOCK, {playerId:this.getPlayer()?.getPlayId(),state:0});
        GameProxy.getInstance().sendDataEvent(ProtoId.USER_FRENZY, {playerId:this.getPlayer()?.getPlayId(),state:0});
        GameProxy.getInstance().proSkill(ProtoId.USER_LOCK, { playerId: window["net_ctr"].getPlayId(), startTime: -1 });
        GameProxy.getInstance().proSkill(ProtoId.USER_FRENZY, { playerId: window["net_ctr"].getPlayId(), startTime: -1 });
        this.getPlayer()?.setOpenAutoShoot(GameData.getLockSelectInfo().isOpen && GameData.getLockSelectInfo().modelType == 2);
    }

    proSkill(){
        if (!this.getPlayer()?.limitShoot()) {
            GameProxy.getInstance().sendDataEvent(ProtoId.USER_LOCK, {playerId:this.getPlayer()?.getPlayId(),state:1});
            if(GameData.getLockSelectInfo().isFrenzy){
                GameProxy.getInstance().sendDataEvent(ProtoId.USER_FRENZY, {playerId:this.getPlayer()?.getPlayId(),state:1});
            }

        }else{
            if (this.getPlayer().getShortOfMoney()) {
                window["public_ctr"].showWaitTip("金币不足");
                console.log("金币不足")
                // window["net_ctr"].askPlayInfo();
            }
        }
    }

    setAutoBuffer(auto: boolean) {

    }

    startSkill(coolDown:number,remainTime: number) {
        super.startSkill(coolDown,remainTime)
    }

    //处理技能长按
    async proLongTouch(dt: number) {

    }

    proAutoBuffer() {

    }

    checkAutoNum(lockSelect:ILockSelelct){
        if(this.auto.active){
            if(lockSelect.isBulletNum){
                this.auto.getChildByName("text").active = false;
                this.auto.getChildByName("autoNum").active = true;
                this.auto.getChildByName("autoNum").getComponent(cc.Label).string = (lockSelect.shootbulletNum >= 0 ? lockSelect.shootbulletNum : 0) + "";
            }else{
                this.auto.getChildByName("text").active = true;
                this.auto.getChildByName("autoNum").active = false;
            }
        }
    }

    update(deltaTime: number) {
        let lockSelect = GameData.getLockSelectInfo();
        // console.log("测试点 isOpen --- 000 ", JSON.stringify(lockSelect));
        if(this.auto && lockSelect){
            if(lockSelect.isOpen){
                // console.log("测试点 isOpen --- 444 ");
                this.auto.active = true;
                // console.log("测试点 isOpen --- 666 ");
            }else{
                // console.log("测试点 isOpen --- 555 ");
                this.auto.active = false;
                // console.log("测试点 isOpen --- 777 ");
            }
        }
        // console.log("测试点 isOpen --- 111 ");
        this.checkAutoNum(lockSelect);
        if(lockSelect.isOpen){
            // console.log("测试点 isOpen 222 ");
            if(lockSelect.isBulletNum && lockSelect.shootbulletNum <= 0){
                this.stopProSkill();
            }

            if(lockSelect.isBigReward && lockSelect.bigRewardNum >= lockSelect.bigReward){
                this.stopProSkill();
            }
            
            if(this.getPlayer()?.getIsBankruptcy()){
                this.stopProSkill();
            }
        }
    }
}

