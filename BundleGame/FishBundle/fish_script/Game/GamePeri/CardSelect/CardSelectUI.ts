const {ccclass, property} = cc._decorator;

@ccclass
export default class CardSelectUI extends cc.Component {
    @property({type:cc.Integer,tooltip:"半径"})
    radius:number = 300;
    @property({type:cc.Node,tooltip:"卡片"})
    cardItem:cc.Node = null;

    data:any[] = [];
    updateCall:Function = null;
    /**当前展示的索引 */
    curIdx:number = 0;
    /**卡片对应角度 */
    private _huAngle = -1;
    public get huAngle() {
        if(this._huAngle <= 0){
            this._huAngle = this.getAngleFromChordLength(Number(this.cardItem.width),Number(this.radius));
            if(this._huAngle <= 0){
                this._huAngle = 0;
            }
        }
        return this._huAngle;
    }
    /**节点数组 */
    cardItemL:cc.Node[] = [];

    onLoad(){
        this.init([],null);
    }

    getAngleFromChordLength(chordLength: number, radius: number): number {
        const radians = 2 * Math.asin(chordLength / (2 * radius));
        const degrees = radians * (180 / Math.PI);
        return degrees;
    }

    init(data:any[],updateCall:(itemNode:cc.Node,data:any)=>{}){
        this.data = data;
        this.data.length = 9;
        this.updateCall = updateCall;
        this.initUI();
    }

    initUI(){
        for (let index = 0; index < this.data.length; index++) {
            let itemNode:cc.Node = this.cardItemL[index];
            if(!itemNode){
                itemNode = cc.instantiate(this.cardItem);
                this.cardItem.parent.addChild(itemNode);
                itemNode.active = true;
                this.cardItemL.push(itemNode);
            }
            let angle = 90 - (index * this.huAngle);
            itemNode.setPosition(this.getCirclePox(angle));
            itemNode.angle = angle - 90;
        }
        this.node.y = -this.radius;
    }

    getCirclePox(angle:number):cc.Vec3{
        let x1   =   0   +   this.radius   *   Math.cos(angle   *   3.14   /180);
        let y1   =   0   +   this.radius   *   Math.sin(angle   *   3.14   /180);
        return cc.v3(x1,y1);
    }
}
