// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import lhBaseComponent from "./rocketBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_yxx_rule extends lhBaseComponent {

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_rocket11","关闭火箭规则")
                window["AssetsUtil"].hideBundleUi("RuleDescriptionUI");
            break;
        }
    }

    @property(cc.RichText)
    richText:cc.RichText = null;
    @property(cc.Node)
    close:cc.Node = null;
    @property(cc.Node)
    title:cc.Node = null;
    
    onLoad(){
        // this.initI18n();
        this.richText.node.parent.height = this.richText.node.height;
    }
 
    initI18n(){
        // this.title.getComponent(i18nSprite).setI18nPath(RES_PATH.POPCOMMON_GZSM);
    }
    
    init(options){
        // if(this.options.isGuide){
        //     this.background.active = false;
        // }
        // let descConf = null;
        // if(!options.url){
        //     if(options?.desc){
        //         this.richText.string = options.desc;
        //     }else{
        //         descConf = await TextConversManager.getInstance().getTextConfById(options.id);
        //         if(descConf){
        //             this.richText.string = descConf[0];
        //         }
        //     }
        // }else{
        //     this.loadRemoteJson(options.url,this.richText);
        // }
 
        
    }

}
