// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import gameBaseComponent from "./gameBaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_sb_jcitem extends gameBaseComponent {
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

        if(data.result == "1_1_1"){
            this.getNode("resultimg").active = true
            this.getNode("resultimg1").active = false
            this.setString("resultlabel","Xỉu")
            
        }else{
            this.getNode("resultimg").active = false
            this.getNode("resultimg1").active = true
            this.setString("resultlabel","Tài")
        }

        // this.setString("resultlabel11","Tiền Nổ Hũ: " + String(Number(data.totalPool)))
        this.setString("resultlabel11","Tiền Nổ Hũ: \n" + window["Util"].numToRmb(Number(data.totalPool)))
        // this.setString("qilabel",String(data.period))
        // this.setString("qilabel",String(data.playerNum))
        // this.setString("qilabel",String(data.result))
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
