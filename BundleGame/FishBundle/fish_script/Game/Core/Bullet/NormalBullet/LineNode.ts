
import Player from "../../Player/Player";

const { ccclass, property } = cc._decorator;

@ccclass()
export class LineNode extends cc.Component {
    @property(cc.Node)
    light2:cc.Node = null;

    playerBatteryPos: cc.Vec3 = cc.v3(0, 0, 0);
    deviation:number = 0
    lightLevel:number = -1;

    onLoad() {
        this.setLineLength();
    }

    onDestroy() {
        this.playerBatteryPos = null;
    }

    initData(pos: cc.Vec3,deviation:number,player:Player): void {
        this.playerBatteryPos = pos;
        this.deviation = deviation;
        // this.setLightLevel(GlobalCsvData.getInstance().getVipConfById(player.getVipLevel()).furiousLv);
        if(player.getIsPlayerSelf()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
    }

    setLineLength(amiPos?: cc.Vec3): void {
        let widthSize = 0;
        if (amiPos) {
            // console.log("测试点  光棱 111")
            this.reflushLight();
            this.node.active = true;
            this.node.parent.active = true;
            widthSize = cc.Vec2.distance(amiPos, this.playerBatteryPos);
            this.node.width = widthSize - this.deviation;
            if(cc.isValid(this.light2)){
                this.light2.width = widthSize - this.deviation;
            }
        } else {
            // console.log("测试点  光棱 222")
            this.node.width = 0;
            if(cc.isValid(this.light2)){
                this.light2.width = 0;
            }
        }
    }

    setLightLevel(lightLevel:number){
        // if(this.lightLevel == lightLevel){
        //     console.log("测试点 光棱设置 333");
        //     return;
        // }
        // this.lightLevel = lightLevel;
        // this.light2.active = this.lightLevel == 2; 
        // this.node.children.forEach((childNode)=>{
        //     if(childNode.name == "Light"){
        //         childNode.active = this.lightLevel != 2;
        //     }
        // })
    }
    reflushLight(){
        this.node.children.forEach((childNode)=>{
            if(childNode.name == "Light"){
                childNode.active = true;
            }
        })
    }
    setWidth(width: number) {
        this.node.width = width;
    }

    getWidth() {
        return this.node.width;
    }
}

