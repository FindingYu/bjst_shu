import { BundleMgr } from "./BundleManager";
const { ccclass, property } = cc._decorator;

//提前配置表格数据
//策划配置csv表格必须按照格式来 第一行字段名称 第二行字段类型 第三行中文描叙
const csvFile = [
]

@ccclass
export default class CsvManager {

    private static _instance: CsvManager = null!; //单例
    public static getInstance(): CsvManager {
        if (this._instance == null) {
            this._instance = new CsvManager();
        }
        return this._instance;
    }

    private csvCfg:{[index:string]:any} = {}

    //加载表格数据
    async loadCsvCfg(progress:Function|null,callback:Function|null){
        for (let index = 0; index < csvFile.length; index++) {
            const csvFileName = csvFile[index];
            let arrs = await this.analysisCsv(csvFileName);
            this.csvCfg[csvFileName] = arrs
            if (progress) {
                progress(index + 1,csvFile.length)
            }
        }

        if (callback) {
            // console.log("加载csv表格成功")
            callback()
        }
    }

    //解析表格数据
    analysisCsv(csvFileName:any){
        return new Promise<{ [index: number]: any }>((resolve,reject)=>{
            BundleMgr.getInstance().loadRes4Bundle("CsvConfig",csvFileName,null,(error: Error, csvData: cc.Asset) => {
                if (error) {
                    reject(null)
                }
                else{
                    let lineStr = csvData.toString().split('\r\n');
                    let titles = lineStr[0].split( ",")  //第一行标题 可以作为字段
                    let types = lineStr[1].split( ",")   //第二行类型
                    let desc = lineStr[2].split( ",")    //第三行中文描述
        
                    //从第三行开始 正式数据
                    let arrs: { [index: number]: any } = {}; 
                    for (let i = 3; i < lineStr.length; i++) {
                        const element = lineStr[i];
                        if (element != "") {
                            let content = element.split(",") 
                            let index = Number(content[0])
        
                            let nodeData: { [index: string]: any } = {}
                            for (let j = 1; j < content.length; j++) {
                                if (typeof content[j] === "number" ) {
                                    nodeData[titles[j]] =  Number(content[j])
                                }else{
                                    nodeData[titles[j]] =  content[j]
                                }
                            }
                            arrs[index] = nodeData
                        }
                    }
                    resolve(arrs)
                }
            });
        })
    }

    //获取表格数据
    getCsvCfgByName(csvFileName:any)
    {
        if (this.csvCfg[csvFileName]) {
            return this.csvCfg[csvFileName]
        }
        // console.log(`没有加载 ${csvFileName} 表格`)
    }
}