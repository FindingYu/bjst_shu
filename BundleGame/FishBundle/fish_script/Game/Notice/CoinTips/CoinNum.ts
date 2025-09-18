import MathUtil from "../../../Utils/MathUtils";
import Player from "../../Core/Player/Player";
import { ECoinType } from "./CoinManager";

const {ccclass, property} = cc._decorator;

@ccclass
export default class CoinNum extends cc.Component {
    @property(cc.Label)
    goldNum:cc.Label = null;

    @property(cc.Label)
    silverNum:cc.Label = null;
   
    private nodeTween:cc.Tween = null;
    private player:Player = null;
    
    onDestroy(){
        this.nodeTween?.stop()
    }

    unuse(){
        this.nodeTween?.stop();
    }

    reuse(){
    }

    init(player:Player){
        this.player = player
        if(this.player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
    }

    initCommonInfo(type:ECoinType,pos:cc.Vec3,goldNum:number,ratio?:number){
        this.node.position = pos
        if (type == ECoinType.GOLD_COIN) {
            this.goldNum.node.active = true
            this.silverNum.node.active = false 
            this.goldNum.string = ratio ? goldNum/ratio + "x" + ratio : goldNum + "";
        }else if (type == ECoinType.SILVER_COIN) {
            this.goldNum.node.active = false
            this.silverNum.node.active = true 
            this.silverNum.string = ratio ? goldNum/ratio + "x" + ratio : goldNum + "";
        }
    }

    initAbyssDemonsInfo(type:ECoinType,pos:cc.Vec3,goldNum:number){
        this.node.position = pos
        if (type == ECoinType.GOLD_COIN) {
            this.goldNum.node.active = true
            this.silverNum.node.active = false 
            this.goldNum.string = "+" + goldNum + "";
        }else if (type == ECoinType.SILVER_COIN) {
            this.goldNum.node.active = false
            this.silverNum.node.active = true 
            this.silverNum.string = "+" + goldNum + "";
        }
    }

    showCommonJumpAni(callBack:Function){
        this.nodeTween?.stop()
        this.nodeTween = cc.tween(this.node)
            .sequence(
                cc.tween().to(0.3, { scale : 1.4 }),
                cc.tween().to(0.1, { scale : 1 })
            )
            .delay(1)
            .to(0.3, { scale : 0 } , { easing: 'backIn' } )
            .call(()=>{
                callBack && callBack()
            })
            .start();
    }

    showAbyssDemonsJumpAni(pos:any,jieSuanPos:any,callBack:Function){
        let height = MathUtil.GetRandomNum(230,250);
        let pos_1 = pos.add(cc.v2(0,1).mul(height));
        let vector_1 = pos_1.sub(pos);

        let angle = MathUtil.GetRandomNum(0,360);
        let vector_2 = vector_1.rotateSelf(angle * Math.PI/180);
        let endPos = vector_2.add(pos);
        
        this.nodeTween?.stop()
        this.nodeTween = cc.tween(this.node)
        .parallel(
            cc.tween()
                .to( 0.4 ,{ scale : 1 } , { easing: 'expoOut' } ),
            cc.tween()
                .to( 0.4 ,{ position : cc.v3(endPos) } , { easing: 'expoOut' } )
        )
        .delay(0.4)
        .to( 0.4 , { position : jieSuanPos } )
        .to( 0.1 ,{ scale : 0 } )  
        .call(()=>{
            callBack && callBack()
        })
        .start();
    }

    /**属于自己的金币 */
    getIsSelf(){
        return  this.player.getIsPlayerSelf()
    }
}