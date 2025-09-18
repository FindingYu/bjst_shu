// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

import betBaseComponent from "./betBaseComponent";
import betTableView from "./betTableView";
import bettimeLabel from "./betdxtimerLabel";
import betdx_jiangchi_scroll from "./betdx_jiangchi_scroll";
const {ccclass, property} = cc._decorator;


@ccclass
export default class pre_betdx_main extends betBaseComponent {
    chooseChipData = 0
    noFlushFlag = false

    right_detail = []
    right_detail_num = 0

    @property(cc.Node)
    right_user:cc.Node = null

    @property(cc.SpriteAtlas)
    touziSpriteAtlas:cc.SpriteAtlas = null


    @property({
        type: [cc.Node]
    })
    betLayout: cc.Node[] = [];


    onLoad(): void {

        if(window["net_ctr"].IS_H5){
            this.getNode("backroom").active = false
        }
        var _num = this.getMaxChip();
        this.chooseChipData = _num;
        this.setBossAnimation(0)
        this.getNode("leftdetail").getComponent(cc.Animation).play("leftdetail")
        this.getNode("rightdetail").getComponent(cc.Animation).play("rightdetail")

        this.initTableView()



        this.setString("nicknamelabel",window["net_ctr"].getPlayNick());

        // this.downbetbtn()
        // // this.showtouzi(6,6)
        // this.setMoney(846464546,65475453,8843)
        // this.showTips()

        
    }

    //匹配最大筹码
    getMaxChip(){
        var _coin = window["net_ctr"].getPlayCoin();//金币
        var _list = this.DOWN_COIN_LIST;
        let _chooseNum = 1000;
        // for(let i in _list){
        //     let _num = _list[i];
        //     if(_num <= _coin){
        //         _chooseNum = _num;
        //     }
        // }
        return _chooseNum;
    }

    usermoney1 = 0
    usermoney2 = 0
    usermoney3 = 0

    

    DOWN_COIN_LIST = [1000, 10000, 50000, 100000, 1000000,5000000]
    selectchou = 0
    // 选择筹码
    selectPag(event:cc.Event,clickName:string){
        let selectnode = event.target
        // 递归遍历节点的子节点
        for (let i = 0; i < this.betLayout.length; i++) {
            this.betLayout[i].getChildByName("huang").getComponent(cc.Sprite).node.active = false;
            this.betLayout[i].getChildByName("lan").getComponent(cc.Sprite).node.active = true;

        }

        selectnode.getChildByName("huang").getComponent(cc.Sprite).node.active = true;
        selectnode.getChildByName("lan").getComponent(cc.Sprite).node.active = false;

        let labelNode = selectnode.getChildByName("num");
        if (!labelNode) {
            console.error("找不到名为 'num' 的子节点！");
            return null;
        }
        
        // 获取 Label 组件
        let label = labelNode.getComponent(cc.Label);
        if (!label) {
            console.error("名为 'num' 的子节点上找不到 Label 组件！");
            return null;
        }

        let coinIndex = Number(clickName.replace("downpag_",""))
        this.selectchou = coinIndex
        this.chooseChipData = this.DOWN_COIN_LIST[coinIndex]
        console.log("当前选择的筹码",this.chooseChipData)
    }

    // 显示文字动画
    showTips(isshow:boolean){
        this.getNode("bibeitip").active = isshow
    }

    tip_num = 1
    nextFrame(){
        this.tip_num = this.tip_num + 1
        if(this.tip_num > 3){
            this.tip_num = 1
        }
        this.getNode("bibeitip").children.forEach(element => {
            element.active = false
        });
        // console.log("计时器")
        this.getNode("bet_tip" + String(this.tip_num)).active = true
    }

    update_down_money(){
        
        this.getNode("font1").getComponent(cc.Label).string = window["Util"].numToRmb(window["net_ctr"].getPlayCoin())
        this.getNode("font2").getComponent(cc.Label).string = window["Util"].numToRmb(this.usermoney2)
        this.getNode("font3").getComponent(cc.Label).string = window["Util"].numToRmb(this.usermoney3)
    }



    updateNumber(coinLabel: cc.Label, begincoin:number,targetValue: number): void {
        let duration = 1.2;
        let startValue = begincoin;
        console.log("开始金币",startValue)
        let endValue = startValue + targetValue;
    
        // 创建一个临时对象来保存数字变化
        let tempObject = { value: startValue };
    
        cc.tween(tempObject)
            .to(duration, { value: endValue }, {
                progress: (start, end, current, ratio) => {
                    let newValue = Math.round(start + (end - start) * ratio);
                    coinLabel.string = newValue.toString();
                    return current;
                }
            })
            .start();
    }



    updateNumber2(coinLabel: cc.Label, begincoin:number,tocoin:number): void {
        let duration = 1.2;
        
        let startValue = begincoin;
        console.log("开始金币",startValue)
        let endValue = Number(tocoin);
    
        // 创建一个临时对象来保存数字变化
        let tempObject = { value: startValue };
    
        cc.tween(tempObject)
            .to(duration, { value: endValue }, {
                progress: (start, end, current, ratio) => {
                    let newValue = Math.round(start + (end - start) * ratio);
                    coinLabel.string = newValue.toString();
                    return current;
                }
            })
            .start();
    }
    

    

        // cc.tween(coinLabel)
        //     .to(duration, { a: data.multi} ,{progress : (start, end, current, t) => {
        //         if (cc.isValid(this.node)) {
        //             let val =  start + (end - start) * t;
        //             this.curRatio = val;
        //         }
        //     }})
        //     .start()

    cheack_update_money(){
        
        let ishave = false
        let mycoinold = window["net_ctr"].getPlayCoin()
        // 
        if(this.usermoney2 > 0){
            
            this.updateNumber(this.getNode("font2").getComponent(cc.Label),Number(this.usermoney2),-1*Number(this.usermoney2))
            window["net_ctr"].setPlayCoin(Number(this.usermoney2))
            
            this.usermoney2 = 0
            ishave = true
            
        }

        if(this.usermoney3 > 0){
            this.updateNumber(this.getNode("font3").getComponent(cc.Label),Number(this.usermoney3),-1*Number(this.usermoney3))
            window["net_ctr"].setPlayCoin(Number(this.usermoney3))
            
            this.usermoney3 = 0
            ishave = true
        }

        this.updateNumber2(this.getNode("font1").getComponent(cc.Label),Number(mycoinold),Number(window["net_ctr"].getPlayCoin()))

        if(ishave){
            window["AssetsUtil"].playSound("bet_coin_run");
        }

        this.usermoney2 = 0
        this.usermoney3 = 0
        
        this.scheduleOnce(function(){
            this.getNode("font1").getComponent(cc.Label).string = window["Util"].numToRmb(window["net_ctr"].getPlayCoin())
            this.getNode("font2").getComponent(cc.Label).string = window["Util"].numToRmb(this.usermoney2)
            this.getNode("font3").getComponent(cc.Label).string = window["Util"].numToRmb(this.usermoney3)
        }.bind(this),1.5)
        
    }

