// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import BaseComponent from "../../common/baseComponent/BaseComponent";
import UiActionComponent from "../../common/baseComponent/UiActionComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";




const typeSf = cc.Class({
    name:"typeSpritFrame",
    properties:{
        unClickSf:cc.SpriteFrame,
        clickSf:cc.SpriteFrame
    }
})

const {ccclass, property} = cc._decorator;


@ccclass
export default class pre_searchAllGame extends BaseComponent {

    @property(ScrollViewCtr)
    typeScrollview:ScrollViewCtr = null;

    @property(ScrollViewCtr)
    gameScrollview:ScrollViewCtr = null;

    
    @property(cc.EditBox)
    searchEditBox:cc.EditBox = null;

    @property(typeSf)
    typeSfm = [];
    // LIFE-CYCLE CALLBACKS:

    // onLoad () {}
    typeName = ["ALL","JILI","WG","9WICKETS","CQ9","EVO","FaChai","JDB","JQ777","PG","Saba","TB"];
    typeNum = {ALL:0,JILI:1,WG:2,CQ9:4,EVO:5,FaChai:6,JDB:7,JQ777:8,PG:9,Saba:10,TB:11};
    
    allPlatform = null;
    onEnable(): void {
        this.typeNum["9WICKETS"]= 3;
        // cc.game.on("finishShowIn",this.finishShowIn,this);
        // cc.game.on("1024", this.onEmailMsg, this); 
        // window["net_ctr"].askMsg(1024, {
        //     type:0,
        // }); 
        cc.game.on('updateEmailSingle',this.updateEmailSingle,this);

        this.node.getComponent(UiActionComponent).showOutAc = (callback)=>{            
            cc.tween(this.node)
            .to(0.3,{x:this.node.width})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }

        this.node.getComponent(UiActionComponent).showInAc = (callback)=>{      
            this.node.x = this.node.width;      
            cc.tween(this.node)
            .to(0.3,{x:0})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }

    }

    onDisable(): void {
        cc.game.on('updateEmailSingle',this.updateEmailSingle,this)
        // cc.game.off("1024", this.onEmailMsg, this); 
        // cc.game.off("finishShowIn",this.finishShowIn,this);
        
    }
    // start () {

    // }

    // update (dt) {}

    onclickBtn(event,customEventData){
        switch (customEventData) {
            case "关闭":
                // window["AssetsUtil"].hideSecondUi("pre_box")
                window["AssetsUtil"].hideUiByBundleUrl("pre_searchAllGame",this.node);
                break;
            case "打开规则":
                cc.find("scale_node/rule",this.node).active = true;
                break;
            case "关闭规则":
                cc.find("scale_node/rule",this.node).active = false;
                break;
        
        
            default:
                break;
        }
    }

    
    updateEmailSingle(data){
        let date = this.formatTimestamp(Number(data.createTime));
        let reward = data.reward;
        
        this.setNodeString(cc.find("scale_node/title",this.node),data.title);
        this.setNodeString(cc.find("scale_node/date",this.node),date);
        this.setNodeString(cc.find("scale_node/text",this.node),data.text);

        // reward.forEach((info,i) => {
            
        // });
        
    }

    formatTimestamp(timestamp: number): string {
        const date = new Date(timestamp);

        const pad = (n: number) => n.toString().padStart(2, "0");

        const day = pad(date.getDate());
        const month = pad(date.getMonth() + 1); // 月份从 0 开始
        const year = date.getFullYear();

        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());

