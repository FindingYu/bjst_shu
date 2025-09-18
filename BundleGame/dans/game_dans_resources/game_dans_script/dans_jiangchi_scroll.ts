


import dansBaseComponent from "./dansBaseComponent";
import dansScrollViewCtr from "./dansScrollViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class dans_jiangchi_scroll extends dansBaseComponent {

    onLoad(): void {
        

    }

    stopAllTweens() {
        // this.stopMoveAc()
        for (let index1 = 1; index1 <= 3; index1++) {
            for (let index = 0; index < this.getNode("jc_list" + index1).children.length; index++) {
                let child = this.getNode("jc_list" + index1).children[index];
                this.stopMoveAc(child)
            }
            
        }
    }

    startrunani(){
        this.speed = 4
        this.isbegin = true
        this.result = []
        this.isstop = false
        console.log("游戏开始，开始滚动")
        // for (let index = 0; index < this.getNode("jc_list1").children.length; index++) {
        //     let child = this.getNode("jc_list1").children[index];
        //     this.playScrollView(child,index,1)
        // }

        // this.scheduleOnce(function(){
        //     for (let index = 0; index < this.getNode("jc_list2").children.length; index++) {
        //         let child = this.getNode("jc_list2").children[index];
        //         this.playScrollView(child,index,2)
        //     }
        // }.bind(this),0)
        
        // this.scheduleOnce(function(){
        //     for (let index = 0; index < this.getNode("jc_list3").children.length; index++) {
        //         let child = this.getNode("jc_list3").children[index];
        //         this.playScrollView(child,index,3)
        //     }
        // }.bind(this),0)
        
    }

    isbegin = false
    speed = 4
    protected update(dt: number): void {
        if(this.isbegin){
            if(this.isstop){
                this.speed = 2
            }
            let runspeed = this.speed
            for (let index1 = 1; index1 <= 3; index1++) {
                
                if(this.result.length > 0){
                    let jieguo = this.result[index1-1]-1
                    // console.log("结果是",jieguo,index1)
                    let child = this.getNode("jc_list" + index1).children[jieguo];
                    if(child.y == -26){
                        // console.log("到目标了",index1)
                        continue;
                    }
                }
                for (let index = 0; index < this.getNode("jc_list" + index1).children.length; index++) {
                    
                    let child = this.getNode("jc_list" + index1).children[index];
                    
                    // this.stopMoveAc(child)
                    child.setPosition(cc.v2(child.x,child.y-runspeed))
                    // if(child.y <= this.maxY){
                    //     child.setPosition(cc.v2(child.x,this.getmaxheight(this.getNode("jc_list" + index1))))
                    // }
                    
                }

                //整理坐标位置
                for (let index = 0; index < this.getNode("jc_list" + index1).children.length; index++) {
                    
                    let child = this.getNode("jc_list" + index1).children[index];
                    if(child.y <= this.maxY){
                        child.setPosition(cc.v2(child.x,this.getmaxheight(this.getNode("jc_list" + index1))))
                    }
                    
                }
                
            }
        }





    }

    getmaxheight(node:any){
        let childnew = null
        for (let index = 0; index < node.children.length; index++) {
            let child = node.children[index];
            if(!childnew){
                childnew = child
            }else{
                if(child.y > childnew.y){
                    childnew = child
                }
            }
            
        }

        return childnew.y + 52
    }

    setpool(coin:number){
        this.setString("pool","$" + window["Util"].numToRmb(Number(coin)))
    }

    isstop = false
    result = []
    resultdata = {"401":3,"402":6,"411":5,"412":1,"413":4,"414":2}
    stoprun(data:string){
        this.isstop = true
        // this.stopAllTweens()
        // this.startrunani()
        console.log("游戏结束，准备开奖",data)
        // this.setspeed()
        let arr = data.split("_")
        //滚动到结果
        this.scheduleOnce(function(){
            this.result = []
            for (let index = 0; index < arr.length; index++) {
                let element = arr[index];
                let idata = this.resultdata[String(element)]
                this.result.push(idata)
            }
            // this.result = [index,index1,index2]

        }.bind(this),0.2)
    }

    setspeed(){
        this.scheduleOnce(function(){
            if(this.speed > 2){
                this.speed = this.speed-2
                if(this.speed >= 2){
                    this.speed = 1
                }else{
                    this.setspeed()
                }
            }
        }.bind(this),0.2)
    }

    maxY = -26+(5*-52)
    onDisable(): void {
    }
    
}