    // type  0 押注的钱挪到赢的钱   1 赢的钱挪到押注 2半比  31比  4全比 
    update_coin_delay(){
        this.scheduleOnce(function(){
            this.getNode("font1").getComponent(cc.Label).string = window["Util"].numToRmb(window["net_ctr"].getPlayCoin())
            this.getNode("font2").getComponent(cc.Label).string = window["Util"].numToRmb(this.usermoney2)
            this.getNode("font3").getComponent(cc.Label).string = window["Util"].numToRmb(this.usermoney3)
        }.bind(this),1.5)
        
    }

    /**玩家列表 */
    @property(betTableView)
    ludan:betTableView = null;

    /**初始化玩家下注列表 */
    initTableView(PlayerList?:any){

        
        if(!PlayerList){
            this.ludan.init([],(item,index,_data:any[])=>{
                item.children.forEach(element => {
                    element.active = false
                });
                let re = item.getChildByName(_data[index])
                
                if(re){
                    re.active = true
                    re.children.forEach(element1 => {
                        element1.active = false
                    });
                    re.getChildByName("hei").active = true
                    if(index == _data.length - 1){
                        re.getChildByName("hei").active = false
                        re.getChildByName("liang").active = true
                    }
                }

                


                // .getChildByName("name").getComponent(cc.Label).string = _data[index].nickName
                // if(multi > 0){
                //     let ratioL = item.getChildByName("ratio");
                //     ratioL.getComponent(cc.Label).string = "x" + String(multi);
                //     ratioL.color = this.getRatioColor(multi);
                // }else{
                //     let ratioL = item.getChildByName("ratio");
                //     ratioL.getComponent(cc.Label).string = "     -"
                //     ratioL.color = this.getRatioColor(multi);
                // }
                // item.getChildByName("betNum").getComponent(cc.Label).string = String(_data[index].money);

                // if(multi > 0){
                //     item.getChildByName("winNum").getComponent(cc.Label).string = String(_data[index].winMoney);
                // }else{
                //     item.getChildByName("winNum").getComponent(cc.Label).string = "    -";
                // }

                // this.getUseItemIcon().then((res)=>{
                //     item.getChildByName("icon").getComponent(cc.Sprite).spriteFrame = res;
                // });
            })
        }else{
            // PlayerList.sort((a,b)=>{
            //     let multia = Number(a.multi)
            //     let multib = Number(b.multi)
            //     if(multia != 0 || multib != 0){
            //         return multib - multia;
            //     }  
            //     return multia - multib;
            // })
            console.log("多少个历史记录",PlayerList.length)
            this.ludan.updataData(PlayerList);

            this.ludan.scrollToTopRight(0.5)
        }
    }


    userdown(type:number,money:number,isduanxian?:boolean){
        switch(type){
            case 701:
                //默认动画
                this.getNode("xiaoya").active = true
                this.getNode("xiaoya").getComponent(cc.Animation).play("xiao_ya")
                
            break;
            case 703:
                //默认动画
                this.getNode("heya").active = true
                this.getNode("heya").getComponent(cc.Animation).play("he_ya")
                
            break;
            case 702:
                //默认动画
                this.getNode("daya").active = true
                this.getNode("daya").getComponent(cc.Animation).play("da_ya")
                
            break;
        }

        //单机押注不需要处理金币
        if(this.isdanji){
            return
        }
        if(!isduanxian){
            window["net_ctr"].setPlayCoin(-1*money)
        }
        
        this.usermoney3 = this.usermoney3 + Number(money)
        this.update_down_money()
    }


    openAward(data:any){
        var _type = data.betTypeId
        let win = data.winMoney
        let bet = data.multi

        
        this.usermoney2 = Number(win)
        console.log("赢了多少钱:", Number(this.usermoney2))
        this.usermoney3 = 0
        this.updateNumber2(this.getNode("font2").getComponent(cc.Label),0,this.usermoney2)
        window["AssetsUtil"].playSound("bet_coin_run");

        this.update_coin_delay()
        

                    

        this.downbetbtn()
    }

    openani(_type:number,bet:number){
        this.getNode("xiaoya").active = false
        this.getNode("heya").active = false
        this.getNode("daya").active = false
        if(!bet){
            bet = 2
        }

        switch(_type){
            case 701:
                //默认动画
                this.getNode("xiaoya").active = true
                if(bet > 2){
                    this.getNode("xiaoya").getComponent(cc.Animation).play("xiao_win4")
                }else{
                    this.getNode("xiaoya").getComponent(cc.Animation).play("xiao_win2")
                }
                
                
            break;
            case 703:
                //默认动画
                this.getNode("heya").active = true
                this.getNode("heya").getComponent(cc.Animation).play("he_win1")
                
            break;
            case 702:
                //默认动画
                this.getNode("daya").active = true
                
                if(bet > 2){
                    this.getNode("daya").getComponent(cc.Animation).play("da_win2")
                }else{
                    this.getNode("daya").getComponent(cc.Animation).play("da_win1")
                }
                
                
            break;
        }
    }

    getMath(num1:number,num2:number){
        let xx = Math.floor(Math.random() * (num2 - num1 + 1)) + num1;
        return xx
    }

    soundTime = null
    soundType = 0

    bosstimer = null
    setBossSound(type:number)
    {
        if(this.bosstimer){
            this.unschedule(this.bosstimer)
            this.bosstimer = null
        }
        console.log("停止所有音效4")

        if(!this.iscandown){
            return
        }
        window["AssetsUtil"].stopAllSound()
        this.soundtimenum = this.soundtimenum -1
        if(this.soundtimenum <= 0){
            this.soundtimenum = 7
        }

        if(this.soundtimenum == 7){
            
        }
        
        console.log("播放BOSS音效")
            if(type == 1){
                //刚开始阶段
                window["AssetsUtil"].playSound("bet_begin_" + String(this.getMath(1,3)),function(){
                    
                    // 
                    this.soundType = 2
                    this.bosstimer = this.scheduleOnce(function(){
                        this.setBossSound(this.soundType)
                    }.bind(this),1)
                    
                }.bind(this));
            }
            else if(type == 2){
                //后面阶段说话
                window["AssetsUtil"].playSound("bet_begin_" + String(this.getMath(4,7)),function(){
                    // window["AssetsUtil"].stopAllSound()
                    this.bosstimer = this.scheduleOnce(function(){
                        this.setBossSound(this.soundType)
                    }.bind(this),1)
                }.bind(this));
            }else if(type == 3){
                //后面阶段说话
                window["AssetsUtil"].playSound("bet_say_" + String(this.getMath(1,6)),function(){
                    // window["AssetsUtil"].stopAllSound()
                    this.bosstimer = this.scheduleOnce(function(){
                        this.setBossSound(this.soundType)
                    }.bind(this),1.9)
                }.bind(this));
            }
    }

