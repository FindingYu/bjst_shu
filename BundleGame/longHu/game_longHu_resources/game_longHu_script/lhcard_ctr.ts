// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import lhBaseComponent from "./lhBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class card_ctr extends lhBaseComponent {
    @property(cc.SpriteAtlas)
    touziSpriteAtlas:cc.SpriteAtlas = null
    public updateCardData(_num1:number,_index1:number){
        this.touziSpriteAtlas.getSpriteFrames().forEach(element => {
            if(_index1 > 2){
                if(element.name == "lhpoker_num_" + _num1 + "01"){
                    this.getNode("huase1").getComponent(cc.Sprite).spriteFrame = element
                }
                
            }else{
                if(element.name == "lhpoker_num_" + _num1 + "02"){
                    this.getNode("huase1").getComponent(cc.Sprite).spriteFrame = element
                }
            }
            if(element.name == "lhpoker_index_s" + _index1){
                this.getNode("jiaos1").getComponent(cc.Sprite).spriteFrame = element

                // window["AssetsUtil"].loadBundleImg("game_yxx_resources", "lhpoker_index_s" + _index1, this.getNode("jiaos1").getComponent(cc.Sprite));
            }

            if(element.name == "lhpoker_index_b" + _index1){
                this.getNode("jiaob1").getComponent(cc.Sprite).spriteFrame = element
            }




            

            // window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_index_s" + _index1, this.getNode("card_node1").getChildByName("card_index_img_11", cc.Sprite));
            // window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_index_b" + _index1, this.getNode("card_node1").getChildByName("card_index_img_21", cc.Sprite));
            // window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_index_s" + _index1, this.getNode("card_node1").getChildByName("scard_index_img_11", cc.Sprite));
            // window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_index_b" + _index1, this.getNode("card_node1").getChildByName("scard_index_img_21", cc.Sprite));
        });
    }
}
