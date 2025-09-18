// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;
import pdkBaseComponent from "./tptBaseComponent";
@ccclass
export default class tpt_card extends pdkBaseComponent {

    @property(cc.Node)
    card: cc.Node = null;

    @property(cc.Node)
    cardback: cc.Node = null;

    @property(cc.SpriteAtlas)
    cardAtlas:cc.SpriteAtlas = null

    

    cardValue:number = 1
    cardPoint:number = 1
    isShow = false //是否显示牌
    onEnable(): void {
        // this.showCard(8,3)
    }

    public getCardData(){
        return {value:this.cardValue,point:this.cardPoint}
    }

    //设置扑克数量
    public setCardNum(num:number){
        if(num > 0){
            this.getNode("cardnum").active = true
            this.setString("cardnum",String(num))
        }else{
            this.getNode("cardnum").active = false
            this.setString("cardnum",String(num))
        }
    }

    //设置扑克牌并显示
    showCard(value:number,point:number){
        // console.log("扑克牌赋值:",value,point)
        if(value == 2)
        {
            value = 15
        }
        this.cardValue = value
        this.cardPoint = point
        this.isShow = true
        this.cardback.active = false
        this.card.active = true
        this.getNode("cardnum").active = false
        // console.log(this.cardAtlas)
        this.cardAtlas.getSpriteFrames().forEach(element => {
            if(element.name == "card_" + String(this.cardPoint) + "_" + String(this.cardValue)){
                this.card.getComponent(cc.Sprite).spriteFrame = element
            }
        });
    }

    // 是否显示扑克牌
    isShowCard(isshow:boolean){
        this.isShow = isshow
        this.cardback.active = !this.isShow
        this.card.active = this.isShow
    }
    

    // update (dt) {}
}
