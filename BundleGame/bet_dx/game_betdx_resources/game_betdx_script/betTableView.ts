/******************************************
 * @doc 列表循环利用组件.
 * @end
 ******************************************/
const {ccclass, property,menu} = cc._decorator;

@ccclass
@menu('自定义组件/betTableView')
export default class betTableView extends cc.ScrollView {
    /**显示的item */
    @property({type:cc.Node,tooltip:"显示的item"})
    templateItemList:cc.Node[] = [];

    /**可见区域 */
    @property({type:cc.Integer,tooltip:"可见区域"})
    visibleSize: number = 0;
    public get getVisibleSize(): number {
        if(this.visibleSize <= 0){
            if(this.horizontal){
                return this.node.width;
            }else{
                return this.node.height;
            }
        }
        return this.visibleSize;
    }

    /**显示的个数 */
    @property({type:cc.Integer,tooltip:"显示的个数"})
    visibleNum:number = 0;

    /**item间距 */
    @property({type:cc.Integer,tooltip:"item间距"})
    spacing:number = 0;

    /**更新节点回调
     * @param data 节点数据
     * @param item 节点
    */
    private _onUpdateItem:(item: cc.Node,index:number,data?:any) => void
    /**
     * 创建节点回调
     * @param data 节点数据
     * @param itemPool 数据节点池
     * @param itemList 节点数组
     */
    private _onCreateItem:(index:number) => void
    /**
     * 删除节点回调
     * @param item 需要删除的节点
     * @param itemPool 数据节点池
     */
    private _onRemoveItem:() => void
    /**展示的列表节点 */
    showItemList:{itemNode:cc.Node,index:number}[] = [];

    itemNodePool:cc.NodePool = new cc.NodePool();

    /**元数据 */
    dataList:any = null;
    /**元数据长度 */
    dataLenght:any = null;
    /**当前的第一个索引 */
    curIndex:number = 0;
    /**上一次的偏移量 用来判断滚动方向*/
    lastOffset:number = 0;
    /**真实显示的item数量 */
    realShowItemNum:number = 0;

    onLoad(){
        this.node.on('scrolling', this.onScolling, this);
    }

    init(data:any,onUpdateItem:(item: cc.Node,index:number,data?:any) => void,onCreateItem?:(index:number) => void,onRemoveItem?:() => void){
        if(this.dataList){
            this.updataData(data);
        }else{
            this._onUpdateItem = onUpdateItem;
            this._onCreateItem = onCreateItem;
            this._onRemoveItem = onRemoveItem;
            this.setData(data);
            this.updateContentH();

            for (let index = 0; index < this.templateItemList.length; index++) {
                const element = this.templateItemList[index];
                element.removeFromParent();
            }

            this.enabled = false;

            this._initContent();
        }
    }

    getItemNode(){
        let node:cc.Node = this.itemNodePool.get() ;
        if(!node){
            node = cc.instantiate(this.templateItemList[0])
        }
        if(!node.parent){
            this.content.addChild(node);
        }
        return node;
    }

    // getItemNode() {
    //     let node: cc.Node = this.itemNodePool.get();
    //     if (!node) {
    //         node = cc.instantiate(this.templateItemList[0]);
    //         this.content.addChild(node);
    //         this.itemNodePool.put(node); // 创建节点后立即放回对象池
    //     }
    //     return node;
    // }
    


    setData(data:any){
        this.dataList = data;
        this.dataLenght = this.getDataLength();
        if(this.visibleNum == 0){
            let itemSize = this.getItemSize(this.templateItemList[0]) + this.spacing;
            this.visibleNum = Math.ceil(this.getVisibleSize/itemSize) + 1;
        }
        this.realShowItemNum = Math.min(this.visibleNum,this.dataLenght);
    }

