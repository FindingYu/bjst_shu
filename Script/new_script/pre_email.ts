/**
 * 
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";
import { NetManager } from "../NetWork/Socket/NetManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_email extends BaseComponent {
    chooseIdList = [];
    emailList = [];
    onEnable(): void {
        cc.game.on("1024", this.resEmail, this);
        this.askEmail(0);
    }
    onDisable(): void {
        this.chooseIdList = [];
        cc.game.off("1024", this.resEmail, this);
    }
    flushView(){
        this.getCom("email_list", ScrollViewCtr).dataList = this.emailList;
    }
    resEmail(data:any){
        if(data.type == 4){
            return;
        }
        if(!data.type){
            this.emailList = data.email;
            this.getCom("email_list", ScrollViewCtr).dataList = data.email;
        }else{
            if(data.type >= 2){
                this.askEmail(0);
            }
        }
        
    }
    //是否可领取
    allowGetReward(data:any){
        if(data.reward.length){
            if(data.state==2){
                //已领取
                return false;
            }else{
                return true;
            }
        }else{
            return false;
        }
    }
    flushEmaiItem(item:cc.Node, data:any, index:number){
        var _type = "";//类型 0-获取数据 1-读邮件 2-领取奖励 3-删除邮件 4-推送新邮件
        switch(data.state){
            case 1:
                _type = "（" + window["config_ctr"].getLanguageMsg("已读") + "）";
            break;
            case 2:
                _type = "（" + window["config_ctr"].getLanguageMsg("已读") + "）";
            break;
        }
        if(data.emailId){
            item.getChildByName("send_lb").getComponent(cc.Label).string = window["config_ctr"].getLanguageRometeMsg("email.from_name." + data.emailId) + _type;
            let title = window["config_ctr"].getLanguageRometeMsg("email.title." + data.emailId);
            item.getChildByName("title_lb").getComponent(cc.Label).string = title;
        }else{
            item.getChildByName("send_lb").getComponent(cc.Label).string = window["config_ctr"].getLanguageMsg("系统") + _type;
            let title = data.title;
            item.getChildByName("title_lb").getComponent(cc.Label).string = title;
        }
        
        var _time = window["Util"].getTimeBySjc(data.createTime.toNumber());
        item.getChildByName("time_lb").getComponent(cc.Label).string = _time;
        // if(this.allowGetReward(data)){
        //     //有附件
        //     item.getChildByName("fj_node").active = true;
        // }else{
        //     //
        //     item.getChildByName("fj_node").active = false;
        // }
        if(index >= 0){
            if(this.getCom("all_choose_to", cc.Toggle).isChecked){
                //全选
                if(this.chooseIdList.length){
                    if(this.chooseIdList.indexOf(data.id) >= 0){
                        item.getChildByName("choose_to").getComponent(cc.Toggle).isChecked = true;
                    }else{
                        item.getChildByName("choose_to").getComponent(cc.Toggle).isChecked = false;
                    }
                }else{
                    item.getChildByName("choose_to").getComponent(cc.Toggle).isChecked = true;
                }
            }else{
                if(this.chooseIdList.length){
                    if(this.chooseIdList.indexOf(data.id) >= 0){
                        item.getChildByName("choose_to").getComponent(cc.Toggle).isChecked = true;
                    }else{
                        item.getChildByName("choose_to").getComponent(cc.Toggle).isChecked = false;
                    }
                }else{
                    item.getChildByName("choose_to").getComponent(cc.Toggle).isChecked = false;
                }
            }
        }
        
    }
    onClickTo(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_email1","关闭邮件")
                window["AssetsUtil"].hideSecondUi("pre_email");
            break;
            case "全选":
                window["DD_LOG"].addWithMsg("dd_email2","全选邮件")
                this.chooseIdList = [];
                this.flushView();
            break;
            case "选中邮件":
                window["DD_LOG"].addWithMsg("dd_email3","选中邮件")
                if(this.chooseIdList.length){
                    var _data = this.getCom("email_list", ScrollViewCtr).getDataByUuid(event.target.parent.uuid);
                    var _index = this.chooseIdList.indexOf(_data.id);
                    if(event.target.getComponent(cc.Toggle).isChecked){
                        if(_index < 0){
                            this.chooseIdList.push(_data.id);
                        }
                    }else{
                        if(_index >= 0){
                            this.chooseIdList.splice(_index,1);
                        }
                    }
                }
            break;
        }
    }
    //获取选中的邮件数据
    getChooseMailList(){
        var _content = this.getNode("content");
        let _list = [];
        for(let i in _content.children){
            let _node = _content.children[i];
            if(_node.getChildByName("choose_to").getComponent(cc.Toggle).isChecked){
                //选中
                let _msg = this.getCom("email_list", ScrollViewCtr).getDataByUuid(_node.uuid);
                _list.push(_msg);
            }
        }
        return _list;
    }


    //筛选出有附件但是未领取的邮件
    getRewardMailList(){
        var _list = this.getChooseMailList();
        var _list2 = [];
        for(let i in _list){
            let _msg = _list[i];
            if(_msg.reward){
                if(_msg.state < 2){
                    _list2.push(_msg);
                }
            }
        }
        return _list2;
    }
    //是否仅有未提取附件的文件
    testFj(){
        var _list = this.getChooseMailList();
        var _haveReward = false;
        var _haveSimple = false;
        for(let i in _list){
            let _msg = _list[i];
            if(_msg.Reward){
                if(!_msg.HasGetReward){
                    _haveReward = true;
                }else{
                    _haveSimple = true;
                }
            }else{
                _haveSimple = true;
            }
        }
        if(!_haveSimple){
            if(_haveReward){
                return true;
            }
        }
        return false;
    }
    askEmail(type:number, idList:Array<string> = []){
        let data = {
            type : type, // 类型 0-获取数据 1-读邮件 2-领取奖励 3-删除邮件
        }
        if(type){
            data["emailId"] = idList;
        }
        window["net_ctr"].askMsg(1024, data);
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_email4","关闭邮箱页面")
                window["AssetsUtil"].hideSecondUi("pre_email");
            break;
            case "点击邮件":
                window["DD_LOG"].addWithMsg("dd_email5","打开某个邮件")
                var _data = this.getCom("email_list", ScrollViewCtr).getDataByUuid(event.target.uuid);
                //请求读取邮件
                this.askEmail(1, [_data.id]);
                _data.state = 1;
                this.flushEmaiItem(event.target, _data, -1);
                window["AssetsUtil"].showSecondUi("pre_emailMsg", function(_node:cc.Node){
                    _node.getComponent("pre_emailMsg").initView(_data);
                }.bind(this));
            break;
            case "删除":
                window["DD_LOG"].addWithMsg("dd_email6","删除某个邮件")
                if(this.testFj()){
                    window["public_ctr"].showFloatTip("请先提取附件后再删除");
                }
                var _list = this.getChooseMailList();
                console.log("删除附件 ", _list);
                if(_list.length){
                    var _idList = [];
                    for(let i in _list){
                        let _msg = _list[i];
                        if(_msg.reward.length && _msg.state < 2){
                            continue;
                        }
                        _idList.push(_msg.id);
                    }
                    this.askEmail(3, _idList);
                    //取消全选
                    this.getCom("all_choose_to", cc.Toggle).isChecked = false;
                }
                
            break;
            case "提取附件":
                window["DD_LOG"].addWithMsg("dd_email7","提取附件")
                var _list = this.getRewardMailList();
                console.log("提取附件 ", _list);
                if(_list.length){
                    var _idList = [];
                    for(let i in _list){
                        _idList.push(_list[i].id);
                    }
                    this.chooseIdList = _idList;
                    this.askEmail(2, _idList);
                }
            break;
        }
    }
}
