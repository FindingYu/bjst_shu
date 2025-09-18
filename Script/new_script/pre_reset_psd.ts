/**
 * 重置密码
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_reset_psd extends BaseComponent {

    onEnable(): void {
        cc.game.on(1046+"", this.resEditPassword, this);//
    }
    onDisable(): void {
        cc.game.off(1046+"", this.resEditPassword, this);//
    }
    resEditPassword(data:any){
        // switch(data.EC){
        //     case 0:
                window["public_ctr"].showFloatTip("修改密码成功");
                window["AssetsUtil"].hideSecondUi("pre_reset_psd");
        //     break;
        //     case 32:
        //         window["http_ctr"].showFloatTip("旧密码不匹配");
        //     break;
        //     case 33:
        //         window["http_ctr"].showFloatTip("非法密码");
        //     break;
        //     case 34:
        //         window["http_ctr"].showFloatTip("请求太频繁");
        //     break;
        // }
  
    }
    onEditChange(str:string, event:any){
        event.string = window["Util"].matchNumAndStr(event.string);
    }
    onClickLook(event:any, data:string){
        if(event.node.getComponent(cc.Toggle).isChecked){
            //暗文
            event.node.parent.getComponent(cc.EditBox).inputFlag = cc.EditBox.InputFlag.PASSWORD;
        }else{
            //明文
            event.node.parent.getComponent(cc.EditBox).inputFlag = cc.EditBox.InputFlag.SENSITIVE;
        }
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideSecondUi("pre_reset_psd");
            break;
            case "确定":
                var _psd = this.getCom("psd_edit", cc.EditBox).string;
                var _psd2 = this.getCom("psd_edit2", cc.EditBox).string;
                var _psd3 = this.getCom("psd_edit3", cc.EditBox).string;
                if(!_psd){
                    // window["http_ctr"].showFloatTip("请输入旧的密码");
                    window["public_ctr"].showFloatTip("请输入旧的密码");
                    return;
                }
                if(!_psd2){
                    // window["http_ctr"].showFloatTip("请输入新的密码");
                    window["public_ctr"].showFloatTip("请输入新的密码");
                    return;
                }
                if(!_psd3){
                    // window["http_ctr"].showFloatTip("请再次输入新的密码");
                    window["public_ctr"].showFloatTip("请再次输入新的密码");
                    return;
                }
                if(_psd2 != _psd3){
                    // window["http_ctr"].showFloatTip("两次密码不一致!");
                    window["public_ctr"].showFloatTip("两次密码不一致");
                    return;
                }
                if(_psd2.length < 6){
                    // window["http_ctr"].showFloatTip("密码长度不满足6~14字符!");
                    window["public_ctr"].showFloatTip("密码长度不满足6~14字符!");
                    return;
                }
                this.getCom("psd_edit", cc.EditBox).string = "";
                this.getCom("psd_edit2", cc.EditBox).string = "";
                this.getCom("psd_edit3", cc.EditBox).string = "";
                // window["socket_ctr"].askChangePsd(_psd, _psd2);
                window["net_ctr"].askMsg(1046, {
                    oldPassword: _psd,
                    newPassword: _psd2
                });
            break;
            case "查看密码":

            break;
        }
    }
}
