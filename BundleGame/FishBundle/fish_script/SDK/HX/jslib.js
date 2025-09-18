"use strict"

var __gp = {
    //utils
    _AppId: "",
    _PayParam: "",
	
    jsonToObj : function(json){
        return JSON.parse(json);
    },
    objToJson : function(obj){
        return JSON.stringify(obj);
    },

    msgChannel : {
        _recvCb : null,
        setRecvCallback : function(callback){
            this._recvCb = callback;
        },
        onRecv2 : function (cmd,param,param2) {
            console.log("onRecv2...",cmd,param,param2);

            if(this._recvCb){
                this._recvCb(cmd,param,param2);
            }
            if (cmd === "initGameParams") {
                try {
                    var param1 = JSON.parse(decodeURIComponent(param));
                  	console.log("param1: ", param1);
                    if (param1) {
                        __gp._PayParam = param1.payparam;
                    }
                } catch (error) {
                    console.log("initGameParams params error...");
                }
            }
        },
        send2 : function (cmd,param,param2){
            if(param == null){
                param=""
            }
            var str = "js://__gp.send2?cmd="+cmd+"&p1="+param+"&p2="+param2;
            return prompt(str);
        },    
        
    },

    initAppId (appId) {
        console.log("appId: ", appId);
        __gp._AppId = appId;
        
        var reportFunc = function () {
            __gp.report(appId, 4, "", __gp._PayParam);
        };
        if (__gp.intervalId) {
            console.log("intervalId: ", __gp.intervalId);
            clearInterval(__gp.intervalId);
        }
        __gp.intervalId = setInterval(reportFunc, (60 * 1000));
    },

    report(appid,actionid,actionparam,payparam)
    {
        var request = new XMLHttpRequest();
        var timeout = false;
        var timer = setTimeout( function(){
            timeout = true;
            request.abort();
        }, 10000 );
        var httpinfo = "server_id=" + appid + "&action=" + actionid + "&param=" + actionparam + "&payparam=" + payparam;
        console.log("report info = " + httpinfo);
        request.open( "GET", "https://report-3rd-hxddz.syyx.com/get_game_info?" + httpinfo);
        request.onreadystatechange = function(){
            if( request.readyState !== 4 ) return;
            if( timeout ) return;
            clearTimeout( timer );
            if( request.status === 200 ){
                console.log( request.responseText );
            }
        }
        request.send( null );
    }
}

var gp = {
    version : 5,
    msgChannel : __gp.msgChannel,
	jsonToObj : __gp.jsonToObj,
    objToJson : __gp.objToJson,
    report : __gp.report,
    initAppId : __gp.initAppId,
}

// module.exports = gp;