    private _initContent(isUpdate:boolean = false){
        if(isUpdate){
            let num = this.realShowItemNum - this.showItemList.length;
            for (let index = 0; index < Math.abs(num); index++) {
                if(num > 0){//大于0说明要增加item
                    let node:cc.Node = this.getItemNode();
                    this.showItemList.push({itemNode:node,index:this.showItemList[this.showItemList.length - 1] ? this.showItemList[this.showItemList.length - 1].index + 1 : index});
                }else{//小于0说明要数据太少了已经不足以超过显示区域了
                    let itemInfo = this.showItemList.pop();
                    if(this.itemNodePool.size() < 15){
                        this.itemNodePool.put(itemInfo.itemNode);
                    }else{
                        itemInfo.itemNode.removeFromParent();
                    }
                    itemInfo = null;
                }
            }

            let lastIndex = this.showItemList[this.showItemList.length -1]?.index;//用于判读数据更新后最后一个item是否已经超过了更新后数据的长度
            if(lastIndex != null){
                let idx = 0;
                for (let index = this.showItemList.length - 1; index >= 0; index--) {
                    const element = this.showItemList[index];
                    if(lastIndex >= this.getDataLength()){
                        element.index = this.getDataLength() - 1 - idx;
                        idx++;
                    }
                    this.setItemPosition(element.index,element.itemNode);
                    this._onUpdateItem(element.itemNode,element.index,this.dataList);
                }
            }
        }else{
            for (let index = 0; index < this.realShowItemNum; index++) {
                let node:cc.Node = this.getItemNode();
                this.showItemList.push({itemNode:node,index:index});
                this.setItemPosition(index,node);
                this._onUpdateItem(node,index,this.dataList);
            }
        }

        if(this.templateItemList[1]){
            if(!this.templateItemList[1].parent){
                this.content.addChild(this.templateItemList[1]);
            }
            this.templateItemList[1].setPosition(this.getContentSize() - this.getItemSize(this.templateItemList[1])/2,0);
            this.templateItemList[1].active = false;
            this.updateTemplate1();
        }

        this.enabled = true;
    }

    updateContentH(){
        let size = this.getDataLength() * this.getItemSize(this.templateItemList[0]) + (this.getDataLength() - 1) * this.spacing;
        if(this.templateItemList[1]){
            size += this.getItemSize(this.templateItemList[1]);
        }
        this.setContentSize(size);
    }

    onScolling(){
        if(!this.checkOnScolling() || this.showItemList.length <= 0) return;

        let offset = Math.abs(this.getViewScrollOffset());
        if(!this.updateTemplate1()){
            if(this.templateItemList[1]){
                this.templateItemList[1].active = false;
                this._onUpdateItem(this.templateItemList[1],null,this.dataList);
            }

            let showItemLength = this.showItemList.length;
            //更新左边或者上边
            let updateL = ()=>{
                let item:cc.Node = this.showItemList[0].itemNode;
                if(Math.abs(this.getItemPos(item)) + this.getItemSize(item)/2 < offset && this.showItemList[showItemLength - 1].index + 1 < this.getDataLength()){
                    let itemObj = this.showItemList.shift();
                    let lastObj = this.showItemList[showItemLength - 2];
                    item = itemObj.itemNode;
                    this.showItemList.push(itemObj);
                    
                    this.setItemPosition(lastObj.index + 1,item);
                    itemObj.index = lastObj.index + 1;
                    this._onUpdateItem(this.showItemList[showItemLength - 1].itemNode,itemObj.index,this.dataList);
                    updateL();
                }
            }
            
            //更新右边或者下边
            let updateR = ()=>{
                let itemObj = this.showItemList[showItemLength - 1];
                let itemSize = this.getItemSize(this.showItemList[0].itemNode);
                if(Math.abs(this.getItemPos(itemObj.itemNode)) + itemSize/2 > offset + this.realShowItemNum * itemSize + ((this.realShowItemNum - 1) * this.spacing) && this.showItemList[0].index - 1 >= 0){
                    this.showItemList.pop();
                    this.showItemList.unshift(itemObj);
                    itemObj.index = this.showItemList[1].index - 1;
                    this.setItemPosition(itemObj.index,itemObj.itemNode)
                    this._onUpdateItem(itemObj.itemNode,itemObj.index,this.dataList);
                    updateR();
                }
            }
            if(offset  - this.lastOffset > 0){
                updateL();
            }else{
                updateR();
            }
            this.lastOffset = offset;
        }
    }

