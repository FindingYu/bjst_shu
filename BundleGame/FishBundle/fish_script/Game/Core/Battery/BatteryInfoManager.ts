import GameDefine from '../../Define/GameDefine';
import { Dir_Battery } from '../../Define/GameInterface';
import Player from '../Player/Player';
import { BatteryPlayerInfo } from './BatteryInfo/BatteryPlayerInfo';
const { ccclass, property } = cc._decorator;

@ccclass()
export class BatteryInfoManager extends cc.Component {

    @property(cc.Prefab)
    infoPrefab: cc.Prefab = null;

    private playerArray: Player[] = [];
    private batteryInfoArray: cc.Node[] = [];
    private batteryInfoPosArray: cc.Vec2[] = [];

    private static instance: BatteryInfoManager = null;
    public static getInstance(): BatteryInfoManager {
        return BatteryInfoManager.instance;
    }

    onLoad() {
        BatteryInfoManager.instance = this;
    }

    onDestroy() {
    }

    initBatteryPos(): void { //620
        let middleW = cc.view.getDesignResolutionSize().width / 2;//屏幕中间x坐标
        let visibleMiddlewW  = (cc.Canvas.instance.fitWidth ? cc.view.getDesignResolutionSize().width : cc.view.getVisibleSize().width) / 2;
        let surplusWidth = middleW - visibleMiddlewW ;//超出的宽度
        let addWidth = cc.Canvas.instance.fitWidth ? 43 : 35;

        this.batteryInfoPosArray[0] = cc.v2( surplusWidth + addWidth, 38.5 );
        this.batteryInfoPosArray[1] = cc.v2( middleW * 2 - surplusWidth - 236 - addWidth - 45, 38.5 );//236 头像的宽度
        this.batteryInfoPosArray[2] = cc.v2( surplusWidth + addWidth, 681.5 );
        this.batteryInfoPosArray[3] = cc.v2( middleW * 2 - surplusWidth - 236 - addWidth - 45, 681.5 );
    }

    //绑定玩家
    bindPlayerArray(players: any[]) {
        this.playerArray = players;
    }

    async createInfoUIByPos(posId: number, player: Player) {
        if(!this.batteryInfoArray[posId]){
            let infoComp = cc.instantiate(this.infoPrefab);
            this.node.addChild(infoComp);
            this.batteryInfoArray[posId] = infoComp;
        }
        
        this.updateAttribute(posId, player);
    }

    updateAttribute(posId: number, player: Player){
        this.batteryInfoArray[posId].active = true;
        this.batteryInfoArray[posId].getComponent(BatteryPlayerInfo).initPlayerInfo(player);
        if(this.batteryInfoPosArray.length <= 0){
            this.initBatteryPos();
        }
        this.batteryInfoArray[posId].setPosition(this.batteryInfoPosArray[posId]);
        let Bg = this.batteryInfoArray[posId].getChildByName("Bg");
        switch (posId) {
            case Dir_Battery.DIR_0:
            case Dir_Battery.DIR_1:
                break;
            case Dir_Battery.DIR_2:
                this.batteryInfoArray[posId].scaleY = -1;
                Bg.scaleY = -1;
                break;
            case Dir_Battery.DIR_3:
                this.batteryInfoArray[posId].scaleY = -1;
                Bg.scaleY = -1;
                break;
        }
    }

    //根据位置来获得玩家
    getPlayerByPosId(posId: number) {
        for (let i = 0; i < this.playerArray.length; i++) {
            if (this.playerArray[i].getBatteryPosId() == posId) {
                return this.playerArray[i];
            }
        }
        return null;
    }

    //根据位置来获得玩家
    getPlayerByUid(uid: number) {
        for (let i = 0; i < this.playerArray.length; i++) {
            if (this.playerArray[i].getPlayId() == uid) {
                return this.playerArray[i];
            }
        }
        return null;
    }

    //更新金币金币
    updateCoinText(posId: number, showCoin: number) {
        if (this.batteryInfoArray[posId] != undefined) {
            this.batteryInfoArray[posId].getComponent(BatteryPlayerInfo).setUserCoin(showCoin);
        }
    }

    /**更新金币动画  posId位置上的玩家换了*/
    updateCoinAnima(posId: number, showCoin: number) {
        if(this.batteryInfoArray[posId]){
            this.batteryInfoArray[posId].getComponent(BatteryPlayerInfo).updateCoinAnima(showCoin);
        }
    }

    //更新钻石
    updateDiamondsText(posId: number, diamonds: number,showTips:boolean = false) {
        if (this.batteryInfoArray[posId] != undefined) {
            this.batteryInfoArray[posId].getComponent(BatteryPlayerInfo).setUserDiamonds(diamonds,showTips);
        }
    }

    //更新福卡
    updateFukaText(posId: number, num: number,showTips:boolean = false) {
        if (this.batteryInfoArray[posId] != undefined) {
            this.batteryInfoArray[posId].getComponent(BatteryPlayerInfo).setUserFuka(num,showTips);
        }
    }

    /**更新红包动画  posId位置上的玩家换了*/
    updateFKAnima(posId: number, num: number) {
        if(this.batteryInfoArray[posId]){
            this.batteryInfoArray[posId].getComponent(BatteryPlayerInfo).updateFKAnima(num);
        }
    }

    chooseChipBetlv(data: any) {
        let player = this.getPlayerByUid(data.playerId);
        player.setBetChips(data.multi);
    }

    //离开房间隐藏UI
    leaveByPosId(posId: number) {
        if (this.batteryInfoArray[posId]) {
            this.batteryInfoArray[posId].destroy();
        }
        this.batteryInfoArray[posId] = null;
    }

    //清除所有的UI
    cleanAllBatteryInfo() {
        for (var i = 0; i < GameDefine.TOTAL_BATTERY_NUMBER; i++) {
            this.batteryInfoArray[i]?.getComponent(BatteryPlayerInfo).clear();
        }
    }
    /**获取玩家游戏中头像增加金币的动画个数 */
    getBatteryInfoShowCoin(posId: number):Map<string, cc.Node>{
        if (this.batteryInfoArray[posId] != undefined) {
            return this.batteryInfoArray[posId].getComponent(BatteryPlayerInfo).getShowCoin();
        }

        return null;
    }

    getBatterInfoArray():cc.Node[]{
        return this.batteryInfoArray;
    }
}
