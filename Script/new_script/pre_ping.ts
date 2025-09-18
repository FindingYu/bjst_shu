/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import pre_pmd from "./pre_pmd";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_ping extends BaseComponent {
    typeIndex = 0
    onDisable(): void {
        cc.game.off("2209", this.onPingMsg, this)
        this.getNode("share_view1").removeAllChildren()
    }

    shareurl = ""
    onEnable(): void {
        cc.game.on("2209", this.onPingMsg, this)
        
        // this.typeIndex = 3
        // this.showPage()
        window["net_ctr"].askMsg(2209, {
            type:0,
            
        });
        // 加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img", cc.Sprite));
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img1", cc.Sprite));
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img2", cc.Sprite));
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img3", cc.Sprite));
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img4", cc.Sprite));
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img5", cc.Sprite));
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img6", cc.Sprite));
        window["AssetsUtil"].setSpriteFrame("head_" + window["gameData_ctr"].getPlayerInfo().icon, this.getCom("head_img7", cc.Sprite));
        if(window["net_ctr"].getPlayerVip() > 0){
            console.log("修改VIP头像框")
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang", cc.Sprite));
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang1", cc.Sprite));
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang2", cc.Sprite));
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang3", cc.Sprite));
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang4", cc.Sprite));
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang5", cc.Sprite));
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang6", cc.Sprite));
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang7", cc.Sprite));
        }
        //当前日期
        // 获取当前时间戳
        const currentTimeStamp: number = Math.floor(Date.now() / 1000); // 毫秒级时间戳转换为秒级时间戳


        // 将时间戳转换为日期对象
        const currentDate: Date = new Date(currentTimeStamp * 1000); // 将秒级时间戳转换为毫秒级
        this.setString("nowtime","Date: " +String(currentDate.getFullYear() + "/" + String(currentDate.getMonth()) + "/" + String(currentDate.getDate())));
        this.setString("idtimelb",String(currentDate.getFullYear() + "/" + String(currentDate.getMonth()) + "/" + String(currentDate.getDate())));
        this.setString("IDlb","ID" + String(window["net_ctr"].getPlayShowId()))
        this.setString("idlb2","ID" + String(window["net_ctr"].getPlayShowId()))


        //获取分享地址
        window["net_ctr"].loadJson("ClientParamConf", function(json:any){
            console.log("ClientParamConf", json);
            for(let i in json){
                let _msg = json[i];
                switch(_msg.id){
                    case "share.url"://飞机账号
                        this.shareurl = _msg.value + "?r=" + String(window["net_ctr"].getPlayShowId())
                        console.log("分享地址:",this.shareurl)

                        let qrNode = new cc.Node();
                        qrNode.setContentSize(cc.size(210,210))
                        this.getNode("share_view1").addChild(qrNode)
                        qrNode.x = 0    
                        qrNode.y = 0

                        qrNode.addComponent(cc.Graphics);
                        let qrcode = qrNode.addComponent("TTQRcode");
                        setTimeout(function () {
                            qrcode.string = this.shareurl
                        }.bind(this) , 0);
                        // this.addClickListener(qrNode)
                    break;
                    case "logo.address"://官网
                        this.setString("wangzhi",_msg.value)
                    break;
                }
            }
        }.bind(this))
        
            
    }

    isfreeone = false //是否最后一次免费
    msgdata = null
    onPingMsg(data:any){
        this.getNode("lqshowview").active = false
        this.msgdata = data
        if(data.type == 0 || data.type == 1){
            //获取数据
            if(data.paramApp){
                this.typeIndex = Number(data.paramApp)
            }else{
                this.typeIndex = 0
            }

            if(this.msgdata.paramComm == "1"){
                console.log("已完成所有免费任务1")
                this.typeIndex = 12
            }else{
                
            }
            this.showPage()
            
            
            
        }

        if(data.type == 2){
            this.rotateWheelToZero(this.getNode("zhuanpan"))
        }

        if(data.type == 0 || data.type == 1){
            this.updateCoin()
        }

        // console.log("状态：",this.msgdata.invite.state)
        if(data.type == 0){
            if(this.msgdata.invite.state == 1){
                this.getNode("pannode").active = false
                this.getNode("lingbtn").active = true
            }else{
                this.getNode("pannode").active = true
                this.getNode("lingbtn").active = false
            }

            this.getNode("pmdnode").getComponent(pre_pmd).onPingMsg(data)
        }

        //领取奖励
        if(data.type == 3){
            let coin = 0
            // 领取奖励
            for (let index = 0; index < data.reward.length; index++) {
                let element = data.reward[index];
                coin += Number(element.num)
            }

            if(coin > 0){
                cc.game.emit("sb_addCoin",{coin:coin})
            }

            if(this.msgdata.invite){
                window["AssetsUtil"].hideSecondUi("pre_ping");
            }
            
        }
        
        if(this.msgdata.invite){
            // 3
            this.setString("coinnumlb0",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
            this.setString("coinnumlb1",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
            // 4
            this.setString("coinnumlb2",window["Util"].numToRmb(Number(this.msgdata.invite.confData[0])))
            this.setString("coinnumlb3",window["Util"].numToRmb(Number(this.msgdata.invite.confData[0])) + " INR")
            this.setString("coinnumlb4",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
            // 5
            let en = Number(this.msgdata.invite.totalMoney) - Number(this.msgdata.invite.confData[0])
            this.setString("coinnumlb5",window["Util"].numToRmb(Number(this.msgdata.invite.confData[0])) + " INR")
            this.setString("coinnumlb6","Only " + window["Util"].numToRmb(Number(en)) + " INR to a full withdrawal")
            this.setString("coinnumlb7","+" + window["Util"].numToRmb(Number(this.msgdata.invite.confData[0])))
            // 7
            this.setString("coinnumlb8",window["Util"].numToRmb(Number(this.msgdata.invite.confData[1])))
            this.setString("coinnumlb9",window["Util"].numToRmb(Number(this.msgdata.invite.confData[1])) + " INR")
            this.setString("coinnumlb10",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
            // 8
            let nowcoin = Number(this.msgdata.invite.confData[0]) + Number(this.msgdata.invite.confData[1])
            this.setString("coinnumlb11",window["Util"].numToRmb(Number(nowcoin)) + " INR")
            this.setString("coinnumlbDD",window["Util"].numToRmb(Number(nowcoin)))
            // 9
            let en2 = this.msgdata.invite.totalMoney - nowcoin
            this.setString("coinnumlb13",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
            this.setString("coinnumlb12",window["Util"].numToRmb(Number(en2)))
            // 10
            this.setString("coinnumlb14",window["Util"].numToRmb(Number(this.msgdata.invite.confData[2])))
            this.setString("coinnumlb15",window["Util"].numToRmb(Number(this.msgdata.invite.confData[2])) + " INR")
        }
        

    }

    showredpag(){
        this.getNode("redpag").active = true
        if(this.msgdata.reward.length > 0){
            if(this.msgdata.reward[0].num > 0){
                this.setString("wincoinlb",window["Util"].numToRmb(Number(this.msgdata.reward[0].num)) + "INR")
            }
            else{
                this.setString("wincoinlb","0 INR")
            }
            
        }
        else{
            this.setString("wincoinlb","0 INR")
        }
        
    }

    updateCoin(){
        let enafcoin = Number(this.msgdata.invite.totalMoney) - Number(this.msgdata.invite.curMoney)
        this.getNode("coinlb1").getComponent(cc.RichText).string = "<color=#ffe770>Only " + window["Util"].numToRmb(enafcoin) + "INR to a full transfer to balance</color>"
        this.setString("coinlb2",window["Util"].numToRmb(Number(this.msgdata.invite.curMoney)) + " INR")
        this.setString("coinlb3",window["Util"].numToRmb(enafcoin) + " INR")
        this.setString("alllb",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)) + "INR")
        this.setString("alllb1",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)) + "INR")
        this.setString("timelb",String(this.msgdata.invite.drawNum) + " Times Remaining")

        this.getNode("coinlb1b").getComponent(cc.RichText).string = "<color=#ffe770>Only " + window["Util"].numToRmb(enafcoin) + "INR to a full transfer to balance</color>"
        this.setString("alllbb",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)) + "INR")
        this.setString("WINALLcoin",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)) + "INR")
        this.setString("WINALLcoin1",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)) + "INR")
        this.setString("enafcoin1",window["Util"].numToRmb(Number(enafcoin)))
        // this.setString("WINALLcoin2",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))

        this.setString("WINALLcoin2","You are about to withdraw " + window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)) + " INR")
        
        // this.setString("enafcoin2",window["Util"].numToRmb(Number(enafcoin)))

        this.setString("enafcoin2","Only " + window["Util"].numToRmb(Number(enafcoin)) + " INR to go")

        // this.setString("WINALLcoin3",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
        this.setString("WINALLcoin3","You are about to withdraw " + window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)) + " INR")

        // this.setString("enafcoin3",window["Util"].numToRmb(Number(enafcoin)))
        this.setString("enafcoin3","Only " + window["Util"].numToRmb(Number(enafcoin)) + " INR to go")

        this.setString("WINALLcoin4",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
        this.setString("WINALLcoin5",window["Util"].numToRmb(Number(this.msgdata.invite.totalMoney)))
        
    }

    rotateWheelToZero(targetNode: cc.Node) {
        if (!targetNode || !targetNode.active) {
            console.error("目标节点不存在或未激活！");
            return;
        }
        this.getNode("zbtn").getComponent(cc.Button).interactable = false
        cc.tween(targetNode).stop();
        targetNode.angle = 0
        // 设定初始旋转速度和减速时间
        const totalRotationTime = 3; // 总旋转时间（秒）
        const slowDownTime = 1.5;    // 减速的时间（秒）
    
        // 计算旋转的目标角度和圈数
        let totalRotations = 360*3; // 设置为两圈的旋转（你可以根据需要调整）
        const targetAngle = 0;      // 最终停留的角度

        if(this.msgdata.reward.length > 0){
            if(this.msgdata.reward[0].num > 0){
                totalRotations = 360*3
            }
            else{
                totalRotations = totalRotations + 45
            }
            
        }

        
        // 使用 cc.tween 进行动画控制
        cc.tween(targetNode) // 确保目标节点设置在最前面
            .to(totalRotationTime, { angle: -totalRotations }, { easing: 'quartOut' }) // 旋转两圈，并逐渐减速
            .call(() => {
                console.log("转盘结束")
                this.getNode("zbtn").getComponent(cc.Button).interactable = true
                this.showredpag()

                if(this.msgdata.invite.state == 1){
                    this.getNode("pannode").active = false
                    this.getNode("lingbtn").active = true
                }else{
                    this.getNode("pannode").active = true
                    this.getNode("lingbtn").active = false
                }
            })
            .start();
    }
    
    
    
    freeindex = 0
    isselectka = false
    //设置免费任务页面
    setfreeview(){
        console.log("免费任务页面",this.freeindex)
        for (let index = 0; index < 5; index++) {
            this.getNode("freeview" + String(index)).active = false
            
        }

        if(this.freeindex > 4){
            return
        }
        this.getNode("freeview" + String(this.freeindex)).active = true
        if(this.freeindex == 3){
            this.isselectka = false
            this.getNode("ka01").active = true
            this.getNode("lq01").active = true
            this.getNode("ka02").active = false

            this.getNode("ka01").active = true
            this.getNode("lq01").active = true
            this.getNode("ka02").active = false
        }
    }
    

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "next":
                
                this.typeIndex++;
                if(this.typeIndex < 13){
                    window["net_ctr"].askMsg(2209, {
                        type:1,
                        paramApp:String(this.typeIndex)
                    });
                }else{
                    this.typeIndex--
                    //转盘页面
                }
                
                
            //    if(this.typeIndex >= this.allNode.length){
            //         window["AssetsUtil"].hideSecondUi("pre_ping");
            //         return
            //    }

            break;
            case "转动":

                // this.rotateWheelToZero(this.getNode("zhuanpan"))
                
                if(this.msgdata.invite.drawNum <= 0){
                    console.log("没有抽奖次数")
                    if(this.msgdata.paramComm == "1"){
                        console.log("已完成所有免费任务")
                        this.freeindex = 4
                        this.setfreeview()
                    }else{
                        console.log("启动免费次数")
                        this.freeindex = 0
                        this.setfreeview()
                    }
                    return
                }
                window["DD_LOG"].addWithMsg("ping_ti12","拼多多点击转盘")
                window["net_ctr"].askMsg(2209, {
                    type:2,
                });
            break;
            case "领取奖励":
                window["DD_LOG"].addWithMsg("ping_ti11","拼多多领取红包")
                this.getNode("redpag").active = false
                this.updateCoin()
            break;
            case "免费任务":
                console.log("当前免费任务",this.freeindex)
                if(this.freeindex == 3 && this.isselectka == false){
                    console.log("选择任务卡进入下一步")
                    return
                }
                this.freeindex++
                this.setfreeview()
            break;
            case "任务卡领取1":
                window["DD_LOG"].addWithMsg("ping_ti10","拼多多选择任务卡1")
                if(this.isselectka){
                    return
                }
                this.isselectka = true
                let animation = this.getNode("ka1").getComponent(cc.Animation);
                // 检查动画组件是否存在
                if (animation) {
                    // 手动播放动画，"spin" 是动画剪辑的名称
                    animation.play("fanka");
                } else {
                    console.error("动画组件未找到！");
                }
                this.getNode("ka01").active = false
                this.getNode("lq01").active = false
                this.getNode("ka02").active = true
                window["net_ctr"].askMsg(2209, {
                    type:1,
                    paramComm:"1"
                });
            break;
            case "任务卡领取2":
                
                if(this.isselectka){
                    return
                }
                window["DD_LOG"].addWithMsg("ping_ti9","拼多多选择任务卡2")
                this.isselectka = true
                let animation1 = this.getNode("ka2").getComponent(cc.Animation);
                // 检查动画组件是否存在
                if (animation1) {
                    // 手动播放动画，"spin" 是动画剪辑的名称
                    animation1.play("fanka");
                } else {
                    console.error("动画组件未找到！");
                }
                this.getNode("ka11").active = false
                this.getNode("lq11").active = false
                this.getNode("ka12").active = true
                window["net_ctr"].askMsg(2209, {
                    type:1,
                    paramComm:"1"
                });
            break;
            case "复制分享链接":
                window["DD_LOG"].addWithMsg("ping_ti8","拼多多复制链接按钮")
                window["Util"].copyStr("New players can win up to 1000K INR! Immersed in the real thrill of a casino, simple one touch and go, and win billions in prizes!" + this.shareurl);
            break;
            case "规则提示":
                this.getNode("tishi").active = false
            break;
            case "规则":
                window["DD_LOG"].addWithMsg("ping_ti7","拼多多打开规则")
                this.getNode("tishi").active = !this.getNode("tishi").active
            break;
            case "规则提示1":
                this.getNode("tishi1").active = false
            break;
            case "规则1":
                window["DD_LOG"].addWithMsg("ping_ti6","拼多多打开规则1")
                this.getNode("tishi1").active = !this.getNode("tishi1").active
            break;
            case "打开二维码":
                window["DD_LOG"].addWithMsg("ping_ti5","拼多多打开二维码按钮")
                this.getNode("freeview5").active = true
            break;
            case "关闭二维码":
                window["DD_LOG"].addWithMsg("ping_ti4","拼多多关闭二维码按钮")
                this.getNode("freeview5").active = false
            break;
            case "关闭":
                window["DD_LOG"].addWithMsg("ping_ti32","拼多多关闭按钮")
                window["AssetsUtil"].hideSecondUi("pre_ping");
            break;
            case "提现到余额":
                window["DD_LOG"].addWithMsg("ping_ti2","拼多多提现到余额按钮")
                this.getNode("lqshowview").active = true
            break;
            case "打开代理":
                window["DD_LOG"].addWithMsg("ping_ti2","拼多多打开代理页面")
                window["AssetsUtil"].showSecondUi("pre_dailiShare",function(daili:any){
                    
                    // daili.getComponent("pre_dailiShare").setDailiView2()
                }.bind(this));
            break;
            
            case "提现":
                window["DD_LOG"].addWithMsg("ping_ti","拼多多提现按钮")
                window["net_ctr"].askMsg(2209, {
                    type:3
                });
            break;
            
        }
    }

    showPage(){
        this.getNode("scale_node").children.forEach(element => {
            element.active = false
        });
        
        this.getNode("type" + String(this.typeIndex)).active = true
        
        window["DD_LOG"].addWithMsg("ping_jiaocheng","拼多多教程页面")
        //控制播放的动画
        if(this.typeIndex == 1){
            this.setAnimationPlay("type1Ani0","runAni")
        }
        else if(this.typeIndex == 2){
            this.setAnimationPlay("type2Ani","fanani")
        }
        else if(this.typeIndex == 3){
            this.setAnimationPlay("type3ani","fanani")
        }
        else if(this.typeIndex == 4){
            this.setAnimationPlay("type4ani0","runAni")
            this.setAnimationPlay("type4ani1","fanani")
        }
        else if(this.typeIndex == 5){
            this.setAnimationPlay("type5ani","runAni")
        }
        else if(this.typeIndex == 6){
            this.setAnimationPlay("type6ani","fanani")
        }
        else if(this.typeIndex == 7){
            this.setAnimationPlay("type7ani","runAni")
            this.setAnimationPlay("type7ani1","fanani")
            this.setAnimationPlay("type7ani2","runAni")
        }
        else if(this.typeIndex == 8){
            this.setAnimationPlay("type8ani","fanani")
        }
        else if(this.typeIndex == 9){
            this.setAnimationPlay("type9ani","runAni")
        }
    }

    setAnimationPlay(nodeName:string,playName:string){
        let animation = this.getNode(nodeName).getComponent(cc.Animation);
        // 检查动画组件是否存在
        if (animation) {
            // 手动播放动画，"spin" 是动画剪辑的名称
            animation.play(playName);
        } else {
            console.error("动画组件未找到！");
        }
    }

    
}
