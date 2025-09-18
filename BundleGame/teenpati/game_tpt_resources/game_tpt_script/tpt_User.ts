// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const {ccclass, property} = cc._decorator;
import tptBaseComponent from "./tptBaseComponent";
@ccclass
export default class tpt_User extends tptBaseComponent {

    @property(cc.Node)
    head_img: cc.Node = null;

    @property(cc.Label)
    nick_lb: cc.Label = null;

    @property(cc.Label)
    coin_lb:cc.Label = null

    public severSit:number = 0
    @property
    clientSit:number = 0



    downtime = 0
    alltime = 0

    public playerInfo:any = null

    isIntheGame = false

    // update(dt: number) {
    //     // 每帧增加旋转角度，实现自转
    //     if (this.getNode("runtime")) {
    //         this.getNode("runtime").angle += 30 * dt;  // 根据时间增量更新角度
    //     }
    // }

    onLoad(): void {
        cc.tween(this.getNode("runtime"))
            .by(1.5, { angle: -360 }, { easing: 'linear' }) // 旋转 360 度，1秒内完成
            .repeatForever() // 无限循环
            .start();

            
    }


    public setqipao(coin:number,isshow?:number,downtyppe?:number){
        let tip = ["","","D-"]
        let tip2 = ["Blind","chaal"]
        if(coin > 0)
        {
            this.getNode("qipao").active = true
            this.setString("qplb",tip[downtyppe] + tip2[isshow + 1] + "\n" + window["net_ctr"].getCoinStrByNum(coin))
        }
        else
        {
            this.getNode("qipao").active = false
        }
        
    }

    public setZhuang(isShow:boolean){
        this.getNode("zhuang").active = isShow
    }

    public getClientSit(){
        return this.clientSit
    }

    public updateUserData(data:any){
        this.playerInfo = data
        window["AssetsUtil"].setSpriteFrame("head_" + data.playerIcon.icon, this.getNode("head_img").getComponent(cc.Sprite));
        this.setString("nick_lb",data.playerIcon.name)
        this.getNode("downCoin").active = false

        this.getNode("runtime").active = false
        this.getNode("timesp").active = false
    }

    userdowncoinNum = 0
    // 游戏开始
    public gameBegin(data:any){
        this.getNode("show_coin_node").active = false
        this.getNode("wintouxiang").active = false
        this.isIntheGame = true
        this.getNode("head_img").color = cc.color(255,255,255)
        this.getNode("lose").active = false
        this.userdowncoinNum = 0
        this.getNode("downCoin").active = true
        this.userDownCoin(Number(data.playerInfo.tpPlayerInfo.totalBetNum))
    }

    // 游戏开始断线
    public gameBegin1(data:any){
        this.isIntheGame = true
        this.getNode("head_img").color = cc.color(255,255,255)
        this.getNode("lose").active = false
        this.userdowncoinNum = 0
        this.getNode("downCoin").active = true
        this.userDownCoin(Number(data.tpPlayerInfo.totalBetNum))
    }

    //比牌输
    userLose(){
        this.getNode("lose").active = true
        this.getNode("head_img").color = cc.color(128,128,128)

        this.getNode("lose1").active = true
        this.getNode("lose1").getComponent(sp.Skeleton).setAnimation(0,"lose",false)
        // 设置动画完成监听器
        this.getNode("lose1").getComponent(sp.Skeleton).setCompleteListener((entry: sp.spine.TrackEntry) => {
            this.getNode("lose1").active = false
            
        });
    }

    // 比牌赢
    userWin(){
        this.getNode("win").active = true
        this.getNode("win").getComponent(sp.Skeleton).setAnimation(0,"win",false)
        // 设置动画完成监听器
        this.getNode("win").getComponent(sp.Skeleton).setCompleteListener((entry: sp.spine.TrackEntry) => {
            this.getNode("win").active = false
            
        });
    }

    //结算设置玩家失败
    userLoseResult(){
        this.getNode("lose").active = true
        this.getNode("head_img").color = cc.color(128,128,128)
    }

    //结算设置玩家胜利
    wincoin = 0
    userWinResult(coin:number){
        this.wincoin = coin
        this.scheduleOnce(this.winanimate,0.6)
        
        // this.getNode("head_img").color = cc.color(128,128,128)
    }

    winanimate(){
        this.getNode("show_coin_node").active = true
        this.getNode("wintouxiang").active = true
        this.setString("show_coin_lb","+" + window["net_ctr"].getCoinStrByNum(this.wincoin))
    }
    

    //玩家下注
    public userDownCoin(coin:number)
    {
        this.userdowncoinNum = Number(this.userdowncoinNum) + coin
        this.coin_lb.string = window["net_ctr"].getCoinStrByNum(this.userdowncoinNum)
        //丢筹码
    }

    public gameOver()
    {
        this.unschedule(this.winanimate)
        this.getNode("show_coin_node").active = false
        this.getNode("wintouxiang").active = false
        this.isIntheGame = false
        this.getNode("head_img").color = cc.color(255,255,255)
        this.getNode("lose").active = false
        this.userdowncoinNum = 0
        this.coin_lb.string = window["net_ctr"].getCoinStrByNum(this.userdowncoinNum)
        this.getNode("downCoin").active = false
        this.getNode("win").active = false
        this.getNode("lose1").active = false
    }


    // 轮到某个玩家出牌。设置倒计时 0的时候。玩家回合结束
    public userCheack(time:number){
        
        this.downtime = 0
        this.alltime = time
        if(this.alltime == 0)
        {
            this.getNode("runtime").active = false
            this.getNode("timesp").active = false
            this.unschedule(this.updateCircle)
        }
        else
        {
            this.getNode("runtime").active = true
            this.getNode("timesp").active = true
            this.schedule(this.updateCircle,0.1)
        }
    }

    updateCircle(){
        this.downtime = this.downtime + 0.1
        if(this.downtime >= this.alltime)
        {
            this.downtime = this.alltime

            this.getNode("runtime").active = false
            this.getNode("timesp").active = false
            this.unschedule(this.updateCircle)
        }
        let bili = 1 - this.downtime/this.alltime

        this.getNode("timesp").getComponent(cc.Sprite).fillRange = bili
        
        let timeNum = this.alltime - this.downtime
        if(Number(timeNum.toFixed(1)) == 3.1 || Number(timeNum.toFixed(1)) == 2.1 || Number(timeNum.toFixed(1)) == 1.1)
        {
            console.log("进入倒计时")
            window["AssetsUtil"].playSound("tpt_didi");
        }
        // 
    }
    
    onEnable(): void {
        // this.showCard(8,3)
    }


    
}
