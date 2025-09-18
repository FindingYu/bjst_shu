import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import GlobalUserData from "../../../Data/GlobalUserData";
import EventDispatcher from "../../../Manager/EventDispatcher";
import { BatteryManager } from "../../Core/Battery/BatteryManager";
import JieSuanBanner from "./JieSuanBanner";

const {ccclass, property} = cc._decorator;

@ccclass
export default class JiesuanManager extends cc.Component {
    //单边幅
    @property(cc.Prefab)
    singlePrefab: cc.Prefab = null;
    //双边幅
    @property(cc.Prefab)
    doublePrefab: cc.Prefab = null;

    //彩带
    private jiesuanBannerMap: Map<number,cc.Node> = new Map<number,cc.Node>();
    //存在彩带索引
    private jiesuanBannerContainer: boolean[] = []

    private static instance: JiesuanManager = null!;
    public static getInstance(): JiesuanManager {
        return JiesuanManager.instance;
    }

    onLoad(){
        JiesuanManager.instance = this;
        this.jiesuanBannerContainer = []
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM, this.response, this);
    }

    onDestroy(){
        this.clearRibbon()
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_QUIT_GAME_ROOM, this);
    }

    response(eventName:string,data:any){
        this.jiesuanBannerMap.forEach((value,key)=>{
            if (cc.isValid(value)) {
                let name = value.name.split("|")
                if(name[1] == data){
                    this.jiesuanBannerContainer[Number(name[0])] = false
                    value.destroy()
                    this.jiesuanBannerMap.delete(key);
                }
            }
        })
    }

    clearRibbon(){
        this.jiesuanBannerMap.forEach((value,key)=>{
            if (cc.isValid(value)) {
                value.destroy()
            }
            this.jiesuanBannerMap.delete(key);
        })
        this.jiesuanBannerMap.clear();
        this.jiesuanBannerContainer = []
    }

    /**
     * 先展示横幅数字盘
     * @param fishType 鱼类型
     */
    async showJieSuanRibbon(skillFish:any,playerId:any,showTime:number = 0.96){
        let fishInfo = GlobalCsvData.getInstance().getFishInfoById(skillFish.fishId)
        let banner:cc.Node = null
        let bannerComp:any = null
        if(fishInfo.rewardType == 1){  /**结算栏位置都在中间 0.没有 1.单个boos头像 2.两个boos头像 */
            banner = cc.instantiate(this.singlePrefab);
        }else if (fishInfo.rewardType == 2) {
            banner = cc.instantiate(this.doublePrefab);
        }

        if (banner && cc.isValid(this.node)) {
            this.node.addChild(banner)
            bannerComp = banner.getComponent(JieSuanBanner)
            bannerComp.init(skillFish,playerId)

            //找到第几个是空的
            let findIdx =  -1
            for (let index = 0; index < this.jiesuanBannerContainer.length; index++) {
                if (!this.jiesuanBannerContainer[index]) {
                    findIdx = index
                    break
                }
            }

            if (findIdx == -1) {
                this.jiesuanBannerContainer.push(false)
                findIdx = this.jiesuanBannerContainer.length - 1
            }


            this.jiesuanBannerContainer[findIdx] = true
            banner.name = findIdx + "|" + playerId
            banner.position = cc.v3(cc.view.getDesignResolutionSize().width/2,
                180 + bannerComp.getBannerSize().height*0.6*findIdx)

            if (Number(skillFish.totalGold) <= 0) {
                banner.scale = 0.0
                cc.tween(banner).to(showTime,{scale: 1}).start()
            }
            this.jiesuanBannerMap.set(skillFish.id, banner)
        }
    }

    /**展示*/
    showRibbon(data:any,showGold:boolean = true,showGoldText:boolean = true): boolean{
        let banner = this.jiesuanBannerMap.get(data.weaponType)
        if (cc.isValid(banner)) {
            let bannerComp = banner.getComponent(JieSuanBanner)
            bannerComp.showCoinMove(data,showGold,showGoldText)
            return true
        }

        return false
    }

    /**获取彩带 */
    getRibbonBySkillFish(skillFishId:any){
        return this.jiesuanBannerMap.get(skillFishId)
    }

    /**回收彩带 */
    retrieveRibbon(killInfo:any,player:any,callBack:Function,endPos?:cc.Vec3)
    {   
        let banner = this.getRibbonBySkillFish(killInfo.skillFishId)
        
        if (cc.isValid(banner)) {
            let pos = null;
            if(endPos){
                pos = endPos;
            }else{
                let batteryPos = BatteryManager.getInstance().batteryPosArray[player.getBatteryPosId()];
                pos = new cc.Vec3(batteryPos.x,batteryPos.y);
                player.getBatteryPosId() > 1 ? pos.y -=  240 : pos.y +=  240;
            }

            banner.getComponent(JieSuanBanner).addRewardJumpData(killInfo,()=>{
                let name = banner.name.split("|")
                this.jiesuanBannerContainer[Number(name[0])] = false
                cc.tween(banner).to(0.96,{position: pos}).delay(0.96).
                to(0.32,{scale: 1.8}).to(0.256,{scale: 0}).call(()=>{
                    if(!cc.isValid(this.node)) return;

                    banner.destroy()
                    this.jiesuanBannerMap.delete(killInfo.skillFishId); 
                    if (callBack) {
                        callBack()
                    }
                }).start()
            })
        }
    }

    /**检测是否包含我自己的彩带 */
    checkMyselfBanner(){
        let mySelf = false
        this.jiesuanBannerMap.forEach((value,key)=>{
            if (cc.isValid(value)) {
                let name = value.name.split("|")
                if(name[1] == window["net_ctr"].getPlayId().toString()){
                    mySelf = true
                }
            }
        })

        return mySelf
    }
}
