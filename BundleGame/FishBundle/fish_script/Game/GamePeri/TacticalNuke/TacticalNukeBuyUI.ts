import BasePopup from "../../../Base/BasePopup";
import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { ProtoId } from "../../../Config/ProtoMsgTypefish";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../Data/GlobalDefine";
import { i18nMgr } from "../../../i18n/i18nMgr";
import { i18nSprite } from "../../../i18n/i18nSprite";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PersistRootManager from "../../../PersistNode/PersistRootManager";
import GameDefine from "../../Define/GameDefine";
import { GameProxy } from "../../GameProxy";
import GameResManager from "../../Resource/GameResManager";
import NukeAimManeger from "./NukeAimManeger";

const {ccclass, property} = cc._decorator;

@ccclass
export default class TacticalNukeBuyUI extends BasePopup {

    /**核弹图标 */
    @property(cc.Sprite)
    icon: cc.Sprite = null;
    /**拥有个数 */
    @property(cc.Label)
    haveNum:cc.Label = null;
    /**购买or使用个数 */
    @property(cc.EditBox)
    showNum:cc.EditBox = null;
    /**用途描述 */
    @property(cc.Label)
    descTxt:cc.Label = null;

    @property(cc.Node)
    title:cc.Node = null

    private curNum:number = 0;
    private option:any = null
    private maxNum:number = 0;

    /**
     * @param type  1:使用 2:购买
     * @param id 核弹id 对应图片
     * @param ownNum 核弹数量
     */
    init(options: any){
        this.option = options
        GameResManager.getInstance().loadPropPrizeRes(this.option.id).then((itemImg:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                this.icon.spriteFrame = itemImg
            }
        },()=>{
            // console.log("[dropPrize] 展示奖励道具图片加载失败  ====>>> " + this.option.id);
        });

        this.maxNum = GlobalCsvData.getInstance().getBombSkillConfById(this.option.id).maxNum
        this.haveNum.string = i18nMgr._getLabel("tacticalnuke_dqyy").replace("%s",this.option.ownNum);
        if (this.option.type == GameDefine.BombOpreteType.USE){ //使用
            this.curNum = Math.min(this.option.ownNum,1)
            this.descTxt.string = i18nMgr._getLabel("tacticalnuke_fs");
        }
        else{
            this.descTxt.string =i18nMgr._getLabel("tacticalnuke_gm");
        }
        this.showNum.string = this.curNum.toString()

        this.title.getComponent(i18nSprite).setI18nPath(RES_PATH.GAME_SCENE_NUKEBOMBTITLE);
    }

    onClick(event:any){
        if (event.target.name == "close_Btn") {
            this.hide()
        }else if (event.target.name == "reduce") {
            if (this.curNum > 1) {
                this.curNum -= 1
            }
            this.showNum.string = this.curNum.toString()
        }else if (event.target.name == "add") {
            if (this.options.type == GameDefine.BombOpreteType.USE){ //使用
                if (this.curNum < Math.min(this.options.ownNum,this.maxNum)) {
                    this.curNum += 1
                    this.showNum.string = this.curNum.toString()
                }else{
                    PersistRootManager.getInstance().showTips(cc.js.formatStr(i18nMgr._getLabel("tips_bombplaycountlimit"), Math.min(this.options.ownNum,this.maxNum)))
                }
            }
            else{
                this.curNum += 1
                this.showNum.string = this.curNum.toString()
            }
        }else if (event.target.name == "buy") {
            if (this.options.type == GameDefine.BombOpreteType.USE){ //使用
                if (this.curNum > this.option.ownNum) {
                    PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_bombinputmax"))
                    this.curNum =  this.option.ownNum
                    this.showNum.string = this.curNum.toString()
                }else{
                    // EventDispatcher.notify(GAME_MSG_TYPE.EVENT_CLICK_START, {});
                    this.hide()

                    if (NukeAimManeger.getInstance().checkSkillFish()) {
                        let bombObj = {
                            state: GameDefine.BombUseState.LAUNCH,
                            bombId: this.option.id,
                            num: this.curNum
                        } 
                        GameProxy.getInstance().sendDataEvent(ProtoId.FISH_USE_BOMB,bombObj);
                    }
                }
            }
            else{
                if (this.curNum <= 0) {
                    PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_bombinputwrong"))
                }else{

                }
            }
        }
    }

    /**输入框内容发生变化 */
    onTextChanged(){
        if (Number(this.showNum.string) <= Math.min(this.options.ownNum,this.maxNum)) {
            this.curNum = Number(this.showNum.string)
            this.showNum.string = this.curNum.toString()
        }else{
            if(Number(this.showNum.string) > this.options.ownNum){
                PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_bombnumshort"))
            }else{
                PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_bombinputmax"))
            }
            
            this.curNum = Math.min(this.options.ownNum,this.maxNum)
            this.showNum.string = this.curNum.toString()
        }
    }
}
