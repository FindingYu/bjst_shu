/**
 * 鱼虾蟹主界面
 */

import BulletsManager from "./BulletsManager";
import fishBaseComponent from "./newfishBaseComponent";
import FishsManager from "./FishsManager";
import UserManager from "./UserManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_newfish_main extends fishBaseComponent {
    //炮台容器
    @property(cc.Node)
    paoNode:cc.Node = null

    //炮台item
    @property(cc.Prefab)
    paoItem:cc.Prefab = null

    //子弹item
    @property(cc.Node)
    bulletNode:cc.Node = null
    @property(cc.Prefab)
    bulletItem:cc.Prefab = null

    //鱼容器
    @property(cc.Node)
    fishNode:cc.Node = null
    // 鱼Item
    @property(cc.Prefab)
    fishItem:cc.Prefab = null

    update(dt: number): void {
        BulletsManager.getInstance().update(dt);
    }

    onLoad(): void {
        // 初始化炮台
        UserManager.getInstance().initPao(this.paoNode,this.paoItem)
        BulletsManager.getInstance().initBullet(this.bulletNode,this.bulletItem)
        FishsManager.getInstance().initFish(this.fishNode,this.fishItem)
        
    }
    onEnable(): void {
        this.registNetEvent();
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("flushGameCoin", this.flushGameCoin, this);
        cc.game.on("relogin", this.relogin, this);
        
        
        cc.game["hall_ctr"].stopMusic();
        this.recoverMusic();
    }

   

    onDisable(): void {
        cc.game.emit("backhall")
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("flushGameCoin", this.flushGameCoin, this);
        cc.game.off("relogin", this.relogin, this);
        this.deleNetEvent();
        this.stopMusic();
        cc.game["hall_ctr"].recoverMusic();
    }
    //恢复游戏音乐
    recoverMusic(){
        if(window["public_ctr"].allowPlayMusicBg()){
            //
            window["AssetsUtil"].playMusicBg("bgMusic1");
        }else{
            
        }
    }
    //关闭游戏音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("bgMusic1");
    }
    flushGameCoin(){
    }
    flushPlayCoin(playId:number, coin:number){

    }
    relogin(){
        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:4
        });
    }
    hideDesk(){
        console.log("切换后台");
        //离开房间
        // window["net_ctr"].askMsg(3007, {});
    }
    showDesk(){
        console.log("切换前台");
        this.flushGameCoin();
        
    }
    //注册网络监听
    registNetEvent(){
        cc.game.on(3001 + "", this.emterRoom, this);//进入房间
        cc.game.on(3011 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.on("relogin", this.showDesk, this);
        cc.game.on("flushPlayCoin", this.flushPlayCoin, this);
        cc.game.on(3007 + "", this.onbackroom, this);//退出房间
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off(3001 + "", this.emterRoom, this);//进入房间
        cc.game.off(3011 + "", this.gameMsg, this);//进入房间
        cc.game.off("relogin", this.showDesk, this);
        cc.game.off("flushPlayCoin", this.flushPlayCoin, this);
        cc.game.off(3007 + "", this.onbackroom, this);//退出房间
    }
    emterRoom(data:any){
        console.log("玩家进入房间 ");
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        window["net_ctr"].askMsg(3011, {
            type:0,
            param:""
        });
    }


    gameMsg(data:any){
        
    }


    //刷新房间信息
    flushRoomMsg(data:any){
    }

    onbackroom(data:any){
        //退出房间
        if(data.playerId == window["net_ctr"].getPlayId()){
            window["net_ctr"].setRoomId(-1);
            window["AssetsUtil"].hideBundleUi("pre_dans_his");
            window["AssetsUtil"].hideBundleUi("pre_dans_luzi");
            window["AssetsUtil"].hideBundleUi("pre_dans_rank");
            window["AssetsUtil"].hideBundleUi("pre_dans_rule");
            window["AssetsUtil"].hideBundleUi("pre_newfish_main");
        }
    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "菜单":
                FishsManager.getInstance().testcreatfish()
            break;
            
        }
    }
}
