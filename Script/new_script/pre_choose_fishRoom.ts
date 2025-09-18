/**
 * 捕鱼房间选择界面
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_choose_fishRoom extends BaseComponent {

    onEnable(): void {
        cc.game.on("flushHallMoney", this.updateGoldCoin, this),
        cc.game.on("flushHallMoney1", this.updateGoldCoin, this),
        
        this.flushView();
        if(window["net_ctr"].isapp){
            return
        }
        this.flushPlayMsg();
    }
    onDisable(): void {
        cc.game.off("flushHallMoney", this.updateGoldCoin, this)
        cc.game.off("flushHallMoney1", this.updateGoldCoin, this)
        cc.game.emit("backhall")
    }

    updateGoldCoin(): void {
        if(!window["net_ctr"].getPlayerInfo()){
            return
        }
        console.log("捕鱼大厅页面刷新金币"+window["gameData_ctr"].getPlayerInfo().gold)
        this.setString("goldNum", window["Util"].numToRmb(window["gameData_ctr"].getPlayerInfo().gold));
    }

    flushPlayMsg(){
        if(!window["net_ctr"].getPlayerInfo()){
            return
        }
        this.setString("goldNum", window["Util"].numToRmb(window["gameData_ctr"].getPlayerInfo().gold));
        this.setString("nick_lb", window["gameData_ctr"].getPlayerInfo().nickName);//昵称
        this.setString("id_lb", window["gameData_ctr"].getPlayerInfo().showId+"");//id
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img", cc.Sprite));
    }
    flushView(){
        
        window["config_ctr"].loadJson("FishRoomConf", function(msgList:any){
            var _list = [];
            for(let i in msgList){
                let _msg = msgList[i];
                _msg["itemType"] = "RedItem";
                _list.push(_msg);
            }
            console.log("加载房间列表 ", _list);
            this.getCom("scrollView", ScrollViewCtr).dataList = _list;
        }.bind(this));
        
    }
    flushRoomItem(item:cc.Node, data:any, index:number){
        if(window["net_ctr"].isapp){
            window["AssetsUtil"].setSpriteFrame("fish_icon_" + (index + 1), item.getChildByName("room_img").getComponent(cc.Sprite));
        }else{
            window["AssetsUtil"].setSpriteFrame("fish_room_" + (index + 1), item.getChildByName("room_img").getComponent(cc.Sprite));
        }
        
        //
        item.getChildByName("type_img").y = -83-10*index;
        var _lange = window["Util"].getDate("curLanguage");
        if(!_lange){
            _lange = window["net_ctr"].language
        }
        window["AssetsUtil"].setSpriteFrame({"中文":"ch_", "英语":"en_", "越南语":"tai_"}[_lange] + "fish_room_" + (index+1), item.getChildByName("type_img").getComponent(cc.Sprite));
        var _cannon = data.cannon.split(";");
        item.getChildByName("per_lb").getComponent(cc.Label).string = _cannon[0] + "~" + _cannon[_cannon.length-1];
        item.getChildByName("per_lb").y = -153-8*index;

        item.getChildByName("type_img").active = false
        // item.getChildByName("per_lb").active = false
    }
    loadGameScene(){
        //加载捕鱼
        window["adjust_ctr"].sendEvent("ir6ywn");//加载捕鱼
        console.log("加载捕鱼 33333333");
        window["AssetsUtil"].loadBundlePrefab("FishBundle", "pre_fish_main", function(){
            console.log("加载预制体完成");
        }.bind(this));
    }
    initConfig(callFunc:Function = null){
        var _list = ["FishLineRouteConf", "FishRoomConf", "FishSettingConf", "FishBatteryConf", "FishWingConf", "FishSkillConf", "FishMapConf", "SkillConf"];
        var _index = 0;
        var _loadFunc = function(){
            var _url = _list[_index];
            _index++;
            if(_url){
                window["config_ctr"].loadJson(_url, function(){
                    _loadFunc();
                }.bind(this));
            }else{
                if(callFunc){
                    callFunc();
                }
            }
        };
        _loadFunc();
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                
                window["AssetsUtil"].hideSecondUi("pre_choose_fishRoom");
                
                cc.game.emit("backhall")
            break;
            case "开始":
                var _data = this.getCom("scrollView", ScrollViewCtr).getDataByUuid(event.target.uuid);
                    console.log("点击游戏 ", _data);
                    window["net_ctr"].setRoomType(_data.id);
                    this.loadGameScene();
                    cc.game.emit("enterroom")
                
                // HallManager.getInstance().requestEnterRoom(_data.id);
            break;
            case "商城":
                window["AssetsUtil"].showSecondUi("pre_shopMain");
            break;
        }
    }
}
