/**
 * 修改昵称
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import { ProtoId } from "../Config/ProtoMsgType";
import { NetManager } from "../NetWork/Socket/NetManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_changeNick extends BaseComponent {

    onEnable(): void {
        this.getCom("nick_EditBox", cc.EditBox).string = window["gameData_ctr"].getPlayerInfo().nickName;//昵称
    }
    onChangeEdit(){
        var _nick = this.getCom("nick_EditBox", cc.EditBox).string;
        _nick = this.deleChat(_nick);
        this.getCom("nick_EditBox", cc.EditBox).string = _nick;
    }
    deleChat(str:string){
        var _list = [
            ",", ".", "?", "!", "`", 
            "@", "#", "$", "%", "^", 
            "&", "*", "(", ")", "，",
            "。", "？", "￥", "……", "~",
            ">", "<", "/", "_", "-", "|"
        ];
        for(let i in _list){
            let _chat = _list[i];
            let _strList = str.split(_chat);
            let _fixStr = "";
            for(let j in _strList){
                _fixStr += _strList[j];
            }
            str = _fixStr;
        }
        return str;
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "确定":
                var _newNick = this.getCom("nick_EditBox", cc.EditBox).string;
                if(window["gameData_ctr"].getPlayerInfo().nickName == _newNick){
                    //昵称未修改，不请求
                    window["AssetsUtil"].hideSecondUi("pre_changeNick");
                    return;
                }
                if(!_newNick){
                    //昵称为空，不请求
                    // window["http_ctr"].showFloatTip("昵称不能为空");
                    return;
                }
                //发送请求
                window["net_ctr"].askMsg(ProtoId.USE_MODIFY_PLAYER_ICO, {
                    nickName: _newNick,
                    icon: window["gameData_ctr"].getPlayerInfo().icon
                });
                window["AssetsUtil"].hideSecondUi("pre_changeNick");
            break;
            case "取消":
                window["AssetsUtil"].hideSecondUi("pre_changeNick");
            break;
        }
    }
}
