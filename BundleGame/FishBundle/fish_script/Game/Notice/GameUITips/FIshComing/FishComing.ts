import GlobalCsvData from "../../../../Data/GlobalCsvDatafish";
import { RES_PATH } from "../../../../Data/GlobalDefine";
import { i18nMgr } from "../../../../i18n/i18nMgr";
import { i18nSprite } from "../../../../i18n/i18nSprite";
import GameResManager from "../../../Resource/GameResManager";

const {ccclass, property} = cc._decorator;
@ccclass
export default class FishComing extends cc.Component {

    @property(cc.Node)
    bg:cc.Node = null;
    @property(cc.Node)
    bg1:cc.Node = null;
    /**鱼Ico */
    @property(cc.Sprite)
    fishIcoSprite:cc.Sprite = null;
    
    @property(cc.Node)
    fishName:cc.Node = null;
    @property(cc.Node)
    coming:cc.Node = null;
    /**特效 */
    @property(cc.Node)
    effect:cc.Node = null;

    winWidth:number = 0;
    /**延时消失 */
    delayTime:number = 3;
    outTime:number = 0.15;

    /**位置 */
    bgPosX:number = 0;
    bg1PosX:number = 0;

    run:boolean = false;
    fishComingList:any[] = [];

    private bgTween:cc.Tween = null;
    private bg1Tween:cc.Tween = null;

    onDestroy(){
        this.bgTween?.stop()
        this.bg1Tween?.stop()
    }

    start(){
        this.coming.getComponent(i18nSprite).setI18nPath(RES_PATH.GMAM_FISH_COMMING);
    }

    init(winWidth:number){
        this.winWidth = winWidth;
        this.bgPosX = this.bg.x;
        this.bg1PosX = this.bg1.x;
        this.bg.active = false;
        this.bg1.active = false;
    }

    showAction(data:any){
        if(this.run&&data){
            this.fishComingList.push(data);
            return;
        }

        if(!data||!data.fishId){
            // console.log("鱼来了没有鱼Id")
            return;
        }

        this.run = true;
        this.loadSpriteFrame(data.fishId).then(()=>{
            this.node.x = this.winWidth/2;
            this.bg.x = -this.winWidth/2 - this.bgPosX;
            this.bg1.x = this.winWidth/2 - this.bg1PosX;
            this.bg.active = true;
            this.bg1.active = true;
            this.node.active = true;
            this.bgTween?.stop()
            this.bgTween = cc.tween(this.bg)
                .to(this.outTime,{ x : this.bgPosX})
                .start();

            this.bg1Tween?.stop()
            this.bg1Tween = cc.tween(this.bg1)
                .to(this.outTime,{ x : this.bg1PosX})
                .call(()=>{
                    this.effect.active = true;
                    this.effect.getComponent(sp.Skeleton).setAnimation(0,"animation",false);
                })
                .delay(this.delayTime)
                .call(()=>{
                    this.effect.active = false;
                    this.bgTween?.stop()
                    this.bgTween = cc.tween(this.bg)
                        .to(this.outTime,{ x : -this.winWidth/2 - this.bgPosX})
                        .start();
                    this.bg1Tween?.stop()
                    this.bg1Tween = cc.tween(this.bg1)
                        .to(this.outTime,{ x :  this.winWidth/2 - this.bg1PosX})
                        .call(()=>{
                            this.node.active = false;
                            this.run = false;
                            this.next();
                        })
                        .start();
                })
                .start();
        },()=>{
            if (cc.isValid(this.node)) {
                this.run = false;
                this.next();
            }
        });
    }

    next(){
        if(this.fishComingList.length > 0){
            this.showAction(this.fishComingList.shift());
        }
    }

    loadSpriteFrame(fishId:number):Promise<boolean>{
        return new Promise<boolean>((resolve, reject) => {
            let illustratedImg = GlobalCsvData.getInstance().getFishInfoById(fishId).illustratedImg;
            if(GlobalCsvData.getInstance().isSpiritFish(fishId)){
                fishId = 100201;
            }
            GameResManager.getInstance().loadFishComingRes(fishId).then((res:cc.SpriteFrame)=>{
                GameResManager.getInstance().loadWheelFishNetRes(illustratedImg).then((fishIcon:cc.SpriteFrame)=>{
                    if (cc.isValid(this.node)) {
                        this.fishIcoSprite.spriteFrame = fishIcon;
                        this.fishName.getComponent(cc.Sprite).spriteFrame = res;
                        this.coming.setPosition(this.fishName.position.x + this.fishName.width/2 + 2,this.coming.position.y);
                        resolve(true);
                    }else{
                        reject(false);
                    }
                },()=>{
                    // console.log("[FishComing] 鱼图标加载失败 :" + fishId)
                    reject(false);
                });
            },()=>{
                // console.log("[FishComing] 鱼来了文字加载失败 :" + fishId)
                reject(false);
            });
        })
    }
}
