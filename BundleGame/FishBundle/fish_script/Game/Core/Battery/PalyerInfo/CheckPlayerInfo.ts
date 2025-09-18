import { BUNDLE_HALL_LAYER, RES_PATH } from "../../../../Data/GlobalDefine";
import GlobalUserData from "../../../../Data/GlobalUserData";
// import HeadImg from "../../../../Hall/CustomControl/HeadImg";
import { BundleMgr } from "../../../../Manager/BundleManager";
import PopupManager from "../../../../Manager/PopupManager";
import MathUtil from "../../../../Utils/MathUtils";
import Player from "../../Player/Player";

const {ccclass, property} = cc._decorator;

@ccclass
export default class CheckPlayerInfo extends cc.Component {
    /**玩家头像 */
    @property(cc.Sprite)
    playerHeadIcon:cc.Sprite = null
    /**玩家姓名 */
    @property(cc.Label)
    playerName: cc.Label = null;
    /**玩家等级 */
    @property(cc.Label)
    playerLevel: cc.Label = null;
    /**玩家vip等级 */
    @property(cc.Sprite)
    vipLevel: cc.Sprite = null;

    setPlayerInfo(player: Player){
        // this.playerHeadIcon.getComponent(HeadImg).setWXImg(player.getPlayIcon(),player.getPlayId());
        
        this.playerName.string = MathUtil.strClamp(player.getPlayName(), 10, "...")
        this.playerLevel.string = "Lv." + player.getPlayerLevel();

        this.vipLevel.node.active = player.getVipLevel() > 0;
        if(player.getVipLevel() > 0){
            let resdir = RES_PATH.VIP_LEVEL_ICO + player.getVipLevel()
            window["AssetsUtil"].loadBundleImg("FishBundle", resdir, null, function(asset: cc.SpriteFrame){
                if (cc.isValid(this.node)) {
                    this.vipLevel.spriteFrame = asset;
                }
            }.bind(this));

        }
    }

    checkPlayerInfo(){
        this.node.active = false
        PopupManager.getInstance().showPlayerInfoUI({playerId:window["net_ctr"].getPlayId()});
    }
}
