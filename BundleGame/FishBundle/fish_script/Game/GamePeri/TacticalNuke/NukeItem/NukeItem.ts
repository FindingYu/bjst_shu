import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import PopupManager from "../../../../Manager/PopupManager";
import PersistRootManager from "../../../../PersistNode/PersistRootManager";
import GameDefine from "../../../Define/GameDefine";
import NukeAimManeger from "../NukeAimManeger";

const {ccclass, property} = cc._decorator;

@ccclass
export default class NukeItem extends cc.Component {

    @property(cc.Integer)
    itemId: number = 0;

    @property(cc.Node)
    mask: cc.Node = null;

    @property(cc.Node)
    Smll_Bg: cc.Node = null;

    @property(cc.Label)
    Num: cc.Label = null;

    private bombNum:number = 0;
    private useCount:number = 0;

    onLoad(){
        this.bombNum = null;
        this.useCount = null;
    }

    onClick(){
        if (this.bombNum <= 0) {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_bombnumshort"))
        }else{
            if (NukeAimManeger.getInstance().checkSkillFish()) {
                PopupManager.getInstance().showTacticalNukeUI({type:GameDefine.BombOpreteType.USE,id:this.itemId,ownNum:this.bombNum})
            }
        }
    }

    updateNum(num:number){
        this.bombNum += num
        this.setNum(this.bombNum,null)
    }

    setNum(num:number,useCount:number)
    {
        this.bombNum = num
        if(useCount != null){
            this.useCount = useCount
        }
        let itemConfig = GlobalCsvData.getInstance().getItemConfById(this.itemId)
        let wayNumber = itemConfig.wayNumber.split(";")
        if(wayNumber && wayNumber[1]){
            this.mask.height = this.useCount*this.mask.width/Number(wayNumber[1]) 
        }else{
            this.mask.height = 0  
        }

        this.Num.string = num.toString()
        // @ts-ignore
        this.Num._forceUpdateRenderData();
        let width = this.Num.node.getContentSize().width + 6
        this.Smll_Bg.width = width
        this.Num.node.position = cc.v3(- width/2,0)
    }
}
