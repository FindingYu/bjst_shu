const {ccclass, property} = cc._decorator;

@ccclass
export default class DownLoadTool {

    private downProgress:Function = null;
    private downResult:Function = null;

    private compressProgress:Function = null;
    private compressResult:Function = null;

    private downloader:any = null;

    private static _instance: DownLoadTool = null!; //单例
    public static getInstance(): DownLoadTool {
        if (this._instance == null) {
            this._instance = new DownLoadTool();
        }
        return this._instance;
    }

    /**
     * @param url 下载地址
     * @param storagePath 下载保存目录
     * @param downProgress 下载进度回调
     * @param downResult 下载结果回调
     */
    downLoadFile(url:string,storagePath:string,downProgress?:Function,downResult?:Function) {
        this.downProgress = downProgress
        this.downResult = downResult

        if(!this.downloader){
            if(jsb.CurlDown){
                this.downloader = new jsb.CurlDown();

                this.downloader.setOnDownLoadResult((resultCode: number, filePath:string) => {
                    // console.log("下载结果",resultCode,filePath)
                    this.downloader = null
                    this.downResult && this.downResult(resultCode,filePath)
                });
    
                this.downloader.setOnDownLoadProgress((downSize: number, totalSize: number, speed: string) => {
                    // console.log("下载速度",speed)
                    this.downProgress && this.downProgress(downSize,totalSize,speed)
                });

                this.downloader.createDownloadFileTask(url, storagePath);//创建下载任务
            }else{
                let pos = url.lastIndexOf("/") + 1
                let fileName = url.substring(pos,url.length)
                storagePath = storagePath + fileName

                if(jsb.fileUtils.isFileExist(storagePath)){
                    this.downResult && this.downResult()
                }else{
                    this.downloader = new jsb.Downloader();

                    this.downloader.setOnFileTaskSuccess((task: jsb.DownloaderTask) => {
                        this.downloader = null
                        this.downResult && this.downResult()
                    });

                    //文件断点续传totalBytesExpected是期待下载大小
                    let tempfullPath = storagePath + ".tmp"
                    let downloadedSize = 0
                    if(jsb.fileUtils.isFileExist(tempfullPath)){
                        downloadedSize = jsb.fileUtils.getFileSize(tempfullPath)
                    }
        
                    this.downloader.setOnTaskProgress((task: jsb.DownloaderTask, bytesReceived: number, totalBytesReceived: number, totalBytesExpected: number) => {
                        this.downProgress && this.downProgress(totalBytesReceived,(totalBytesExpected + downloadedSize))
                    });

                    this.downloader.createDownloadFileTask(url, storagePath);//创建下载任务
                }
            }
        }
    }

    /**
     * @param fullPath 解压文件目录
     * @param compressProgress 解压进度回调
     * @param compressResult 解压结果回调
     */
    compressZip(fullPath:string,compressProgress?:Function,compressResult?:Function){
        this.compressProgress = compressProgress
        this.compressResult = compressResult
        
        if(!this.downloader){
            this.downloader = new jsb.CurlDown();
        }

        this.downloader.setOnDecompressProgress((compressSize: number, totalCompressSize: number) => {
            this.compressProgress && this.compressProgress(compressSize,totalCompressSize)
        });

        this.downloader.setOnDecompressResult((resultCode: number) => {
            this.downloader = null
            this.compressResult && this.compressResult(resultCode)
        });

        this.downloader.createDecompressFileTask(fullPath)
    }
}
