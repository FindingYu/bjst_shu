// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import lhBaseComponent from "./lhBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class card_ctr extends lhBaseComponent {

    //设置扑克牌纹理
    setCardImg(num:number, index:number,isopen?:boolean){
        if(index > 2){
            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_num_" + num + "01", this.getCom("card_num_img", cc.Sprite));
            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_num_" + num + "01", this.getCom("scard_num_img", cc.Sprite));
            
        }else{
            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_num_" + num + "02", this.getCom("card_num_img", cc.Sprite));
            window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_num_" + num + "02", this.getCom("scard_num_img", cc.Sprite));
        }
        window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_index_s" + index, this.getCom("card_index_img_1", cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_index_b" + index, this.getCom("card_index_img_2", cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_index_s" + index, this.getCom("scard_index_img_1", cc.Sprite));
        window["AssetsUtil"].loadBundleImg("game_longHu_resources", "poker_index_b" + index, this.getCom("scard_index_img_2", cc.Sprite));
        this.resetCard();

        if(isopen){
            this.opencard()
        }
    }
    resetCard(){
        this.setActive("poker_show", true);
        this.setActive("poker_mask", true);
        this.setActive("poker_card_front", false);
        var _poker_card_front = this.getNode("poker_card_front");
        this.getNode("poker_mask").x = _poker_card_front.width/2;
        this.getNode("poker_mask").width = _poker_card_front.width;
        
        this.getNode("poker_show").width = 0;
        this.getNode("poker_show").width = 0;
    }
    //播放翻拍动画
    playOpenAc(callFunc:Function|null = null){
        var _poker_card_front = this.getNode("poker_card_front");
        var _width = _poker_card_front.width;
        var _num = 0;
        this.schedule(function(){
            _num += 2;
            this.setCardLenght(_num);
            if(_num >= _width){
                this.unscheduleAllCallbacks();
                //等待 0.5 秒
                this.playWaitAc(this.node, 0.5 + window["Util"].randomNum(0, 5)/10, function(){
                    this.playCloseAc(function(){//播放关牌动画
                        //等待 0.5 秒
                        this.playWaitAc(this.node, 0.3 + window["Util"].randomNum(0, 5)/10, function(){
                            this.playAllOpenAc(callFunc);//播放全开牌动画
                        }.bind(this));
                    }.bind(this));
                }.bind(this));
            }
        }.bind(this), 0.01)
    }
    //播放全开牌动画
    playAllOpenAc(callFunc:Function|null = null){
        var _poker_card_front = this.getNode("poker_card_front");
        var _width = _poker_card_front.width;
        var _num = 0;
        this.schedule(function(){
            _num += 2;
            this.setCardLenght(_num);
            if(_num >= 2*_width){
                this.unscheduleAllCallbacks();
                if(callFunc){
                    callFunc();
                }
            }
        }.bind(this), 0.01)
    }
    //播放关牌动画
    playCloseAc(callFunc:Function|null = null){
        var _poker_card_front = this.getNode("poker_card_front");
        var _width = _poker_card_front.width;
        var _num = _width;
        this.schedule(function(){
            _num -= 2;
            this.setCardLenght(_num);
            if(_num <= 0){
                this.unscheduleAllCallbacks();
                if(callFunc){
                    callFunc();
                }
            }
        }.bind(this), 0.01);
    }
    //
    setCardLenght(num:number){
        var _poker_show = this.getNode("poker_show");
        var _poker_mask = this.getNode("poker_mask");
        var _poker_card_front = this.getNode("poker_card_front");
        _poker_show.width = num/2;
        _poker_show.x = -44 + num;
        _poker_mask.width = 88 - num;
        if(num >= _poker_card_front.width){
            //超过一半，完全盖住背面。

        }
        if(num >= 2*_poker_card_front.width){
            //翻开
            _poker_show.active = false;
            _poker_mask.active = false;
            _poker_card_front.active = true;
        }else{
            _poker_show.active = true;
            _poker_mask.active = true;
            _poker_card_front.active = false;
        }
    }

    opencard(){
        var _poker_show = this.getNode("poker_show");
        var _poker_mask = this.getNode("poker_mask");
        var _poker_card_front = this.getNode("poker_card_front");
        _poker_show.active = false;
        _poker_mask.active = false;
        _poker_card_front.active = true;
    }
}