    checkOnScolling(){
        if(this.horizontal){
            if(this.templateItemList[1]){
                if(this.getViewScrollOffset() > 0 || this.getViewScrollOffset() < -this.getContentSize()) return false;
            }else{
                if(this.getViewScrollOffset() > 0 || -this.getViewScrollOffset() + this.getVisibleSize > this.getContentSize()) return false;
            }
        }else{
            if(this.templateItemList[1]){
                if(this.getViewScrollOffset() < 0 || this.getViewScrollOffset() > this.getContentSize()) return false;
            }else{
                if(this.getViewScrollOffset() < 0 || this.getViewScrollOffset() + this.getVisibleSize > this.getContentSize()) return false;
            }
        }

        return true;
    }

    updateTemplate1(){
        let offset = Math.abs(this.getViewScrollOffset());
        if(Math.ceil((offset + this.getVisibleSize)/this.getItemSize(this.templateItemList[0])) > this.getDataLength() && this.templateItemList[1]){
            if(this.templateItemList[1]){
                if(!this.templateItemList[1].active){
                    this.templateItemList[1].active = true;
                }
    
                this._onUpdateItem(this.templateItemList[1],null,this.dataList);
            }
            return true;
        }

        return false;
    }

    /**根据滚动方向设置item位置 */
    setItemPosition(index:number,node:cc.Node){
        if(this.horizontal){
            node.setPosition((index * (node.width + this.spacing)) + node.width/2,0);
        }else{
            node.setPosition(0,-((index * (node.height + this.spacing)) + node.height/2));
        }
    }

    /**根据滚动方向获取item宽度或者高度 */
    getItemSize(node:cc.Node){
        if(this.horizontal){
            return node.width;
        }else{
            return node.height;
        }
    }

    /**根据滚动方向获取视图的偏移 */
    getViewScrollOffset(){
        if(this.horizontal){
            return this.getScrollOffset().x;
        }else{
            return this.getScrollOffset().y;
        }
    }

    /**根据滚动方向获取内容的宽度或者高度 */
    getContentSize(){
        if(this.horizontal){
            return this.content.width;
        }else{
            return this.content.height;
        }
    }

    /**根据滚动方向设置内容的宽度或者高度 */
    setContentSize(size:number){
        if(this.horizontal){
            this.content.width = size;
        }else{
            this.content.height = size;
        }
    }

    /**获取item的位置 */
    getItemPos(node:cc.Node){
        if(this.horizontal){
            return node.x;
        }else{
            return node.y;
        }
    }
    /**更新所有数据 */
    updataData(data:any){
        if(!data){
            console.log("betTableView数据错误");
            return;
        }
        if(this.dataLenght == this.getDataLength(data)){//是否可以>=???
            this.setData(data);
            this.showItemList.forEach((itemObj)=>{
                this._onUpdateItem(itemObj.itemNode,itemObj.index,this.dataList);
            })
        }else{
            this.setData(data);
            this.updateContentH();
            this._initContent(true);
        }
    }

    /**更新指定数据 */
    updataDataByIdx(index:any){
        if(!this.dataList[index]){
            console.log("betTableView数据错误");
            return;
        }
        for (let index = 0; index < this.showItemList.length; index++) {
            const element = this.showItemList[index];
            if(element.index == index){
                this._onUpdateItem(element.itemNode,index,this.dataList);
                break;
            }
        }
    }

    getMinShowIndex(){
        return this.showItemList[0].index;
    }

    getDataLength(data:any = this.dataList){
        if(!data){
            return 0;
        }

        return  data.length != null ? data.length : data.size;
    }

    onDestroy(){
        this.templateItemList.forEach((itemNode)=>{
            itemNode.removeFromParent();
        })
        this.itemNodePool.clear();
    }
}
