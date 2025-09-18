

window["public_ctr"] = {

    //弹窗
    showTipWin(msg:string, trueFunc:Function|null = null, cancelFunc:Function|null = null, type:number = 2,islogin:boolean = false){
        msg = window["config_ctr"].getLanguageMsg(msg);
        console.log("测试点 showTipWin 000 ");
        window["AssetsUtil"].showSecondUi("pre_tip", function(node:cc.Node){
            console.log("测试点 showTipWin 111 ");
            node.getComponent("pre_tip").initView(msg, trueFunc, cancelFunc, type,islogin);
        }.bind(this));
    },
    //
    //显示飘字提示
    showFloatTip(msg:string){
        var _tipNode = window["NodePoolManage"].getItem("pre_floatTip");
        _tipNode.parent = cc.find("Canvas");
        msg = window["config_ctr"].getLanguageMsg(msg);
        _tipNode.getComponent(_tipNode.name).showTip(msg);
    },
    //显示悬浮提示
    showWaitTip(msg:string){
        var _tipNode = window["NodePoolManage"].getItem("pre_waitTip");
        _tipNode.parent = cc.find("Canvas");
        msg = window["config_ctr"].getLanguageMsg(msg);
        _tipNode.getComponent(_tipNode.name).showTip(msg);
    },
    //播放金币掉落特效
    playCoinJumpAc(tarNode:cc.Node|null = null, coinNum:number = 0){
        var _maxNum = window["Util"].randomNum(25, 35);
        if(coinNum){
            _maxNum = coinNum;
        }
        var _parent = cc.find("Canvas");
        for(let i = 0; i <= _maxNum; i++){
            let _item = window["NodePoolManage"].getItem("pre_coin_item");
            _item.parent = _parent;
            if(tarNode){
                _item.getComponent("pre_coin_item").playJumpByCenter(tarNode);
            }else{
                _item.getComponent("pre_coin_item").playJumpByCenter();
            }
        }
    },
    //显示加载遮罩动画
    playLoadMask(){
        window["AssetsUtil"].showPublicUi("pre_loadMask");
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
    //是否播放背景音乐
    allowPlayMusicBg(){
        var _musicBg = window["Util"].getDate("playMusic");
        if(_musicBg && this.containsCharacter(_musicBg, '{') && this.containsCharacter(_musicBg, '}')){
            if (this.isValidJSON(_musicBg)) {
                try {
                    var _json = JSON.parse(_musicBg);
                    if(_json.playFlag){
                        return true;
                    }else{
                        return false;
                    }
                    
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    window["Util"].saveDate("playMusic","");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                window["Util"].saveDate("playMusic","");
            }

        }else{
            window["Util"].saveDate("playMusic","");
        }


        return true
    },
    //是否播放音效
    allowPlaySound(){
        var _sound = window["Util"].getDate("playSound");

        if(_sound && this.containsCharacter(_sound, '{') && this.containsCharacter(_sound, '}')){
            if (this.isValidJSON(_sound)) {
                try {
                    var _json = JSON.parse(_sound);
                    if(_json.playFlag){
                        return true;
                    }else{
                        return false;
                    }
                    
                } catch (e) {
                    console.log("JSON解析错误:", e);
                    window["Util"].saveDate("playSound","");
                }
            } else {
                console.log("数据不是有效的 JSON 格式");
                window["Util"].saveDate("playSound","");
            }

        }else{
            window["Util"].saveDate("playSound","");
        }


         return true;
    },
}