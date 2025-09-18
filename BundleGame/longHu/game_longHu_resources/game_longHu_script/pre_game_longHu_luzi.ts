/**
 * 龙虎路子
 */

import lhBaseComponent from "./lhBaseComponent";
import lhScrollViewCtr from "./lhScrollViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_game_longHu_luzi extends lhBaseComponent {

    showIndex = 1;
    bigMsgList = [];//大路数据

    onLoad(): void {
        this.showView();
    }
    onEnable(): void {
        cc.game.on("flushLuzi", this.initView, this);
        // var _list = ["13;1_5;1","3;4_9;2","13;1_5;1","3;4_3;2","10;2_8;3","12;4_5;4","11;3_10;4","3;2_4;2","7;4_9;2","2;4_1;4","11;2_10;2","8;2_5;1","3;3_8;3","9;3_2;3","7;2_8;4","12;1_9;4","9;2_1;3","5;4_13;2","4;3_8;1","4;2_13;3","10;1_8;1","11;3_6;2","12;2_6;3","1;1_3;2","8;3_3;1","3;2_8;2","3;2_9;2","10;3_6;2","12;4_10;2","3;4_9;3","7;4_3;3","2;2_4;3","5;4_6;4","9;4_11;4","10;2_1;2","1;2_9;4","6;3_3;2","3;3_10;1","6;2_9;3","4;4_9;4","5;4_6;1","2;2_5;3"]
        // var _list = ["2;3_8;4","10;1_5;4","6;2_13;1","7;1_11;4","5;4_8;3","5;4_3;4","12;2_7;3","6;3_13;2","2;1_4;4","13;1_8;4","6;1_13;2","5;3_7;3","13;3_8;1","10;1_7;3","11;3_2;4","9;3_13;4","4;4_13;1","4;3_10;1","1;4_12;4","11;2_6;3","13;2_4;4","8;1_7;2","11;1_9;1","13;4_3;1","6;4_13;3","12;4_7;3","6;3_9;1","11;4_10;3","13;4_5;4","9;3_1;1","6;1_13;4","4;4_10;2","11;4_2;1","12;1_12;2","11;1_11;2","10;1_10;2","4;3_11;2","13;4_7;4","7;3_9;4","5;1_13;4","7;4_2;1","4;1_13;2","11;2_4;4","2;3_3;3","5;3_11;3","13;4_4;3","1;2_3;4","6;4_12;1","2;2_13;1","9;3_4;3","1;2_10;2","3;1_4;4","6;4_3;3","6;4_2;3","13;3_11;4","7;2_13;1","7;1_1;3","12;2_8;3","7;1_13;4","2;1_11;2","2;1_12;1","7;2_8;4","4;2_6;4","9;3_10;2","12;1_1;3","1;3_9;2","6;1_5;1","10;3_5;4","3;1_13;4","2;4_12;1","5;1_10;1","11;4_4;4"]
        // this.initView(_list);
        // this.showView();
    }
    onDisable(): void {
        cc.game.off("flushLuzi", this.initView, this);
    }
    //
    initView(data:any){
        //统计
        this.flushCountView(data);
        //盘路
        this.flushDishView(data);
        //大路
        var _bigList = this.flushBigView(data);
        //比分路
        this.flushScoreView(data);
        // //生成大路数据
        this.bigMsgList = _bigList;
        // this.createBigList(_bigList);
        //小眼路
        this.flushSMallView();
        //大眼路
        this.flushBigEyeView();
        //小强
        this.flushCoView();
    }

    showView(){
        switch(this.showIndex){
            case 1:
                this.setActive("bg_1", true);
                this.setActive("view_node_1", true);
                this.setActive("bg_2", false);
                this.setActive("view_node_2", false);
            break;
            case 2:
                this.setActive("bg_1", false);
                this.setActive("view_node_1", false);
                this.setActive("bg_2", true);
                this.setActive("view_node_2", true);
            break;
        }
    }
    changeView(){
        this.showIndex++;
        if(this.showIndex > 2){
            this.showIndex = 1;
        }
        this.showView();
    }
    //创建一个拥有n个元素的数组
    createArrByNum(num:number, length:number){
        var _list = [];
        for(let i = 0; i < length; i++){
            _list.push(num);
        }
        return _list;
    }
    //第一页
    //DISH_ROAD
    flushDishView(data:any){
        var _min = data.length - 13*6;
        var _list = data.slice(_min, data.length);
        this.getCom("DISH_ROAD", lhScrollViewCtr).dataList = _list;
    }
    flushDishItem(item:cc.Node, data:any, index:number){
        let _result = data.split("_");
        let _num1 = _result[0].split(";")[0]-0;
        let _num2 = _result[1].split(";")[0]-0;
        //类型
        if(_num1 > _num2){
            //龙
            item.getChildByName("龙").active = true;
            item.getChildByName("虎").active = false;
            item.getChildByName("和").active = false;
        }else if(_num1 < _num2){
            //虎
            item.getChildByName("龙").active = false;
            item.getChildByName("虎").active = true;
            item.getChildByName("和").active = false;;
        }else{
            //和
            item.getChildByName("龙").active = false;
            item.getChildByName("虎").active = false;
            item.getChildByName("和").active = true;
        }
    }
    //统计
    flushCountView(data:any){
        var _longNum = 0;
        var _huNum = 0;
        var _heNum = 0;
        for(let i in data){
            let _msg = data[i];
            //点数
            let _result = _msg.split("_");
            let _num1 = _result[0].split(";")[0]-0;
            let _num2 = _result[1].split(";")[0]-0;
            if(_num1 > _num2){
                //龙
                _longNum++;
            }else if(_num1 < _num2){
                //虎
                _huNum++;
            }else{
                //和
                _heNum++;
            }
        }
        this.setString("long_num", _longNum+"");
        this.setString("hu_num", _huNum+"");
        this.setString("he_num", _heNum+"");
        var _allNum = _longNum + _huNum + _heNum;
        this.setString("so_num", _allNum+"");
        this.setString("long_per", (100*_longNum/_allNum).toFixed(2) + "%");
        this.setString("hu_per", (100*_huNum/_allNum).toFixed(2) + "%");
        this.setString("he_per", (100*_heNum/_allNum).toFixed(2) + "%");
    }
    //BIG_ROAD
    flushBigView(data:any){
        //大路数据
        var _bigIndex = 0;
        var _bigList = [];
        var _bigType = "";
        for(let i in data){
            let _msg = data[i];
            //点数
            let _result = _msg.split("_");
            let _num1 = _result[0].split(";")[0]-0;
            let _num2 = _result[1].split(";")[0]-0;
            //类型
            let _bigCurType = "和";
            if(_num1 > _num2){
                _bigCurType = "龙";
            }else if(_num1 < _num2){
                _bigCurType = "虎";
            }else{
                //和
                if(_num1 <= 6){
                    _bigCurType = "龙_和";
                }else{
                    _bigCurType = "虎_和";
                }
            }
            //大路数据
            if(!_bigType){
                //大路数据填充
                if(!_bigList[_bigIndex]){
                    _bigList[_bigIndex] = [];
                }
                _bigList[_bigIndex].push(_bigCurType);
            }else{
                if(_bigType.split("_")[0] == _bigCurType.split("_")[0]){
                    //不换行
                    if(!_bigList[_bigIndex]){
                        _bigList[_bigIndex] = [];
                    }
                    _bigList[_bigIndex].push(_bigCurType);
                }else{
                    //换行
                    _bigIndex++;
                    if(!_bigList[_bigIndex]){
                        _bigList[_bigIndex] = [];
                    }
                    _bigList[_bigIndex].push(_bigCurType);
                }
            }
            _bigType = _bigCurType;
        }
        _bigList = _bigList.slice(_bigList.length - 26, _bigList.length);
        console.log("大路数据 ", _bigList);
        this.getCom("BIG_ROAD", lhScrollViewCtr).dataList = _bigList;
        return _bigList;
    }
    flushBigItem(item:cc.Node, data:any, index:number){
        item.getComponent(lhScrollViewCtr).dataList = data;
    }
    flushBigVItem(item:cc.Node, data:any, index:number){
        if(index < 6){
            item.x = 0;
            item.y = -35*index;
        }else{
            item.x = 34*(index - 5);
            item.y = -35*5;
        }
        switch(data){
            case "龙":
                item.getChildByName("龙").active = true;
                item.getChildByName("虎").active = false;
                item.getChildByName("和").active = false;
            break;
            case "虎":
                item.getChildByName("龙").active = false;
                item.getChildByName("虎").active = true;
                item.getChildByName("和").active = false;
            break;
            case "龙_和":
                item.getChildByName("龙").active = true;
                item.getChildByName("虎").active = false;
                item.getChildByName("和").active = true;
            break;
            case "虎_和":
                item.getChildByName("龙").active = false;
                item.getChildByName("虎").active = true;
                item.getChildByName("和").active = true;
            break;
        }
    }
    //第二页
    //SCORE_ROAD
    flushScoreView(data:any){
        // 13*6;
        var _list = [];
        var _type = "";
        var _index = 0;
        for(let i in data){
            let _msg = data[i];
            //点数
            let _result = _msg.split("_");
            let _num1 = _result[0].split(";")[0]-0;
            let _num2 = _result[1].split(";")[0]-0;
            //类型
            let _curType = "和";
            if(_num1 > _num2){
                _curType = "龙";
            }else if(_num1 < _num2){
                _curType = "虎";
            }
            //大路数据
            if(!_type){
                //大路数据填充
                if(!_list[_index]){
                    _list[_index] = [];
                }
                _list[_index].push({
                    data: _msg,
                    type: _curType
                });
            }else{
                if(_curType == "和"){
                    //不换行
                    if(!_list[_index]){
                        _list[_index] = [];
                    }
                    _list[_index].push({
                        data: _msg,
                        type: _curType
                    });
                }else{
                    if(_type == _curType){
                        //不换行
                        if(!_list[_index]){
                            _list[_index] = [];
                        }
                        _list[_index].push({
                            data: _msg,
                            type: _curType
                        });
                    }else{
                        //换行
                        _index++;
                        if(!_list[_index]){
                            _list[_index] = [];
                        }
                        _list[_index].push({
                            data: _msg,
                            type: _curType
                        });
                    }
                }
                
            }
            if(_curType != "和"){
                _type = _curType;
            }
        }
        //截掉多余数值
        var _min = _list.length - 13;
        _list = _list.slice(_min, _list.length);
        console.log("比分路 ", _list);
        this.getCom("SCORE_ROAD", lhScrollViewCtr).dataList = _list;
    }
    flushScoreItem(item:cc.Node, data:any, index:number){
        item.y = 0;
        item.getComponent(lhScrollViewCtr).dataList = data;
    }
    flushScoreVItem(item:cc.Node, data:any, index:number){
        if(index < 6){
            item.x = 0;
            item.y = -35*index;
        }else{
            item.x = 34*(index - 5);
            item.y = -35*5;
        }

        let _result = data.data.split("_");
        let _num1 = _result[0].split(";")[0]-0;
        let _num2 = _result[1].split(";")[0]-0;
        //类型
        if(_num1 > _num2){
            //龙
            item.getChildByName("龙").active = true;
            item.getChildByName("虎").active = false;
            item.getChildByName("和").active = false;
            item.getChildByName("num_1").getComponent(cc.Label).string = _num1+"";
            item.getChildByName("num_2").getComponent(cc.Label).string = _num2+"";
            item.getChildByName("num_1").color = new cc.Color().fromHEX("00ccff");
            item.getChildByName("num_2").color = new cc.Color().fromHEX("FFFFFF");
        }else if(_num1 < _num2){
            //虎
            item.getChildByName("龙").active = false;
            item.getChildByName("虎").active = true;
            item.getChildByName("和").active = false;
            item.getChildByName("num_1").getComponent(cc.Label).string = _num2+"";
            item.getChildByName("num_2").getComponent(cc.Label).string = _num1+"";
            item.getChildByName("num_1").color = new cc.Color().fromHEX("00ccff");
            item.getChildByName("num_2").color = new cc.Color().fromHEX("FFFFFF");
        }else{
            //和
            item.getChildByName("龙").active = false;
            item.getChildByName("虎").active = false;
            item.getChildByName("和").active = true;
            item.getChildByName("num_1").getComponent(cc.Label).string = _num1+"";
            item.getChildByName("num_2").getComponent(cc.Label).string = "";
            item.getChildByName("num_1").color = new cc.Color().fromHEX("54ce03");
        }
    }
    //SMALL_ROAD
    flushSMallView(){
        var _list = [];
        var _maxLenght = this.bigMsgList.length - 1;
        for(let i = 3; i <= _maxLenght; i++){
            let _list1 = this.bigMsgList[i];
            if(_list1){
                var _firstFlag = true;
                for(let j in _list1){
                    if(_firstFlag){
                        //前一排 和 前二排 长度是否相等 不：蓝色  是：红色
                        if(this.bigMsgList[i-1].length == this.bigMsgList[i-3].length){
                            //红色
                            _list.push("红色");
                        }else{
                            //蓝色
                            _list.push("蓝色");
                        }
                    }else{
                        // 左 左下 是否相同颜色 ， 不：蓝色  是：红色
                        var _pre1 = this.bigMsgList[i-2][j];
                        var _pre2 = this.bigMsgList[i-2][Number(j)-1];
                        if(_pre1 == _pre2){
                            _list.push("红色");
                        }else{
                            _list.push("蓝色");
                        }
                    }
                    _firstFlag = false;
                }
            }
        }
        //把数据处理成显示的格式
        var _fixList = [];
        var _type = "";
        var _index = 0;

        for(let k in _list){
            let _curType = _list[k];
            if(!_type){
                //赋值
                if(!_fixList[_index]){
                    _fixList[_index] = [];
                }
                _fixList[_index].push(_curType);
            }else{
                if((_type != _curType)){
                    //换行
                    _index++;
                    if(!_fixList[_index]){
                        _fixList[_index] = [];
                    }
                    _fixList[_index].push(_curType);
                }else{
                    //不换行
                    if(!_fixList[_index]){
                        _fixList[_index] = [];
                    }
                    _fixList[_index].push(_curType);
                }
            }
            _type = _curType;
        }
        //截掉多余数值
        _fixList = _fixList.slice(_fixList.length - 13, _fixList.length);
        console.log("小眼路 ", _fixList);
        this.getCom("SMALL_ROAD", lhScrollViewCtr).dataList = _fixList;
    }
    flushSmallItem(item:cc.Node, data:any, index:number){
        item.y = -17.5;
        item.getComponent(lhScrollViewCtr).dataList = data;
    }
    flushSmallVItem(item:cc.Node, data:any, index:number){
        if(index < 6){
            item.x = 0;
            item.y = -35*index;
        }else{
            item.x = 34*(index - 5);
            item.y = -35*5;
        }
        if(data == "蓝色"){
            item.getChildByName("蓝").active = true;
            item.getChildByName("红").active = false;
        }else{
            item.getChildByName("蓝").active = false;
            item.getChildByName("红").active = true;
        }
    }
    //生成大路二维数组数据
    createBigList(data:any){
        var _list = [];
        var _type = "";
        var _index = 0;
        for(let i in data){
            let _msg = data[i];
            //点数
            let _result = _msg.split("_");
            let _num1 = _result[0].split(";")[0]-0;
            let _num2 = _result[1].split(";")[0]-0;
            //类型
            let _curType = "";
            if(_num1 > _num2){
                _curType = "龙";
            }else if(_num1 < _num2){
                _curType = "虎";
            }else{
                continue;
            }
            //
            if(!_type){
                _type = _curType;
                //赋值
                _list[_index] = [];
                _list[_index].push(_msg);
            }else{
                if((_type != _curType)){
                    //换行
                    _index++;
                    _list[_index] = [];
                    _list[_index].push(_msg);
                }else{
                    //不换行
                    _list[_index].push(_msg);
                }
                _type = _curType;
            }
        }
        this.bigMsgList = _list;
    }
    //BIG EYE ROAD
    flushBigEyeView(){
        var _list = [];
        var _maxLenght = this.bigMsgList.length - 1;
        for(let i = 2; i <= _maxLenght; i++){
            let _list1 = this.bigMsgList[i];
            if(_list1){
                var _firstFlag = true;
                for(let j in _list1){
                    if(_firstFlag){
                        //前一排 和 前二排 长度是否相等 不：蓝色  是：红色
                        if(this.bigMsgList[i-1].length == this.bigMsgList[i-2].length){
                            //红色
                            _list.push("红色");
                        }else{
                            //蓝色
                            _list.push("蓝色");
                        }
                    }else{
                        // 左 左下 是否相同颜色 ， 不：蓝色  是：红色
                        var _pre1 = this.bigMsgList[i-1][j];
                        var _pre2 = this.bigMsgList[i-1][Number(j)-1];
                        if(_pre1 == _pre2){
                            _list.push("红色");
                        }else{
                            _list.push("蓝色");
                        }
                    }
                    _firstFlag = false;
                }
            }
        }
        //把数据处理成显示的格式
        var _fixList = [];
        var _type = "";
        var _index = 0;

        for(let k in _list){
            let _curType = _list[k];
            if(!_type){
                //赋值
                if(!_fixList[_index]){
                    _fixList[_index] = [];
                }
                _fixList[_index].push(_curType);
            }else{
                if((_type != _curType)){
                    //换行
                    _index++;
                    if(!_fixList[_index]){
                        _fixList[_index] = [];
                    }
                    _fixList[_index].push(_curType);
                }else{
                    //不换行
                    if(!_fixList[_index]){
                        _fixList[_index] = [];
                    }
                    _fixList[_index].push(_curType);
                }
            }
            _type = _curType;
        }
        //截掉多余数值
        _fixList = _fixList.slice(_fixList.length - 13, _fixList.length);
        console.log("大眼路 ", _fixList);
        this.getCom("BIG_EYE_ROAD", lhScrollViewCtr).dataList = _fixList;
    }
    flushBigEyeItem(item:cc.Node, data:any, index:number){ // 35
        item.y = -17.5;
        item.getComponent(lhScrollViewCtr).dataList = data;
    }
    flushBigEyeVItem(item:cc.Node, data:any, index:number){ // 35
        if(index < 6){
            item.x = 0;
            item.y = -35*index;
        }else{
            item.x = 34*(index - 5);
            item.y = -35*5;
        }
        if(data == "蓝色"){
            item.getChildByName("蓝").active = true;
            item.getChildByName("红").active = false;
        }else{
            item.getChildByName("蓝").active = false;
            item.getChildByName("红").active = true;
        }
    }
    //COCKROACH
    flushCoView(){
        var _list = [];
        var _maxLenght = this.bigMsgList.length - 1;
        for(let i = 4; i <= _maxLenght; i++){
            let _list1 = this.bigMsgList[i];
            if(_list1){
                var _firstFlag = true;
                for(let j in _list1){
                    if(_firstFlag){
                        //前一排 和 前二排 长度是否相等 不：蓝色  是：红色
                        if(this.bigMsgList[i-1].length == this.bigMsgList[i-4].length){
                            //红色
                            _list.push("红色");
                        }else{
                            //蓝色
                            _list.push("蓝色");
                        }
                    }else{
                        // 左 左下 是否相同颜色 ， 不：蓝色  是：红色
                        var _pre1 = this.bigMsgList[i-3][j];
                        var _pre2 = this.bigMsgList[i-3][Number(j)-1];
                        if(_pre1 == _pre2){
                            _list.push("红色");
                        }else{
                            _list.push("蓝色");
                        }
                    }
                    _firstFlag = false;
                }
            }
        }
        //把数据处理成显示的格式
        var _fixList = [];
        var _type = "";
        var _index = 0;

        for(let k in _list){
            let _curType = _list[k];
            if(!_type){
                //赋值
                if(!_fixList[_index]){
                    _fixList[_index] = [];
                }
                _fixList[_index].push(_curType);
            }else{
                if((_type != _curType)){
                    //换行
                    _index++;
                    if(!_fixList[_index]){
                        _fixList[_index] = [];
                    }
                    _fixList[_index].push(_curType);
                }else{
                    //不换行
                    if(!_fixList[_index]){
                        _fixList[_index] = [];
                    }
                    _fixList[_index].push(_curType);
                }
            }
            _type = _curType;
        }
        //截掉多余数值
        _fixList = _fixList.slice(_fixList.length - 13, _fixList.length);
        console.log("小强路 ", _fixList);
        this.getCom("COCKROACH_ROAD", lhScrollViewCtr).dataList = _fixList;
    }
    flushCoItem(item:cc.Node, data:any, index:number){
        item.y = -17.5;
        item.getComponent(lhScrollViewCtr).dataList = data;
    }
    flushCoVItem(item:cc.Node, data:any, index:number){
        if(index < 6){
            item.x = 0;
            item.y = -35*index;
        }else{
            item.x = 34*(index - 5);
            item.y = -35*5;
        }
        if(data == "蓝色"){
            item.getChildByName("蓝").active = true;
            item.getChildByName("红").active = false;
        }else{
            item.getChildByName("蓝").active = false;
            item.getChildByName("红").active = true;
        }
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_longhu8","关闭龙虎开奖记录")
                window["AssetsUtil"].hideBundleUi("pre_game_longHu_luzi");
            break;
            case "左":
                window["DD_LOG"].addWithMsg("dd_longhu9","龙虎开奖记录左按钮")
                this.changeView();
            break;
            case "右":
                window["DD_LOG"].addWithMsg("dd_longhu10","龙虎开奖记录右按钮")
                this.changeView();
            break;
        }
    }
}
