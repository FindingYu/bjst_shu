/**
 * 个人信息
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";



const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_tixian_tip extends BaseComponent {
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_tixian_pz1","提现成功分享页面关闭")
                window["AssetsUtil"].hideSecondUi("pre_tixian_tip");
                
            break;
            case "打开":
                // window["AssetsUtil"].hideSecondUi("pre_daili_tip");
                // window["AssetsUtil"].showSecondUi("pre_daili",function(daili:any){
                //     daili.getComponent("pre_daili").setDailiView()
                // }.bind(this));
            break;
            case "分享":
                window["DD_LOG"].addWithMsg("dd_tixian_pz","提现成功保存图片")
                this.getNode("Background1").active = true
                let imgdata = this.convertNodeToBase64(this.getNode("scale_node"))
                this.getNode("Background1").active = false
                this.scheduleOnce(function(){
                    window["adjust_ctr"].saveImgeJT(imgdata)
                }.bind(this),0.5)
            break
        }
    }

    hideTip(){
        this.getNode("tipnode").active = false
        this.getNode("pingzheng").setPosition(cc.v2(0,100))
    }
    showTip(){
        this.getNode("tipnode").active = true
        this.getNode("pingzheng").setPosition(cc.v2(0,0))
    }
    updateData(data:any){
        console.log("提现详情",data)
        var _time = window["Util"].getTimeBySjc(data.createTime.toNumber());
        this.getNode("time").getComponent(cc.Label).string = _time
        this.getNode("ticoin").getComponent(cc.Label).string = window["Util"].numToRmb(data.rewardNum)
        this.getNode("ID").getComponent(cc.Label).string = String(window["net_ctr"].getPlayShowId())
        this.getNode("name").getComponent(cc.Label).string = window["net_ctr"].getPlayNick()
        window["net_ctr"].loadJson("ClientParamConf", function(json:any){
            
            for(let i in json){
                let _msg = json[i];
                switch(_msg.id){
                    case "exchange.share.reward"://飞机账号
                        _msg.value = _msg.value.replace("[","")
                        _msg.value = _msg.value.replace("]","")
                        let dataArray = _msg.value.split(";")
                        for (let index = 0; index < dataArray.length; index++) {
                            let element = dataArray[index];
                            let itemArr = element.split(",")
                            console.log("提现额度奖励配置",itemArr)
                            if(Number(data.rewardNum) >= Number(itemArr[0])){
                                if(Number(data.rewardNum) < Number(itemArr[1]) || Number(itemArr[1]) < 0){
                                    let rewardcoin = Number(itemArr[2])
                                    this.setString("tixianaward",String(rewardcoin))
                                    return
                                }
                            }
                        }
                        
                    break;
                    case "official.url":
                        this.setString("weburl",String(_msg.value))
                    break;
                    
                }
            }
        }.bind(this));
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

    
}
