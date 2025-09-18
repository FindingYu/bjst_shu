import { FISH_VERSION } from "../../Config/LoginConfig";

const { ccclass, property } = cc._decorator;

interface ICallBack{
    callBack:() => Promise<Function>,
    target ?: any,
    arg ?:any,
    percent ?: number,
}

@ccclass()
export class LoadingResource extends cc.Component {

    @property(cc.Node)
    contentNode:cc.Node = null!;

    @property(cc.Label)
    percent:cc.Label = null!;

    @property(cc.Node)
    desc:cc.Node = null

    @property(cc.Node)
    progress:cc.ProgressBar|null = null

    @property(cc.Label)
    version:cc.Label = null

    private callBackList:Array<ICallBack> = [];
    /**当前运行的函数索引 */
    private _callIndex = 0;
    /**当前函数运行时的进度 */
    private _percent:number = 0;
    /**恢复延时播放 */
    private hideTimer: any = null; 
    /**上一个运行完是的进度 */
    private lastProgress: any = null; 
    
    protected onEnable(): void {
        this.node.x = 0;
        this.node.y = 0;
    }
    init(desc:any,contentNode:cc.Node = null){
        console.log("LoadingResource初始化")
        this.contentNode.removeAllChildren()
        contentNode && this.contentNode.addChild(contentNode)
        this.node.active = true
        this._percent = 0
        this._callIndex = 0
        this.setPercent(this._percent)
        this.callBackList = []

        this.showLoadAnima();
        this.version.string = FISH_VERSION;
    }

    async setPercent(per:number) {
        // console.log("测试点 设置进度条 ", per);
        this.progress.progress = per/100;
        if (per >= this._percent) {
            this._percent = Math.min(per,100);
            
            this.percent.string = this._percent.toFixed(0) + '%';

            if(this._percent >= 100)
            {
                this.hideTimer = setTimeout(() => {
                    this.hideLoad()
                }, 500);
            }
        }
    }

    showLoadAnima(){
        this.desc.children.forEach((node)=>{
            node.active = false;
        })

        let idx = 0;
        let anima = ()=>{
            if(!this.node.active){
                this.unschedule(anima);
                return;
            }
            this.desc.children.forEach((node,index)=>{
                node.active = idx%3 >= index;
            })
            idx++;
        }
        this.schedule(anima,0.5);
    }

    hideLoad(){
        if (this.hideTimer) {
            clearTimeout(this.hideTimer); 
            this.hideTimer = null
        }

        this.init("");
        this.node.active = false
    }

    /**
     * 添加加载过程中的运行的函数
     * @param callBack 函数实体
     * @param target 函数调用者
     */
    setLoadCallBack(callBack:Function,percent?:number,target?:any){
        this.callBackList.push({percent:percent,target:target||null,callBack:async ()=>{
            return new Promise<Function>((resolve)=>{
                if(target){
                    Function.call(callBack).bind(target,resolve,this.loadPercent.bind(this));
                }else{
                    callBack(resolve,this.loadPercent.bind(this));
                }
            })
        }});
    }

    /**
    * 每个任务回调设置进度
    */  
    loadPercent(percent:any){
        if (cc.isValid(this.node)) {
            let element = this.callBackList[this._callIndex];
            if(!element || element.percent == undefined) return;
            this.setPercent(this.lastProgress + (element.percent - this.lastProgress) * percent); 
        }
    }

    /**
    * 开始异步加载
    */
    async startLoad(){
        let addNum = 0
        this.callBackList.forEach((_element,_index) => {
            if (_element.percent == null) {
                if(_index == this.callBackList.length - 1){
                    _element.percent = Math.floor(100 - addNum);
                }else{
                    _element.percent = Math.floor((100 - addNum)/this.callBackList.length - _index - 1);
                    addNum += _element.percent;
                }
            }else{
                addNum += _element.percent;
            }
        });

        this.lastProgress = 0;
        let start = async (index)=>{
            const element = this.callBackList[index];
            this._callIndex = index;
            if(element?.callBack){
                await element.callBack().then((call:Function)=>{
                    this.lastProgress = element.percent;
                    this.setPercent(element.percent);
                    if (call) {
                        call()
                    }

                    if (index == this.callBackList.length - 1) {
                        this.callBackList = [];
                        this._callIndex = 0;
                        return;
                    }
                    
                    ++index;
                    start(index)
                })
            }else{
                ++index;
                if(index < this.callBackList.length){
                   start(index);
                }
            }
        }

        start(0)
    }
    /**获取当前加载进度 */
    getPercent():number{
        return this._percent;
    }
}