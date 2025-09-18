/**
 * 普通的滚动容器，封装了一些便利的方法  
 * itemType 子项类型
 */
const { ccclass, property } = cc._decorator;
@ccclass('zhaomultipleItemMsg')
export class zhaomultipleItemMsg {
    @property({
        displayName: "子项类型",
        tooltip: "子项类型",
    })
    public itemType = "";
    @property({
        displayName: "子项模板",
        tooltip: "列表容器里的子项模板",
        type: cc.Node,
    })
    public itemNode: cc.Node | null = null;
}
@ccclass
export default class zhaoScrollViewCtr extends cc.Component {
    @property({
        displayName: "content节点",
        tooltip: "content节点",
        type: cc.Node,
    })
    public connect: cc.Node | null = null;
    @property({
        displayName: "子项模板",
        tooltip: "列表容器里的子项模板",
        type: cc.Node,
        visible: function () {
            return !this.multipleType;
        },
    })
    public itemNode: cc.Node | null = null;
    @property({
        displayName: "子项模板",
        tooltip: "列表容器里的子项模板",
        type: [zhaomultipleItemMsg],
        visible: function () {
            return this.multipleType;
        },
    })
    public multipleItem: zhaomultipleItemMsg[] = [];
    @property({
        displayName: "多子项模式",
        tooltip: "在 dataList 里加入 itemType 字段获取对应的子项模板",
    })
    public multipleType = false;
    @property({
        displayName: "预创建的预制体数量",
        tooltip: "预创建的预制体数量",
        type: cc.Integer,
        visible: function () {
            return !this.multipleType;
        },
    })
    private itemNum: number = 10;
    @property({
        displayName: "刷新子项函数",
        tooltip: "用于刷新子项的显示内容",
        type: cc.Component.EventHandler,
    })
    public flushFunc = [];
    //用于刷新列表容器的数据
    @property({
        type: Array,
        visible: false,
    })
    public _dataList: any[] = [];//列表容器数据
    @property({
        visible: false,
        type: Array,
    })
    get dataList(): Array<any> {
        return this._dataList;
    }
    set dataList(newdata: Array<any>) {
        this._dataList = newdata;
        this.notify(this._dataList, newdata);
    }
    notify(oldData: Array<any>, newData: Array<any>) {
        // console.log("oldData ", oldData);
        // console.log("newData ", newData);
        this.flushItem();
    }
    private uuidDic: Map<string, any>;
    getItem(key: string = "") {
        let _item;
        for (let i in this.connect.children) {
            let _node = this.connect.children[i];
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
                _item.parent = this.connect;
            }

            _item.active = true;
            // console.log("创建新的 item");
        }
        return _item;
    }
    deleItem() {
        for (let i in this.connect.children) {
            let _node = this.connect.children[i];
            this.recoveryItem(_node);
            return;
        }
    }
    getItemTemp(key: string) {
        for (let i in this.multipleItem) {
            let _temp = this.multipleItem[i];
            if (_temp.itemType == key) {
                return _temp.itemNode;
            }
        }
    }
    createItem(key: string = "") {
        var _item;
        if (this.multipleType) {
            //多子项模式,通过 itemType 获取对应的子项模板
            _item = cc.instantiate(this.getItemTemp(key));
        } else {
            //单子项模式
            _item = cc.instantiate(this.itemNode);
        }
        return _item;
    }
    hideAllItem() {
        for (let i in this.connect.children) {
            let _node = this.connect.children[i];
            _node.active = false;
        }
    }

    showAllItem() {
        for (let i in this.connect.children) {
            let _node = this.connect.children[i];
            _node.active = true;
        }
    }

    setChildActive(){
        for (let index = 0; index < this.connect.children.length; index++) {
            if(index > 3 && index < this.connect.children.length - 4){
                let _node = this.connect.children[index];
                if(_node){
                    let line = _node.getChildByName("light")
                    if(line){
                        line.active = false;
                    }
                }
                
            }
            
        }
    }
    
    recoveryItem(item: cc.Node) {
        let _itemNum = this.connect.children.length;
        let _dataNum = this.getDataNum();
        if (_dataNum <= _itemNum) {//有足够的item removePage
            if (this.node.getComponent(cc.PageView)) {
                this.node.getComponent(cc.PageView).removePage(item);
            } else {
                item.removeFromParent();
                item.destroy();
            }
        } else {
            item.active = false;
        }
    }
    /**
     * 开始
     */
    onLoad() {
        if (!this.multipleType) {
            for (let i = 0; i < this.itemNum; i++) {
                let _item = this.createItem();
                _item.active = false;
                if (this.node.getComponent(cc.PageView)) {
                    this.node.getComponent(cc.PageView).addPage(_item);
                } else {
                    _item.parent = this.connect;
                }
            }
        }
        if (!this.uuidDic) {
            this.uuidDic = new Map();
        }
    }
    onEnable() {

    }
    onDisable() {

    }
    onDestroy() {
        if (this.uuidDic) {
            this.uuidDic.clear();
            this.uuidDic = null;
        }
    }

    getIndexByUuid(uuid: string) {
        return this.uuidDic.get(uuid);
    }

    getDataByUuid(uuid: string) {
        var index = this.uuidDic.get(uuid);
        // console.log("this.dataList ", JSON.stringify(this.dataList));
        return this.dataList[index];
    }
    getDataByIndex(index: number): any {
        return this.dataList[index];
    }
    getDataNum(): number {
        var _num = 0;
        for (var i in this.dataList) {
            _num++;
        }
        return _num;
    }
    removeAllItem() {
        this.connect.removeAllChildren();
    }
    flushItem() {
        let _itemNum = this.connect.children.length;
        let _dataNum = this.getDataNum();
        if (this.multipleType) {
            this.connect.removeAllChildren();
        } else {
            if (_dataNum <= _itemNum) {//有足够的item
                //销毁多余的item
                for (let i = _dataNum; i < _itemNum; i++) {
                    this.deleItem();
                }
            }
        }
        this.hideAllItem();
        if (!this.uuidDic) {
            this.uuidDic = new Map();
        } else {
            this.uuidDic.clear();
        }
        for (let j in this.dataList) {
            let _info = this.dataList[j];
            let _node = this.getItem(_info.itemType);
            _node.active = true;
            this._flushCallFunc(_node, _info, Number(j));
        }
    }
    public hideSpecialty() {
        for (let i in this.connect.children) {
            let _shuxing = this.connect.children[i].getChildByName("shuxing");
            for (let k in _shuxing.children) {
                if (_shuxing.children[k].active = true) {
                    _shuxing.children[k].active = false;
                }
            }
        }
    }
    public getItemByIndex(index: number){
        let child = this.connect.children[index];
        return child;
    }
    //通过位置刷新某个子项
    public flushItemByIndex(index: number) {
        let child = this.connect.children[index];
        if (child) {
            this._flushCallFunc(child, this.getDataByIndex(index), index);
        }
    }
    public flushDataToItemByIndex(index: number, data: any) {
        let child = this.connect.children[index];
        if (child) {
            this._flushCallFunc(child, data, index);
        }
    }
    public _flushCallFunc(item: cc.Node, data: any, index: number) {
        // console.log("_flushCallFunc ", JSON.stringify(data));
        this.uuidDic.set(item.uuid, index);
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
}
