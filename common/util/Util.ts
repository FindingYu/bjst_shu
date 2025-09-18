/**
 * 工具
 */
var encrypt=require('./encryptjs');
window["Util"] = {
    saveVer:"1.0.1",
    dataUrl:"www_savemsg_1101_com",
    dataNum:256,
    copyStr(str: string) {
        if (cc.sys.isNative) {
            if (cc.sys.os == cc.sys.OS_ANDROID) {
                jsb.reflection.callStaticMethod("org/cocos2dx/javascript/AppActivity", "copy", "(Ljava/lang/String;)V", str);
            } else {
                
                try { 
                    jsb.reflection.callStaticMethod("CocosApi", "copytext:",str); 
                } catch (error) { 
                }
            }
        } else {
            var oInput = document.createElement("input");
            oInput.value = str;
            document.body.appendChild(oInput);
            oInput.select(); // 选择对象
            document.execCommand("Copy"); // 执行浏览器复制命令
            oInput.className = "oInput";
            oInput.style.display = "none";
        }
        window["public_ctr"].showFloatTip("复制成功");
    },
    //生成从minNum到maxNum的随机数
    randomNum(minNum: number, maxNum: number): number {
        return Math.round(Math.random() * (maxNum - minNum) + minNum);
    },
    //获取正负范围的随机值
    symbolRandomNum(minNum: number, maxNum: number): number {
        if (this.randomNum(0, 100) <= 50) {
            return this.randomNum(minNum, maxNum);
        } else {
            return -this.randomNum(minNum, maxNum);
        }
    },
    //
    testSaveVer(){
        var _saveVer = cc.sys.localStorage.getItem("saveVer");
        if(_saveVer != this.saveVer){
            cc.sys.localStorage.clear()
            cc.sys.localStorage.setItem("saveVer", this.saveVer);
        }
    },
    //把数据保存在本地缓存
    saveDate(key: string, date: String) {
        this.testSaveVer();
        // console.log(" 保存前 ", date);

        var encrypted = encrypt.encrypt(date, this.dataUrl, this.dataNum);

        // console.log(" 保存后 ", encrypted);

        cc.sys.localStorage.setItem(key, encrypted);
        // cc.sys.localStorage.setItem(key, date);
    },isValidJSON(str) {
        if (typeof str !== 'string') {
            return false;
        }
        try {
            JSON.parse(str);
            return true;
        } catch (e) {
            return false;
        }
    },containsCharacter(str, char) {
        return str.includes(char);
    },
    //获取本地缓存数据
    getDate(key: string) {
        this.testSaveVer();
        var date = cc.sys.localStorage.getItem(key);
        if(!date){
            return;
        }
        // console.log(" 解密前 ", date);
        var encrypted = encrypt.decrypt(date, this.dataUrl, this.dataNum);


        return encrypted;
    },getLocalDate(key: string) {
        var _date = window["Util"].getDate(key);
        if (_date && this.containsCharacter(_date, '{') && this.containsCharacter(_date, '}')) {
            if (this.isValidJSON(_date)) {
                try {

                    if (_date.split("{").length) {
                        _date = JSON.parse(_date);
                    }
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    _date = [];
                    window["Util"].saveDate(key, "");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                _date = null;
                window["Util"].saveDate(key, "");
            }

        } else {
            _date = null;
            window["Util"].saveDate(key, "");
        }

        return _date;
    },
    clearDate(key: string){
        cc.sys.localStorage.removeItem(key);
    },
    getUID(): string { // 获取唯一值
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
            var r = Math.random() * 16 | 0, v = c == 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    },
    //获取当前时间戳
    getCurTime() {
        return new Date().getTime();
    },
    //时间戳转化成时间 月/日  时/分
    getTimeBySjc(timestamp:number):string{
        var date = new Date(timestamp); // 将时间戳转换为Date对象

        var _mon = date.getMonth()+1;
        var _day = date.getDate();

        var _hour = date.getHours();
        var _min = date.getMinutes();

        var _str = "";
        _str += ((_mon<10)?("0" + _mon + "/"):(_mon + "/"));
        _str += ((_day<10)?("0" + _day + " "):(_day + " "));

        _str += ((_hour<10)?("0" + _hour + ":"):(_hour + ":"));
        _str += ((_min<10)?("0" + _min):(_min));
        
        return _str;
    },
    //时间戳转化成时间 年/月/日  时/分
    getTimeBySjc2(timestamp:number):string{
        var date = new Date(timestamp); // 将时间戳转换为Date对象
        var _year = date.getFullYear();
        var _mon = date.getMonth()+1;
        var _day = date.getDate();

        var _hour = date.getHours();
        var _min = date.getMinutes();

        var _str = "";
        _str += (_year + "/");
        _str += ((_mon<10)?("0" + _mon + "/"):(_mon + "/"));
        _str += ((_day<10)?("0" + _day + " "):(_day + " "));

        _str += ((_hour<10)?("0" + _hour + ":"):(_hour + ":"));
        _str += ((_min<10)?("0" + _min):(_min));
        
        return _str;
    },//时间戳转化成时间 年/月/日  时/分
    getTimeBySjc3(timestamp:number):string{
        var date = new Date(timestamp); // 将时间戳转换为Date对象
        var _year = date.getFullYear();
        var _mon = date.getMonth()+1;
        var _day = date.getDate();

        var _hour = date.getHours();
        var _min = date.getMinutes();

        var _str = "";
        _str += (_year + "/");
        _str += ((_mon<10)?("0" + _mon + "/"):(_mon + "/"));
        _str += ((_day<10)?("0" + _day + " "):(_day + " "));
        _str += "\n"
        _str += ((_hour<10)?("0" + _hour + ":"):(_hour + ":"));
        _str += ((_min<10)?("0" + _min):(_min));
        
        return _str;
    },
    //毫秒转化成时间格式 (小于1小时)
    conversionTimeHMS2(time: number): string {
        var _hour = Math.floor(time / 3600);
        time -= _hour * 3600;
        var _min = Math.floor(time / 60);
        time -= _min * 60;
        var _hmsTime = "";
        if (_min < 10) {
            _hmsTime += ("0" + _min + ":");
        } else {
            _hmsTime += _min + ":";
        }
        if (time < 10) {
            _hmsTime += ("0" + time);
        } else {
            _hmsTime += time;
        }
        if (_hmsTime) {
            return _hmsTime;
        } else {
            return "00:00";
        }
    },
    //毫秒转化成时间格式
    conversionTimeHMS(time: number): string {
        var _hour = Math.floor(time / 3600);
        time -= _hour * 3600;
        var _min = Math.floor(time / 60);
        time -= _min * 60;
        var _hmsTime = "";
        if(_hour >= 24){
            var _day = Math.floor(_hour/24);
            _hour -= _day * 3600;
            _hmsTime += _day + "天:";
        }
        if (_hour < 10) {
            _hmsTime += ("0" + _hour + ":");
        } else {
            if(_hour){
                _hmsTime += _hour + ":";
            }
        }
        if (_min < 10) {
            _hmsTime += ("0" + _min + ":");
        } else {
            _hmsTime += _min + ":";
        }
        if (time < 10) {
            _hmsTime += ("0" + time);
        } else {
            _hmsTime += time;
        }
        if (_hmsTime) {
            return _hmsTime;
        } else {
            return "00:00:00";
        }
    },
    //获取 年/月/日时间格式
    getYMDTime(): string {
        return new Date().toLocaleDateString();
    },
    //阿拉伯数字转中文
    nunmToChinese(){

    },
    //排序
    sortObj(dataList:Array<any>, sortKey:string){
        dataList.sort(function(x, y){
            if ((x[sortKey]-0) < (y[sortKey]-0)) {
                return 1;
            } else if ((x[sortKey]-0) > (y[sortKey]-0)) {
                return -1;
            } else {
                return 0;
            }
        });
    },
    testHaveMsg(msgList:any, keyName:string, keyNum:any):boolean{
        for(let i in msgList){
            let _msg = msgList[i];
            if(_msg[keyName] == keyNum){
                return true;
            }
        }
        return false;
    },
    //创建一个拥有n个元素的数组
    createArrByNum(num:number, length:number){
        var _list = [];
        for(let i = 0; i < length; i++){
            _list.push(num);
        }
        return _list;
    },
    //数字简化
    simpleNum(num:number){
        // k m b t a 
        num = num/window["net_ctr"].huilv
        if(num < 1000){
            return num;
        } else if(num < 1000000){
            return (num/1000).toFixed(1) + "K";
        } else if(num < 1000000000){
            return (num/1000000).toFixed(1) + "M";
        } else if(num < 1000000000000){
            return (num/1000000000).toFixed(1) + "B";
        } else if(num < 1000000000000000){
            return (num/1000000000000).toFixed(1) + "T";
        } else {
            return (num/1000000000000000).toFixed(1) + "A";
        }
    },
    simpleNum1(num:number){
        // k m b t a 
        // console.log("simpleNum1 ", num);
        num = num/window["net_ctr"].huilv
        var _str = "";
        if(num < 1000){
            _str = num+"";
        } else if(num < 1000000){
            _str = (num/1000).toFixed(2) + "K";
        } else if(num < 1000000000){
            _str = (num/1000000).toFixed(2) + "M";
        } else if(num < 1000000000000){
            _str = (num/1000000000).toFixed(2) + "B";
        } else if(num < 1000000000000000){
            _str = (num/1000000000000).toFixed(2) + "T";
        } else {
            _str = (num/1000000000000000).toFixed(2) + "A";
        }
        _str = _str.replace(".", ",");
        return _str;
    },
    //数字简化
    simpleNum2(num:number){
        num = num/window["net_ctr"].huilv
        // k m b t a 
        if(num < 1000){
            return num;
        } else if(num < 1000000){
            return (num/1000).toFixed(2) + "K";
        } else if(num < 1000000000){
            return (num/1000000).toFixed(2) + "M";
        } else if(num < 1000000000000){
            return (num/1000000000).toFixed(2) + "B";
        } else if(num < 1000000000000000){
            return (num/1000000000000).toFixed(2) + "T";
        } else {
            return (num/1000000000000000).toFixed(2) + "A";
        }
    },//数字简化
    simpleNum3(num:number){
        num = num/window["net_ctr"].huilv
        // k m b t a 
        if(num < 1000){
            return num;
        } else if(num < 1000000){
            return (num/1000) + "K";
        } else if(num < 1000000000){
            return (num/1000000) + "M";
        } else if(num < 1000000000000){
            return (num/1000000000) + "B";
        } else if(num < 1000000000000000){
            return (num/1000000000000) + "T";
        } else {
            return (num/1000000000000000) + "A";
        }
    },
    //概率获取
    getMsgByProbability(msgList:any, ProbabilityKey:string){
        var _allCount = 0;
        for(let i in msgList){
            let _msg = msgList[i];
            _allCount += _msg[ProbabilityKey];
        }
        var _randNum = Math.round(this.randomNum(0, _allCount*100)/100);
        _allCount = 0;
        for(let i in msgList){
            let _msg = msgList[i];
            _allCount += _msg[ProbabilityKey];
            if(_allCount >= _randNum){
                return _msg;
            }
        }
    },
    //数字转人民币格式
    numToRmb(num:number){
        var _str = window["net_ctr"].getCoinStrByNum(num)
        
        var _list = _str.split(".");
        var _integerStr = _list[0];
        var _floatStr = "." + _list[1];

        // console.log("sdasdsasddas",_str,_floatStr)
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
    },

    formatCoin(num:number) {
        return num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
    },

    //匹配数字跟字母
    matchNumAndStr(str:string):string{
        var _list = str.match(/[a-z,A-Z,0-9]/g);
        var _newStr = "";
        for(let i in _list){
            _newStr += _list[i];
        }
        return _newStr;
    },
    //匹配邮箱
    matchMailUrl(str:string){
        var _list = str.match(/[a-z,A-Z,0-9,@,.]/g);
        var _newStr = "";
        for(let i in _list){
            _newStr += _list[i];
        }
        return _newStr;
    },
    //字符剔除
    deleStrByStrList(deleList:Array<string>, str:string){
        for(let i in deleList){
            let _deleStr = deleList[i];
            str = str["replaceAll"](_deleStr, "");
        }
        return str;
    },
    //点是否落在节点范围内
    testPointInNode(worldPos:cc.Vec2, tarNode:cc.Node){
        var _pos = tarNode.parent.convertToWorldSpaceAR(tarNode.getPosition());
        var _starX = _pos.x - tarNode.anchorX*tarNode.width;
        var _endX = _pos.x + (1-tarNode.anchorX)*tarNode.width;

        var _starY = _pos.y - tarNode.anchorY*tarNode.height;
        var _endY = _pos.y + (1-tarNode.anchorY)*tarNode.height;
        if(worldPos.x >= _starX && worldPos.x <= _endX && worldPos.y >= _starY && worldPos.y <= _endY){
            return true;
        }
        return false;
    },
    //储存数值
    saveNumByKey(key:string, num:number){
        if(!num){
            num = 0;
        }
        this.saveDate(key, num);
    },
    //获取数值
    getNumByKey(key:string):number{
        var _num = this.getDate(key);
        if(!_num){
            _num = 0;
        }
        _num -= 0;
        return _num;
    },
    //获取两个数值的差值
    getDeleNumByKey(key1:string, key2:string):number{
        var _num1 = this.getNumByKey(key1);
        var _num2 = this.getNumByKey(key2);
        var _deleNum = _num2 - _num1;
        if(!_deleNum){
            _deleNum = 0;
        }
        return _deleNum;
    },
    

}