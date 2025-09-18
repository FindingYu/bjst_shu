// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";



const {ccclass, property} = cc._decorator;

const direct = cc.Enum({
    horizontal:0,
    vertical:1
})
@ccclass
export default class customScrollList extends BaseComponent {
    @property({type:direct})
    dir:number = direct.horizontal;
    
    @property({type:cc.Integer,tooltip:"行或者列的数量,取决于横向还是竖向,用于位置"})
    num = 2;
    @property({type:cc.Integer,tooltip:"行或者列的数量,取决于横向还是竖向,用于位置"})
    pageNum = 3;
    @property({type:cc.Integer,tooltip:"可以显示的尺寸"})
    limitDistance = 700;
    @property({type:customScrollList,tooltip:"关联的滚动外容器"})
    outScrollView = null;

    @property(cc.Node)
    item: cc.Node = null;

    @property(cc.Node)
    content: cc.Node = null;

    @property(cc.Node)
    gameTouch: cc.Node = null;

    @property({
        displayName: "刷新子项函数",
        tooltip: "用于刷新子项的显示内容",
        type: cc.Component.EventHandler,
    })
    public flushFunc = [];

    @property({
        displayName: "刷新子项是否显示",
        tooltip: "用于刷新子项的显示内容",
        type: cc.Component.EventHandler,
    })
    public flushFunc2 = [];

    _curPage = -1;
    
    public set curPage(v : number) {
        // if(v == this._curPage) return;
        // console.log("this._curPage == ",this._curPage);
        this._curPage = Math.abs(v);
        this._flushCallFunc2(this._curPage);
        this.unschedule(this.updateCurpage);
    }
    


    public _dataList: any[] = [];
    get dataList(): Array<any> {
        return this._dataList;
    }
    set dataList(newdata: Array<any>) {
        this._dataList = newdata;
        this.notify(this._dataList, newdata);
    }
    onLoad () {
        this.gameTouch.on(cc.Node.EventType.TOUCH_START,this.onEventStart,this,false);
        this.gameTouch.on(cc.Node.EventType.TOUCH_END,this.onEventEnd,this,false);
        this.gameTouch.on(cc.Node.EventType.TOUCH_MOVE,this.onEventMove,this,false);
        this.gameTouch.on(cc.Node.EventType.TOUCH_CANCEL,this.onEventCancel,this,false)
        this.gameTouch.on(cc.Node.EventType.MOUSE_WHEEL,this.onMouseWheel,this,false)

        this.gameTouch._touchListener.setSwallowTouches(false);
    }

    updateListShow(){

    }


    notify(dataList,newData){
        this.flushItem();        
    }

    flushItem(){
        for (let j in this.dataList) {
            let _info = this.dataList[j];
            let _node = this.getItem(_info.itemType);//如果使用多子项目模式,则数据上要带itemType的字段
            _node.active = true;
            this._flushCallFunc(_node, _info, Number(j));
            
        }
        
        this.scheduleOnce(this.updateCurpage)
    }

    updateCurpage(){
        this.curPage = 0;
    }
    getItem(key: string = "") {
        let _item;
        for (let i in this.content.children) {
            let _node = this.content.children[i];
            if (!_node.active) {
                _node.active = true;
                _item = _node;
                break;
            }
        }
        if (!_item) {
            _item = this.createItem(key);
            if (this.node.getComponent(cc.PageView)) {
                this.node.getComponent(cc.PageView).addPage(_item);
            } else {
                _item.parent = this.content;
            }

            _item.active = true;
            // console.log("创建新的 item");
        }
        return _item;
    }

    multipleType = false;
    createItem(key: string = "") {
        var _item;
        if (this.multipleType) {
            //多子项模式,通过 itemType 获取对应的子项模板
            _item = cc.instantiate(this.getItemTemp(key));
        } else {
            //单子项模式
            _item = cc.instantiate(this.item);
        }
        return _item;
    }

    getItemTemp(key: string) {
        // for (let i in this.multipleItem) {
        //     let _temp = this.multipleItem[i];
        //     if (_temp.itemType == key) {
        //         return _temp.itemNode;
        //     }
        // }
    }

    _flushCallFunc(item: cc.Node, data: any, index: number){
        if (this.flushFunc) {
            if (this.flushFunc.length) {
                for (let k in this.flushFunc) {
                    let _event = this.flushFunc[k];
                    let _tar = _event.target;
                    let _script = _tar.getComponent(_event._componentName);
                    let _flushFunc = _script[_event.handler].bind(_script);
                    _flushFunc(item, data, index);
                }
            }
        }
    }

    _flushCallFunc2(index){
        if (this.flushFunc2) {
            if (this.flushFunc2.length) {
                for (let k in this.flushFunc2) {
                    let _event = this.flushFunc2[k];
                    let _tar = _event.target;
                    let _script = _tar.getComponent(_event._componentName);
                    let _flushFunc = _script[_event.handler].bind(_script);
                    _flushFunc(this.content,index,this.num,this.pageNum,this.limitDistance,_event.customEventData);
                }
            }
        }
    }

    

    _touchId
    _lastPos
    _startTouchTime = 0;
    _startAutoMove = false;
    _scrollSpeed = 0;
    inertiaScale = 1;
    _startMove = false;
    onEventStart(event:cc.Touch){
        if(this.outScrollView) {
            this.outScrollView.onEventStart(event);
        }
        let compareDis = this.dir == direct.horizontal?this.content.width :this.content.height;
        if(compareDis <= this.limitDistance) return;
        // if(event.getID() != this._touchId && this._touchId != null){
        //     return
        // }
        // if(this._startAutoMove){
        //     return
        // }
        this._touchId = event.getID();
        this._lastPos = event.getLocation();
        this._startTouchTime = new Date().getTime();
        this._scrollSpeed = 0;
    }
 
