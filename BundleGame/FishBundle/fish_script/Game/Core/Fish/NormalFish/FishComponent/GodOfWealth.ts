
import GlobalCsvData from "../../../../../Data/GlobalCsvDatafish";
import { i18nMgr } from "../../../../../i18n/i18nMgr";
import PersistRootManager from "../../../../../PersistNode/PersistRootManager";
import GameDefine from "../../../../Define/GameDefine";

const {ccclass, property} = cc._decorator;

@ccclass
export default class GodOfWealth extends cc.Component {
    /**正常时候的框 */
    @property(cc.SpriteFrame)
    bgS: cc.SpriteFrame[] = [];
    /**撒钱的时候的框 */
    @property(cc.SpriteFrame)
    skillS: cc.SpriteFrame[] = [];
    @property(cc.Label)
    ratioL:cc.Label = null;
    @property(cc.Font)
    font_63:cc.Font = null;

    fishId:number = -1;

    ratio:number = 0;

    idx:number = 0;

    init(ratio:number,fishId:number){
        this.ratio = ratio;
        this.setRatio();
        this.updateBgUI();
        this.fishId = fishId;
        this.node.scaleY = 1;
        this.node.angle = 0;

        if(this.node.parent.scaleY == -1){
            this.node.scaleY = -1;
        }
        if(this.node.parent.angle < 0){
            this.node.angle = -this.node.parent.angle;
        }
    }

    onLoad(){
        this.addListener();
    }

    onDestroy(){
        this.removeListener();
    }

    reuse(){
        this.addListener();
    }

    unuse(){
        this.removeListener();
    }

    addListener(){
        cc.game.on("6031", this.recivedMsg, this);//鱼信息变化
    }

    removeListener(){
        cc.game.off("6031", this.recivedMsg, this);//鱼信息变化
    }

    recivedMsg(cmd: number, data:any){
        if(!cc.isValid(this.node)){
            return;
        }
        if (typeof data === "number") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel(`tips_ErrorCode_${data}`));
            return;
        }

        if(data.type == 2 && data.id == this.fishId){
            this.ratio = data.value;
            this.setRatio();
            this.updateBgUI();
        }
    }

    setRatio(){
        this.ratioL.string = "x" + this.ratio;
    }

    updateBgUI(){
        let ratio = GlobalCsvData.getInstance().getFishSkillConfById(GameDefine.FISHID.GOD_OF_WEALTH).ratio;
        if(ratio.length < 5){
            return;
        }
        if(this.ratio >= Number(ratio[ratio.length - 2])){
            this.node.getComponent(cc.Sprite).spriteFrame = this.bgS[this.bgS.length - 1];
            this.idx = this.bgS.length - 1;
        }else if(this.ratio >= Number(ratio[ratio.length - 3])){
            this.node.getComponent(cc.Sprite).spriteFrame = this.bgS[this.bgS.length - 2];
            this.idx = this.bgS.length - 2;
        }else if(this.ratio >= Number(ratio[ratio.length - 4])){
            this.node.getComponent(cc.Sprite).spriteFrame = this.bgS[this.bgS.length - 3];
            this.idx = this.bgS.length - 3;
        }else if(this.ratio >= Number(ratio[ratio.length - 5])){
            this.node.getComponent(cc.Sprite).spriteFrame = this.bgS[this.bgS.length - 4];
            this.idx = this.bgS.length - 4;
        }
    }

    updateSkillUI(){
        this.node.getComponent(cc.Sprite).spriteFrame = this.skillS[this.idx];
        this.node.setContentSize(416,146);
        this.ratioL.font = this.font_63;
        this.ratioL.fontSize = 0.64;
        this.ratioL.node.setPosition(0,2);
        this.node.scaleY *= 0.7;
        this.node.scaleX *= 0.7;
        this.ratioL.fontSize = 1 - 0.7 + 0.64;
    }

    setGold(gold:string,isUpdate:boolean = true){
        this.ratioL.string = gold;
        if(isUpdate){
            // @ts-ignore
            this.ratioL._forceUpdateRenderData();
            if(this.ratioL.node.width > 155){
                this.node.width = 416 + this.ratioL.node.width - 155;
            }
        }
    }
}
