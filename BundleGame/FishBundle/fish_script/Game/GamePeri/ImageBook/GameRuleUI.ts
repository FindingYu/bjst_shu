import BasePopup from "../../../Base/BasePopup";

const {ccclass, property} = cc._decorator;

@ccclass
export default class GameRuleUI extends BasePopup {
    @property(cc.PageView)
    pageView:cc.PageView = null;
    @property(cc.Node)
    pagePoint:cc.Node = null;
    @property(cc.SpriteFrame)
    title_sL:cc.SpriteFrame[] = [];
    @property(cc.Sprite)
    title_s:cc.Sprite = null;

    onLoad(){
        this.pageView.node.on("page-turning",this.updatePoi,this);
    }

    updatePoi(pageView:cc.PageView){
        let curIdx = pageView.getCurrentPageIndex();
        for (let index = 1; index <= this.pagePoint.children.length; index++) {
            let selectNode = this.pagePoint.getChildByName("page" + index).getChildByName("select");
            if(index == curIdx + 1){
                selectNode.active = true;
            }else{
                selectNode.active = false;
            }
        }

        if(curIdx < 4){
            this.title_s.spriteFrame = this.title_sL[0];
        }else if(curIdx < 9){
            this.title_s.spriteFrame = this.title_sL[1];
        // }else if(curIdx < 11){
        //     this.title_s.spriteFrame = this.title_sL[2];
        }else{
            this.title_s.spriteFrame = this.title_sL[3];
        }
    }
}
