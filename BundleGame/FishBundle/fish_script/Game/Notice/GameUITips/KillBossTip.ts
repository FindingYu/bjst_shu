// import HeadImg from "../../../Hall/CustomControl/HeadImg";
import MathUtil from "../../../Utils/MathUtils";
import GameResManager from "../../Resource/GameResManager";

const {ccclass, property} = cc._decorator;

export interface IFishHighMulti {
    /**玩家昵称 */
    name:string      , 
    /**玩家头像 */     
    icon:string      , 
    /**鱼的名字 */
    fishName:string  , 
    /**倍率 */
    multi:number      , 
    /**获取的金币 */
    gainGold:number  , 
    /**鱼的类型 */
    fishType:number  , 
    /**多语言id */
    langName:string ,
}

@ccclass
export default class KillBossTip extends cc.Component {

    @property(cc.Node)
    headIco:cc.Node = null;
    @property(cc.Label)
    multiple_l:cc.Label = null;
    @property(cc.Label)
    gold_ico:cc.Label = null;
    @property(cc.Sprite)
    killName:cc.Sprite = null;
    @property(cc.Label)
    playerName:cc.Label = null;
    


    run:boolean = false;
    winWidth:number = 0;
    /**数据列表 */
    killBossList:IFishHighMulti[] = [];
    /**延时显示 */
    delayTime:number = 3;

    init(width:number){
        this.node.x = width + this.node.width;
        this.winWidth = width + 10;
    }

    showAction(data?:IFishHighMulti){
        if(this.run&&data){
            this.killBossList.push(data);
            return;
        }
        if(data){
            this.killBossList.push(data);
        }
        
        this.run = true;

        this.initContent(this.killBossList[0]).then(async ()=>{
            this.killName.spriteFrame = await GameResManager.getInstance().loadKillBosseRes(this.killBossList[0].fishType);
            
            cc.tween(this.node)
                .to(0.3 , { x : this.winWidth } )
                .delay(this.delayTime)
                .to(0.3 , { x : this.winWidth + this.node.width } )
                .call(()=>{
                    this.run = false;
                    this.killBossList.shift();
                    this.next();
                })
                .start();
        })
    }

    initContent(data:IFishHighMulti){
        return new Promise((resolve)=>{
            this.multiple_l.string = data.multi + "";
            this.gold_ico.string = data.gainGold + "";
            this.playerName.string = MathUtil.strClamp(data.name,5,"...") + "";

            // this.headIco.getComponent(HeadImg).setWXImg(data.icon,null);
            resolve(true);
        })
        
    }

    next(){
        if(this.killBossList.length > 0){
            this.showAction();
        }
    }
}
