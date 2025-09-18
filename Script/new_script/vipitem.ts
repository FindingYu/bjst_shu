// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import BaseComponent from "../../common/baseComponent/BaseComponent";
const {ccclass, property} = cc._decorator;

@ccclass
export default class vipitem extends BaseComponent {
    @property(cc.Label)
    coinLabe1:cc.Label = null;

    @property(cc.Label)
    coinLabe2:cc.Label = null;

    // @property(cc.Label)
    // coinLabe3:cc.Label = null;


    onLoad () {
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img", cc.Sprite));
    }

    start () {

    }

    // update (dt) {}
    itemData = null
    updatedate(data:any){
        this.getNode("yugunode").active = false
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img", cc.Sprite));
        
        this.setString("vipexp",window["net_ctr"].getCoinStrByNum(window["gameData_ctr"].getPlayerInfo().vipExperience) + "/" + window["net_ctr"].getCoinStrByNum(this.itemDataNow.money2))
        // this.setString("maxlabel","Điều kiện tăng cấp: Tích nạp đủ " + String(this.itemData.money2) + " VND")
        if(!data){
            return
        }
        
        
        
        this.setbutton()
        // console.log("领取按钮:","js_btn" + String(data.awardnum))
        this.getNode("js_btn" + String(data.awardnum)).active = true
        this.getNode("k_btn" + String(data.kuanaward)).active = true

        

        if(this.indexid == window["net_ctr"].getPlayerVip()){
            this.getNode("shengji_btn").active = true
            this.getNode("shengji_btn1").active = false
            this.getNode("shengji_btn2").active = false
            console.log("当前VIP页面")
        }
        else if(this.indexid < window["net_ctr"].getPlayerVip()){
            this.getNode("shengji_btn").active = false
            this.getNode("shengji_btn1").active = true
            this.getNode("shengji_btn2").active = false
            console.log("老VIP页面")
        }
        else
        {
            this.getNode("shengji_btn").active = false
            this.getNode("shengji_btn1").active = false
            this.getNode("shengji_btn2").active = true
            // console.log("还没领取了")
            console.log("后VIP页面")
        } 

        
        // console.log("可领取金币，",data.rewardMoney,data.todayMoney)
        if(window["net_ctr"].getPlayerVip() == this.indexid){
            if(Number(data.rewardMoney) > 0){
                this.coinLabe1.string = String(Number(data.rewardMoney))
                this.getNode("js_btn1").active = true
                this.getNode("js_btn0").active = false
                this.getNode("js_btn2").active = false

            }else{
                this.coinLabe1.string = "0"
            }

            if(Number(data.todayMoney) > 0){
                console.log("当前VIP",Number(data.todayMoney))
                this.getNode("yugunode").active = true
                this.coinLabe2.string = String(Number(data.todayMoney))
            }

            
            
            if(this.itemData.upgradeReward > 0){
                this.coinLabe1.string = String(Number(this.itemData.upgradeReward))
            }
            
        }

        // if(window["net_ctr"].getPlayerVip() == 11 && this.indexid == 11){
        //     if(Number(data.rewardMoney) > 0){
        //         this.coinLabe1.string = String(Number(data.rewardMoney))
        //         this.getNode("js_btn1").active = true
        //         this.getNode("js_btn0").active = false
        //         this.getNode("js_btn2").active = false

        //     }else{
        //         this.coinLabe1.string = "0"
        //     }

        //     if(Number(data.todayMoney) > 0){
        //         this.getNode("yugunode").active = true
        //         this.coinLabe2.string = String(Number(data.todayMoney))
        //     }

            
            
        //     if(this.itemData.upgradeReward > 0){
        //         this.coinLabe1.string = String(Number(this.itemData.upgradeReward))
        //     }
        // }
        
        
        // this.coinLabe1.string = "888888" + String(data.vip)
        // this.coinLabe2.string = "888888" + String(data.vip)
    }

    setbutton(){
        this.getNode("js_btn0").active = false
        this.getNode("js_btn1").active = false
        this.getNode("js_btn2").active = false

        this.getNode("k_btn0").active = false
        this.getNode("k_btn1").active = false
        this.getNode("k_btn2").active = false
    }

