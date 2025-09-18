/**
 *记录
 */

import dansBaseComponent from "./dansBaseComponent";
const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_dans_zld_item extends dansBaseComponent {

    public flushItem(data:any, index1:number){
        let num = 0
        for (let index = 0; index < data.length; index++) {
            let element = data[index];
            num = num + Number(element)
            // window["AssetsUtil"].loadBundleImg("game_dans_resources", "z_lu_" + element, this.getNode("lu" + String(index+1)).getComponent(cc.Sprite));
        }

        if(num%2 == 0){
            window["AssetsUtil"].loadBundleImg("game_dans_resources", "z_lu_2", this.getNode("lu1").getComponent(cc.Sprite));
        }else{
            window["AssetsUtil"].loadBundleImg("game_dans_resources", "z_lu_1", this.getNode("lu1").getComponent(cc.Sprite));
        }

        
    }
}
