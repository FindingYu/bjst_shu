// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class loopPageView extends cc.Component {

    @property(cc.Label)
    label: cc.Label = null;

    @property(cc.Integer)
    maxPage: number = 4;

    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}

    start () {

    }

    protected onEnable(): void {        
        this.schedule(this.autoPageView,4)
    }

    protected onDisable(): void {
        this.unschedule(this.autoPageView)
    }

    autoPageView(){
        if(!this.node) return
        const pageView = this.node.getComponent(cc.PageView);
        let curIndex = pageView.getCurrentPageIndex();
        if(++curIndex >= this.maxPage){
            this.node.getComponent(cc.PageView).setCurrentPageIndex(curIndex);
            this.scheduleOnce(()=>{
                pageView.scrollToPage(0,0.001);  
            },1)           
            
        }else{
            this.node.getComponent(cc.PageView).setCurrentPageIndex(curIndex)
        }
    }

    onPageView(event:cc.PageView){
        let curIndex = event.getCurrentPageIndex();
        // console.log("onpageview = ",event.getCurrentPageIndex());
        if(curIndex >= this.maxPage){
            this.scheduleOnce(()=>{
                event.scrollToPage(0,0.001);  
            },1)  
        }
        
    }
    // update (dt) {}
}
