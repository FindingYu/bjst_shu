import { SCENE_NAME } from "../../Base/BaseScene";
import GlobalCsvData from "../../Data/GlobalCsvDatafish";
import { BUNDLE_GAME } from "../../Data/GlobalDefine";
import { i18nMgr } from "../../i18n/i18nMgr";
import PersistRootManager from "../../PersistNode/PersistRootManager";
import { NormalFishManager } from "../Core/Fish/NormalFishManager";
import GameData from "../Core/Player/GameData";
import { GameProxy } from "../GameProxy";


const {ccclass, property} = cc._decorator;

const PropList = [
                    // {id:200001,name:"鱼币"},{id:200002,name:"钻石"},{id:200003,name:"点券"},{id:201001,name:"锁定"},
                    // {id:201002,name:"冰冻"},{id:201003,name:"召唤"},{id:201004,name:"光棱"},{id:201005,name:"普通核弹"},
                    // {id:201006,name:"稀有弹头"},{id:201007,name:"史诗弹头"},{id:201008,name:"传说弹头"},{id:202001,name:"新手炮台"},
                    // {id:207031,name:"铜球"},{id:207032,name:"银球"},{id:207033,name:"金球"},
                    // {id:202101,name:"地狱烈火"},{id:202102,name:"前线战士"},{id:202103,name:"黑色天鹅"},{id:202104,name:"太空堡垒"},
                    // {id:202101,name:"地狱烈火"},{id:202102,name:"前线战士"},{id:202103,name:"黑色天鹅"},{id:202104,name:"太空堡垒"},
                ]

@ccclass
export default class GameGm extends cc.Component {
    /**切地图 */
    @property(cc.EditBox)
    map_EditBox:cc.EditBox = null;
    /**召唤指定鱼 */
    @property(cc.EditBox)
    call_TEditBox:cc.EditBox = null;
    /**召唤鱼 id*/
    @property(cc.EditBox)
    call_EditBox:cc.EditBox = null;
    /**召唤鱼 pathid*/
    @property(cc.EditBox)
    call_PEditBox:cc.EditBox = null;
    /**缩放鱼id */
    @property(cc.EditBox)
    scaleId_EditBox:cc.EditBox = null;
    /**缩放大小 */
    @property(cc.EditBox)
    scale_EditBox:cc.EditBox = null;
    /**击杀概率 */
    @property(cc.EditBox)
    kill_EditBox:cc.EditBox = null;
    /**物品id */
    @property(cc.EditBox)
    prop_EditBox:cc.EditBox = null;
    /**物品数量 */
    @property(cc.EditBox)
    propNum_EditBox:cc.EditBox = null;
    /**物品名字 */
    @property(cc.Node)
    prop_Label:cc.Node = null;

    /**物品列表 */
    @property(cc.Node)
    prop_Content:cc.Node = null;

    init(){
        GlobalCsvData.getInstance().itemConf.forEach((value,key)=>{
            PropList.push({id:value.id,name:value.name});
        })
        for (let index = 0; index < PropList.length; index++) {
            const element = PropList[index];
            let name_l = cc.instantiate(this.prop_Label);
            name_l.active = true;
            name_l.on("click",()=>{
                this.prop_EditBox.string = element.id + "";
            })
            name_l.getComponent(cc.Label).string = element.id + element.name;
            this.prop_Content.addChild(name_l)
        }
        this.prop_Content.height = PropList.length * 40;
    }

    onMapClick(){
        this.sendData({type:1,param:this.map_EditBox.string});
    }

    onCall_TClick(){
        if (this.call_TEditBox.string == "") {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_callfishclear"))
            GameData.setGmSummonFishId(this.call_TEditBox.string)
        }
        else{
            this.node.active = false
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_callfishsetsuc"))
            GameData.setGmSummonFishId(this.call_TEditBox.string)
        }
    }

    onCallClick(){
        if (!GlobalCsvData.getInstance().getFishInfoById(Number(this.call_EditBox.string))) {
            PersistRootManager.getInstance().showTips(i18nMgr._getLabel("tips_callfishinputwrong"))
        }else{
            this.sendData({type:3,param:this.call_EditBox.string + ";" + this.call_PEditBox.string });
        }
    }

    onKillClick(){
        this.sendData({type:4,param:this.kill_EditBox.string});
    }
    
    onPropClick(){
        this.sendData({type:21,param:this.prop_EditBox.string + ";" + this.propNum_EditBox.string });
    }

    onScaleClick(){
        if(this.scaleId_EditBox.string != "" && this.scale_EditBox.string != "" && Number(this.scale_EditBox.string)){
            NormalFishManager.getInstance().setGMScale(Number(this.scaleId_EditBox.string),Number(this.scale_EditBox.string))
        }
    }


    //此类发送数据接口
    private sendData(data:any) {
        let cmd = 1011;//GM工具
        window["net_ctr"].askMsg(cmd, data);
    }

    reviceData(cmd: number, data: any){

    }

    /**鱼预览 */
    async onFishViewClick(){
        GameProxy.getInstance().quitGameRoom(BUNDLE_GAME,SCENE_NAME.GAME_VIEW_SCENE)
    }
}
