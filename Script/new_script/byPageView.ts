// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;

@ccclass
export default class byPageView extends cc.Component {
    @property({
        displayName: "pageView",
        tooltip: "pageView",
        type: cc.PageView
    })
    private pageView: cc.PageView | null = null;

    @property({
        displayName: "子项Item",
        tooltip: "子项Item",
        type: cc.Node
    })
    private item: cc.Node | null = null;

    @property({
        displayName: "刷新子项函数",
        tooltip: "用于刷新子项的显示内容",
        type: cc.Component.EventHandler,
    })
    public flushFunc = [];

    data_list = null

    private pagePool: cc.NodePool = null;
    private totalPages: number = 100; // 假设总共有 100 页
    private visiblePages: number = 3; // 假设每次可见 3 页

    onLoad() {
        // 初始化对象池
        this.pagePool = new cc.NodePool();

        // 初始化 PageView
        // this.initPageView();

        // 监听 PageView 事件
        
    }

    onEnable(): void {
        this.pageView.node.on('page-turning', this.onPageViewEvent, this);
    }

    onDisable(): void {
        this.pageView.node.off('page-turning', this.onPageViewEvent, this);
    }

    initPageView(data:any) {
        this.data_list = data
        this.totalPages = data.length
        // 创建初始可见页面
        for (let i = 0; i < this.visiblePages; i++) {
            let page = this.createOrGetPage();
            page.active = true
            this.updatePage(page, i);
            this.pageView.addPage(page);
        }
    }

    createOrGetPage(): cc.Node {
        if (this.pagePool.size() > 0) {
            return this.pagePool.get();
        } else {
            return cc.instantiate(this.item);
        }
    }

    updatePage(page: cc.Node, index: number) {
        // 更新页面内容
        // let label = page.getComponentInChildren(cc.Label);
        // if (label) {
        //     label.string = `Page ${index + 1}`;
        // }
        this._flushCallFunc(page,this.data_list[index],index)
    }

    _flushCallFunc(item: cc.Node, data: any, index: number) {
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

    onPageViewEvent() {
        this.scheduleOnce(() => {
            let currentPageIndex = this.pageView.getCurrentPageIndex();
            this.refreshVisiblePages(currentPageIndex);
        }, 0);
    }

    refreshVisiblePages(currentPageIndex: number) {
        let start = Math.max(0, currentPageIndex - 1);
        let end = Math.min(this.totalPages - 1, currentPageIndex + this.visiblePages - 1);

        // 回收不可见页面
        let pages = this.pageView.getPages();
        pages.forEach((page, index) => {
            if (index < start || index > end) {
                this.pageView.removePageAtIndex(index);
                this.recyclePage(page);
            }
        });

        // 加载新的可见页面
        for (let i = start; i <= end; i++) {
            let page = pages[i];
            if (!page) {
                page = this.createOrGetPage();
                this.updatePage(page, i);
                this.pageView.insertPage(page, i);
            }
        }
    }

    recyclePage(page: cc.Node) {
        this.pagePool.put(page);
    }
}
