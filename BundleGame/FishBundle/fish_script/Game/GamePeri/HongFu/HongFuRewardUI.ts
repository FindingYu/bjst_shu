import BasePopup from "../../../Base/BasePopup";
import { AUDIO_RES_PATH } from "../../../Data/GlobalAudioDefine";
import { RES_PATH } from "../../../Data/GlobalDefine";
import { i18nMgr } from "../../../i18n/i18nMgr";
import AudioManager from "../../../Manager/AudioManager";
import MathUtil from "../../../Utils/MathUtils";

const {ccclass, property} = cc._decorator;

@ccclass
export default class HongFuRewardUI extends BasePopup {
    @property(sp.Skeleton)
    rewardS:sp.Skeleton = null;
    @property(sp.Skeleton)
    goldEffect:sp.Skeleton = null;
    @property(cc.Label)
    rewardNum:cc.Label = null;

    data:any = null;

    animaName = {
        1 : "xj",
        2 : "zj",
        3 : "dj",
        4 : "jj",
    }

    init(data){
        // this.rewardS.spriteFrame = this.rewardSF[data.rewardType - 1];
        this.data = data;
    }

    onShow(){
        super.onShow();

        AudioManager.getInstance().playEffectSync(AUDIO_RES_PATH.sd_t1_hongfujujiang_zhongjiang,true);
        
        i18nMgr._getSpine(RES_PATH.HONGFU_E_HFJJ,(res)=>{
            if(res){
                this.rewardS.skeletonData = res;
                this.rewardS.node.active = true;
                this.rewardS.setAnimation(0,this.animaName['' + this.data.rewardType],false);
            }
        })

        let obj = { a : 0 };
        cc.tween(obj)
            .delay(0.6)
            .call(()=>{
                if(cc.isValid(this.node)){
                    this.goldEffect.node.active = true;
                    this.goldEffect.setAnimation(0,"animation",false);
                }
            })
            .to(2.9, { a : Number(this.data.rewardNum)} ,{progress : (start, end, current, t) => {
                    if (cc.isValid(this.node)) {
                        let val =  Number.parseInt((start + (end - start) * t) + "");
                        this.rewardNum.string = MathUtil.digitalConversion(val);
                    }
                }})
            .delay(1)
            .call(()=>{
                if(cc.isValid(this.node)){
                    let call = this.data.callBack;
                    this.hide().then(()=>{
                        call && call();
                    })
                }
            })
        .start()
    }
}
