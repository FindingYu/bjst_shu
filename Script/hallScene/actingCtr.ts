// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class actingCtr extends BaseComponent {

    @property(cc.Node)
    scrollContent: cc.Node = null;
    @property(cc.Node)
    acting3Content: cc.Node = null;

    // LIFE-CYCLE CALLBACKS:

    qrNodejie = null;
    onLoad () {

        this.scheduleOnce(function(){
            //获取分享地址
            window["net_ctr"].loadJson("ClientParamConf", function(json:any){
                console.log("ClientParamConf ", json);
                for(let i in json){
                    let _msg = json[i];
                    switch(_msg.id){
                        case "share.url"://飞机账号
                            this.shareurl = _msg.value + "?r=" + String(window["net_ctr"].getPlayShowId())
                            console.log("分享地址:",this.shareurl)

                            let qrNode = new cc.Node();
                            qrNode.setContentSize(cc.size(118,118))
                            cc.find("frame2/frame/share_view1",this.scrollContent).addChild(qrNode)
                            qrNode.x = 0
                            qrNode.y = 0

                            qrNode.addComponent(cc.Graphics);
                            let qrcode = qrNode.addComponent("TTQRcode");
                            setTimeout(function () {
                                qrcode.string = this.shareurl
                            }.bind(this) , 0);
                            // this.addClickListener(qrNode)


                            let qrNode1 = new cc.Node();
                            qrNode1.setContentSize(cc.size(118,118));
                            cc.find("acting2/New ScrollView/view/content/frame2/frame/share_view1",this.node).addChild(qrNode1)
                            qrNode1.x = 0
                            qrNode1.y = 0

                            qrNode1.addComponent(cc.Graphics);
                            let qrcode1 = qrNode1.addComponent("TTQRcode");
                            setTimeout(function () {
                                qrcode1.string = this.shareurl
                            }.bind(this) , 0);
                            // this.addClickListener(qrNode1)


                            this.qrNodejie = new cc.Node();
                            this.qrNodejie.setContentSize(cc.size(500,500))
                            this.node.getChildByName("sharedBg").addChild(this.qrNodejie)
                            this.qrNodejie.x = 0
                            this.qrNodejie.y = 0
                            this.qrNodejie.addComponent(cc.Graphics);
                            let qrcode3 = this.qrNodejie.addComponent("TTQRcode");
                            setTimeout(function () {
                                qrcode3.string = this.shareurl
                            }.bind(this) , 0);



                            // this.getNode("url_label").getComponent(cc.Label).string = this.shareurl
                            // this.getNode("url_label1").getComponent(cc.Label).string = this.shareurl
                        break;
                    }
                }
            }.bind(this));
        }.bind(this),0.2)
    }

    onEnable(): void {
        this.quickSelect(1);

        cc.game.on("1040", this.playerInvite, this); 
        window["net_ctr"].askMsg(1040, {
            type:0,
        });      

        //初始化
        this.initUI();
    }

    quickSelect(index){
        this.onToggle(null,index);
        cc.find("ToggleContainer/toggle"+index,this.node).getComponent(cc.Toggle).isChecked = true;
    }

    initUI(){        
        const playerId = this.getPlayerInfo("playerId");
        this.setNodeString(cc.find("frame1/account",this.scrollContent),playerId);
        this.setNodeString(cc.find("frame2/layout/selfInviteCode",this.scrollContent),playerId);
        this.setNodeString(cc.find("acting2/New ScrollView/view/content/frame2/layout/selfInviteCode",this.node),playerId);
        this.setNodeString(cc.find("frame2/addresFrame/addres",this.scrollContent),"https://share.jq777.games?r="+this.getPlayerInfo("playerId"));
        this.setNodeString(cc.find("acting2/New ScrollView/view/content/frame2/addresFrame/addres",this.node),"https://share.jq777.games?r="+this.getPlayerInfo("playerId"));
    }

    onDisable(): void {
        cc.game.off("1040", this.playerInvite, this);
        
    }

    start () {
        

    }

    // update (dt) {}

    tixiancoin = 0;
    acting3TimeInx = 0;
    playerInvite(data:any){
        if(data.type == 0 || data.type == 1|| data.type == 2|| data.type == 4){
            //获取数据
            const agentInfo = data.agentInfo;
            const agentReward = data.agentReward;

            this.setNodeString(cc.find("frame3/item1/num1",this.scrollContent),this.num2Coin(Number(agentReward.totalMoney)));
            this.setNodeString(cc.find("frame3/item1/text1/num",this.scrollContent),this.num2Coin(Number(agentReward.totalMoney)-Number(agentReward.rewardMoney)));
            this.setNodeString(cc.find("frame3/item1/text2/num",this.scrollContent),this.num2Coin(Number(agentReward.rewardMoney)));

            this.setNodeString(cc.find("frame3/item2/num1",this.scrollContent),agentReward.validNum);
            this.setNodeString(cc.find("frame3/item2/num1",this.scrollContent),this.num2Coin(Number(agentReward.yesterday)));
            this.setNodeString(cc.find("frame3/item2/text1/num",this.scrollContent),this.num2Coin(Number(agentReward.totalInvite)-Number(agentReward.rewardInvite)));
            this.setNodeString(cc.find("frame3/item2/text2/num",this.scrollContent),this.num2Coin(Number(agentReward.rewardInvite)));

            this.setNodeString(cc.find("frame3/item3/num1",this.scrollContent),this.num2Coin(Number(agentReward.recharge)));
            this.setNodeString(cc.find("frame3/item3/text1/num",this.scrollContent),this.num2Coin(Number(agentReward.totalRecharge)-Number(agentReward.rewardRecharge)));
            this.setNodeString(cc.find("frame3/item3/text2/num",this.scrollContent),this.num2Coin(Number(agentReward.rewardRecharge)));


            cc.find("frame1/number",this.scrollContent).getComponent(cc.Label).string = agentInfo.totalNum;
            //更新按钮状态

            cc.find("frame3/item1/claimBtn",this.scrollContent).getComponent(cc.Button).interactable = (Number(agentReward.totalMoney)-Number(agentReward.rewardMoney)) > 0;
            cc.find("frame3/item2/claimBtn",this.scrollContent).getComponent(cc.Button).interactable = (Number(agentReward.totalInvite)-Number(agentReward.rewardInvite)) > 0;
            cc.find("frame3/item3/claimBtn",this.scrollContent).getComponent(cc.Button).interactable = (Number(agentReward.totalRecharge)-Number(agentReward.rewardRecharge)) > 0;

            const middle = cc.find("middle",this.acting3Content);
            const bottom = cc.find("bottom",this.acting3Content);
            this.setNodeString(cc.find("frame1/num",middle),Number(agentInfo.totalNum)+"");
            this.setNodeString(cc.find("frame2/num",middle),Number(agentInfo.belowNum)+"");
            this.setNodeString(cc.find("frame3/num",middle),this.num2Coin(Number(agentInfo.totalDirectTurnover))+"");
            this.setNodeString(cc.find("frame4/num",middle),this.num2Coin(Number(agentInfo.totalOtherTurnover))+"");
            this.setNodeString(cc.find("frame5/num",middle),this.num2Coin(Number(agentInfo.totalReward))+"");
            this.setNodeString(cc.find("frame6/num",middle),this.num2Coin(Number(agentInfo.totalDirectPay))+"");
            this.setNodeString(cc.find("frame7/num",middle),this.num2Coin(Number(agentInfo.paramTurnover))+"");
            this.setNodeString(cc.find("frame8/num",middle),this.num2Coin(Number(agentInfo.totalRewardPay))+"");
            this.setNodeString(cc.find("frame9/num",middle),this.num2Coin(Number(agentInfo.paramNum))+"");
            this.setNodeString(cc.find("frame10/num",middle),this.num2Coin(Number(agentInfo.paramPay))+"");
            this.setNodeString(cc.find("num1",bottom),Number(agentInfo.belowNum)+"");
            this.setNodeString(cc.find("num2",bottom),Number(agentInfo.totalNum)-Number(agentInfo.belowNum)+"");
            this.setNodeString(cc.find("num3",bottom),this.num2Coin(Number(agentInfo.totalDirectTurnover)+Number(agentInfo.totalOtherTurnover))+"");
            this.setNodeString(cc.find("num4",bottom),"Others' Perf "+this.num2Coin(Number(agentInfo.totalOtherTurnover)));
            // this.setNodeString(cc.find("tab0/frame/availCommission",acting3),Number(data.agentInfo.rewardMoney)+"");
            // this.setNodeString(cc.find("tab1/frame/totalCommission",acting3),Number(data.agentInfo.totalMoney)+"");
            // this.setNodeString(cc.find("tab2/frame/allDirectSubord",acting3),Number(data.agentInfo.belowNum)+"");
            // this.setNodeString(cc.find("tab3/frame/dailyNewSubord",acting3),Number(data.agentInfo.todayNum)+"");
            // this.setNodeString(cc.find("tab4/frame/numOfTeam",acting3),Number(data.agentInfo.belowNum)+"");
            // this.setNodeString(cc.find("tab5/frame/commissionOfYesterday",acting3),Number(data.agentInfo.yesterdayMoney)+"");
            // cc.find("acting3/tab0/withdraw",this.node).getComponent(cc.Button).interactable = Number(data.agentInfo.rewardMoney)>0;
            
        }else if(data.type == 3){
            //代理详情数据
            this.setDetailList(data)            
        }   
    }

    setDetailList(data:any){   
        let content = cc.find("acting4/New ScrollView/view/content",this.node);
        content.removeAllChildren()
        let wincoin = 0
        for (let index = 0; index < data.detail.length; index++) {
            let element = data.detail[index];
            let item = cc.instantiate(cc.find("acting4/detailItem",this.node))
            // item.name = itemdata
            // item.zIndex = index
            item.active = true
            content.addChild(item)
            
            item.getChildByName("time").getComponent(cc.Label).string = this.timestampToDate(Number(element.createTime))
            item.getChildByName("id").getComponent(cc.Label).string = String(Number(element.playerIcon.showId))
            item.getChildByName("bet").getComponent(cc.Label).string = window["Util"].numToRmb(Number(element.betValue))
            item.getChildByName("earning").getComponent(cc.Label).string = window["Util"].numToRmb(Number(element.totalMoney))
            wincoin = wincoin + Number(element.totalMoney)
        }

        // this.setString("minxilb1",String(Number(data.agentInfo.totalNum)))
        // this.setString("minxilb2",window["Util"].numToRmb(Number(data.agentInfo.totalMoney)))
    }

    timestampToDate(timestamp) {
        // 创建 Date 对象，时间戳需要乘以 1000（单位：秒 -> 毫秒）
        const date = new Date(timestamp);
    
        // 获取年、月、日
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');  // 月份从 0 开始，所以需要加 1
        const day = String(date.getDate()).padStart(2, '0');  // 日期需要补零
    
        // 返回格式化后的日期字符串
        return `${year}-${month}-${day}`;
    }

    onToggle(event,customEventData){
        switch (customEventData) {
            case "3":
                this.askMsg(1040,{
                    type:0,                
                    param:"0"
                })
                break;
            case "4":
                this.askMsg(1040,{
                    type:3,    
                })
            break;
            default:
                break;
        }

        for(let i = 1;i<= 4;i++){
            this.node.getChildByName("acting"+i).active = customEventData == i;
        }

    }

    onActing3Toggle(event,evData){
        this.askMsg(1040,{
            type:0,                
            param:evData+""
        })
    }

    onClickBtn(event,customEventData){
        switch (customEventData) {
            case "copy":
                window["Util"].copyStr(cc.find("frame2/layout/selfInviteCode",this.scrollContent).getComponent(cc.Label).string);
                break;
            case "copyAddres":
                window["Util"].copyStr(cc.find("frame2/addresFrame/addres",this.scrollContent).getComponent(cc.Label).string);
                break;  
            case "saveQRCode":
                if(cc.sys.isNative){
                    window["DD_LOG"].addWithMsg("dd_daili1","点击二维码保存")
                    this.node.getChildByName("sharedBg").active = true                
                    let datas = this.convertNodeToBase64(this.qrNodejie)
                    this.node.getChildByName("sharedBg").active = false
                    console.log(datas)
                    this.scheduleOnce(function(){
                        window["adjust_ctr"].saveImge(datas)
                    }.bind(this),0.5)
                }else{
                    if(cc.sys.isBrowser){
                        console.log("aa");
                    }
                    //网页版,直接在浏览器下载
                    this.node.getChildByName("sharedBg").active = true  
                    this.captureAndDownload(this.qrNodejie);
                    this.node.getChildByName("sharedBg").active = false  

                }
                
            
                break;
            case "nationalAgent":
                this.quickSelect(2);
                break   
                
            case "acting1_go1":
                this.quickSelect(3);
            break;
            case "acting1_go2":
                this.quickSelect(2);
            break;
            case "acting1_go3":
                this.quickSelect(4);

            break;
            case "withdraw":
                window["DD_LOG"].addWithMsg("dd_daili21","提现佣金")
                if(window["gameData_ctr"].getPlayerInfo()){
                    window["net_ctr"].askMsg(1040, {
                        type:1,
                        param:""
                    });
                }
                break;  
            
            case "inviteWithdraw":
                window["DD_LOG"].addWithMsg("dd_daili21","提现佣金")
                if(window["gameData_ctr"].getPlayerInfo()){
                    window["net_ctr"].askMsg(1040, {
                        type:4,
                        param:""
                    });
                }
                break; 
            case "rechargeWithdraw":
                window["DD_LOG"].addWithMsg("dd_daili21","提现佣金")
                if(window["gameData_ctr"].getPlayerInfo()){
                    window["net_ctr"].askMsg(1040, {
                        type:2,
                        param:""
                    });
                }
                break; 
            case "tgShare":                
                // 分享的链接
                let shareUrl = encodeURIComponent(cc.find("frame2/addresFrame/addres",this.scrollContent).getComponent(cc.Label).string);                
                // 分享的文字
                let text = encodeURIComponent("go!go!go!");
                const telegramUrl = `https://t.me/share/url?url=${shareUrl}&text=${text}`;
                if(cc.sys.isNative){
                    cc.sys.openURL(telegramUrl);
                }else{                    
                    window.open(telegramUrl, "_blank");
                }
                break
            case "facebookShare":                
                // 分享的链接
                shareUrl = encodeURIComponent(cc.find("frame2/addresFrame/addres",this.scrollContent).getComponent(cc.Label).string); 

                const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`;                

                if(cc.sys.isNative){
                    cc.sys.openURL(fbUrl);
                }else{                    
                    window.open(fbUrl, "_blank");
                }
                break
            case "xShare":                
                // 分享的链接
                shareUrl = encodeURIComponent(cc.find("frame2/addresFrame/addres",this.scrollContent).getComponent(cc.Label).string); 
                text = encodeURIComponent("go!go!go!");

                const twitterUrl = `https://twitter.com/intent/tweet?url=${shareUrl}&text=${text}`;                

                if(cc.sys.isNative){
                    cc.sys.openURL(twitterUrl);
                }else{                    
                    window.open(twitterUrl, "_blank");
                }
                break
            case "whatsappShare":                
                // 分享的链接
                shareUrl = encodeURIComponent(cc.find("frame2/addresFrame/addres",this.scrollContent).getComponent(cc.Label).string); 
                text = encodeURIComponent("go!go!go!");

                const url = `https://api.whatsapp.com/send?text=${text}`;                

                if(cc.sys.isNative){
                    cc.sys.openURL(url);
                }else{                    
                    window.open(url, "_blank");
                }
                break
                
            default:
                break;
        }
    }

    convertNodeToBase64(node: cc.Node) {

        const renderTexture = new cc.RenderTexture();
        // var gl = cc.game._renderContext;
        // // 转换枚举值
        // var glFormat = cc.Texture2D._convertPixelFormat();
        const gl = cc.game.canvas.getContext('webgl');
        renderTexture.initWithSize(node.width, node.height, gl.RGBA8);
        // renderTexture.initWithSize(node.width, node.height, cc.Texture2D.PixelFormat.RGBA8888);
        
        
        const cameraNode = new cc.Node();
        const camera = cameraNode.addComponent(cc.Camera);
        camera.targetTexture = renderTexture;
        camera.clearFlags = cc.Camera.ClearFlags.COLOR;
        camera.backgroundColor = cc.color(0, 0, 0, 0); // 设置背景色为透明
    
        cameraNode.parent = cc.director.getScene();
        cameraNode.setPosition(node.parent.convertToWorldSpaceAR(node.position));
        // 渲染特定节点
        camera.render();
        console.log("代码到这里2")
        // 获取渲染的像素数据
        const data = renderTexture.readPixels();        
        // const w = renderTexture.width;
        // const h = renderTexture.height;

        const w = renderTexture.width
        const h = renderTexture.height

        let picData = this.filpYImage(data, w, h);
        // this.createCanvas(picData)        
        let fileName = 'share.jpg';
        let path = jsb.fileUtils.getWritablePath() + fileName;
        let success = jsb.saveImageData(picData, w, h, path)
        if (success) {
            console.log("successsuccesssuccess",success)
            console.log("截图已经保存到手机",path)
            return path
        }
        

        return path
    }

    filpYImage(data, width, height) {
        const flippedData = new Uint8Array(width * height * 4);
        for (let row = 0; row < height; row++) {
            for (let col = 0; col < width; col++) {
                const index = (row * width + col) * 4;
                const flippedIndex = ((height - row - 1) * width + col) * 4;
                flippedData[flippedIndex] = data[index];
                flippedData[flippedIndex + 1] = data[index + 1];
                flippedData[flippedIndex + 2] = data[index + 2];
                flippedData[flippedIndex + 3] = data[index + 3];
            }
        }
        return flippedData;
    }

    // 截屏并下载
    captureAndDownload(node,filename = "share.png") {
        cc.director.once(cc.Director.EVENT_AFTER_DRAW, () => {
            const renderTexture = new cc.RenderTexture();
            // var gl = cc.game._renderContext;
            // // 转换枚举值
            // var glFormat = cc.Texture2D._convertPixelFormat();
            const gl = cc.game.canvas.getContext('webgl');
            renderTexture.initWithSize(node.width, node.height, gl.RGBA8);
            // renderTexture.initWithSize(node.width, node.height, cc.Texture2D.PixelFormat.RGBA8888);
            
            
            const cameraNode = new cc.Node();
            const camera = cameraNode.addComponent(cc.Camera);
            camera.targetTexture = renderTexture;
            camera.clearFlags = cc.Camera.ClearFlags.COLOR;
            camera.backgroundColor = cc.color(0, 0, 0, 0); // 设置背景色为透明
        
            cameraNode.parent = cc.director.getScene();
            cameraNode.setPosition(node.parent.convertToWorldSpaceAR(node.position));
            // 渲染特定节点
            camera.render(cc.director.getScene());
            console.log("代码到这里2")
            // 获取渲染的像素数据
            // const data = renderTexture.readPixels(); 

            // const w = renderTexture.width
            // const h = renderTexture.height

            // let picData = this.filpYImage(data, w, h);
            // this.createCanvas(picData)   
            // let canvas = renderTexture.getHtmlElementObj();
            let canvas = document.getElementById('GameCanvas') as HTMLCanvasElement;
            let dataUrl = canvas.toDataURL("image/png");

            // 4. 下载
            let a = document.createElement("a");
            a.href = dataUrl;
            a.download = filename;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);

            // 5. 清理
            cameraNode.destroy(); 
        });
            
        
        

    }



}
