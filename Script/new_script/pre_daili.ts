/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import { NetManager } from "../NetWork/Socket/NetManager";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_daili extends BaseComponent {
   
    @property(cc.Node)
    activeNode:cc.Node = null //活动签到

   

    @property(cc.Node)
    ggNode:cc.Node = null //公告

    @property(cc.Node)
    dhNode:cc.Node = null //兑换礼包

   
    @property(cc.Node)
    userNode:cc.Node = null //玩家福利


   
    
    

    isdaili = false
    //设置显示的页面 1代理，2在线奖励 3签到 4公告 5首充 6兑换 7每日首充 8玩家福利 9输钱返利
    setViewActive(showtype:number){
        this.activeNode.active = false
        this.ggNode.active = false
        this.dhNode.active = false
        this.userNode.active = false
        
        this.isdaili = false
        switch (showtype) {
            case 3:
                this.activeNode.active = true
                break;
            case 4:
                this.ggNode.active = true
                break;
            case 6:
                this.dhNode.active = true
                break;
                
            default:
                break;
        }
    }

    //默认打开玩家福利
    setActiveView(){
        
        
    }

    //设置公告页面
    opengonggao() {
        console.log("显示公告")
        this.setViewActive(4)

        this.getNode("togglegonggao").getComponent(cc.Toggle).isChecked = true
    }



    onEnable(): void { 
        cc.game.on("2205", this.onduihuan, this);
        
        cc.game.on("2201", this.onqiandao, this);
        cc.game.on("error_code_tip", this.error_code_tip, this);
        
        cc.game.on("1021", this.resBindPhone, this);//监听半丁手机

        

       
        
        window["Util"].saveDate("gonggao", window["net_ctr"].version);
        cc.game.on("opengonggao", this.opengonggao, this);
        



        window["net_ctr"].loadJson("ClientVersionConf", function(json:any){
            let versiondata = json[0]
            this.getNode("gonggaodes").getComponent(cc.Label).string = versiondata.desc
            
        }.bind(this));

        

        


        if(window["gameData_ctr"].getPlayerInfo()){
            //请求签到
            window["net_ctr"].askMsg(2201, {
                type: 0
            });

        }

    }

    

    onDisable(): void {
        cc.game.off("1021", this.resBindPhone, this);//监听半丁手机
        cc.game.off("opengonggao", this.opengonggao, this);
        cc.game.off("2205", this.onduihuan, this);
        cc.game.off("error_code_tip", this.error_code_tip, this);
        cc.game.off("2201", this.onqiandao, this);
        
    }

    onqiandao(data:any){
        if(data.type == 0){
            if(data.sign == 0){
                this.getNode("qiandaodian").active = true
            }
            else{
                this.getNode("qiandaodian").active = false
            }
        }else{
            this.getNode("qiandaodian").active = false
        }
    }


    
    


   
    error_code_tip(data:any){
        this.setString("duitip","Thất bại, hãy nhập mã code đúng")
    }


    // 兑换码
    onduihuan(data:any){
        let coin = 0
        for (let index = 0; index < data.reward.length; index++) {
            let element = data.reward[index];
            coin = coin + Number(element.num)
        }

        if(coin > 0){
            cc.game.emit("sb_addCoin",{coin:coin})
            this.setString("duitip","Chúc mừng bạn nhận được: " + String(coin))
        }else{
            this.setString("duitip","Thất bại, hãy nhập mã code đúng")
        }
    }

    


    resBindPhone(data:any){
        window["net_ctr"].askMsg(2203, {
            type:0,
            param:""
        });
    }
    
    
    
    
    
    
    


    
    onLoad(): void {

        

    }




    
    
    

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                if(this.isdaili){
                    window["DD_LOG"].addWithMsg("dd_daili","关闭代理页面")
                }else{
                    window["DD_LOG"].addWithMsg("dd_daili_1","关闭活动中心页面")
                }
                
                window["AssetsUtil"].hideSecondUi("pre_daili");
                cc.game.emit("tanchuang")
            break;
           
            case "活动":
                if(this.activeNode.active){
                    return
                }
                window["DD_LOG"].addWithMsg("dd_daili7","点击签到页面")
                this.setViewActive(3)
            break;
            
            
            case "玩家福利":
                window["DD_LOG"].addWithMsg("dd_daili12","打开玩家福利页面")
                this.setViewActive(8)
            break;
            
            case "公告":
                window["DD_LOG"].addWithMsg("dd_daili13","打开公开页面")
                this.setViewActive(4)
            break;
            case "兑换":
                window["DD_LOG"].addWithMsg("dd_daili14","打开兑换页面")
                this.setViewActive(6)
                this.setString("duitip","")
                this.getNode("lijuan_edit").getComponent(cc.EditBox).string = ""
            break;
            case "粘贴兑换码":
                window["DD_LOG"].addWithMsg("dd_daili15","粘贴兑换码")
                let str = window["adjust_ctr"].getbanString()

                if(str){
                    console.log(str)
                    this.getNode("lijuan_edit").getComponent(cc.EditBox).string = str
                }
                
            break;
            case "提交兑换":
                if(!window["gameData_ctr"].getPlayerInfo()){
                    window["AssetsUtil"].showSecondUi("pre_login");
                    
                    return
                }
                window["DD_LOG"].addWithMsg("dd_daili16","点击提交兑换码")
                if(this.getNode("lijuan_edit").getComponent(cc.EditBox).string.length <= 0){
                    window["public_ctr"].showFloatTip("Hãy nhập mã code đúng");
                    return
                }
                window["net_ctr"].askMsg(2205, {
                    key:this.getNode("lijuan_edit").getComponent(cc.EditBox).string
                });

            break;
            
        }
    }
}
