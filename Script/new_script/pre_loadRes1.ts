/**
 * 加载页
 */

import BaseComponent from "../../common/baseComponent/BaseComponent";
import { NetManager } from "../NetWork/Socket/NetManager";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_loadRes1 extends BaseComponent {

    @property({
        displayName: "进度条节点",
        tooltip: "进度条节点",
        type: cc.Node,
        visible() {
            return this.showBar;
        }
    })
    public loadBar: cc.Node | null = null;

    onEnable(): void {
        this._index = 0
        

        if(window["net_ctr"].IS_H5){
            this.enterroom()
            this.loadBar.active = true
            this.setBarPro(100,100)
        }else{
            this.downConfig()
        }

        cc.game.on("1003",this.loginCallFunc,this)
    }

    onDisable(): void {
        cc.game.off("1003",this.loginCallFunc,this)
    }

    onLoad(): void {
        
    }

    

    _list = [];
    _index = 0;
    timer = null

    entertimer = null
    isnotload = false //加载太久强制进入游戏。不需要继续加载
    _loadFunc(){
        if(this.isnotload){
            return
        }
        if (this.timer) {
            this.unschedule(this.timer);
            this.timer = null; // 清空回调函数
        }
        if(this._index >= this._list.length - 1){
            if(this.isnotload){
                return
            }
            this.enterroom()
            return
        }
        var _url = this._list[this._index];
        this._index++;
        if(_url){
            this.timer = this.scheduleOnce(function(){
                if(this.isnotload){
                    return
                }
                this._loadFunc()
            }.bind(this),2)
            window["config_ctr"].loadJson(_url, function(){
                if(this.isnotload){
                    return
                }
                if(this._index >= this._list.length){
                    this.enterroom()
                    return
                }else{
                    
                    this.setBarPro(this._index,this._list.length)
                    // if(this._index == 2){
                    //     return
                    // }
                    this._loadFunc()
                }
            }.bind(this));
        }else{
            if(this.isnotload){
                return
            }
            this.enterroom()
            return
        }
    }

    web_data = {}
    enterroom(){
        this.isnotload = true
        if (this.timer) {
            this.unschedule(this.timer);
            this.timer = null; // 清空回调函数
        }

        if (this.entertimer) {
            this.unschedule(this.entertimer);
            this.entertimer = null; // 清空回调函数
        }
        console.log("全部加载完成")
        


        if(window["net_ctr"].IS_H5){
            let data = window["net_ctr"].getUrlLocation()
            if(data.id && data.token){
                window["net_ctr"].web_game_data = data 
                
                window["net_ctr"].H5Login(data.id,data.token)
            }
            
        }else{
            cc.director.loadScene("HallScene")
        }
    }

    loginCallFunc(data:any){
        console.log("登录成功 ", data);
        //保存账号
        window["net_ctr"].saveAcount({
            type: data.loginType,
            accout: data.account,
            psd: data.token
        });

   
        /**处理登录 */
        window["gameData_ctr"].setPlayerInfo(data.playerInfo); //保持玩家信息
        window["gameData_ctr"].getPlayerInfo().telephone = data.telephone;
        window["net_ctr"].firstLogin = false;
        NetManager.getInstance().heartBeat();//开启心跳
        
        cc.game.emit("flushCoin");
        cc.director.loadScene("HallScene",function(){
            cc.game.emit("h5enterroom",window["net_ctr"].web_game_data);
        }.bind(this))
        
    }

    

    // 提前加载配置
    downConfig(){
        if (this.entertimer) {
            this.unschedule(this.entertimer);
            this.entertimer = null; // 清空回调函数
        }
        this.entertimer = this.scheduleOnce(function(){
            if(this.isnotload){
                return
            }
            this.isnotload = true
            console.log("时间太久直接进入")
            this.setBarPro(100,100)
            this.enterroom()
            
        }.bind(this),8)
        // window["Util"].saveDate("config_list", "");
        let oldconfig = window["config_ctr"].getLocalConfig("config_list")
        window["config_ctr"].loadJson("updateTime", function(data:any){
            console.log("加载第一个配置文件",JSON.stringify(data))
            
            console.log("本地配置:",oldconfig)
            if(oldconfig){
                for (let key in data) {
                    let element = data[key];
                    if(element == oldconfig[key]){
                        console.log("本地保存了不用重新下载：",key)

                    }else{
                        console.log("本地没有或配置有修改。重新下载配置：",key)
                        window["Util"].saveDate(key, "");
                        this._list.push(key)
                    }
                }
            }
            else{
                console.log("本地没有配置。全部要下载")
                for (let key in data) {
                    this._list.push(key)
                }
            }
            // let oldconfig = window["Util"].getDate("config_list")


            
            window["Util"].saveDate("config_list", JSON.stringify(data));
            
            if(this._list.length == 0){
                this.setBarPro(100,100)
            }
            this._loadFunc()

        }.bind(this));

        // this._loadFunc()
    }

    //设置进度信息
    setBarPro(count: number, all: number) {
        if (this.loadBar) {
            var _per = count / all;
            this.loadBar.getComponent(cc.ProgressBar).progress = _per;
            var _msg = this.getNode("msg");
            if (_msg) {
                
                _msg.getComponent(cc.Label).string = (100 * _per).toFixed(1) + "%";
            }
        }
    }


}
