/**
 * 滚动文本
 */

const {ccclass, property} = cc._decorator;

@ccclass
export default class scrollLabel extends cc.Component {
    saveNum = 0;

    setStr(num:number, rmbFlag:boolean = true){
        this.saveNum = num;
        if(rmbFlag){
            this.node.getComponent(cc.Label).string = window["Util"].numToRmb(num);
        }else{
            this.node.getComponent(cc.Label).string = window["Util"].numToRmb(num);
        }
    }
    //
    setScrollStr(num:number, rmbFlag:boolean = true){
        console.log("----------");
        if(!this.saveNum){
            this.setStr(num, rmbFlag);
            return;
        }
        var _saveNum = this.saveNum;
        this.saveNum = num;
        var _time = 1;
        var _showNum = _saveNum;
        var _maxNum = num;
        if(_saveNum > _maxNum){
            _maxNum = _saveNum;
        }
        for(let index = 1; index <= _maxNum; index*=10){
            let _deleNum = this.getDeleByIndex(_saveNum, num, index);
            let _repeatNum = Math.abs(_deleNum);
            if(_repeatNum){
                this.schedule(function(){
                    if(_deleNum > 0){
                        _showNum += index;
                    }else{
                        _showNum -= index; 
                    }
                    
                    if(rmbFlag){
                        this.node.getComponent(cc.Label).string = window["Util"].numToRmb(_showNum);
                    }else{
                        this.node.getComponent(cc.Label).string = window["Util"].numToRmb(_showNum);
                    }
                    
                }.bind(this), 0.05, _repeatNum-1, 0.01*_time);
            }
            _time++;
        }

    }
    //获取第 index 位数的差值 (10， 100， 1000)
    getDeleByIndex(num1:number, num2:number, index:number){
        var _nextIndex = index*10;
        var _nextNum1 = _nextIndex*Math.floor(num1/_nextIndex);
        //
        var _curNum1 = index*Math.floor(num1/index);
        //指定位数的值
        var _needNum1 = _curNum1 - _nextNum1;
        console.log("_needNum1 ", _needNum1);
        //
        var _nextNum2 = _nextIndex*Math.floor(num2/_nextIndex);
        //
        var _curNum2 = index*Math.floor(num2/index);
        //指定位数的值
        var _needNum2 = _curNum2 - _nextNum2;
        console.log("_needNum2 ", _needNum2);
        return (_needNum2-_needNum1)/index;
    }
    //数字转人民币格式
    numToRmb(num:number){
        var _str = num+"";
        var _list = _str.split(".");
        var _integerStr = _list[0];
        var _floatStr = _list[1];
        if(!_floatStr){
            _floatStr = "";
        }
        //
        var _count = 0;
        var _rmbStr = "";
        for(let i = _integerStr.length-1; i >=0; i--){
            _count++;
            if(_count == 3){
                if(i == 0){
                    _rmbStr = _integerStr[i] + _rmbStr;
                }else{
                    _rmbStr = "," + _integerStr[i] + _rmbStr;
                }
                _count = 0;
            }else{
                _rmbStr = _integerStr[i] + _rmbStr;
            }
        }
        return _rmbStr + _floatStr;
    }
}
