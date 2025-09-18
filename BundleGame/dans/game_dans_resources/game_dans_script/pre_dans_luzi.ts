// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import dansBaseComponent from "./dansBaseComponent";
import dansScrollViewCtr from "./dansScrollViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_dans_luzi extends dansBaseComponent {
    // 1红 2白
    /**
     * 
     *  
     *  开奖1红3白，算白1；
        开奖2红2白，算红2；
        开奖3红1白，算白3；
        开奖4红，算白4 ；
        开奖4白，算红0；
     */
    initView(data:any){
        let _list = [401, 402, 411, 412, 413, 414];
        for(let i in _list){
            let _id = _list[i];
            this.setString(_id + "_lb", this.getResultTypeNum(data, _id)+"");
        }
        //
        var _scrollList = [];
        for(let i in data){
            let _msg = data[i];
            let _list = _msg.split("_");
            let _redNum = this.getRedNum(_list);
            switch(_redNum){
                case 0:
                    _scrollList.push({
                        showIndex:1,//红
                        showNum:0
                    });
                break;
                case 1:
                    _scrollList.push({
                        showIndex:2,//白
                        showNum:1
                    });
                break;
                case 2:
                    _scrollList.push({
                        showIndex:1,//红
                        showNum:2
                    });
                break;
                case 3:
                    _scrollList.push({
                        showIndex:2,//白
                        showNum:3
                    });
                break;
                case 4:
                    _scrollList.push({
                        showIndex:2,//白
                        showNum:4
                    });
                break;
            }
        }
        var _min = _scrollList.length - 80;
        console.log("_min", _scrollList.length);
        _scrollList = _scrollList.slice(_min, _scrollList.length);
        this.getCom("his_scr", dansScrollViewCtr).dataList = _scrollList;
    }
    getResultTypeNum(data:any, type:number){
        var _num = 0;
        for(let i in data){
            let _msg = data[i];
            let _list = _msg.split("_");
            let _redNum = this.getRedNum(_list);
            switch(type){
                case 401://双
                    if(_redNum%2 == 0){
                        _num++;
                    }
                break;
                case 402://单
                    if(_redNum%2){
                        _num++;
                    }
                break;
                case 411://4白
                    if(_redNum == 0){
                        _num++;
                    }
                break;
                case 412://4红
                    if(_redNum == 4){
                        _num++;
                    }
                break;
                case 413://1红3白
                    if(_redNum == 1){
                        _num++;
                    }
                break;
                case 414://3红1白
                    if(_redNum == 3){
                        _num++;
                    }
                break;
            }
        }
        return _num;
    }
    //获取红色的数量
    getRedNum(list:any){
        var _num = 0;
        for(let i in list){
            let _msg = list[i];
            if(_msg == 1){
                _num++;
            }
        }
        return _num;
    }
    flushItem(item:cc.Node, data:any, index:number){
        window["AssetsUtil"].loadBundleImg("game_dans_resources", "lz_sz_" + data.showIndex, item.getChildByName("img").getComponent(cc.Sprite));
        item.getChildByName("num_lb").getComponent(cc.Label).string = data.showNum;
        // item.getChildByName("num_lb").getComponent(cc.Label).string = index + "";
        if(data.showIndex == 1){
            item.getChildByName("num_lb").color = cc.color(255,255,255);
        }else{
            item.getChildByName("num_lb").color = cc.color(0,0,0);
        }
        var _num = Math.floor(index/5);
        item.x = 16.5*(_num) + (13 + 16.5)*_num + 16.5;
        if(_num%2){
            var _indexY = 5 - (index + 1 - 5*_num);
            item.y = (-16.5 -16.5*_indexY - _indexY*(5+16.5));
        }else{
            var _indexY = index - 5*_num;
            item.y = (-16.5 -16.5*_indexY - _indexY*(5+16.5));
        }
        
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["AssetsUtil"].hideBundleUi("pre_dans_luzi");
            break;
        }
    }
}