    //7秒执行一次
    onSoundFun(){
        // this.setBossSound(this.soundType)
    }


    // 0默认状态 1摇骰子 2赢 3输
    setBossAnimation(type:number,tou1?:number,tou2?:number) {
        let boss = this.getNode("boss")
        boss.children.forEach(element => {
            element.active = false
        });

        // switch(type){
        if(type == 0){
            //默认动画
            // this.getNode("touzi").active = false
            // this.getNode("touzi1").active = false
            // this.getNode("touzi2").active = false

            boss.getChildByName("bossdetail").active = true
            boss.getChildByName("bossdetail").getComponent(cc.Animation).play("bossdetai")
        }else if(type == 1){
            //摇骰子
            // boss.getChildByName("boss_ani").getComponent(cc.Animation).stopAll()
            this.scheduleOnce(function(){
                window["AssetsUtil"].playSound("bet_yao");
            }.bind(this),0.3)
            // boss.getChildByName("bossyao").getComponent(cc.Animation).off(cc.Animation.EventType.FINISHED);
            boss.getChildByName("bossyao").active = true
            boss.getChildByName("bossyao").getComponent(cc.Animation).play("bossyao")
            this.getNode("touzi").active = false
            let state = boss.getChildByName("bossyao").getComponent(cc.Animation).getAnimationState('bossyao');
            
            // 监听动画播放完成事件
            state.on('finished', function(){
                this.setBossAnimation(0)
                this.getNode("xiazhu").children.forEach(element => {
                    element.getComponent(cc.Button).interactable = true
                });

                
                // window["AssetsUtil"].playSound("bet_down_" + String(this.getMath(1,3)));
                
                this.scheduleOnce(function(){
                    this.soundType = 1
                    this.soundtimenum = 0
                    this.setBossSound(this.soundType)
                }.bind(this),0.5)
                
            }, this);
        }else if(type == 2){
            this.scheduleOnce(function(){
                // this.getNode("touzi").active = true
                this.showtouzi(tou1,tou2)
                
            }.bind(this),0.3)


            this.scheduleOnce(function(){
                this.getNode("touzi").active = false
                this.setBossAnimation(0)
                this.iscanbackdan = true
            }.bind(this),4.5)
            
            //赢
            
            boss.getChildByName("bossopen").getComponent(cc.Animation).off(cc.Animation.EventType.FINISHED);
            // boss.getChildByName("bossopen").clearn
            boss.getChildByName("bossopen").active = true
            boss.getChildByName("bossopen").getComponent(cc.Animation).play("bossopen")

            let statebossopen2 = boss.getChildByName("bossopen").getComponent(cc.Animation).getAnimationState('bossopen');
            // 监听动画播放完成事件
            statebossopen2.on('finished', function(){

                this.scheduleOnce(function(){

                    if(!this.isdanji){
                        this.showTips(true)
                    }
                    
                    boss.getChildByName("bossopen").active = false
                    boss.getChildByName("bosswin").active = true
                    boss.getChildByName("bosslose").active = false
                    boss.getChildByName("bosswin").getComponent(cc.Animation).play("bosswin")

                    window["AssetsUtil"].playSound("bet_bosswin");
                }.bind(this),1.5)
                
            }, this);
            // boss.getChildByName("boss_ani").getComponent(cc.Animation).stopAll()
        }else if(type == 3){
            this.scheduleOnce(function(){
                this.showtouzi(tou1,tou2)
            }.bind(this),0.5)

            this.scheduleOnce(function(){
                this.getNode("touzi").active = false
                this.iscanbackdan = true
            }.bind(this),3.45)
            //输
            // boss.getChildByName("bossopen").stopAll();
            boss.getChildByName("bossopen").getComponent(cc.Animation).off(cc.Animation.EventType.FINISHED);
            boss.getChildByName("bossopen").active = true
            boss.getChildByName("bossopen").getComponent(cc.Animation).play("bossopen")
            
            
            
            let statebossopen1 = boss.getChildByName("bossopen").getComponent(cc.Animation).getAnimationState('bossopen');
            // 监听动画播放完成事件
            statebossopen1.on('finished', function(){
                this.scheduleOnce(function(){
                    
                    if(!this.isdanji){
                        this.showTips(true)
                    }
                    window["AssetsUtil"].playSound("bet_bosslose");
                    boss.getChildByName("bossopen").active = false
                    boss.getChildByName("bosswin").active = false
                    boss.getChildByName("bosslose").active = true
                    boss.getChildByName("bosslose").getComponent(cc.Animation).play("bosslose")
                }.bind(this),1.5)

                
                // this.getNode("touzi").active = false
            }, this);
        }
                
            
    }

    setMoney(money1:number,money2:number,money3:number){
        this.getNode("font1").getComponent(cc.Label).string = String(money1)
        this.getNode("font2").getComponent(cc.Label).string = String(money2)
        this.getNode("font3").getComponent(cc.Label).string = String(money3)

    }

    bossSound(){
        window["AssetsUtil"].playSound("bet_math_15");
    }

    // 显示骰子
    showtouzi(tou1:number,tou2:number){
        if(this.bosstimer){
            this.unschedule(this.bosstimer)
            this.bosstimer = null
        }

        this.getNode("touzi").active = true
        this.getNode("dice701").active = false
        this.getNode("dice702").active = false
        this.getNode("dice703").active = false

        let soundName = Number(tou1) + Number(tou2)
        window["AssetsUtil"].playSound("bet_" + String(soundName));
        console.log("骰子声音",soundName)
        this.getNode("dice" + String(this.opentype)).active = true
        let opentou = this.getNode("dice" + String(this.opentype))

        console.log("骰子",this.touziSpriteAtlas.getSpriteFrames())

        this.touziSpriteAtlas.getSpriteFrames().forEach(element => {
            if(element.name == "dice_" + String(tou1) + "_" + String(tou2)){
                this.getNode("touzi").getComponent(cc.Sprite).spriteFrame = element
            }

            if(element.name == "Jg_0" + String(tou1)){
                opentou.getChildByName("touzi1").getComponent(cc.Sprite).spriteFrame = element
            }

            if(element.name == "Jg_0" + String(tou2)){
                opentou.getChildByName("touzi2").getComponent(cc.Sprite).spriteFrame = element
            }
        });
        // this.getNode("touzi").getComponent(cc.Sprite).spriteFrame
        

        // let spriteFrame = this.getSpriteFrameByName("dice_" + String(tou1) + "_" + String(tou2));
        // if (spriteFrame) {
        //     this.getNode("touzi").getComponent(cc.Sprite).spriteFrame = spriteFrame;
        // } else {
        //     console.warn(`Sprite frame with name '${"dice_" + String(tou1) + "_" + String(tou2)}' not found in atlas.`);
        // }

        // window["AssetsUtil"].setSpriteFrame("dice_" + String(tou1) + "_" + String(tou2), this.getNode("touzi").getComponent(cc.Sprite));
    }

