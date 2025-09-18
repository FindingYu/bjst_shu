/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import { NetManager } from "../NetWork/Socket/NetManager";


const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_dailishare extends BaseComponent {
    @property(cc.Node)
    qmNode:cc.Node = null //全名代理

    

    @property(cc.Node)
    qm_share_1:cc.Node = null //分享页面

    @property(cc.Node)
    qm_share_2:cc.Node = null //盈利页面

    @property(cc.Node)
    qm_share_3:cc.Node = null //教程页面

    @property(cc.Node)
    qm_share_4:cc.Node = null //代理明细教程

    @property(cc.Node)
    xiangqingcontent:cc.Node = null //代理明细教程

    @property(cc.Node)
    xiangqingitem:cc.Node = null //代理明细教程


    @property([cc.Label])
    coin_label: cc.Label[] = []; //金币文本

    

    isdaili = true
    


    onEnable(): void {
        
        this.isdaili = true
        this.qmNode.active = true

        cc.game.on("1040", this.playerInvite, this);
        
        cc.game.on("1021", this.resBindPhone, this);//监听半丁手机

        

        
        if(window["gameData_ctr"].getPlayerInfo()){
            window["net_ctr"].askMsg(1040, {
                type:0,
                param:""
            });
        }
    }

    

    onDisable(): void {
        cc.game.off("1040", this.playerInvite, this);
        cc.game.off("1021", this.resBindPhone, this);//监听半丁手机
        
    }


    resBindPhone(data:any){
        window["net_ctr"].askMsg(2203, {
            type:0,
            param:""
        });
    }
    

    tixiancoin = 0
    playerInvite(data:any){
        if(data.type == 0){
            //获取数据
            for (let index = 0; index < this.coin_label.length; index++) {
                let coinlabel = this.coin_label[index];
                if(index == 0){
                    this.tixiancoin = Number(data.agentInfo.rewardMoney)
                    coinlabel.string = window["net_ctr"].getCoinStrByNum(Number(data.agentInfo.rewardMoney))
                }else if(index == 1){
                    coinlabel.string = window["net_ctr"].getCoinStrByNum(Number(data.agentInfo.totalMoney))
                }else if(index == 2){
                    coinlabel.string = window["net_ctr"].getCoinStrByNum(Number(data.agentInfo.todayNum))
                }else if(index == 3){
                    coinlabel.string = window["net_ctr"].getCoinStrByNum(Number(data.agentInfo.yesterdayMoney))
                }else if(index == 4){
                    coinlabel.string = window["net_ctr"].getCoinStrByNum(Number(data.agentInfo.todayMoney))
                }else if(index == 5){
                    coinlabel.string = window["net_ctr"].getCoinStrByNum(Number(data.agentInfo.totalNum))
                }else if(index == 6){
                    coinlabel.string = window["net_ctr"].getCoinStrByNum(Number(data.agentInfo.belowNum))
                }else{

                }
                
            }


        }else if(data.type == 1){
            //领取奖励
            window["net_ctr"].askMsg(1040, {
                type:0,
                param:""
            });
        }else if(data.type == 3){
            //代理详情数据
            this.setDailixiangqing(data)
        }   
    }


    
    addClickListener(node: cc.Node): void {
        if (node) {
            node.on(cc.Node.EventType.TOUCH_END, this.onNodeClicked, this);
        }
    }

    onNodeClicked(event: cc.Event.EventTouch): void {
        cc.log("Node clicked:", event.target.name);
        this.getNode("bigcod").active = true
    }
    
    
    
    
    
    
    


    shareurl = ""
    qrNodejie:cc.Node = null
    onLoad(): void {

        

        this.select_share_view(1)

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
                            qrNode.setContentSize(cc.size(198,198))
                            this.getNode("share_view1").addChild(qrNode)
                            qrNode.x = 314
                            qrNode.y = 86

                            qrNode.addComponent(cc.Graphics);
                            let qrcode = qrNode.addComponent("TTQRcode");
                            setTimeout(function () {
                                qrcode.string = this.shareurl
                            }.bind(this) , 0);
                            this.addClickListener(qrNode)


                            let qrNode1 = new cc.Node();
                            qrNode1.setContentSize(cc.size(198,198))
                            this.getNode("share_view3").addChild(qrNode1)
                            qrNode1.x = 314
                            qrNode1.y = 86

                            qrNode1.addComponent(cc.Graphics);
                            let qrcode1 = qrNode1.addComponent("TTQRcode");
                            setTimeout(function () {
                                qrcode1.string = this.shareurl
                            }.bind(this) , 0);
                            this.addClickListener(qrNode1)


                            this.qrNodejie = new cc.Node();
                            this.qrNodejie.setContentSize(cc.size(500,500))
                            this.getNode("bigcod").addChild(this.qrNodejie)
                            this.qrNodejie.x = 0
                            this.qrNodejie.y = 0
                            this.qrNodejie.addComponent(cc.Graphics);
                            let qrcode3 = this.qrNodejie.addComponent("TTQRcode");
                            setTimeout(function () {
                                qrcode3.string = this.shareurl
                            }.bind(this) , 0);



                            this.getNode("url_label").getComponent(cc.Label).string = this.shareurl
                            this.getNode("url_label1").getComponent(cc.Label).string = this.shareurl
                        break;
                    }
                }
            }.bind(this));
        }.bind(this),0.2)

        
        

    }



    //选择页面
    select_share_view(type:number){
        this.qm_share_1.active = false
        this.qm_share_2.active = false
        this.qm_share_3.active = false
        this.qm_share_4.active = false
        if(type == 1){
            this.qm_share_1.active = true
            this.getNode("bg").active = true
            this.getNode("bg2").active = false
        }else if(type == 2){
            this.qm_share_2.active = true
            this.getNode("bg").active = false
            this.getNode("bg2").active = true
        }else if(type == 3){
            this.qm_share_3.active = true
            this.getNode("bg").active = true
            this.getNode("bg2").active = false
        }else{
            this.getNode("bg").active = false
            this.getNode("bg2").active = true
            this.qm_share_4.active = true
            window["net_ctr"].askMsg(1040, {
                type:3,
                param:""
            });
        }
    }

    
    setDailixiangqing(data:any){
        
        
        this.xiangqingcontent.removeAllChildren()
        let wincoin = 0
        for (let index = 0; index < data.detail.length; index++) {
            let element = data.detail[index];
            let item = cc.instantiate(this.xiangqingitem)
            // item.name = itemdata
            // item.zIndex = index
            item.active = true
            this.xiangqingcontent.addChild(item)
            
            item.getChildByName("xiangqing_time").getComponent(cc.Label).string = this.timestampToDate(Number(element.createTime))
            item.getChildByName("xiangqing_id").getComponent(cc.Label).string = String(Number(element.playerIcon.showId))
            item.getChildByName("xiangqing_xiazhu").getComponent(cc.Label).string = window["Util"].numToRmb(Number(element.betValue))
            item.getChildByName("xiangqing_yingli").getComponent(cc.Label).string = window["Util"].numToRmb(Number(element.totalMoney))
            wincoin = wincoin + Number(element.totalMoney)
        }

        this.setString("minxilb1",String(Number(data.agentInfo.totalNum)))
        this.setString("minxilb2",window["Util"].numToRmb(Number(data.agentInfo.totalMoney)))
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
    
    
    
    
    
    
    // filpYImage (data, width, height) {
    //     // create the data array
    //     let picData = new Uint8Array(width * height * 4);
    //     let rowBytes = width * 4;
    //     for (let row = 0; row < height; row++) {
    //         let srow = height - 1 - row;
    //         let start = srow * width * 4;
    //         let reStart = row * width * 4;
    //         // save the piexls data
    //         for (let i = 0; i < rowBytes; i++) {
    //             picData[reStart + i] = data[start + i];
    //         }
    //     }
    //     return picData;
    // }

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


    createCanvas (picData) {
        let texture = new cc.Texture2D();
        texture.initWithData(picData, 32, 500, 500);

        let spriteFrame = new cc.SpriteFrame();
        spriteFrame.setTexture(texture);

        let node = new cc.Node();
        let sprite = node.addComponent(cc.Sprite);
        sprite.spriteFrame = spriteFrame;

        node.zIndex = cc.macro.MAX_ZINDEX;
        node.parent = cc.director.getScene();
        // set position
        let width = cc.winSize.width;
        let height = cc.winSize.height;
        node.x = width / 2;
        node.y = height / 2;
        node.on(cc.Node.EventType.TOUCH_START, () => {
            node.parent = null;
            node.destroy();
        });

    }
    
    
    
    _canvas: HTMLCanvasElement = null!;

    // _buffer: ArrayBufferView = null!;
    // // canvas2image: Canvas2Image = null!;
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

    savaAsImage(width, height, arrayBuffer) {
        if (cc.sys.isBrowser) {
            // if (!this._canvas) {
            //     this._canvas = document.createElement('canvas');
            //     this._canvas.width = width;
            //     this._canvas.height = height;
            // } else {
            //     this.clearCanvas();
            // }
            let ctx = this._canvas.getContext('2d')!;
            let rowBytes = width * 4;
            for (let row = 0; row < height; row++) {
                let sRow = height - 1 - row;
                let imageData = ctx.createImageData(width, 1);
                let start = sRow * width * 4;
                for (let i = 0; i < rowBytes; i++) {
                    imageData.data[i] = arrayBuffer[start + i];
                }
                ctx.putImageData(imageData, 0, row);
            }
            //@ts-ignore
            this.canvas2image.saveAsPNG(this._canvas, width, height);
            // this.tips.string = `保存图片成功`;
        } else if (cc.sys.isNative) {
            let filePath = jsb.fileUtils.getWritablePath() + 'render_to_sprite_image.jpg';
            //@ts-ignore
            if (jsb.saveImageData) {
                //@ts-ignore
                jsb.saveImageData(this._buffer, width, height, filePath).then(()=>{
                    console.log("测试")
                    // log("save image data success, file: " + filePath);
                    // this.tips.string = `成功保存在设备目录: ${filePath}`;

                    return filePath
                }).catch(()=>{
                    // error("save image data failed!");
                    // this.tips.string = `保存图片失败`;
                });
            }
        } 
    }



    getBase64(uint8Array) {
        const keyStr = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=";
        let output = "";
        let chr1, chr2, chr3, enc1, enc2, enc3, enc4;
        let i = 0;
    
        while (i < uint8Array.length) {
            chr1 = uint8Array[i++];
            chr2 = i < uint8Array.length ? uint8Array[i++] : Number.NaN;
            chr3 = i < uint8Array.length ? uint8Array[i++] : Number.NaN;
    
            enc1 = chr1 >> 2;
            enc2 = ((chr1 & 3) << 4) | (chr2 >> 4);
            enc3 = ((chr2 & 15) << 2) | (chr3 >> 6);
            enc4 = chr3 & 63;
    
            if (isNaN(chr2)) {
                enc3 = enc4 = 64;
            } else if (isNaN(chr3)) {
                enc4 = 64;
            }
    
            output = output + keyStr.charAt(enc1) + keyStr.charAt(enc2) + keyStr.charAt(enc3) + keyStr.charAt(enc4);
        }
    
        return output;
    }
    
     encodePixelsToBase64(data, width, height) {
        let result = "";
        // console.log(data.buffer)
        // let base = Base64.btoa(this.encodeArrayBufferToBase64(data))
        // return this.getBase64(data.buffer)
        if (cc.sys.isNative) {
            // 创建 UIImage
            // 原生
            
            return this.getBase64(data.buffer)
        } else {
            // 网页
            // 创建一个新的 Canvas
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
        
            // 将像素数据写入 Canvas
            const imageData = ctx.createImageData(width, height);
            imageData.data.set(new Uint8ClampedArray(data.buffer));
            ctx.putImageData(imageData, 0, 0);
        
            // 将 Canvas 转换成 base64 字符串
            result = canvas.toDataURL('image/png');
        }
    
        return result;
    }
    
    
    

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideSecondUi("pre_dailiShare");
            break;
            case "关闭二维码":
                this.getNode("bigcod").active = false
            break;
            case "保存二维码":
                window["DD_LOG"].addWithMsg("dd_daili1","点击二维码保存")
                this.getNode("bigcod").active = true
                
                let datas = this.convertNodeToBase64(this.qrNodejie)
                this.getNode("bigcod").active = false
                console.log(datas)
                this.scheduleOnce(function(){
                    window["adjust_ctr"].saveImge(datas)
                }.bind(this),0.5)
                
            break;
            case "二维码":
                console.log("546545")
                window["DD_LOG"].addWithMsg("dd_daili2","打开二维码")
            break;
            case "复制链接":
                window["DD_LOG"].addWithMsg("dd_daili3","复制代理分享链接")
                window["Util"].copyStr(this.shareurl);
            break;
            case "分享流程":
                window["DD_LOG"].addWithMsg("dd_daili4","点击分享流程页面")
                this.select_share_view(1)
            break;
            case "我的收益":
                window["DD_LOG"].addWithMsg("dd_daili5","点击我的收益页面")
                this.select_share_view(2)
            break;
            case "推广教程":
                window["DD_LOG"].addWithMsg("dd_daili6","点击推广教程页面")
                this.select_share_view(3)
            break;
            case "代理下级明细":
                window["DD_LOG"].addWithMsg("dd_daili6666","点击推广代理明细教程")
                this.select_share_view(4)
            break;
            
            case "全民代理":
                this.qmNode.active = true
                
            break;
           
            
            
        }
    }
}
