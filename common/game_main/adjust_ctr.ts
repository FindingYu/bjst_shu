


window["adjust_ctr"] = {

    //发送自定义事件
    sendEvent(eventName: string){
        if(cc.sys.isNative){
            if(cc.sys.os == cc.sys.OS_IOS){

            }else{
                console.log("js上报自定义事件 ", eventName)
                var _result = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "sendAdEvent", "(Ljava/lang/String;)Ljava/lang/String;", eventName);
                console.log("自定义事件 ", _result);
                return _result;
            }
        }else{
            //网页
            
        }
    },

    //发送自定义事件
    sendEventIOS(eventName: string){
        if(cc.sys.isNative){
            if(cc.sys.os == cc.sys.OS_IOS){
                console.log("ios adjust====")
                jsb.reflection.callStaticMethod("CocosApi", "addAdjustEvent:",eventName); 
            }
        }
    },

    //收入跟踪
    sendAdBuyEvent(eventName: string, num:number){
        if(cc.sys.isNative){
            if(cc.sys.os == cc.sys.OS_IOS){

            }else{
                console.log("js 收入跟踪 ", eventName)
                var _result = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "sendAdBuyEvent", "(Ljava/lang/String;I)Ljava/lang/String;", eventName, num);
                console.log("收入跟踪 ", _result);
                return _result;
            }
        }else{
            //网页
            
        }
    },
    showwebbutton(vertical:Number,iosvertical?:String){
        if(cc.sys.isNative){
            let _result = ""
            if(cc.sys.os == cc.sys.OS_IOS){
                try { 
                    let newurl = String(vertical) + "___" + iosvertical;
                    _result = jsb.reflection.callStaticMethod("CocosApi", "showwebbutton:",newurl);
                    console.log("添加按钮-------------- ", _result);
                } catch (error) { 
                    _result = ""
                }

                
            }else{
                try { 
                    _result = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "showwebbutton", "(I)Ljava/lang/String;",vertical);
                    console.log("添加按钮-------------- ", _result);
                } catch (error) { 
                    _result = ""
                }
                
                return _result;
            }
        }else{
            //网页
            
        }
    },
    //获取粘贴板内容
    getbanString(){
        if(window["net_ctr"].isapp){
            return ""
        }
        if(cc.sys.isNative){
            let _result = ""
            if(cc.sys.os == cc.sys.OS_IOS){
                // var _result = jsb.reflection.callStaticMethod("CocosApi", "getAdjustID");
                // console.log("获取 adid 结果-------------- ", _result);
                // return _result;
                try { 
                    _result = jsb.reflection.callStaticMethod("CocosApi", "getClipboardText");
                    console.log("获取粘贴板内容-------------- ", _result);
                } catch (error) { 
                    _result = ""
                }

                
                return _result;
            }else{
                try { 
                    _result = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getClipboardText", "()Ljava/lang/String;");
                    console.log("获取粘贴板内容-------------- ", _result);
                } catch (error) { 
                    _result = ""
                }
                
                return _result;
            }
        }else{
            //网页
            
        }
        // cc.game.canvas.addEventListener('paste', (event) => {
        //     const clipboardData = event.clipboardData || window.clipboardData;
        //     if (!clipboardData) {
        //         console.error("Failed to access clipboard data.");
        //         return;
        //     }
            
        //     const pastedText = clipboardData.getData('text');
        //     if (pastedText) {
        //         console.log("Pasted text:", pastedText);
        //         // 在这里可以对粘贴板内容进行处理
        //     } else {
        //         console.error("No text found in clipboard.");
        //     }
        // });
        
    },
    //获取 adid
    getAdAdid(){
        if(cc.sys.isNative){
            if(cc.sys.os == cc.sys.OS_IOS){
                var _result = jsb.reflection.callStaticMethod("CocosApi", "getAdjustID");
                console.log("获取 adid 结果-------------- ", _result);
                return _result;
            }else{
                console.log("js 获取 adid ")
                var _result = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getAdAdid", "()Ljava/lang/String;");
                console.log("获取 adid 结果-------------- ", _result);
                return _result;
            }
        }else{
            //网页
            
        }
    },
    //获取 adid
    getAdAdid1(){
        // if(cc.sys.isNative){
        //     if(cc.sys.os == cc.sys.OS_IOS){

        //     }else{
        //         try {
        //             console.log("js 获取 adid ")
        //             var _result = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getAdAdid1", "()Ljava/lang/String;");
        //             console.log("获取 adid 结果--------------1 ", _result);
        //             return _result;
        //         } catch (error) {
                    
        //         }
        //         return ""
        //     }
        // }else{
        //     //网页
            
        // }
    },
    //获取渠道
    getAdNetwork(){
        if(window["net_ctr"].new_H5){
            return "NumberPuzzle20250114"
        }

        if(cc.sys.isNative){
            if(cc.sys.os == cc.sys.OS_IOS){
                var _result = jsb.reflection.callStaticMethod("CocosApi", "getNetWork");
                console.log("获取 adid 结果-------------- ", _result);
                return _result;
            }else{
                console.log("js 获取渠道 ")
                var _result = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getAdNetwork", "()Ljava/lang/String;");
                console.log("获取渠道 结果-------------- ", _result);
                return _result;
            }
        }else{
            //网页
            
        }
    },

    //保存图片到相册
    saveImge(imagedata:any){
        if(cc.sys.isNative){
            if(cc.sys.os == cc.sys.OS_IOS){
                // var _result = jsb.reflection.callStaticMethod("CocosApi", "getAdjustID");
                // console.log("获取 adid 结果-------------- ", _result);
                // return _result;
                var _result = jsb.reflection.callStaticMethod("CocosApi", "saveImageToAlbum:", imagedata);
                console.log("保存结果",_result)
                if(_result == "ok"){
                    window["public_ctr"].showFloatTip("Mã QR đã được lưu vào Album ảnh");
                }
                else{
                    window["public_ctr"].showFloatTip("Hãy kiểm tra mở quyền truy cập Album");
                }
            }else{
                // console.log("准备保存图片")
                var _result = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "saveImageToAlbum", "(Ljava/lang/String;)Ljava/lang/String;", imagedata);
                console.log("保存结果",_result)
                if(_result == "ok"){
                    window["public_ctr"].showFloatTip("Mã QR đã được lưu vào Album ảnh");
                }
                else{
                    window["public_ctr"].showFloatTip("Hãy kiểm tra mở quyền truy cập Album");
                }
                // jsb.reflection.callStaticMethod(
                //     "org/cocos2dx/javascript/AppActivity", // Java 类名
                //     "saveImageToAlbum", // Java 方法名
                //     "([III)V", // 方法签名：参数是一个整型数组
                //     imagedata, // 传递的参数：像素数据数组
                //     500, // 图片宽度
                //     500 // 图片高度
                // );

            }
        }else{
            //网页
            
        }
    },
    //保存图片到相册
    saveImgeJT(imagedata:any){
        if(cc.sys.isNative){
            if(cc.sys.os == cc.sys.OS_IOS){
                // var _result = jsb.reflection.callStaticMethod("CocosApi", "getAdjustID");
                // console.log("获取 adid 结果-------------- ", _result);
                // return _result;
                var _result = jsb.reflection.callStaticMethod("CocosApi", "saveImageToAlbum:", imagedata);
                console.log("保存结果",_result)
                if(_result == "ok"){
                    window["public_ctr"].showFloatTip("Ảnh đã lưu vào Bộ sưu tập");
                }
                else{
                    window["public_ctr"].showFloatTip("Hãy kiểm tra mở quyền truy cập Album");
                }
            }else{
                // console.log("准备保存图片")
                var _result = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "saveImageToAlbum", "(Ljava/lang/String;)Ljava/lang/String;", imagedata);
                console.log("保存结果",_result)
                if(_result == "ok"){
                    window["public_ctr"].showFloatTip("Ảnh đã lưu vào Bộ sưu tập");
                }
                else{
                    window["public_ctr"].showFloatTip("Hãy kiểm tra mở quyền truy cập Album");
                }
                // jsb.reflection.callStaticMethod(
                //     "org/cocos2dx/javascript/AppActivity", // Java 类名
                //     "saveImageToAlbum", // Java 方法名
                //     "([III)V", // 方法签名：参数是一个整型数组
                //     imagedata, // 传递的参数：像素数据数组
                //     500, // 图片宽度
                //     500 // 图片高度
                // );

            }
        }else{
            //网页
            
        }
    },

    getDeviceInfo(){
        let data = {
            network:"",
            version:"",
            model:"",
        }
        if(cc.sys.isNative){
            if(cc.sys.os == cc.sys.OS_IOS){
                try { 
                    console.log("获取手机设备信息") 
                    var _result = jsb.reflection.callStaticMethod("CocosApi", "getDeviceInfo"); 
                    var _resultData = JSON.parse(_result) 
                    console.log("获取 结果-------------- ", _result); 
                    data.network = _resultData.network 
                    data.version = _resultData.systemVersion 
                    data.model = _resultData.model 
                } catch (error) { 
                     
                }
            }else{
                try {
                    console.log("获取手机设备信息")
                    var _result = jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "getDeviceInfo", "()Ljava/lang/String;");
                    var _resultData = JSON.parse(_result)
                    console.log("获取 结果-------------- ", _result);

                    data.network = _resultData.network
                    data.version = _resultData.version
                    data.model = _resultData.brand + " " + _resultData.model
                } catch (error) {
                    
                }
                
                
            }
        }else{
            //网页
            
        }

        return data;
        
    }
}