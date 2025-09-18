// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import fishBaseComponent from "./newfishBaseComponent";
const {ccclass, property} = cc._decorator;

@ccclass
export default class PaoView extends fishBaseComponent {

    //旋转炮台
    @property(cc.Node)
    paonode: cc.Node = null;

    // 大炮
    @property(cc.Node)
    pao: cc.Node = null;

    // 子弹金额
    @property(cc.Label)
    bulletlb: cc.Label = null;

    //炮台资源
    @property(sp.SkeletonData)
    splist:sp.SkeletonData[] = []

    serverSit = -1
    clientSit = -1
    paoID = 0

    public getClientSit(){
        return this.clientSit
    }

    public setClientSit(sitID:number){
        this.clientSit = sitID
    }


    public getServerSit(){
        return this.serverSit
    }

    public setServerSit(sitID:number){
        this.serverSit = sitID
    }

    //修改大炮资源
    public changePao(id:number){
        if(id < 0){
            id = 0
            this.paoID = id
        }

        if(id >= this.splist.length){
            id = this.splist.length - 1
            this.paoID = id
        }
        this.pao.getComponent(sp.Skeleton).skeletonData = this.splist[id]
    }

    // 开炮动画
    public openFile(){
        this.pao.getComponent(sp.Skeleton).setAnimation(0, "animation1", false);
    }
    

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "减":
                this.paoID = this.paoID - 1
                this.changePao(this.paoID)
            break;
            case "加":
                this.paoID = this.paoID + 1
                this.changePao(this.paoID)
            break;
        }
    }
}
