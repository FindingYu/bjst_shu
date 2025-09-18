/**
 * 路子
 */

import gameBaseComponent from "./gameBaseComponent";
import sbScrollViewCtr from "./sbScrollViewCtr";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_sb_luzi extends gameBaseComponent {

    drawList = [];
    drawList1 = [];
    drawList2 = [];
    drawList3 = [];
    onEnable(): void {
        cc.game.on("flushLuzi", this.resBigLittleGameHistory, this);
    }
    onDisable(): void {
        cc.game.off("flushLuzi", this.resBigLittleGameHistory, this);
    }
    clearDraw(drawNode:cc.Node){
        var ctx = drawNode.getComponent(cc.Graphics);
        ctx.clear();
    }
    //绘制折线
    drawLineList(drawNode:cc.Node, lineList:any, color:string = "#FFFFFF"){
        console.log("绘制折线图");
        var ctx = drawNode.getComponent(cc.Graphics);
        ctx.lineWidth = 4;
        ctx.strokeColor = new cc.Color().fromHEX(color);
        let _starFlag = true;
        for(let i in lineList){
            let _lineMsg = lineList[i];
            if(_starFlag){
                _starFlag = false;
                ctx.moveTo(_lineMsg.x, _lineMsg.y);
            }else{
                ctx.lineTo(_lineMsg.x, _lineMsg.y);
            }
        }
        ctx.stroke();
    }
    //绘制圆
    drawCircleList(drawNode:cc.Node, lineList:any, color:string = "#FFFFFF"){
        console.log("绘制圆");
        var ctx = drawNode.getComponent(cc.Graphics);
        ctx.lineWidth = 1;
        ctx.strokeColor = new cc.Color().fromHEX(color);
        ctx.fillColor = new cc.Color().fromHEX(color);
        for(let i in lineList){
            let _lineMsg = lineList[i];
            //饼状图
            ctx.circle(_lineMsg.x, _lineMsg.y, 10);
            ctx.fill();
        }
    }

    resBigLittleGameHistory(data:any){
        if(!data){
            return;
        }
        var _list = data = data.concat([]);
        if(_list.length > 19){
            _list = _list.splice(1, 20);
        }
        this.getCom("luzi_list", sbScrollViewCtr).dataList = _list;
        //绘制折线图
        var _posList = [];
        var _posList1 = [];
        var _posList2 = [];
        var _posList3 = [];
        for(let i in _list){
            let _msg = _list[i].split("_");
            var _num = (_msg[0]-0) + (_msg[1]-0) + (_msg[2]-0);
            var _x = Number(i)*45.8;
            var _y = (_num-3)*14;
            //上边的线
            _posList.push({
                x: _x,
                y: _y
            });
            //下边的三条线
            _posList1.push({
                x: _x,
                y: (_msg[0]-1)*42
            });
            _posList2.push({
                x: _x,
                y: (_msg[1]-1)*42
            });
            _posList3.push({
                x: _x,
                y: (_msg[2]-1)*42
            });
        }
        this.drawList = _posList;
        this.drawList1 = _posList1;
        this.drawList2 = _posList2;
        this.drawList3 = _posList3;
        this.drawAllLine();
    }
    //绘制线
    drawAllLine(){
        //上边的线
        this.clearDraw(this.getNode("draw_node_1"));
        this.drawLineList(this.getNode("draw_node_1"), this.drawList);
        //下边的线
        this.clearDraw(this.getNode("draw_node_2"));
        //线
        if(this.getCom("line_1", cc.Toggle).isChecked){
            this.drawLineList(this.getNode("draw_node_2"), this.drawList1, "#FFEB00");//线
        }
        if(this.getCom("line_2", cc.Toggle).isChecked){
            this.drawLineList(this.getNode("draw_node_2"), this.drawList2, "#00E4FF");//线
        }
        if(this.getCom("line_3", cc.Toggle).isChecked){
            this.drawLineList(this.getNode("draw_node_2"), this.drawList3, "#FF0000");//线
        }
        //圆
        if(this.getCom("line_1", cc.Toggle).isChecked){
            this.drawCircleList(this.getNode("draw_node_2"), this.drawList1, "#FFEB00");//圆
        }
        if(this.getCom("line_2", cc.Toggle).isChecked){
            this.drawCircleList(this.getNode("draw_node_2"), this.drawList2, "#00E4FF");//圆
        }
        if(this.getCom("line_3", cc.Toggle).isChecked){
            this.drawCircleList(this.getNode("draw_node_2"), this.drawList3, "#FF0000");//圆
        }
    }
    flushLuziItem(item:cc.Node, data:any, index:number){
        var _msg = data.split("_");
        var _num = (_msg[0]-0) + (_msg[1]-0) + (_msg[2]-0);
        if(_num <= 10){
            //小（白）
            item.getChildByName("white").active = true;
            item.getChildByName("black").active = false;
        }else{
            //大（黑）
            item.getChildByName("white").active = false;
            item.getChildByName("black").active = true;
        }
        if(index == (this.getCom("luzi_list", sbScrollViewCtr).dataList.length-1)){
            item.getChildByName("框").active = true;
        }else{
            item.getChildByName("框").active = false;
        }
        var _per = 14;//210/15
        item.y = (_num-3)*_per;

    }
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":
                window["DD_LOG"].addWithMsg("dd_smallbig13","关闭大小开奖记录")
                window["AssetsUtil"].hideBundleUi("pre_sb_luzi");
            break;
            case "筛子":
                this.drawAllLine();
            break;
        }
    }
}
