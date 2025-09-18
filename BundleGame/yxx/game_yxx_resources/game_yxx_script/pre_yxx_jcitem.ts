// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import yxxBaseComponent from "./yxxBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_yxx_jcitem extends yxxBaseComponent {
    @property(cc.Prefab)
    userItem: cc.Prefab = null;

    @property(cc.Node)
    content:cc.Node = null

    list = []

    onLoad(): void {
        // this.updateListData(null,1)
    }

    

    updateListData(data:any,index1:number){
        console.log("创建列表")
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
            // console.log("sssssssssss",this.getDropName(Number(element)),"result" + String(index))
            window["AssetsUtil"].loadBundleImg("game_yxx_resources", this.getDropName(Number(element)), icon.getComponent(cc.Sprite));
        }
        
    }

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
