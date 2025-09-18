/**
 * 设置
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";

import TabViewCtr from "../../common/ui_extend/tabView/TabViewCtr";
import { NetManager } from '../NetWork/Socket/NetManager';

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_set extends BaseComponent {

    onEnable(): void {
        this.setString("ver_lb","Version: " + window["net_ctr"].version)
        // //音乐
        this.getNode("music_to").getComponent(cc.Toggle).isChecked = window["public_ctr"].allowPlayMusicBg()
        this.getNode("sound_to").getComponent(cc.Toggle).isChecked = window["public_ctr"].allowPlaySound()
        // this.getCom("yy_scr", ScrollViewCtr).dataList = window["config_ctr"].getLanguageTypeList();
        // this.flushCurLanguage();
    }
    onClickTab(event:cc.Event, data:string){
        console.log("onClickTab ");
        window["Util"].saveDate("playMusic", JSON.stringify({
            playFlag: this.getNode("music_to").getComponent(cc.Toggle).isChecked
        }));
        if(this.getNode("music_to").getComponent(cc.Toggle).isChecked){
            console.log("开启音乐");
            if(!cc.audioEngine.isMusicPlaying()){
                window["AssetsUtil"].playMusicBg("hall_bg");
            }
            window["DD_LOG"].addWithMsg("dd_set1","开启音乐")
        }else{
            console.log("关闭音乐");
            window["DD_LOG"].addWithMsg("dd_set2","关闭音乐")
            window["AssetsUtil"].stopMusicBg("hall_bg");
        }
    }
    onClickSound(event:cc.Event, data:string){
        console.log("onClickTab ");
        window["Util"].saveDate("playSound", JSON.stringify({
            playFlag: this.getNode("sound_to").getComponent(cc.Toggle).isChecked
        }));
    }
    flushCurLanguage(){
        switch(window["config_ctr"].curLanguage){
            case "中文":
                this.setString("cur_yy_lb", window["config_ctr"].getLanguageMsg("中文"));
            break;
            case "英语":
                this.setString("cur_yy_lb", window["config_ctr"].getLanguageMsg("英语"));
            break;
            case "越南语":
                this.setString("cur_yy_lb", window["config_ctr"].getLanguageMsg("越南语"));
            break;
        }
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_set3","关闭设置页面")
                window["AssetsUtil"].hideSecondUi("pre_set");
            break;
            case "修改密码":
                window["DD_LOG"].addWithMsg("dd_set4","设置页面修改密码按钮")
                window["AssetsUtil"].showSecondUi("pre_reset_psd");
            break;
            case "切换账号":
                window["DD_LOG"].addWithMsg("dd_set5","设置页面切换账号按钮")
                // window["wjcWebSocket"].closeSocket();
                // cc.director.loadScene("load_sc");
                // cc.director.loadScene(SCENE_NAME.LOGIN_SCENE)
                // cc.director.loadScene("LoginScene");
                NetManager.getInstance().closeSocket();//
                NetManager.getInstance().closeBeat();//关闭心跳

                window["net_ctr"].isBackLogin = true
                window["gameData_ctr"].setPlayerInfo(null)
                // cc.director.loadScene("HallScene");
                cc.game.emit("onchangeAccount")
                window["AssetsUtil"].hideSecondUi("pre_set");
                // this.on()
            break;
            case "选择语言":
                window["DD_LOG"].addWithMsg("dd_set6","选择语言按钮")
                var _data = this.getCom("yy_scr", ScrollViewCtr).getDataByUuid(event.target.uuid);
                window["config_ctr"].setLanguage(_data.languageTest);
                this.getCom("TabView", TabViewCtr).onCLickClose();
                cc.game.emit("flushLanguage");
                this.getCom("yy_scr", ScrollViewCtr).dataList = window["config_ctr"].getLanguageTypeList();
                this.flushCurLanguage();
            break;

        }
    }
}
