import MathUtil from "../../../Utils/MathUtils";
import GameData from "../../Core/Player/GameData";
import Player from "../../Core/Player/Player";
import { ICoinList } from "../../Define/GameInterface";
import { ECoinType } from "./CoinManager";

const {ccclass, property} = cc._decorator;

const MOVE_SPEED = 780;

@ccclass
export default class Coin extends cc.Component {
    @property(cc.Node)
    coinNode:cc.Node = null;
    @property(cc.SpriteFrame)
    fukaIco:cc.SpriteFrame = null;
    @property(cc.Node)
    effect:cc.Node = null;

    private coinList:ICoinList = null;
    private pos:cc.Vec3 = new cc.Vec3();
    /**完成回调 */
    private callBack:Function = null;
    private nodeTween:cc.Tween = null;
    private player:Player = null;

    private animationState:any = null;

    onDestroy(){
        this.nodeTween?.stop()
        if (this.animationState) {
            this.animationState.off(cc.Animation.EventType.FINISHED,this.moveToPlayer,this)
            this.animationState = null
        }
    }

    unuse(){
        this.nodeTween?.stop();
        if (this.animationState) {
            this.animationState.off(cc.Animation.EventType.FINISHED,this.moveToPlayer,this)
            this.animationState = null
        }
    }

    reuse(){
    }

    init(coinList:ICoinList,pos:cc.Vec3,callBack:Function,player:Player){
        this.coinList = coinList;
        this.callBack = callBack;
        this.pos = pos;
        this.player = player
        if(this.player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }

        this.coinNode.getComponent(cc.Animation).stop();
        let coinN = this.node.getChildByName("Coin");
        if(this.coinList.type == ECoinType.RED_ENVELOPES){
            coinN.getComponent(cc.Sprite).spriteFrame = this.fukaIco;
            coinN.setPosition(0,0);
            this.node.scale = 0.7;
            this.showFkAnima()
        }else{
            this.node.scale = 1;
            this.showAnima();
        }
    }

    showAnima(){
        this.node.active = true;
        this.effect.active = false;
        let anima = this.coinNode.getComponent(cc.Animation);
        this.animationState =  anima.play(this.coinList.coinAnim);
        anima.playAdditive("GoldJumpAnim");
        
        this.animationState.on(cc.Animation.EventType.FINISHED,this.moveToPlayer,this);
    }

    showFkAnima(){
        this.node.active = true;
        this.effect.active = true;
        this.node.scale = 0;
        let randomPos = cc.v2(0,0)
        let theta = Math.random()*2*Math.PI
        let r = 100*Math.sqrt(Math.random())
        randomPos.x = this.node.position.x + r* Math.cos(theta)
        randomPos.y = this.node.position.y + r* Math.sin(theta)
        
        this.nodeTween?.stop()
        this.nodeTween = cc.tween(this.node)
                            .parallel(
                                    cc.tween().to(0.24, {scale:0.7}),
                                    cc.tween().to(0.48,{position: randomPos},{easing:"sineInOut"})
                            )
                            .delay(0.8)
                            .call(()=>{
                                this.moveToPlayer(null);
                            })
                            .start();
    }

    moveToPlayer(event: any){
        let moveTime = MathUtil.dist(this.node.position,this.pos)/(cc.view.getDesignResolutionSize().width/2)
        this.nodeTween?.stop();
        this.nodeTween = cc.tween(this.node)
            .to( moveTime, { position : this.pos},{ easing: 'quadOut' })
            .call(()=>{
                this.coinNode.getComponent(cc.Animation).stop();
                this.node.active = false;
                this.callBack && this.callBack()
            })
            .start();
    }

    /**属于自己的金币 */
    getIsSelf(){
       return  this.player.getIsPlayerSelf()
    }
}