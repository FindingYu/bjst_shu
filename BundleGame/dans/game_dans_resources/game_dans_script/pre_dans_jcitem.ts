// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import dansBaseComponent from "./dansBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_yxx_jcitem extends dansBaseComponent {
    @property(cc.Prefab)
    userItem: cc.Prefab = null;

    @property(cc.Node)
    content:cc.Node = null

    list = []

    onLoad(): void {
        // this.updateListData(null,1)
    }

    

    updateListData(data:any,index1:number){
        console.log("创建列表=======",data.result)
        this.content.removeAllChildren()
        let _msg = data.result.split("_");
        for (let index = 0; index < data.rank.length; index++) {
            this.list.push(index)
            let item = cc.instantiate(this.userItem)
            this.content.addChild(item)
            let itemdata = data.rank[index]
            item.getChildByName("username").getComponent(cc.Label).string = itemdata.nickName
            item.getChildByName("userwin").getComponent(cc.Label).string = window["Util"].simpleNum(itemdata.value)
        }
        
        this.setString("qilabel",String(data.period))
        this.updateDateTimeLabels(Number(data.time))
        this.setString("userlabel",String(data.playerNum))
        this.setString("resultlabel","Tiền Nổ Hũ: \n" + window["Util"].numToRmb(Number(data.totalPool)))
        for (let index = 0; index < _msg.length; index++) {
            let element = _msg[index];
            let icon = this.getNode("result" + String(index))
            console.log("设置记录",this.resultdata[String(element)])
            window["AssetsUtil"].loadBundleImg("game_dans_resources", String(this.resultdata[String(element)]), icon.getComponent(cc.Sprite));
        }
        
    }

    resultdata = {"401":3,"402":6,"411":5,"412":1,"413":4,"414":2}

    getDropName(dropId:number){
        switch(dropId){
            case 201:
                return "l葫芦";
            break;
            case 202:
                return "l蟹";
            break;
            case 203:
                return "l鱼";
            break;
            case 204:
                return "l虾";
            break;
            case 205:
                return "l鸡";
            break;
            case 206:
                return "l鹿";
            break;
        }
    }

    updateDateTimeLabels(timestamp: number) {
        // 创建 Date 对象
        const date = new Date(timestamp);

        // 格式化日期字符串 (YYYY-MM-DD)
        const year = date.getFullYear();
        const month = ('0' + (date.getMonth() + 1)).slice(-2);
        const day = ('0' + date.getDate()).slice(-2);
        const dateString = `${year}-${month}-${day}`;

        // 格式化时间字符串 (HH:MM)
        const hours = ('0' + date.getHours()).slice(-2);
        const minutes = ('0' + date.getMinutes()).slice(-2);
        const timeString = `${hours}:${minutes}`;

        this.setString("timelabel1",dateString)
        this.setString("timelabel2",timeString)
    }


    onEnable(): void {
        
    }

}