        //游戏开始。断线重连调用
    gameoverclean(){
        this.soundType = 0
        this.hidetouzi()
        this.showdowncoinBtn()
        this.showTips(false)

        this.getNode("xiaoya").active = false
        this.getNode("heya").active = false
        this.getNode("daya").active = false
    }

    // 隐藏骰子
    hidetouzi(){
        this.getNode("touzi").active = false
        this.getNode("dice701").active = false
        this.getNode("dice702").active = false
        this.getNode("dice703").active = false
    }

    // 游戏开始.设置按钮不可点击
    gameBeginSetBtn(){
        this.getNode("xiazhu").active = true
        this.getNode("beilv").active = false
        this.getNode("bettimer").active = false
        this.getNode("betLayout").active = false
        this.getNode("xiazhu").children.forEach(element => {
            
            element.getComponent(cc.Button).interactable = false
            console.log("按钮不可点击",element)
            
        });
    }

    
    //显示下注金币按钮
    showdowncoinBtn(){
        this.getNode("beilv").active = false
        
        this.getNode("bettimer").active = false
        this.getNode("xiazhu").active = false
        this.getNode("betLayout").active = true
    }

    // 开始下注设置按钮可以点击
    beginDownSetBtn(){
        this.getNode("xiazhu").active = true
        this.getNode("beilv").active = false
        this.getNode("bettimer").active = false
        this.getNode("betLayout").active = false
        this.getNode("xiazhu").children.forEach(element => {
            element.getComponent(cc.Button).interactable = true
        });
    }

    // 设置倍率选择按钮
    downbetbtn(){
        this.setbetcandown()
        this.getNode("beilv").active = true
        this.getNode("xiazhu").active = false
        this.getNode("betLayout").active = false
    }

    //设置倍率按钮不可点击
    setbetnodown(){
        for (let index = 0; index < this.getNode("beilv").children.length; index++) {
            if(index < this.getNode("beilv").children.length - 1){
                let element = this.getNode("beilv").children[index];
                element.getComponent(cc.Button).interactable = false
            }
            
            
        }
    }

    //设置倍率按钮可点击
    setbetcandown(){
        for (let index = 0; index < this.getNode("beilv").children.length; index++) {
            let element = this.getNode("beilv").children[index];
            element.getComponent(cc.Button).interactable = true
            
            
        }
    }


    // update(dt) {
    //     if (this.right_detail.length > 46) {
    //         this.right_detail_num += 1;
    //         if (this.right_detail_num > 46) {
    //             this.right_detail_num = 0;
    //             // 
    //             // 
    //         }
    //         // console.log("this.right_detail[this.right_detail_num]",this.right_detail[this.right_detail_num])
    //         window["AssetsUtil"].setSpriteFrame(this.right_detail[this.right_detail_num], this.right_user);
    //         // this.right_user.spriteFrame = this.right_detail[this.right_detail_num];
    //     }

        
    // }

