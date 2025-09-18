/**
 *记录
 */

import yxxBaseComponent from "./yxxBaseComponent";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_yxx_zld_item extends yxxBaseComponent {
    @property(cc.SpriteAtlas)
    touziSpriteAtlas:cc.SpriteAtlas = null

    public flushItem(data:any, index1:number){
        // for (let index = 0; index < data.length; index++) {
        //     let element = data[index];
        //     console.log("lb" + this.getDropName(Number(element)))
        //     // console.log(this.getNode("lu" + String(index+1)).getComponent(cc.Sprite))
        //     window["AssetsUtil"].loadBundleImg("game_yxx_resources", "lb" + this.getDropName(element), this.getNode("lu" + String(index+1)).getComponent(cc.Sprite));
        // }

        this.touziSpriteAtlas.getSpriteFrames().forEach(element => {

            for (let index = 0; index < data.length; index++) {
                let itemdata = data[index];
                
                // console.log(this.getNode("lu" + String(index+1)).getComponent(cc.Sprite))
                if("lb" + this.getDropName(Number(itemdata)) == element.name){
                    // console.log("lb" + this.getDropName(Number(itemdata)))
                    this.getNode("lu" + String(index+1)).getComponent(cc.Sprite).spriteFrame = element
                }
                
                
            }

        });
    }

    //获取投注结果
    getDropName(dropId:number){
        switch(dropId){
            case 201:
                return "葫芦";
            break;
            case 202:
                return "蟹";
            break;
            case 203:
                return "鱼";
            break;
            case 204:
                return "虾";
            break;
            case 205:
                return "鸡";
            break;
            case 206:
                return "鹿";
            break;
        }
    }
}
