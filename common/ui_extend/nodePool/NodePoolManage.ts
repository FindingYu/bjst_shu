/**
 * 对象池管理器
 */

window["NodePoolManage"] = {
    poolMsg: {},
    /**
     * 创建一个对象池
     * @param poolName 对象池名
     * @param itemName 子项名
     * @param itemNum 预创建数量
     * @param callFunc 创建成功回调
     * @returns 
     */
    createPool(poolName: string, itemName: string, itemNum: number = 10, callFunc: Function) {
        if (this.poolMsg[poolName]) {
            console.log("已有对象池 ", poolName);
            return;
        }
        var _nodePool = new cc.NodePool();
        this.poolMsg[poolName] = {
            pool: _nodePool,
            ready: false,
            itemName: itemName
        };
        //创建子项
        window["AssetsUtil"].createPrefab(itemName, null, null, function (itemNode: cc.Node) {
            for (let i = 0; i < itemNum; ++i) {
                let _item = cc.instantiate(itemNode);
                _nodePool.put(_item);
            }
            this.poolMsg[poolName].ready = true;
            if (callFunc) {
                callFunc();
            }
        }.bind(this));
    },
    //从对象池里获取一个对象
    getItem(poolName: string, callFunc: Function) {
        var _poolObj = this.poolMsg[poolName];
        if (!_poolObj) {
            console.log("对象池未创建 ", poolName);
            return;
        }
        if (!_poolObj.ready) {
            console.log("对象池子项未创建 ", poolName);
            return;
        }
        var _pool = _poolObj.pool;
        let _item = null;
        if (_pool.size() > 0) {
            _item = _pool.get();

        } else {
            //尝试获取资源
            var _itemAsset = window["AssetsUtil"].getAssetsByName(_poolObj.itemName);
            if (_itemAsset) {
                _item = cc.instantiate(_itemAsset);
            } else {
                //创建子项
                window["AssetsUtil"].createPrefab(_poolObj.itemName, null, null, function (itemNode: cc.Node) {
                    if (callFunc) {
                        callFunc(itemNode);
                    }
                }.bind(this));
                return;
            }
        }
        if (callFunc) {
            if (_item) {
                callFunc(_item);
            }
        }
        return _item;
    },
    recoveryItem(poolName: string, item: cc.Node) {
        var _poolObj = this.poolMsg[poolName];
        if (!_poolObj) {
            console.log("对象池未创建 ", poolName);
            item.removeFromParent();
            return;
        }
        if (!_poolObj.ready) {
            console.log("对象池子项未创建 ", poolName);
            item.removeFromParent();
            return;
        }
        var _nodePool = _poolObj.pool;
        _nodePool.put(item);
    },
    clearPool(poolName: string) {
        var _poolObj = this.poolMsg[poolName];
        if (!_poolObj) {
            console.log("对象池未创建 ", poolName);
            return;
        }
        if (!_poolObj.ready) {
            console.log("对象池子项未创建 ", poolName);
            return;
        }
        var _nodePool = _poolObj.pool;
        _nodePool.clear();
        delete this.poolMsg[poolName];
    }
}