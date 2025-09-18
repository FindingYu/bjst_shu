// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import TableView from "./TableView2"


const {ccclass, property} = cc._decorator;

@ccclass
export default class rocket_PoolView extends cc.Component {

    // LIFE-CYCLE CALLBACKS:
    /**玩家列表 */
    @property(TableView)
    playerView:TableView = null;

    @property(cc.Label)
    poolLabel:cc.Label = null;
    // onLoad () {}

    @property(cc.RichText)
    tips:cc.RichText = null;


    onLoad(): void {
        // this.initTableView()

        window["net_ctr"].loadJson("GameParamConf", function(json:any){
            console.log("GameParamConf ", json);
            json.forEach(element => {
                if(element.id == "rocketCrashPoolCondition")
                {
                    let Arra = element.value.split(";")
                    let labelTip = "<size = 25><b>Điều kiện nhận Quỹ: Tiền cược 1 vòng từ <size = 40><color = #FFD300>" + String(Arra[0]) + "</color></size> trở lên, và bội số rút từ <size = 40><color = #FFD300>" + String(Arra[1]) + "</color></size> lần trở lên. Vòng chơi này kết thúc có thể chia đều <size = 40><color = #FFD300>" + String(Arra[2]) + "%</color></size> Hũ. Quy tắc chia đều: Tiền cược*Hũ/Tổng tiền</b></size>"
                    this.tips.getComponent(cc.RichText).string = labelTip
                }
                
            });
            
        }.bind(this));

        
    }


    poollist = []
    onEnable(): void {
        // var _ctr = this.getCom("chip_list", lhScrollViewCtr)
        // _ctr.dataList = [1000, 10000, 100000, 1000000, 50000000];
        this.initTableView()
        console.log("获取奖池")
        //请求进入房间
        window["net_ctr"].askMsg(3015, {
            type:6,
            param:"2_0"
        });
        cc.game.on("3015", this.gamem, this);
    }

    //游戏逻辑
    gamem(data:any){
        
        switch(data.type){
            case 6:
                this.poollist = data.ranks
                this.initTableView(data.ranks)
                this.poolLabel.getComponent(cc.Label).string = String(data.gameInfo.pool)
            break;
        }
    }

    onDisable(): void {
    cc.game.off("3015", this.gamem, this);
    }

    /**初始化玩家下注列表 */
    initTableView(PlayerList?:any){

        
        if(!PlayerList){
            this.playerView.init([],(item,index,_data:any[])=>{
                item.getChildByName("name").getComponent(cc.Label).string = _data[index].nickName
                item.getChildByName("num").getComponent(cc.Label).string = "x" + String(_data[index].poolTotal)
                item.getChildByName("ratio").getComponent(cc.Label).string = "x" + window["Util"].simpleNum(_data[index].result)
                
            })
        }else{
            PlayerList.sort((a,b)=>{
                let multia = Number(a.result)
                let multib = Number(b.result)
                if(multia != 0 || multib != 0){
                    return multib - multia;
                }  
                return multia - multib;
            })
            this.playerView.updataData(PlayerList);
        }
    }


    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_rocket10","关闭火箭奖池")
                window["AssetsUtil"].hideBundleUi("PoolView");
            break;
            }
        }

    // update (dt) {}
}
