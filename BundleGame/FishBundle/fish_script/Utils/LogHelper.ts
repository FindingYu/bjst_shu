import { IS_RELEASE, LOGSERVER_URL } from "../Data/GlobalDefine";

const {ccclass, property} = cc._decorator;
/*非正式版本android会有log输出到本地*/
@ccclass
export default class LogHelper {
    constructor(){

    }
    private logList:any = []
    private MaxLog = 1000
    private delateLog = 100
    Log(subst: any[]){
        let exception:any = [];
        subst.forEach(element =>{
            if(this.isString(element) || this.isNumber(element)){
                exception.push(element)
            }else{
                if(element){
                    if(element.destroy){
                        exception.push("object")
                    }else{
                        exception.push(JSON.stringify(element))
                    }
                }else{
                    exception.push("null")
                }
            }        
        })
        if(exception.length > 0){
            let data = JSON.stringify(exception)
            this.logList.push(data)
            if(!IS_RELEASE){
                this.writeLogFile(data)
            }
        }
        this.updateLogList()
    }

    private isString(s:any){
        return typeof s === "string"
    }

    private isNumber(n:any){
        return typeof n === "number"
    }

    private updateLogList(){
        if(this.logList.length > this.MaxLog){
            for (let index = 0; index < this.delateLog; index++) {
                this.logList.shift()
            }
        }
    }

    private writeLogFile(str:string){
        if(cc.sys.platform === cc.sys.ANDROID){
            jsb.reflection.callStaticMethod("org/cocos2dx/javascript/utils/PhoneTool", "writeLog", 
            "(Ljava/lang/String;Ljava/lang/String;)V",new Date().toLocaleString() + str,this.getLogFileName())
        }
    }

    private getLogFileName(){
        let date = new Date()
        let year = date.getFullYear()
        let month = date.getMonth() + 1
        let day = date.getDate()
        let hour = date.getHours()
        let filename = year + "_" + month + "_" + day + "_" + hour + ".log"

        return filename
    }
}
declare global {
    interface Window { logHelper: LogHelper; }
}
window.logHelper = new LogHelper()
if(cc.sys.isNative){
    // @ts-ignore
    window.__errorHandler = function (filename:any,lineNumber:any,message:any,error:any) {
        let exception:any = {}
		exception.filename = filename;
		exception.lineNumber = lineNumber;
		exception.message = message;
		exception.error = error;
        console.log(JSON.stringify(exception));
        //TODO: 发送请求上报异常
        let platformStr = "";
        if (cc.sys.platform === cc.sys.IPHONE || cc.sys.platform === cc.sys.IPAD || cc.sys.platform === cc.sys.MACOS) {
            platformStr = "iOS";
        }else if(cc.sys.platform === cc.sys.ANDROID) {
            platformStr = "Android";
        }
        var xhr = new XMLHttpRequest();
        xhr.open("POST", LOGSERVER_URL, true);
        xhr.setRequestHeader("Content-Type" , "application/x-www-form-urlencoded");
        xhr.send("logs=" + "[" + IS_RELEASE + " " + platformStr + "] " + JSON.stringify(exception));
	};
}

