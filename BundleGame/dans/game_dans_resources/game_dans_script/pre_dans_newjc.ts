/**
 * 路子
 */

import dansBaseComponent from "./dansBaseComponent";
import dansScrollViewCtr from "./dansScrollViewCtr";
import pre_dans_jcitem from "./pre_dans_jcitem"
import byPageView from "../../../byPageView";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_dans_newjc extends dansBaseComponent {
    @property(cc.Prefab)
    jcItem: cc.Prefab = null;

    @property(cc.PageView)
    pageView:cc.PageView = null

    list = []

    data_list = null
    pagePool: cc.NodePool = null;
    onLoad(): void {
        this.pagePool = new cc.NodePool();
        // this.updateDta(null)
        
    }
   
    onEnable(): void {
        
        cc.game.on(3011 + "", this.gameMsg, this);//游戏逻辑处理
        this.pageView.node.on('page-turning', this.onPageTurning, this);
        

        // 监听 PageView 的滚动事件
        // this.pageView.node.on('scrolling', this.onScrolling, this);
        // // 监听 PageView 的滚动结束事件
        // this.pageView.node.on('scroll-ended', this.onScrollEnded, this);
        if(this.data_list){
            this.scheduleOnce(function(){
                for (let index = 0; index < this.list.length; index++) {
                    let item = this.list[index];
                    item.active = true
                    
                }
            }.bind(this),0.1)
        }

        this.getNode("left_btn").active = false
        this.getNode("right_btn").active = true
        

        this.scheduleOnce(function(){
            console.log("请求奖池")
            window["net_ctr"].askMsg(3011, {
                type:10,
                param:""
            });
        }.bind(this),0.5)
    }



    onDisable(): void {
        this.pageView.node.off('page-turning', this.onPageTurning, this);
        cc.game.off(3011 + "", this.gameMsg, this);//游戏逻辑处理
        // 监听 PageView 的滚动事件
        // this.pageView.node.off('scrolling', this.onScrolling, this);
        // // 监听 PageView 的滚动结束事件
        // this.pageView.node.off('scroll-ended', this.onScrollEnded, this);
        // this.pageView.removeAllPages()
        for (let index = 0; index < this.list.length; index++) {
            let item = this.list[index];
            item.active = false
            
        }
    }

    onPageTurning() {
        // 当页面滚动停止时触发
        console.log("PageView scrolled to page: " + this.pageView.getCurrentPageIndex());
        // 在这里执行你需要的逻辑

        if(this.pageView.getCurrentPageIndex() == 0){
            this.getNode("left_btn").active = false
        }
        else if(this.pageView.getCurrentPageIndex() == this.data_list.length-1){
            this.getNode("right_btn").active = false
        }else{
            this.getNode("left_btn").active = true
            this.getNode("right_btn").active = true
        }

        // this.refreshVisiblePages(this.pageView.getCurrentPageIndex() )

    }


    

    recyclePage(page: cc.Node) {
        this.pagePool.put(page);
    }

    gameMsg(data:any){
        
        switch(data.type){
            case 10:
                console.log("奖池返回")
                let pool = data.poolData
                this.updateDta(pool)
                this.countPer(data.poolData);
                // this.pageView.getComponent(byPageView).initPageView(pool)
            break;
            
        }
    }


    updateDta(data:any){
        if(!data){
            // for (let index = 0; index < 1; index++) {
            //     let newItem = cc.instantiate(this.jcItem)
            //     this.pageView.content.addChild(newItem);
            //     newItem.active = false
            // }
            return
        }

        this.data_list = data
        this.pageView.removeAllPages()
        for (let index = 0; index < data.length; index++) {
            
            // let newItem = cc.instantiate(this.jcItem)
            let delay = 0
            if(index > 4){
                delay = 0.2
            }
            this.scheduleOnce(function(){
                let newItem = this.createOrGetPage()
                this.pageView.addPage(newItem);
                this.list.push(newItem)
                let itemdata = data[index]
                newItem.getComponent(pre_dans_jcitem).updateListData(itemdata,index)

                
            }.bind(this),delay)
            

        }

        
        // 更新 PageView 的视图
        // this.pageView.setCurrentPageIndex(0);
        // this.pageView.scrollToPage(0, 0);
    }

    createOrGetPage(): cc.Node {
        if (this.pagePool.size() > 0) {
            return this.pagePool.get();
        } else {
            let item = cc.instantiate(this.jcItem)
            this.pagePool.put(item)
            return cc.instantiate(this.jcItem);
        }
    }

    //0上一页  1下一页
    scrollTo(type:number){
        // this.data_list
        let index = this.pageView.getCurrentPageIndex()
        if(type == 0){
            if(index == 0){
                return
            }

            this.pageView.scrollToPage(index-1, 0.2)
        }else{
            if(index == this.data_list.length-1){
                return
            }

            this.pageView.scrollToPage(index+1, 0.2)
        }
    }

    resultdata = {"401":3,"402":6,"411":5,"412":1,"413":4,"414":2}

    //计算百分比
    countPer(data:any){
        //同一期去重
        var deleList = {};
        for(let j in data){
            let _rankMsg = data[j];
            deleList[_rankMsg.period] = _rankMsg;
        }
        var _perList = {};
        var _maxNum = 0;
        for(let i in deleList){
            _maxNum++;
            let _msg = deleList[i];
            let _resultList = _msg.result.split("_");
            if(!_perList[_resultList[0]]){
                _perList[_resultList[0]] = {
                    result: _resultList[0]-0,
                    num: 1
                };
            }else{
                _perList[_resultList[0]].num++;
            }
            if(!_perList[_resultList[1]]){
                _perList[_resultList[1]] = {
                    result: _resultList[1]-0,
                    num: 1
                };
            }else{
                _perList[_resultList[1]].num++;
            }
            if(!_perList[_resultList[2]]){
                _perList[_resultList[2]] = {
                    result: _resultList[2]-0,
                    num: 1
                };
            }else{
                _perList[_resultList[2]].num++;
            }
        }
        _maxNum = _maxNum*3;
        for(let j in _perList){
            let _msg = _perList[j];
            let m = this.resultdata[String(j)]
            this.setString(m + "_per_lb", (100*_msg.num/_maxNum).toFixed(2) + "%");
            console.log("设置百分比",(100*_msg.num/_maxNum).toFixed(2) + "%")
        }
    }
    
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_dans11","关闭单双奖池")
                window["AssetsUtil"].hideBundleUi("pre_dans_newjc");
            break;
            case "奖池规则":
                window["DD_LOG"].addWithMsg("dd_dans12","打开单双奖池规则")
                this.getNode("guize").active = true
            break;
            case "关闭规则":
                window["DD_LOG"].addWithMsg("dd_dans13","关闭单双奖池规则")
                this.getNode("guize").active = false
            break;
            case "上一页":
                window["DD_LOG"].addWithMsg("dd_dans14","单双奖池上一页")
                this.scrollTo(0)
            break;
            case "下一页":
                window["DD_LOG"].addWithMsg("dd_dans15","单双奖池下一页")
                this.scrollTo(1)
            break;
        }
    }
}
