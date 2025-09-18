import PoolManager from "../../../../Manager/PoolManager";
import Player from "../../../Core/Player/Player";
import { GameScene } from "../../../GameScene";
import GameResManager from "../../../Resource/GameResManager";
import PropPrizeManager from "../../PropPrizeTips/PropPrizeManager";
import ColorWheelManager from "../ColorWheelManager";
const {ccclass, property} = cc._decorator;


@ccclass
export default class DigitalDropItem extends cc.Component {
    //缩放根节点
    @property(cc.Node)
    baseNode:cc.Node = null;

    //文字提示
    @property(cc.Node)
    tips: cc.Node = null;

    //文字内容提示
    @property(cc.Sprite)
    tipsImg: cc.Sprite = null;

    //特效
    @property(sp.Skeleton)
    moneyEffect:sp.Skeleton = null;

    private baseNodeTwwen:cc.Tween = null;
    private dropItem:cc.Node[] = []

    private player:Player = null;

    onLoad() {
        this.tips.active = false
    }

    onDestroy(){
        this.baseNodeTwwen?.stop()
    }

    unuse(){
        for (let index = 0; index < this.dropItem.length; index++) {
            PoolManager.getInstance().putNode(this.dropItem[index]);
        }
        this.dropItem.length = 0
        this.baseNodeTwwen?.stop()
    }

    reuse(){
    }

    async showRibbonInfo(items :any,playerId:any,fishInfo:any,fishOrdinalId:any,wheelTextPath:string){
        this.moneyEffect.setAnimation(0,"lizi1",false);
        
        this.player = GameScene.getInstance().getPlayerByUid(playerId);
        if(this.player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
        
        this.tips.active = true;
        this.tipsImg.node.active = false;
        GameResManager.getInstance().loadWheelTextRes(wheelTextPath).then((tipsImg:cc.SpriteFrame)=>{
            if (cc.isValid(this.node)) {
                this.tipsImg.spriteFrame = tipsImg;
                this.tipsImg.node.active = true;
            }
        },()=>{
            // console.log("[DigitalDropItem] 彩盘文字加载失败  ====>>> " + wheelTextPath);
        });

        let posX = [[0],[-58,58],[-115,0,115],[-168,-58,58,168]]
        for (let index = 0; index < items.length; index++) {
            let dropItem = await PropPrizeManager.getInstance().showItemPrize(items[index])
            this.node.addChild(dropItem)
            this.dropItem.push(dropItem)
            dropItem.position = cc.v3(posX[items.length - 1][index],60)
        }

        this.baseNode.scale = 0.0
        this.baseNodeTwwen?.stop()
        this.baseNodeTwwen = cc.tween(this.baseNode).to(0.192, { scale:1.7}).
            to(0.128, { scale: 1.0 }).to(0.128, { scale: 1.3 }).to(0.128, { scale: 1.0 })
            .delay(0.768).to(0.32, { scale: 1.5 }).to(0.128, { scale: 0 }).call(()=>{
                ColorWheelManager.getInstance().retrieveWheel(fishOrdinalId)
            }).start();
    }

    /**获取玩家 */
    getPlayer(){
        return this.player
    }
}