// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;
import tpt_card from "./tpt_card";
import pdkBaseComponent from "./tptBaseComponent";
@ccclass
export default class tpt_CardSit extends pdkBaseComponent {

    @property(cc.Node)
    head_img: cc.Node[] = [];

    @property(cc.Node)
    cardType: cc.Node = null;

    public severSit:number = 0
    @property
    clientSit:number = 0

    public playerInfo:any = null

    public isShow:number = -1

    public tip_sp = [] //资源提示纹理

    cardTip = {"1":2,"2":3,"6":4,"5":5,"9":6,"4":7}
    
    onEnable(): void {
        // this.showCard(8,3)
        this.cardType.active = false
    }

    pokerData = null

    //游戏开始
    public gameBegin(data:any){
        this.pokerData = data.playerInfo.tpPlayerInfo.bigType
        
        this.isShow = -1
        this.getNode("status").active = false
        this.cardType.active = false
        let angleList = [25,0,-25]
        for (let index = 0; index < this.head_img.length; index++) {
            let element = this.head_img[index];
            element.getComponent(tpt_card).isShowCard(false)
            element.angle = 0

            if(index == 0 || index == 2)
            {
                // 通过 tween 动画实现旋转
                cc.tween(element)
                .to(0.2, { angle: angleList[index] })  // 设置旋转的目标角度
                .start();
            }
            
        }

        
    }

    //游戏开始重连设置数据
    public gameBegin1(data:any){
        this.pokerData = data.tpPlayerInfo.bigType
        this.isShow = -1
        this.getNode("status").active = false
        this.cardType.active = false
        for (let index = 0; index < this.head_img.length; index++) {
            let element = this.head_img[index];
            element.getComponent(tpt_card).isShowCard(false)
        }
    }

    public gameOver(){
        this.isShow = -1
    }

    //玩家看牌
    public userSee(isShow:number){
        this.isShow = 0
        if(this.playerInfo.playerIcon.playerId == window["gameData_ctr"].getPlayerInfo().playerId)
        {
            // 自己看牌
            for (let index = 0; index < this.head_img.length; index++) {
                let element = this.head_img[index];
                let cardData = this.pokerData.cards
                element.getComponent(tpt_card).showCard(cardData[index].point,cardData[index].suit)
            }
        }
        else{
            this.getNode("status").active = true
            this.setTipStatu(1)
        }
    }

    // 0弃牌  1看牌  
    setTipStatu(type:number){
        this.getNode("status").active = true
        this.getNode("status").getComponent(cc.Sprite).spriteFrame = this.tip_sp[type]
    }

    userLose(){
        this.setTipStatu(8)
    }


    //玩家开牌
    public showPoker(){
        // 自己看牌
        for (let index = 0; index < this.head_img.length; index++) {
            let element = this.head_img[index];
            let cardData = this.pokerData.cards
            element.getComponent(tpt_card).showCard(cardData[index].point,cardData[index].suit)
        }

        this.getNode("status").active = true
        this.setTipStatu(this.cardTip[String(this.pokerData.type)])
        
        
    }

    //玩家弃牌
    public userGiveUp(){

        this.getNode("status").active = true
        this.setTipStatu(0)
    }

    setPokerStatus(status:number){

    }

    

    
}
