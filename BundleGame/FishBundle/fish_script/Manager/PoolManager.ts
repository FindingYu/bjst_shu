
const { ccclass, property } = cc._decorator;

@ccclass("PoolManager")
export default class PoolManager {
    dictPool: { [name: string]: cc.NodePool } = {}

    static _instance: PoolManager;

    public static getInstance() {
        if (this._instance) {
            return this._instance;
        }

        this._instance = new PoolManager();
        return this._instance;
    }

    /**
     * 根据预设从对象池中获取对应节点
     */
    getNode(prefab: cc.Prefab,Handler:any = null) {
        let name = prefab.data.name as string;
        let node: cc.Node = null!;
        if (this.dictPool.hasOwnProperty(name)) {
            //已有对应的对象池
            let pool = this.dictPool[name];
            if (pool.size() > 0) {
                node = pool.get()!;
            } else {
                node = cc.instantiate(prefab);
            }
        } else {
            //没有对应对象池，创建他！
            let pool = new cc.NodePool(Handler);
            this.dictPool[name] = pool;
            node = cc.instantiate(prefab);
        }
        return node;
    }

    /**
     * 将对应节点放回对象池中
     */
    putNode(node: cc.Node,Handler:any = null) {
        let name = node.name;
        let pool = null;
        if (this.dictPool.hasOwnProperty(name)) {
            //已有对应的对象池
            pool = this.dictPool[name];
        } else {
            // console.log(`创建了${name}对象池`);
            pool = new cc.NodePool(Handler);
            this.dictPool[name] = pool;
        }
        pool.put(node);
    }

    /**
     * 根据名称，清除对应对象池
     */
    clearPool(name: string) {
        if (this.dictPool.hasOwnProperty(name)) {
            let pool = this.dictPool[name];
            pool.clear();
        }
    }

    /**
     * 清除所有对象池
     */
    clearAllPool() {
        for (let key in this.dictPool) {
            if (this.dictPool[key]) {
                this.dictPool[key].clear();
            }
        }
    }
}
