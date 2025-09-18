/**
 * 对象池组件
 */

const { ccclass, property } = cc._decorator;

@ccclass
export default class nodePool extends cc.Component {
    @property({
        displayName: "子项模板",
        tooltip: "子项模板",
        type: cc.Node,
    })
    public itemNode: cc.Node | null = null;
    @property({
        displayName: "预创建的预制体数量",
        tooltip: "预创建的预制体数量",
        type: cc.Integer,
    })
    private itemNum: number = 10;
    private myPool: cc.NodePool | null = null;
    onLoad() {
        this.createPool();
    }
    onEnable() {

    }
    onDisable() {

    }
    createPool() {
        this.myPool = new cc.NodePool();
        for (let i = 0; i < this.itemNum; ++i) {
            let _item = cc.instantiate(this.itemNode);
            this.myPool.put(_item);
        }
    }
    getItem() {
        let _item = null;
        if (this.myPool.size() > 0) {
            _item = this.myPool.get();
        } else {
            _item = cc.instantiate(this.itemNode);
        }
        return _item;
    }
    recoveryItem(item: cc.Node) {
        this.myPool.put(item);
    }
    clearPool() {
        this.myPool.clear();
    }
}