    itemDataNow = null
    indexid = 0
    updateconfig(data:any,nextdata:any,index:number){
        console.log("VIP:",data)
        this.itemData = data
        this.itemDataNow = nextdata
        this.indexid = index

        if(this.indexid == 0){
            this.getNode("right").active = true
            this.getNode("left").active = false
            this.getNode("jinsheng").active = false
        }else if(this.indexid == 11){
            this.getNode("right").active = false
            this.getNode("left").active = true
            this.setString("maxlabel1_level",String(data.turnover))
        }else
        {
            this.getNode("right").active = true
            this.getNode("left").active = true
        }
        
        if(this.indexid == 0)
        {
            this.getNode("vipkuang").active = false
        }
        else
        {
            this.getNode("vipkuang").active = true
            window["AssetsUtil"].setSpriteFrame("V" + String(this.indexid), this.getCom("vipkuang", cc.Sprite));
        }
        
        window["AssetsUtil"].setSpriteFrame("V" + String(this.indexid), this.getCom("kuang2", cc.Sprite));

        // console.log("当前VIP",window["net_ctr"].getPlayerVip())
        // console.log("当前VIP111",data.id)
        // if(window["net_ctr"].getPlayerVip() >= this.indexid){
        //     this.coinLabe1.string = String(data.upgradeReward)
        // }else{
        //     this.coinLabe1.string = "******"
        // }

        this.setString("maxlabel1_level","")
        // this.getNode("maxlabel").active = false
        if(Number(data.upgradeReward) > 0){
            this.coinLabe1.string = window["net_ctr"].getCoinStrByNum(data.upgradeReward)
            // this.setString("maxlabel", + )
            this.getNode("maxlabelrich").getComponent(cc.RichText).string = "<color=#FFFFFF>"+window["config_ctr"].getNetLanguageMsg("viptip1")+"</c><color=#FCFF00>"+window["net_ctr"].getCoinStrByNum(data.upgradeReward)+"</color>"
            
        }else{
            if(Number(data.turnover) > 0){
                this.coinLabe1.string = "0"
                // this.getNode("maxlabel").active = true
                
                // this.setString("maxlabel",window["config_ctr"].getNetLanguageMsg("viptip2"))
                this.getNode("maxlabelrich").getComponent(cc.RichText).string = "<color=#FFFFFF>"+window["config_ctr"].getNetLanguageMsg("viptip2")+"</c><color=#FCFF00>"+String(Number(data.turnover)) + "%"+"</color><color=#FFFFFF> of bet. No top limit </c>"
                // this.setString("maxlabel1_level",String(Number(data.turnover)) + "%")
                // this.getNode("maxlabel1_level").active = true
            }else{
                // this.setString("maxlabel","")
                this.getNode("maxlabelrich").getComponent(cc.RichText).string = ""
                this.setString("maxlabel1_level","")
            }
        }

        if(this.indexid == 0){
            // this.setString("maxlabel",window["config_ctr"].getNetLanguageMsg("viptip3"))
            this.getNode("maxlabelrich").getComponent(cc.RichText).string = "<color=#FFFFFF>"+window["config_ctr"].getNetLanguageMsg("viptip3")+"</c>"
        }

        this.setString("vipexp",window["net_ctr"].getCoinStrByNum(window["gameData_ctr"].getPlayerInfo().vipExperience) + "/" + window["net_ctr"].getCoinStrByNum(this.itemDataNow.money2))

        let jindu = window["gameData_ctr"].getPlayerInfo().vipExperience/this.itemDataNow.money2 * 317
        
        this.getNode("mask_jindu").width = jindu

        if(this.indexid == window["net_ctr"].getPlayerVipt()){
            this.getNode("shengji_btn").active = true
            this.getNode("shengji_btn1").active = false
            this.getNode("shengji_btn2").active = false
            // console.log("已经领取了")
        }
        else if(this.indexid < window["net_ctr"].getPlayerVipt()){
            this.getNode("shengji_btn").active = false
            this.getNode("shengji_btn1").active = true
            this.getNode("shengji_btn2").active = false
        }
        else
        {
            this.getNode("shengji_btn").active = false
            this.getNode("shengji_btn1").active = false
            this.getNode("shengji_btn2").active = true
            // console.log("还没领取了")
        } 
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "升级":
                window["DD_LOG"].addWithMsg("dd_vipitem1","升级VIP")
                if(window["gameData_ctr"].getPlayerInfo().vipExperience >= Number(this.itemDataNow.money2)){
                    console.log("经验不足")
                    return
                }
                
                window["AssetsUtil"].showSecondUi("pre_shopMain");
                cc.game.emit("opensavebox","shop")
                window["AssetsUtil"].hideSecondUi("pre_vip");
            break;
            case "领取1":
                window["DD_LOG"].addWithMsg("dd_vipitem2","领取VIP奖励")
                
                let types = 1
                if(Number(this.itemData.upgradeReward) > 0){
                    types = 1
                }else{
                    if(Number(this.itemData.turnover) > 0){
                        types = 5
                    }
                }

                window["net_ctr"].askMsg(1032, {
                    type:types,
                    param:String(this.indexid)
                });


            break;
            case "领取2":

            break;
            case "领取3":
                window["DD_LOG"].addWithMsg("dd_vipitem3","领取VIP框")
                window["net_ctr"].askMsg(1032, {
                    type:3,
                    param:String(this.indexid)
                });
            break;
            case "上一页":
                window["DD_LOG"].addWithMsg("dd_vipitem4","VIP上一页")
                cc.game.emit("drumpVip",{num:this.indexid-1})
            break;
            case "下一页":
                window["DD_LOG"].addWithMsg("dd_vipitem5","VIP下一页")
                cc.game.emit("drumpVip",{num:this.indexid+1})
            break;
        }
    }
}
