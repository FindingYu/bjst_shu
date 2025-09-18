
(function () {
    var Super = function () { };
    Super.prototype = cc.Button.prototype;
    Super.prototype.deleTime = 100;
    Super.prototype.soundFlag = true;
    Super.prototype.setSoundFlag= function(soundFlag:boolean = false) {
        this.soundFlag = soundFlag;
    };
    Super.prototype._onTouchEnded = function (t) {
        var _curTime = new Date().getTime();
        if (Super.prototype.clickTime) {
            var _deleTime = _curTime - Super.prototype.clickTime;
            if (_deleTime < Super.prototype.deleTime) {
                this._pressed = !1;
                this._updateState();
                t.stopPropagation();
                return;
            }
        }
        Super.prototype.clickTime = _curTime;

        if(this.soundFlag){
            window["AssetsUtil"].playSound("click_sound");
        }else{
            console.log("没有声音");
        }
        
        cc.game["clickNode"] = this.node;
        console.log("this.node.name ", this.node.name);
        if(cc.game["helpBtnName"] == this.node.name){
            cc.game["helpBtnName"] = null;
            console.log("按钮下一处引导");
            cc.game.emit("nextHelp");//进行下一步引导
        }
        if (this.interactable && this.enabledInHierarchy) {
            if (this._pressed) {
                this.node.emit('click', this);
                cc.Component.EventHandler.emitEvents(this.clickEvents, t);
            }

            this._pressed = !1;
            this._updateState();
            t.stopPropagation();
        }
    };
})();