    onEnable(): void {

        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:7
        });
        cc.game.on(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.on(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.on("flushGameCoin", this.flushGameCoin, this);
        cc.game.on("relogin", this.relogin, this);
        this.registNetEvent();

        this.setString("my_nick_lb", window["net_ctr"].getPlayNick());
        this.flushGameCoin();
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), this.getCom("my_head_img", cc.Sprite));
        if(window["net_ctr"].getPlayerVip() > 0){
            console.log("修改VIP头像框")
            window["AssetsUtil"].setSpriteFrame("V" + String(window["net_ctr"].getPlayerVipt()), this.getCom("userkuang", cc.Sprite));
        }
        
        // this.closeRewardFlag();
        cc.game["hall_ctr"].stopMusic();
        window["AssetsUtil"].playMusicBg("bet_bg");
        this.recoverMusic();


        this.schedule(this.nextFrame, 1);


        if(this.soundTime){
            this.soundTime.unschedule()
            this.soundTime = null
        }

        this.soundTime = this.schedule(function(){
            this.onSoundFun()
        }.bind(this),1)

        this.soundType = 0

        this.getNode("ludanScroll").active = true
    }

    soundtimenum = 7
    onDisable(): void {
        this.isdanji = false
        this.iscandown = true
        
        this.soundType = 0
        if(this.soundTime){
            this.soundTime.unschedule()
            this.soundTime = null
        }
        window["net_ctr"].askPlayInfo();
        cc.game.emit("backhall")
        cc.game.off(cc.game.EVENT_HIDE, this.hideDesk, this);
        cc.game.off(cc.game.EVENT_SHOW, this.showDesk, this);
        cc.game.off("flushGameCoin", this.flushGameCoin, this);
        cc.game.off("relogin", this.relogin, this);
        this.deleNetEvent();
        this.stopMusic();
        cc.game["hall_ctr"].recoverMusic();

        this.unschedule(this.nextFrame);
        this.soundType = 0

        
        window["AssetsUtil"].stopAllSound()
    }
    //恢复游戏音乐
    recoverMusic(){
        if(window["public_ctr"].allowPlayMusicBg()){
            //
            window["AssetsUtil"].playMusicBg("bet_bg");
        }else{
            
        }
    }
    //关闭游戏音乐
    stopMusic(){
        window["AssetsUtil"].stopMusicBg("bet_bg");
    }
    flushGameCoin(){
        if(this.noFlushFlag){
            console.log("延迟18秒刷新");
            this.scheduleOnce(function(){
                
                this.getNode("font1").getComponent(cc.Label).string = window["Util"].numToRmb(window["net_ctr"].getPlayCoin())
            }.bind(this), 18);
        }else{
            console.log("直接刷新bet金币");
            
            this.getNode("font1").getComponent(cc.Label).string = window["Util"].numToRmb(window["net_ctr"].getPlayCoin())
        }
    }
    flushPlayCoin(playId:number, coin:number){
        // let _node = this.getTarNodeByPlayId(playId);
        // if(_node){
        //     let _gold_lb = _node.getChildByName("gold_lb");
        //     if(_gold_lb){
        //         if(this.noFlushFlag){
        //             this.scheduleOnce(function(){
        //                 _gold_lb.getComponent(cc.Label).string =  "$" + window["Util"].simpleNum(coin);
        //             }.bind(this), 18);
        //         }else{
        //             _gold_lb.getComponent(cc.Label).string =  "$" + window["Util"].simpleNum(coin);
        //         }
        //     }
        // }
    }
    relogin(){
        //请求进入房间
        window["net_ctr"].askMsg(3001, {
            gameType:1,
            playType:7
        });
    }
    hideDesk(){
        console.log("切换后台");
        //离开房间
        this.unscheduleAllCallbacks();
    }
    showDesk(){
        console.log("切换前台");
        this.noFlushFlag = false;
        this.flushGameCoin();
        
    }
    //注册网络监听
    registNetEvent(){
        cc.game.on(3001 + "", this.emterRoom, this);//进入房间
        cc.game.on(3014 + "", this.gameMsg, this);//游戏逻辑处理
        cc.game.on(3007 + "", this.onbackroom, this);//退出房间
        cc.game.on("relogin", this.showDesk, this);
        cc.game.on("flushPlayCoin", this.flushPlayCoin, this);
    }
    //注销网络监听
    deleNetEvent(){
        cc.game.off(3001 + "", this.emterRoom, this);//进入房间
        cc.game.off(3014 + "", this.gameMsg, this);//进入房间
        cc.game.off("relogin", this.showDesk, this);
        cc.game.off("flushPlayCoin", this.flushPlayCoin, this);
        cc.game.on(3007 + "", this.onbackroom, this);//退出房间
    }

    //设置百人金额
    setPeopleCoin(peoplecoin:number){
        this.getNode("peopleLabel").getComponent(cc.Label).string = String(peoplecoin)
    }
    

    iscandown = false
    opentype = 701
    isplaydownsound = true
    //游戏逻辑
    gameMsg(data:any){
        
        switch(data.type){
            case 0:
                this.getNode("jcnode").active = false
                this.isplaydownsound = true
                //获取房间信息
                this.soundType = 0
                this.initView();
                this.flushRoomInfo(data.gameInfo);//刷新房间信息
                this.gameoverclean()
                this.showTips(false)
                // this.flushPlayList();//玩家列表
                this.downruntime(0)

                this.initTableView(data.gameInfo.results)

                this.iscandown = false

                this.usermoney2 = 0
                this.usermoney3 = 0
                this.getNode("font2").getComponent(cc.Label).string = window["Util"].numToRmb(this.usermoney2)
                this.getNode("font3").getComponent(cc.Label).string = window["Util"].numToRmb(this.usermoney3)

                if(data.gameInfo.stage == 0){
                    this.iscandown = true
                    console.log("下注阶段")
                    this.setBossAnimation(0)
                    this.showdowncoinBtn()


                    let lastTime = data.gameInfo.upTime
                    // 
                    let alltime = Number((Number(lastTime)/1000).toFixed(1))
                    
                    this.downruntime(alltime -1.2)
                    this.soundType = 1
                    this.setBossSound(this.soundType)

                    let alldowncoin = 0
                    data.betInfo.forEach(userdown => {
                        alldowncoin = alldowncoin + Number(userdown.value)

                        
                        
                    });

                    data.selfBet.forEach(selfdo => {

                        var _type = selfdo.type
                        var _num = selfdo.value
                        this.userdown(Number(_type),Number(_num),true)
                        console.log("自己押注金额",Number(_num))
                        if(this.isplaydownsound){
                            this.isplaydownsound = false
                            // window["AssetsUtil"].playSound("bet_down_coin");
                        }
                        
                    });


                    this.setPeopleCoin(alldowncoin)
                    
                }
                else if(data.gameInfo.stage == 1){
                    this.soundType = 0
                    this.showTips(true)
                    console.log("开奖阶段")
                    this.setBossAnimation(0)

                    var _param = data.result.curResult.split("_");
                    var tou1 = _param[0];
                    var tou2 = _param[1];
                    this.opentype = data.result.betTypeId
                    this.showtouzi(tou1,tou2)
                    this.getNode("touzi").active = false

                    let alldowncoin = 0
                    data.betInfo.forEach(userdown => {
                        alldowncoin = alldowncoin + Number(userdown.value)
                        
                    });
                    this.setPeopleCoin(alldowncoin)


                    data.rewards.forEach(element => {
                        if(element.playerId == window["net_ctr"].getPlayId()){
                    
                            window["net_ctr"].setPlayCoin(-1*Number(element.winMoney))
                            this.openAward(element)
                        }
                    });
                }


                
                
                

                if(data.rewards.length > 0){
                    this.openani(data.rewards[0].betTypeId,data.rewards[0].multi)
                }
                


                
                this.getNode("jiangchi").getComponent(betdx_jiangchi_scroll).setpool(Number(data.gameInfo.pool))
                // this.downDetal(data.detail)
                // if(data.gameInfo.stage == 1){
                    // 奖池滚动

                    if(this.isdanji){
                        return
                    }
                    this.getNode("jiangchi").getComponent(betdx_jiangchi_scroll).startrunani()
                // }

            break;
            case 1:
                // console.log("玩家押注")

                
                
                if(data.playerId == window["net_ctr"].getPlayId()){
                    
                    var _param = data.param.split("_");
                    var _type = _param[0];
                    var _num = _param[1];
                    this.userdown(Number(_type),Number(_num))

                    if(this.isplaydownsound){
                        this.isplaydownsound = false
                        window["AssetsUtil"].playSound("bet_down_coin");
                    }
                    
                }

                let alldowncoin = 0
                data.betInfo.forEach(userdown => {
                    alldowncoin = alldowncoin + Number(userdown.value)
                    
                });
                this.setPeopleCoin(alldowncoin)
                
            break;
            case 3:
                

                this.getNode("jcnode").active = false
                this.isplaydownsound = true
                this.iscandown = true
                this.cheack_update_money()
                if(data.gameInfo.stage == 0){
                    this.removedanji()
                    this.showTips(false)
                    this.gameoverclean()
                    console.log("开始下注")

                    this.setBossAnimation(1)


                    // 单机不需要处理
                    if(this.isdanji){
                        return
                    }
                    this.showdowncoinBtn()

                    


                    let lastTime = data.gameInfo.upTime
                    // 
                    let alltime = Number((Number(lastTime)/1000).toFixed(1))
                    // console.log("开始下注时间",alltime)
                    this.downruntime(alltime - 1.2)
                    this.getNode("jiangchi").getComponent(betdx_jiangchi_scroll).setpool(Number(data.gameInfo.pool))
                    if(this.isdanji){
                        return
                    }
                    // 奖池滚动
                    this.getNode("jiangchi").getComponent(betdx_jiangchi_scroll).startrunani()

                    
                }

            break;
            case 4:
                
            break;
            case 5:
                if(this.bosstimer){
                    this.unschedule(this.bosstimer)
                    this.bosstimer = null
                }
                console.log("停止所有音效1")
                window["AssetsUtil"].stopAllSound()
                this.soundType = 0
                this.iscandown = false
                this.downruntime(0)
                this.isplaydownsound = true
                if(data.gameInfo.stage == 1){
                    
                    console.log("开奖")
                    var _param = data.result.curResult.split("_");
                    var tou1 = _param[0];
                    var tou2 = _param[1];
                    this.opentype = data.result.betTypeId

                    // var wintype = data.result.betTypeId[0]

                    this.usermoney2 = 0
                    this.getNode("font2").getComponent(cc.Label).string = window["Util"].numToRmb(this.usermoney2)

                    this.updateNumber2(this.getNode("font3").getComponent(cc.Label),this.usermoney3,0)
                    this.usermoney3 = 0
                    // this.getNode("font3").getComponent(cc.Label).string = window["Util"].numToRmb(this.usermoney3)
                    


                    let isselfwin = false
                    data.rewards.forEach(element => {
                        if(element.playerId == window["net_ctr"].getPlayId()){
                    
                            
                            this.openAward(element)
                            isselfwin = true

                        }
                    });

                    if(isselfwin){
                        this.setBossAnimation(3,tou1,tou2)

                        this.getNode("bettimer").active = true
                        let nnow1 = this.getSystemOffsetMs()
                        // let lastTime1 = nnow1 - data.gameInfo.endTime
                        let alltime1 = Number((Number(data.gameInfo.endTime) - Number(data.gameInfo.forbidTime))/1000)
                        console.log("结束时间差",Math.ceil(alltime1))
                        this.getCom("bet_time_label", bettimeLabel).starDownTime(Math.ceil(alltime1), function(){
                            this.getNode("bettimer").active = false
                        }.bind(this), 1);
                    }
                    else
                    {
                        this.setBossAnimation(2,tou1,tou2)
                    }


                    if(data.rewards.length > 0){
                        this.openani(data.rewards[0].betTypeId,data.rewards[0].multi)
                    }

                    
                    
                }

                this.initTableView(data.gameInfo.results)

                

                

                

                if(this.isdanji){
                    return
                }

                this.getNode("jiangchi").getComponent(betdx_jiangchi_scroll).stoprun(data.result.poolResult)

                this.getNode("winjc11").getComponent(cc.Label).string = window["Util"].numToRmb(0)
                let isjiangchi = false
                for (let index = 0; index < data.rewards.length; index++) {
                    let user = data.rewards[index];
                    
                    //总奖池
                    this.getNode("pollnumlb").getComponent(cc.Label).string = window["Util"].numToRmb(data.poolTool)
                    if(user.pool > 0){
                        isjiangchi = true
                    }
                    // this.setString(,)
                    if(user.playerId == window["net_ctr"].getPlayId()){
                        if(user.pool > 0){
                            //中奖金额
                            this.getNode("winjc11").getComponent(cc.Label).string = window["Util"].numToRmb(user.pool)
                        }
                    }

                    
                    
                }

                if(isjiangchi){
                    
                    this.getNode("pollnumlb").active = false
                    // this.playSpineAc(this.getNode("jcani"),"get",function(){
                    //     // this.getNode("jcnode").active = false
                    // }.bind(this),false)

                    this.scheduleOnce(function(){
                        this.getNode("pollnumlb").active = true
                    }.bind(this),1.6)
                    // window["AssetsUtil"].playSound("jcwin");

                    this.scheduleOnce(function(){
                        this.getNode("jiangchi").getComponent(betdx_jiangchi_scroll).setpool(0)
                        this.getNode("jcnode").active = true
                        this.getNode("winpool").getComponent(sp.Skeleton).setAnimation(0, "get", false);
                    
                        // 设置动画完成监听器
                        this.getNode("winpool").getComponent(sp.Skeleton).setCompleteListener((entry: sp.spine.TrackEntry) => {
                            this.getNode("jcnode").active = false
                            this.getNode("jiangchi").getComponent(betdx_jiangchi_scroll).setpool(Number(data.gameInfo.pool))
                        });
                    }.bind(this),1.5)

                    
                }
                else{
                    this.getNode("jiangchi").getComponent(betdx_jiangchi_scroll).setpool(Number(data.gameInfo.pool))
                }
            break;
            case 9:
                // this.iscandown = false
                if(data.param.length == 0){
                    // this.iscandown = true
                    // console.log("下注阶段")
                    // this.setBossAnimation(0)
                    // this.downbetbtn()

                    // let nnow = this.getSystemOffsetMs()

                    // let lastTime = nnow - data.gameInfo.endTime
                    // // 
                    // let alltime = Number(((Number(data.gameInfo.forbidTime) - Number(data.gameInfo.endTime) - lastTime)/1000).toFixed(1))
                    
                    // this.downruntime(alltime)
                    

                }
                else{
                    var _param = data.param.split("_");
                    var _type = _param[0];
                    var _num = _param[1];
                    this.userdown(Number(_type),Number(_num))

                    this.iscandown = false
                    if(this.isplaydownsound){
                        this.isplaydownsound = false
                        window["AssetsUtil"].playSound("bet_down_coin");
                    }
                    this.iscanbackdan = false
                    this.scheduleOnce(function(){
                        
                        console.log("停止所有音效2")
                        window["AssetsUtil"].stopAllSound()
                        window["AssetsUtil"].playSound("bet_down_coin");
                        this.soundType = 0
                        this.iscandown = false
                        console.log("开奖阶段")
                        // this.setBossAnimation(0)
                        

                        console.log("开奖")
                        var _param = data.result.curResult.split("_");
                        var tou1 = _param[0];
                        var tou2 = _param[1];
                        this.opentype = data.result.betTypeId

                        // var wintype = data.result.betTypeId[0]

                        
                        
                        this.updateNumber2(this.getNode("font3").getComponent(cc.Label),this.usermoney3,0)
                        this.usermoney3 = 0

                        let isselfwin = false
                        data.rewards.forEach(element => {
                            if(element.playerId == window["net_ctr"].getPlayId()){
                        
                                
                                this.openAward(element)
                                isselfwin = true
                            }
                        });

                        if(isselfwin){
                            this.setBossAnimation(3,tou1,tou2)
                        }
                        else
                        {
                            this.setbetnodown()
                            this.setBossAnimation(2,tou1,tou2)
                            this.updateNumber2(this.getNode("font2").getComponent(cc.Label),this.usermoney2,0)
                            this.usermoney2 = 0

                            this.scheduleOnce(this.removedanji,6)
                        }


                        if(data.result.length > 0){
                            this.openani(data.result[0].betTypeId,data.result[0].winMoney)
                        }
                    }.bind(this),1.5)
                    
                }
            break;
            case 7:
                //人数变化
                // this.setString("playerNum",String(data.playerNum))
            break;
        }
    }

    iscanbackdan = true

    isdanji = false

    // 进入单机游戏 0半比 1比倍 2双比
    enterDanji(type:number){
        this.getNode("jiangchi").active = false
        this.getNode("ludanScroll").active = false
        this.getNode("peopleview").active = false
        if(!this.isdanji){
            window["AssetsUtil"].playSound("bet_down_coin");
        }

        if(type == 2){
            if(window["net_ctr"].getPlayCoin() < this.usermoney2){
                return
            }
        }
        
        this.iscandown = true
        window["net_ctr"].askMsg(3014, {
            type:9,
            param:""
        });

        this.chooseChipData = 0
        let addcoin = 0
        window["AssetsUtil"].playSound("bet_coin_run");
        if(type == 0){
            //半比
            if(this.usermoney2 > 0){
                this.chooseChipData = Math.ceil(this.usermoney2/2)
                addcoin = this.usermoney2 - this.chooseChipData

                this.updateNumber2(this.getNode("font1").getComponent(cc.Label),window["net_ctr"].getPlayCoin(),window["net_ctr"].getPlayCoin() + Number(addcoin))
                this.updateNumber2(this.getNode("font2").getComponent(cc.Label),this.usermoney2,0)
                this.updateNumber2(this.getNode("font3").getComponent(cc.Label),0,Number(this.chooseChipData))
                this.usermoney3 = this.chooseChipData
                window["net_ctr"].setPlayCoin(Number(addcoin))
                this.usermoney2 = 0
            }
        }else if(type == 1){
            //一比
            if(this.usermoney2 > 0){

                this.chooseChipData = this.usermoney2
                addcoin = this.usermoney2 - this.chooseChipData


                this.updateNumber2(this.getNode("font1").getComponent(cc.Label),window["net_ctr"].getPlayCoin(),window["net_ctr"].getPlayCoin() + Number(addcoin))
                this.updateNumber2(this.getNode("font2").getComponent(cc.Label),this.usermoney2,0)
                this.updateNumber2(this.getNode("font3").getComponent(cc.Label),0,Number(this.chooseChipData))

                this.usermoney3 = this.chooseChipData
                window["net_ctr"].setPlayCoin(Number(addcoin))
                this.usermoney2 = 0
            }
        }else{
            // 双比
            if(this.usermoney2 > 0){
                this.chooseChipData = this.usermoney2*2
                addcoin = -1*this.usermoney2

                this.updateNumber2(this.getNode("font1").getComponent(cc.Label),window["net_ctr"].getPlayCoin(),window["net_ctr"].getPlayCoin() + Number(addcoin))
                this.updateNumber2(this.getNode("font2").getComponent(cc.Label),this.usermoney2,0)
                this.updateNumber2(this.getNode("font3").getComponent(cc.Label),0,Number(this.chooseChipData))
                
                this.usermoney3 = this.chooseChipData
                window["net_ctr"].setPlayCoin(Number(addcoin))
                this.usermoney2 = 0
            }
        }
        


        // this.update_down_money()
        this.update_coin_delay()

        this.gameoverclean()
        this.showTips(false)
        // this.flushPlayList();//玩家列表
        this.downruntime(0)

        this.isdanji = true
        this.gameBeginSetBtn()

        //摇骰子
        this.setBossAnimation(1)
    }

    // 退出单机
    removedanji(){
        this.getNode("peopleview").active = true
        this.getNode("jiangchi").active = true
        this.getNode("ludanScroll").active = true
        if(!this.isdanji){
            return
        }
        console.log("停止所有音效3")
        window["AssetsUtil"].stopAllSound()

        // var _num = this.getMaxChip();
        // this.chooseChipData = _num;

        this.chooseChipData = this.DOWN_COIN_LIST[this.selectchou]

        this.isdanji = false
        this.gameoverclean()
        this.showTips(false)
        // this.flushPlayList();//玩家列表
        this.downruntime(0)
        // 把所有钱放到身上

        this.cheack_update_money()

        window["net_ctr"].askMsg(3014, {
            type:0,
            param:""
        });


    }

    getSystemOffsetMs() {
        let date = new Date();
        return date.getTime(); // 返回当前时间的时间戳（以毫秒为单位）
    }

    opendelaytime = 1.6
    runtimer = null
    downruntime(totalTime:number) {
        // 如果已经有计时器在运行，则停止当前计时器
        if (this.runtimer) {
            clearInterval(this.runtimer);
            this.runtimer = null;
            
        }
    
        // 如果 totalTime 大于 0，则创建新的计时器
        if (totalTime > 0) {
            this.scheduleOnce(function(){
                if(this.iscandown){
                    this.getNode("timeNode").active = true
                }
                
                // this.soundType = 1
            }.bind(this),this.opendelaytime)
            
            let elapsedTime = 0;

            
            let run_time = totalTime

            this.getNode("timemack").width = 226
            
    
            this.runtimer = setInterval(()=> {
                // 计时器每次执行间隔为 0.1 秒
                const interval = 0.1;
    
                // 更新已经经过的时间
                run_time -= interval;

                if(run_time/totalTime < 0.4){
                    this.soundType = 3
                }

                
                if(run_time < 2)
                {
                    // console.log("事件差",run_time)
                    this.soundType = 0
                    // if(this.bosstimer){
                    //     this.unschedule(this.bosstimer)
                    //     this.bosstimer = null
                    // }
                    // window["AssetsUtil"].stopAllSound()
                }
                this.getNode("timemack").width = 226*(run_time/totalTime)

                // console.log("宽度",500*(run_time/totalTime))
                // 执行你的计时器逻辑，例如打印当前已经过去的时间
                // console.log("Elapsed Time: ", totalTime);
    
                // 如果已经超过总时长 totalTime，则停止计时器
                if (run_time <= 0) {
                    clearInterval(this.runtimer);
                    this.runtimer = null;

                    this.getNode("timeNode").active = false
                }
            }, 0.1*1000); // 将秒转换为毫秒
        }
        else{
            this.getNode("timeNode").active = false
        }
    }

    emterRoom(data:any){
        console.log("玩家进入房间 ");
        //获取房间信息
        window["net_ctr"].setRoomId(data.roomInfo.roomId);
        let tt = 0
        if(this.isdanji){
            tt = 9

            //断线重连处理金币
            if(this.usermoney2 > 0){
                window["net_ctr"].setPlayCoin(-1*Number(this.usermoney2))
            }

            if(this.usermoney3 > 0){
                window["net_ctr"].setPlayCoin(-1*Number(this.usermoney3))
            }
            this.update_down_money()
        }
        window["net_ctr"].askMsg(3014, {
            type:tt,
            param:""
        });
    }

    onbackroom(data:any){
        //退出房间
        if(data.playerId == window["net_ctr"].getPlayId()){
            window["net_ctr"].setRoomId(-1);
            // window["AssetsUtil"].hideBundleUi("pre_game_longHu_talk");
            window["AssetsUtil"].hideBundleUi("pre_betdx_game");
        }
    }
    initView(){
        
    }
    
    downdetail(detail:any){
        // for (const player of detail) {
        //     var _playerId = player.playerId;

        //     var _starNode = this.getNode("other_node");
        //     if(_playerId == window["net_ctr"].getPlayId()){
        //         //自己的投注
        //         _starNode = this.getNode("my_head");
        //     }else{
        //         //别人的投注
        //         _starNode = this.getTarNodeByPlayId(_playerId);
        //     }
        //     var _starPos = this.nodeSpacePosToNodeSpacePos(_starNode, this.getNode("chip_ac_node"));
        //     // var _param = data.param.split("_");
        //     var _type = player.betType;
        //     var _num = player.money;
        //     let _tarNode = this.getNode(_type);
        //     let _endPos = this.nodeSpacePosToNodeSpacePos(_tarNode, this.getNode("chip_ac_node"));
        //     this.playAnimationAc(_starNode, "drop_ac");
        //     this.playDropChip(_starPos, _endPos, _num-0, _playerId, _type);
        // }
    }

    //玩家押注
    // userDown(data:any){
    //     // let isSelf = false
    //     // if(data.playerId == window["net_ctr"].getPlayId()){
            
    //     //     isSelf = true
            
    //     // }
        

    //     // this.beginDown(isSelf)
        
    // }

    

    
    
    //刷新房间信息
    flushRoomInfo(gameInfo:any){
        
        //游戏开始时间
        // var _OpenTime = gameInfo.forbidTime;//开奖时间
        // var _EndTime = gameInfo.endTime;//结束时间
        // var _curTime = new Date().getTime() + window["net_ctr"].getSystemOffsetMs();
        // console.log("结束时间 ", (_EndTime - _curTime));
        // if(_curTime >= _OpenTime){
        //     //已经开奖

        // }else{
        //     //投注中
            
        // }
        // this.results = gameInfo.results;//历史记录
        // //填充数据
        // var _list = gameInfo.results.concat([]).slice(gameInfo.results.length-11, gameInfo.results.length);
        // this.hisList = _list;
        // console.log("刷新房间信息 ", this.hisList);
        
    }
    
    //刷新自己信息
    flushPlayList(){
        this.setString("nicknamelabel",window["net_ctr"].getPlayNick());
        this.getNode("font1").getComponent(cc.Label).string = window["Util"].numToRmb(window["net_ctr"].getPlayCoin())
        //加载头像
        window["AssetsUtil"].setSpriteFrame("head_" + window["net_ctr"].getPlayIcon(), this.getNode("my_head_img").getComponent(cc.Sprite));
        
    }
    
    //获取玩家id对应的节点
    getTarNodeByPlayId(playId:number){
        // for(let i in this.seatInfo){
        //     let _msg = this.seatInfo[i];
        //     if(_msg.player.playerId == playId){
        //         var _node = this.getNode("player_" + (Number(i)+1));
        //         return _node;
        //     }
        // }
        if(playId == window["net_ctr"].getPlayId()){
            return this.getNode("my_head");
        }
        return this.getNode("other_node");
    }
    
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "退出":
                // window["net_ctr"].askMsg(3007, {});
                // this.setBossAnimation(0)
                window["DD_LOG"].addWithMsg("dd_betdx1","退出水浒游戏")
                window["net_ctr"].askMsg(3007, {});
            break;
            case "规则":
                window["DD_LOG"].addWithMsg("dd_betdx2","点击水浒规则")
                this.getNode("guize").active = true
            break;
            case "关闭规则":
                window["DD_LOG"].addWithMsg("dd_betdx3","关闭水浒规则")
                this.getNode("guize").active = false
            break;
            case "打开奖池":
                window["DD_LOG"].addWithMsg("dd_betdx4","打开水浒奖池")
                // this.getNode("guize").active = false
                window["AssetsUtil"].loadBundlePrefab("game_betdx_resources", "pre_betdx_newjc");
            break;
            case "排行版":
                console.log("排行版")
                window["DD_LOG"].addWithMsg("dd_betdx5","打开水浒排行榜")
                this.getNode("pre_betdx_rank").active = true
            break;
            case "押注记录":
                window["DD_LOG"].addWithMsg("dd_betdx6","打开水浒押注记录")
                console.log("押注记录")
                this.getNode("pre_bet_his").active = true
            break;
            case "小":
                if(!this.iscandown){
                    return
                }
                let downtyp1e2 = 1
                if(this.isdanji){
                    downtyp1e2 = 9
                }
                // window["net_ctr"].askMsg(3007, {});
                window["net_ctr"].askMsg(3014, {
                    type:downtyp1e2,
                    param:"701_" + String(this.chooseChipData)
                });

                
                
            break;
            case "和":
                if(!this.iscandown){
                    return
                }
                let downtyp1e = 1
                if(this.isdanji){
                    downtyp1e = 9
                }
                // window["net_ctr"].askMsg(3007, {});
                window["net_ctr"].askMsg(3014, {
                    type:downtyp1e,
                    param:"703_" + String(this.chooseChipData)
                });
            break;
            case "大":
                if(!this.iscandown){
                    return
                }
                // window["net_ctr"].askMsg(3007, {});
                let downtype = 1
                if(this.isdanji){
                    downtype = 9
                }
                window["net_ctr"].askMsg(3014, {
                    type:downtype,
                    param:"702_" + String(this.chooseChipData)
                });
            break;
            case "半比":
                // window["net_ctr"].askMsg(3007, {});
                
                this.enterDanji(0)
            break;
            case "比倍":
                // window["net_ctr"].askMsg(3007, {});
                this.enterDanji(1)
            break;
            case "双比":
                // window["net_ctr"].askMsg(3007, {});
                this.enterDanji(2)
            break;
            case "退出单机":
                // window["net_ctr"].askMsg(3007, {});
                // window["net_ctr"].askMsg(3014, {
                //     type:1,
                //     param:"702_" + String(this.chooseChipData)
                // });
                
                if(!this.isdanji){
                    this.cheack_update_money()
                    this.showdowncoinBtn()
                    return
                }
                if(!this.iscanbackdan){
                    return
                }
                this.removedanji()
            break;

        }
    }
}