    onEventEnd(event:cc.Touch){
        if(this.outScrollView) {
            this.outScrollView.onEventEnd(event);
        }
        let compareDis = this.dir == direct.horizontal?this.content.width :this.content.height;
        if(compareDis <= this.limitDistance) return;
        if(event.getID() != this._touchId){
            return
        }
        if(this._startAutoMove){
            return
        }
        this._touchId = null
        let nowPos = event.getLocation()
        let startPos = event.getStartLocation()
        this._scrollSpeed = (nowPos.x - startPos.x)/(new Date().getTime()-this._startTouchTime)
        if(this._scrollSpeed > 1.4){
            this._scrollSpeed = 1.4
        }else if(this._scrollSpeed < -1.4){
            this._scrollSpeed = -1.4
        }
        this._scrollSpeed *= this.inertiaScale
        this._startMove = true
    }
 
    onEventMove(event:cc.Touch){
        if(this.outScrollView) {
            this.outScrollView.onEventMove(event);
        }
        let compareDis = this.dir == direct.horizontal?this.content.width :this.content.height;
        if(compareDis <= this.limitDistance) return;
        // if(event.getID() != this._touchId){
        //     return
        // }
        // if(this._startAutoMove){
        //     return
        // }
        if(!this._lastPos) return
        if(this.dir == direct.horizontal){
            let difX = event.getLocation().x - this._lastPos.x;
            let difY = event.getLocation().y - this._lastPos.y;
            if(Math.abs(difX) > Math.abs(difY)){
                this.scrollMove(event.getLocation().x - this._lastPos.x)
                this._lastPos = event.getLocation()
            }
            
        }else{
            let difX = event.getLocation().x - this._lastPos.x;
            let difY = event.getLocation().y - this._lastPos.y;
            if(Math.abs(difX) < Math.abs(difY)){
                this.scrollMove(difY)
                this._lastPos = event.getLocation()
            }
        }
        
        
    }
 
    onEventCancel(event:cc.Touch){
        if(this.outScrollView) {
            this.outScrollView.onEventCancel(event);
        }
        let compareDis = this.dir == direct.horizontal?this.content.width :this.content.height;
        if(compareDis <= this.limitDistance) return;
        if(event.getID() != this._touchId){
            return
        }
        if(this._startAutoMove){
            return
        }
        this._touchId = null
        let nowPos = event.getLocation()
        let startPos = event.getStartLocation()
        this._scrollSpeed = (nowPos.x - startPos.x)/(new Date().getTime()-this._startTouchTime)
        if(this._scrollSpeed > 1.4){
            this._scrollSpeed = 1.4
        }else if(this._scrollSpeed < -1.4){
            this._scrollSpeed = -1.4
        }
        this._scrollSpeed *= this.inertiaScale
        this._startMove = true
    }

    onMouseWheel(event: cc.Event.EventMouse){
        const delta = event.getScrollY(); // 向上滚为正，向下滚为负
        // cc.log("滚轮滚动值:", delta);        
        let compareDis = this.dir == direct.horizontal?this.content.width :this.content.height;
        if(this.outScrollView) {
            this.outScrollView.onMouseWheel(event);
        }else{
            if(compareDis <= this.limitDistance) return;
            if(this.dir == direct.horizontal){
                this.scrollMove(delta)
                
            }else{
                this.scrollMove(-delta)
            }
        }
        // this.scrollMove(delta)
    }

    scrollMove(dir,step=8){
        let tempDir = Math.abs(dir);
        while (tempDir > step) {
            this.moveItem(dir,step)
            tempDir -= step
        }
        this.moveItem(dir,tempDir)
    }

    moveItem(dir,tempDir){
        //横向 大于0往右
        if(this.dir == direct.horizontal){
            if(dir > 0){            
                this.content.x+= tempDir;
                if(this.content.x > 0){
                    this.content.x = 0;
                }
            }else{
                this.content.x-= tempDir;
                if(this.content.x < -(this.content.width-this.limitDistance)){
                    this.content.x = -(this.content.width-this.limitDistance);
                }
            }

            this.curPage = Math.floor(this.content.x/this.limitDistance);
        }else{
            //竖向 大于0向上
            if(dir > 0){            
                this.content.y+= tempDir;
                if(this.content.y > (this.content.height-this.limitDistance)){
                    this.content.y = this.content.height-this.limitDistance;
                }
            }else{
                this.content.y-= tempDir;
                if(this.content.y < 0){
                    this.content.y = 0;
                }
            }

            this.curPage = Math.floor(this.content.y/this.limitDistance);
        }
        
    }

    //dis 具体位置(含方向)
    setContentDistance(dis){
        if(this.dir == direct.horizontal){
            cc.tween(this.content)
            .to(0.1,{x:dis})
            .call(()=>{
                this.curPage = Math.floor(this.content.x/this.limitDistance);
            })
            .start();
            //dis > 0 向右
            // this.scrollMove(dis-this.content.x,50);
        }else{
            //竖向 大于0向上
            
            cc.tween(this.content)
            .to(0.1,{y:dis})
            .call(()=>{
                this.curPage = Math.floor(this.content.y/this.limitDistance);
            })
            .start();
            // this.scrollMove(dis-this.content.y,50);
        }
    }
}
