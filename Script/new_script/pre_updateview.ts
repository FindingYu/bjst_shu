/**
 * 更新提醒
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import timeLabel from "../../common/ui_extend/timeLabel/timeLabel";
import { ProtoId } from "../Config/ProtoMsgType";
import HttpRequest from "../NetWork/Http/HttpRequest";
import { NetManager } from "../NetWork/Socket/NetManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_updateview extends BaseComponent {
    jsonMsg = {};
    downurl = ""
    onLoad(): void {
        window["net_ctr"].loadJson("ClientVersionConf", function(json:any){
            console.log("是否更新提醒1",json)
            // window["AssetsUtil"].showSecondUi("pre_updateview");
            let versiondata = json[0]
            if(versiondata.force == 0){
                this.getNode("updatebtn").active = true
                this.getNode("updatebtn1").active = false
            }
            else
            {
                //强制更新
                this.getNode("updatebtn").active = false
                this.getNode("updatebtn1").active = true
            }

            this.getNode("RichText").getComponent(cc.RichText).string = versiondata.desc
            if(cc.sys.os == cc.sys.OS_IOS){
                this.downurl = versiondata.iosUrl
            }else{
                this.downurl = versiondata.apkUrl
            }
            
        }.bind(this));
    }
    onEnable(): void {
    }
    onDisable(): void {
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            
            case "关闭":
                window["AssetsUtil"].hideSecondUi("pre_updateview");
            break;
            case "更新":
                var _url1 = this.downurl
                if(cc.sys.isNative){
                    cc.sys.openURL(_url1);
                }else{
                    //网页
                    window.open(_url1);
                }
            break;
            case "强制更新":
                var _url1 = this.downurl
                if(cc.sys.isNative){
                    cc.sys.openURL(_url1);
                }else{
                    //网页
                    window.open(_url1);
                }
            break;
        }
    }
}
