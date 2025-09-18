import HttpRequest from "../NetWork/Http/HttpRequest";
window["error_load"] = {
    
    adderror() {
        if(window["net_ctr"].isLocal)
        {
            
            return;
        } 

        // // 设置全局的错误监听器
        // window.addEventListener('error',function handleError(error) {
        //     // 输出错误信息到控制台
        //     // console.error('错误捕获:', error.error);

        //     console.log("发现错误。收集中")
        //     var error_arr = [];
        //     var errordata = window["Util"].getDate("errordata");
        //     if (errordata)
        //     {
        //         try {
        //             error_arr = JSON.parse(errordata);
        //         } catch (error) {
        //             console.error("错误日记出现异常。重新收集");
        //             window["Util"].clearDate("errordata");
        //             error_arr = []
        //         }
                
        //     }

            
        //     // else{
        //     //     console.log("错误异常")
        //     //     return
        //     // }

        //     console.log("错误打印",error.message)

        //     // 获取当前时间的 Date 对象
        //     let currentDate = new Date();

        //     // 格式化时间字符串
        //     let year = currentDate.getFullYear().toString();
        //     let month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
        //     let day = currentDate.getDate().toString().padStart(2, "0");
        //     let hours = currentDate.getHours().toString().padStart(2, "0");
        //     let minutes = currentDate.getMinutes().toString().padStart(2, "0");
        //     let seconds = currentDate.getSeconds().toString().padStart(2, "0");

        //     // 构建时间字符串
        //     let timeString = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

        //     console.log(timeString);

        //     // // 检查是否运行在原生平台
        //     // if (cc.sys.isNative) {
        //     //     // 获取设备型号
        //     //     let deviceModel = "";
        //     //     if (cc.sys.os === cc.sys.OS_IOS) {
        //     //         // iOS 平台获取设备型号
        //     //         deviceModel = jsb.reflection.callStaticMethod("DeviceUtil", "getDeviceModel");
        //     //     } else if (cc.sys.os === cc.sys.OS_ANDROID) {
        //     //         // Android 平台获取设备型号
        //     //         deviceModel = jsb.reflection.callStaticMethod("com/cocos2dx/utils/DeviceUtil", "getDeviceModel", "()Ljava/lang/String;");
        //     //     }

        //     //     console.log("Device Model: " + deviceModel);
        //     // }
        //     // var dde = JSON.stringify();
            

        //     var new_err = {}
        //     new_err["playerId"] = window["gameData_ctr"].getPlayerInfo().playerId || "0";
        //     new_err["nickName"] = window["gameData_ctr"].getPlayerInfo().nickName || "0";
        //     new_err["time"] = timeString;
        //     new_err["device"] = window["net_ctr"].getDevice() || "0";
        //     new_err["version"] = window["net_ctr"].version;

        //     var errStr = error.error.toString()
        //     console.log("sadassdas"+errStr)
        //     new_err["error"] = errStr;
        //     new_err["stack"] = error.message;
            
        //     // new_err["error"] = new_err["error"].replace(/[^\w\s]/gi, '');
        //     // new_err["stack"] = new_err["stack"].replace(/[^\w\s]/gi, '');
        //     console.log("错误日记转json22222"+new_err)
        //     if (Array.isArray(error_arr)) {
        //         error_arr.push(new_err);
        //     } else {
        //         window["Util"].clearDate("errordata");
        //         error_arr = [];
        //         error_arr.push(new_err);
        //     }

            
        //     console.log("错误日记转json111"+new_err)
        //     var error_json = JSON.stringify(error_arr);
        //     console.log("错误日记转json"+error_json)
        //     window["Util"].saveDate("errordata",error_json);
        //     // 可以在这里添加更多的错误处理逻辑，例如发送到服务器、记录到文件等
        // });










        if(cc.sys.isNative) {
            window.__errorHandler = function (errorMessage, file, line, message, error) {
                // 打印错误信息和堆栈
                // console.error("Error: " + errorMsg);
                // console.error("Stack: " + errorObj?.stack);
                // window["Util"].clearDate("errordata");
                console.log("发现错误。收集中")
                var error_arr = [];
                var errordata = window["Util"].getDate("errordata");
                if (errordata)
                {
                    try {
                        error_arr = JSON.parse(errordata);
                    } catch (error) {
                        console.error("错误日记出现异常。重新收集");
                        window["Util"].clearDate("errordata");
                        error_arr = []
                    }
                    
                }

                
                // else{
                //     console.log("错误异常")
                //     return
                // }

                console.log("错误打印",error_arr)

                // 获取当前时间的 Date 对象
                let currentDate = new Date();

                // 格式化时间字符串
                let year = currentDate.getFullYear().toString();
                let month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
                let day = currentDate.getDate().toString().padStart(2, "0");
                let hours = currentDate.getHours().toString().padStart(2, "0");
                let minutes = currentDate.getMinutes().toString().padStart(2, "0");
                let seconds = currentDate.getSeconds().toString().padStart(2, "0");

                // 构建时间字符串
                let timeString = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

                console.log(timeString);

                // // 检查是否运行在原生平台
                // if (cc.sys.isNative) {
                //     // 获取设备型号
                //     let deviceModel = "";
                //     if (cc.sys.os === cc.sys.OS_IOS) {
                //         // iOS 平台获取设备型号
                //         deviceModel = jsb.reflection.callStaticMethod("DeviceUtil", "getDeviceModel");
                //     } else if (cc.sys.os === cc.sys.OS_ANDROID) {
                //         // Android 平台获取设备型号
                //         deviceModel = jsb.reflection.callStaticMethod("com/cocos2dx/utils/DeviceUtil", "getDeviceModel", "()Ljava/lang/String;");
                //     }

                //     console.log("Device Model: " + deviceModel);
                // }

                console.log("errorMessage111111"+errorMessage)
                console.log("message111111"+message)
                console.log("fil1111e"+file)
                console.log("line11111"+line)
                console.log("error1111"+error)

                var new_err = {}
                new_err["playerId"] = window["gameData_ctr"].getPlayerInfo().playerId || "0";
                new_err["nickName"] = window["gameData_ctr"].getPlayerInfo().nickName || "0";
                new_err["time"] = timeString;
                new_err["device"] = window["net_ctr"].getDevice() || "0";
                new_err["version"] = window["net_ctr"].version;
                new_err["error"] = line;
                new_err["stack"] = message;
                new_err["error"] = new_err["error"].replace(/[^\w\s]/gi, '');
                new_err["stack"] = new_err["stack"].replace(/[^\w\s]/gi, '');

                if (Array.isArray(error_arr)) {
                    error_arr.push(new_err);
                } else {
                    window["Util"].clearDate("errordata");
                    error_arr = [];
                    error_arr.push(new_err);
                }

                

                var error_json = JSON.stringify(error_arr);

                window["Util"].saveDate("errordata",error_json);
            };
        } else if(cc.sys.isBrowser) {
            // 监听全局错误事件
            window.onerror = (errorMsg, url, lineNumber, column, errorObj) => {
                // 打印错误信息和堆栈
                // console.error("Error: " + errorMsg);
                // console.error("Stack: " + errorObj?.stack);
                // window["Util"].clearDate("errordata");
                console.log("发现错误。收集中")
                var error_arr = [];
                var errordata = window["Util"].getDate("errordata");
                if (errordata)
                {
                    try {
                        error_arr = JSON.parse(errordata);
                    } catch (error) {
                        console.error("错误日记出现异常。重新收集");
                        window["Util"].clearDate("errordata");
                        error_arr = []
                    }
                    
                }

                
                // else{
                //     console.log("错误异常")
                //     return
                // }

                console.log("错误打印",error_arr)

                // 获取当前时间的 Date 对象
                let currentDate = new Date();

                // 格式化时间字符串
                let year = currentDate.getFullYear().toString();
                let month = (currentDate.getMonth() + 1).toString().padStart(2, "0");
                let day = currentDate.getDate().toString().padStart(2, "0");
                let hours = currentDate.getHours().toString().padStart(2, "0");
                let minutes = currentDate.getMinutes().toString().padStart(2, "0");
                let seconds = currentDate.getSeconds().toString().padStart(2, "0");

                // 构建时间字符串
                let timeString = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;

                console.log(timeString);

                // // 检查是否运行在原生平台
                // if (cc.sys.isNative) {
                //     // 获取设备型号
                //     let deviceModel = "";
                //     if (cc.sys.os === cc.sys.OS_IOS) {
                //         // iOS 平台获取设备型号
                //         deviceModel = jsb.reflection.callStaticMethod("DeviceUtil", "getDeviceModel");
                //     } else if (cc.sys.os === cc.sys.OS_ANDROID) {
                //         // Android 平台获取设备型号
                //         deviceModel = jsb.reflection.callStaticMethod("com/cocos2dx/utils/DeviceUtil", "getDeviceModel", "()Ljava/lang/String;");
                //     }

                //     console.log("Device Model: " + deviceModel);
                // }


                var new_err = {}
                let player = window["gameData_ctr"].getPlayerInfo()
                if(player){
                    new_err["playerId"] = player.playerId || "0";
                    new_err["nickName"] = player.nickName || "0";
                }
                
                new_err["time"] = timeString;
                new_err["device"] = window["net_ctr"].getDevice() || "0";
                new_err["version"] = window["net_ctr"].version;
                new_err["error"] = errorMsg;
                new_err["stack"] = errorObj?.stack;
                new_err["error"] = new_err["error"].replace(/[^\w\s]/gi, '');
                new_err["stack"] = new_err["stack"].replace(/[^\w\s]/gi, '');

                if (Array.isArray(error_arr)) {
                    error_arr.push(new_err);
                } else {
                    window["Util"].clearDate("errordata");
                    error_arr = [];
                    error_arr.push(new_err);
                }

                

                var error_json = JSON.stringify(error_arr);

                window["Util"].saveDate("errordata",error_json);

                // 上传错误日志到服务器
                // this.uploadErrorLog(errorMsg, errorObj?.stack);
            };
        }









        // window["Util"].clearDate("errordata");
        

        

        
    },
    uploaderr() {
        if(window["net_ctr"].isLocal)
        {
            return;
        } 
        var errordata = window["Util"].getDate("errordata");
        if (errordata)
        {
            try {
                console.log("错误日记上报");
                var error_arr = JSON.parse(errordata);
                // console.log(error_arr);
                let sendData = {
                    data:error_arr
                }
                // sendData["data"] = error_arr;
                // sendData["data"] = error_arr;

                HttpRequest.HttpPost("https://vnadmin.vn888.tv/logerr.php",sendData).then(function(response:any) {
                    window["Util"].clearDate("errordata");
                    console.log("日记上报成功。清理数据");
                    }, function() {
                        window["Util"].clearDate("errordata");
                        console.log("日记上报成功1。清理数据");
                    })
            

                // 上传错误日志到服务器
                // window["Util"].clearDate("errordata");
            } catch (error) {
                console.error("错误日记出现异常。重新收集");
                window["Util"].clearDate("errordata");
            }

            
        }
        else{
            console.log("没有错误日记");
        }
    }
}