        return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
    }

    init(info){
        this.allPlatform = info;
        this.typeScrollview.dataList = info;
        console.log("this.allPlatfora = ",this.allPlatform);
        let arr = [];
        for(let i = 0;i<= 24;i++){
            if(info[this.togType][i]){
                arr.push(info[this.togType][i]);
            }
        }
        
        
        this.updateGameList(arr);
        setTimeout(() => {
            this.updateGameList(info[this.togType]);
        }, 1000);
    }

    flushItem(item,data,index){
        const type = data[0].type;
        if(this.typeNum[type] != null){
            item.getChildByName("Background").getComponent(cc.Sprite).spriteFrame = this.typeSfm[this.typeNum[type]]["unClickSf"];
            item.getChildByName("checkmark").getComponent(cc.Sprite).spriteFrame = this.typeSfm[this.typeNum[type]]["clickSf"];
            item.on('toggle',this.onToggle.bind(this,data),this)
        }
    }
    togType = "ALL"
    onToggle(evData,event){
        if(evData){
            const type = evData[0].type;
            this.togType = type;
            this.updateGameList(evData);
        }
    }

    updateGameList(data){
        this.gameScrollview.dataList = data;
    }

    imgList = [];
    async flushGameItem(item,data,index){
        console.log("index= ",index);
        const iconStr = data.gameIcon || data.icon;
        // if(index > 24){
        //     setTimeout(()=>{
        //         this.flushGameItemNext(data,iconStr,item,)
        //     },5000)
        // }else{
        //     this.flushGameItemNext(data,iconStr,item,)
        // }
        // 检查平台
        if (data.platform !== "vn888") {
            
            let tex = this.imgList[iconStr.substring(iconStr.lastIndexOf('/') + 1)];
            if(item.getChildByName("kuang"))
            {
                item.getChildByName("kuang").active = true
            }
            item.attr({data:data});
            
            if (tex) {
                console.log("缓存有图片了");
                if(item.getChildByName("img_game_node"))
                {
                    item.getChildByName("img_game_node").getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(tex);
                }
                else
                {
                    item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(tex);
                }
                
            } else {
                console.log("缓存没有图片");

                try {
                    // 使用异步函数加载图片
                    const texture = await this.loadImageAsync(iconStr);

                    // 确保节点没有被销毁
                    if (item) {
                        if(item.getChildByName("img_game_node"))
                        {
                            item.getChildByName("img_game_node").getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(texture);
                        }
                        else
                        {
                            item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(texture);
                        }
                        
                    }

                    // 将加载的纹理保存到缓存
                    this.imgList[iconStr.substring(iconStr.lastIndexOf('/') + 1)] = texture;
                } catch (err) {
                    console.error('Failed to load remote image:', err);
                }
            }
        } else {
            if(item.getChildByName("kuang"))
                {
                    item.getChildByName("kuang").active = false
                }

            // item.getChildByName("kuang").active = false
            if(item.getChildByName("img_game_node"))
            {
                // 使用 prefab 创建
                window["AssetsUtil"].createPrefab(data.gameId + "_item", item.getChildByName("img_game_node").getChildByName("game_img"));
            }
            else
            {
                // 使用 prefab 创建
                window["AssetsUtil"].createPrefab(data.gameId + "_item", item.getChildByName("game_img"));
            }
            
        }
        
    }

    async flushGameItemNext(data,iconStr,item,){
        // 检查平台
        if (data.platform !== "vn888") {
            
            let tex = this.imgList[iconStr.substring(iconStr.lastIndexOf('/') + 1)];
            if(item.getChildByName("kuang"))
            {
                item.getChildByName("kuang").active = true
            }
            item.attr({data:data});
            
            if (tex) {
                console.log("缓存有图片了");
                if(item.getChildByName("img_game_node"))
                {
                    item.getChildByName("img_game_node").getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(tex);
                }
                else
                {
                    item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(tex);
                }
                
            } else {
                console.log("缓存没有图片");

                try {
                    // 使用异步函数加载图片
                    const texture = await this.loadImageAsync(iconStr);

                    // 确保节点没有被销毁
                    if (item) {
                        if(item.getChildByName("img_game_node"))
                        {
                            item.getChildByName("img_game_node").getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(texture);
                        }
                        else
                        {
                            item.getChildByName("game_img").getComponent(cc.Sprite).spriteFrame = new cc.SpriteFrame(texture);
                        }
                        
                    }

                    // 将加载的纹理保存到缓存
                    this.imgList[iconStr.substring(iconStr.lastIndexOf('/') + 1)] = texture;
                } catch (err) {
                    console.error('Failed to load remote image:', err);
                }
            }
        } else {
            if(item.getChildByName("kuang"))
                {
                    item.getChildByName("kuang").active = false
                }

            // item.getChildByName("kuang").active = false
            if(item.getChildByName("img_game_node"))
            {
                // 使用 prefab 创建
                window["AssetsUtil"].createPrefab(data.gameId + "_item", item.getChildByName("img_game_node").getChildByName("game_img"));
            }
            else
            {
                // 使用 prefab 创建
                window["AssetsUtil"].createPrefab(data.gameId + "_item", item.getChildByName("game_img"));
            }
            
        }
    }

    // 异步加载图片
    async loadImageAsync(url: string): Promise<cc.Texture2D> {
        return new Promise((resolve, reject) => {
            cc.assetManager.loadRemote(url, { ext: '.png' }, (err, texture: cc.Texture2D) => {
                if (err) {
                    reject(err); // 失败时调用 reject
                } else {
                    resolve(texture); // 成功时调用 resolve
                }
            });
        });
    }

    onTextChange(evData,editbox){
        let data = this.allPlatform["ALL"];
        if(evData == ""){
            this.updateGameList(this.allPlatform[this.togType]);
        }else{
            const result = data.filter(item => 
                item.gameName.toLowerCase().includes(evData.toLowerCase())
            );
            this.updateGameList(result);
        }
        
    }

}
