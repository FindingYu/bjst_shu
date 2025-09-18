import { md5 } from "./Encrypt/Md5"

class UrlImgUtil  {
    private static loadCallBack:{[key:string]:cc.Sprite[]} = {}
    private static loadState:{[key:string]:boolean} = {}

    /**
     * 加载网络图片
     * @param sp 图片节点
     * @param url url
     * @param savePath 缓存路径，相对路径，根路径在writablePath，路径不要以/结尾
     */
    static loadImage(sp:cc.Sprite,url:string,savePath:string){
        if(!url || (url.search("http://") == -1 && url.search("https://") == -1)){
            return
        }
        
        // console.log("=====url = ",url)
        if(cc.sys.isNative){
            let suffix = "png"
            let lastPointPos = url.substr(-4, 4).lastIndexOf(".")
            if(lastPointPos > 0){
                suffix = url.substr(-4, 4).substr(lastPointPos+1)
            }

            let fileName = `/${md5(url)}.${suffix}`
            let writablePath = jsb.fileUtils.getWritablePath()
            let filePath = writablePath + savePath + fileName
            let loadFile = (spList:cc.Sprite[])=>{
                //@ts-ignore
                for (let i = 0; i < spList.length; i++) {
                    let element = spList[i];
                    if(cc.isValid(element.node)){
                        cc.loader.load(filePath, function(err:any, texture:any){
                            if( !err && cc.isValid(element.node) ){
                                // console.log("本地图片加载成功：",filePath)
                                element.spriteFrame = new cc.SpriteFrame(texture);
                            }
                        });
                    }
                }
                this.loadCallBack[url] = []
            }
            let setloadCallBackData = (sp:cc.Sprite)=>{
                if(!this.loadCallBack[url]){
                    this.loadCallBack[url] = []
                    this.loadCallBack[url].push(sp)
                }else{
                    this.loadCallBack[url].push(sp)
                }
            }
            if(jsb.fileUtils.isFileExist(filePath)){
                // console.log("图片已存在 直接加载：",filePath)
                loadFile([sp])
            }else{
                // console.log("图片不存在 远程下载：",url)
                if(!this.loadState[url]){
                    this.loadState[url] = true
                    setloadCallBackData(sp)
                    this.downLoaderImg(url,savePath,filePath,(isLoadSucess:any)=>{
                        if(isLoadSucess){
                            // console.log("下载网络图片成功：",filePath)
                            loadFile(this.loadCallBack[url])
                        }else{
                            // console.log("下载网络图片失败：",url)
                        }
                        this.loadState[url] = false
                    })
                }else{
                    setloadCallBackData(sp)
                }
            }
        }else{
            if(url.substr(-4, 4) === ".png" || url.substr(-4, 4) === ".jpg" || url.substr(-5, 5) === ".jpeg"){

            }else{
                url += "?head=head.png"
            }

            if (cc.sys.platform === cc.sys.WECHAT_GAME) {
                if (url.indexOf('http://thirdwx') != -1) {
                    url = url.replace('http://thirdwx', 'https://wx')
                }else if (url.indexOf('https://thirdwx') != -1) {
                    url = url.replace('https://thirdwx', 'https://wx')
                }
            }

            cc.loader.load(url,(err:any,texture:any)=>{
                if( !err && cc.isValid(sp.node) ){
                    sp.spriteFrame = new cc.SpriteFrame(texture);
                }
            })
        }
    }

    /**
     * 下载网络图片
     * @param url 网络路径
     * @param savePath 保存路径
     * @param fileName 文件绝对路径
     * @param callBack 回调
     */
    private static downLoaderImg(url:string,savePath:string,fileName:string,callBack:Function){
        if(cc.sys.isNative){
            this.crateFilePath(savePath)
            const xhr = new XMLHttpRequest()
            xhr.onreadystatechange = ()=>{
                if(xhr.readyState === 4 && xhr.status === 200){
                    if(xhr.response){
                        const u8a = new Uint8Array(xhr.response)
                        //@ts-ignore
                        jsb.fileUtils.writeDataToFile(u8a,fileName)
                        if(callBack){
                            callBack(true)
                        }
                        return
                    }
                }
            }
            xhr.responseType = "arraybuffer"
            xhr.open("GET",url,true)
            xhr.send()
        }
    }

    /**
     * 创建路径
     * @param savePath 保存路径，路径不要以/结尾
     */
    private static crateFilePath(savePath:string){
        if(cc.sys.isNative){
            let dirArr = savePath.split("/")
            let dir = jsb.fileUtils.getWritablePath()
            for (let i = 0; i < dirArr.length; i++) {
                const element = dirArr[i];
                dir += element+"/"
                if(!jsb.fileUtils.isDirectoryExist(dir)){
                    jsb.fileUtils.createDirectory(dir)
                }
            }
        }
    }

    /**
     * uint8Array转base64
     * @param array uint8Array
     */
    private static arrayBufferToBase64(array:Uint8Array) {
        var length = array.byteLength;
        var table = ['A','B','C','D','E','F','G','H',
                     'I','J','K','L','M','N','O','P',
                     'Q','R','S','T','U','V','W','X',
                     'Y','Z','a','b','c','d','e','f',
                     'g','h','i','j','k','l','m','n',
                     'o','p','q','r','s','t','u','v',
                     'w','x','y','z','0','1','2','3',
                     '4','5','6','7','8','9','+','/'];
        var base64Str = '';
        for(var i = 0; length - i >= 3; i += 3) {
            var num1 = array[i];
            var num2 = array[i + 1];
            var num3 = array[i + 2];
            base64Str += table[num1 >>> 2]
                + table[((num1 & 0b11) << 4) | (num2 >>> 4)]
                + table[((num2 & 0b1111) << 2) | (num3 >>> 6)]
                + table[num3 & 0b111111];
        }
        var lastByte = length - i;
        if(lastByte === 1) {
            var lastNum1 = array[i];
            base64Str += table[lastNum1 >>> 2] + table[((lastNum1 & 0b11) << 4)] + '==';
        } else if(lastByte === 2){
            var lastNum1 = array[i];
            var lastNum2 = array[i + 1];
            base64Str += table[lastNum1 >>> 2]
                + table[((lastNum1 & 0b11) << 4) | (lastNum2 >>> 4)]
                + table[(lastNum2 & 0b1111) << 2]
                + '=';
        }
        return base64Str;
    }
}


export default UrlImgUtil