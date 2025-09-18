/**
 * 编辑头像
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";
import { NetManager } from "../NetWork/Socket/NetManager";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_editHead extends BaseComponent {

    @property(ScrollViewCtr)
    scrollCtr:ScrollViewCtr = null;

    onEnable(): void {
        cc.game.on("1005", this.resPlaIcon, this);
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img111", cc.Sprite));

        console.log("",window["gameData_ctr"].getPlayerInfo().icon)
        this.flushHeadList();
    }

    onDisable(): void {
        cc.game.on("1005", this.resPlaIcon, this);
        this.flushHeadList();
    }

    resPlaIcon(data:any){
        console.log("修改头像回调 ", data);
        window["AssetsUtil"].setSpriteFrame("head_" + data.icon, this.getCom("head_img111", cc.Sprite));
    }

    //刷新头像列表
    flushHeadList(){
        var _list = [];
        for(let i = 1; i <= 40; i++){
            _list.push(2000+i);
        }
        this.getCom("head_list", ScrollViewCtr).dataList = _list;
    }
    //刷新类型子项
    flushHeadItem(item:cc.Node, data:any, index:number){
        var _head_img = item.getChildByName("head_msk").getChildByName("head_img").getComponent(cc.Sprite);
        window["AssetsUtil"].setSpriteFrame("head_" +  data, _head_img);
        if(data == window["gameData_ctr"].getPlayerInfo().icon){
            //当前使用中的头像
            this.scheduleOnce(function(){
                item.getComponent(cc.Toggle).isChecked = true;
            }, 0.1);
            
        }
    }
    headid = 0
    //点击头像
    onClickTab(event:cc.Event){
        var _headId = this.getCom("head_list", ScrollViewCtr).getDataByUuid(event.target.uuid);
        this.headid = _headId
        // window["socket_ctr"].askEditHead(_headId);
        window["AssetsUtil"].setSpriteFrame("head_" + this.headid, this.getCom("head_img111", cc.Sprite));
        

    }
    
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideSecondUi("pre_editHead");
            break;
            case "确定":
                //发送请求
                window["net_ctr"].askMsg(1005, {
                    nickName: window["gameData_ctr"].getPlayerInfo().nickName,
                    icon: this.headid+""
                });
            break;
            case "selectHead":
                let arr= [];
                for(let i = 1;i<= 40;i++){
                    arr.push({id:2000+i});
                }
                this.scrollCtr.dataList = arr;
                cc.find("scale_node/selectHead",this.node).active = true;

            break;
        }
    }

    flushItem(item,data,index){
        window["AssetsUtil"].setSpriteFrame("head_" + data.id, cc.find("Background",item).getComponent(cc.Sprite));
    }
}
