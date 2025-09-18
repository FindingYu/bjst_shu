
import BaseComponent from "../../common/baseComponent/BaseComponent";
import UiActionComponent from "../../common/baseComponent/UiActionComponent";
import ScrollViewCtr from "../../common/ui_extend/scrollView/scrollViewCtr";
import { NetManager } from "../../Script/NetWork/Socket/NetManager";
import customTab from "../util/customTab";
import customToggle from "../util/customToggle";



const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_record extends BaseComponent {

    @property(ScrollViewCtr)
    depositScroll:ScrollViewCtr = null;
    @property(ScrollViewCtr)
    withdrawScroll:ScrollViewCtr = null;
    @property(ScrollViewCtr)
    betScroll:ScrollViewCtr = null;
    @property(ScrollViewCtr)
    reportScroll:ScrollViewCtr = null;

    onLoad(): void {
    }

    logindata = null;
    onEnable(): void {
        super.onEnable();
        cc.find("mask/scale_node/ToggleContainer/toggle1",this.node).getComponent(cc.Toggle).isChecked = true;
        cc.game.on(2306+"", this.onDepositRecordMsg, this);
        cc.game.on(2307+"", this.onWithdrawRecordMsg, this);
        cc.game.on(2311+"", this.onBetsRecordMsg, this);
        cc.game.on(2312+"", this.onReportRecordMsg, this);
        this.askMsg(2306,{
            page:0
        })
        this.askMsg(2307,{
            page:0
        })

        // this.askMsg(2311,{
        //     state:"",
        //     gameType:"",
        //     platform:"",
        //     startDate:this.getCurrentDayRange(new Date()).start,
        //     endDate:this.getCurrentDayRange(new Date()).end,
        //     page:0
        // })
        
        // this.askMsg(2312,{
        //     startDate:this.getCurrentDayRange(new Date()).start,
        //     endDate:this.getCurrentDayRange(new Date()).end,
        //     page:0
        // })
        this.flushSelectType();
        this.flushReportSelectType();


        // this.onTypeToggle(null,"accountLogin")
        this.node.getComponent(UiActionComponent).showOutAc = (callback)=>{            
            cc.tween(this.node)
            .to(0.3,{x:this.node.width})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }

        this.node.getComponent(UiActionComponent).showInAc = (callback)=>{      
            this.node.x = this.node.width;      
            cc.tween(this.node)
            .to(0.3,{x:0})
            .call(()=>{
                if(callback) callback();
            })
            .start();
        }

        
    }

    onDisable(): void {
        super.onDisable();
        cc.game.off(1003+"", this.onLoginMsg, this);
        cc.game.off(2307+"", this.onWithdrawRecordMsg, this);
        cc.game.off(2311+"", this.onBetsRecordMsg, this);
        cc.game.off(2312+"", this.onReportRecordMsg, this);
    }

    onLoginMsg(data){
        console.log("onLoginMsg data = ",data);
    }

    onDepositRecordMsg(data){
        console.log("data = ",data);
        const record = data.record;
        if(record.length > 0){            
            this.depositScroll.node.active = true;
            this.depositScroll.node.parent.getChildByName("noDataTip").active = false;
            this.depositScroll.dataList = record;
        }else{
            this.depositScroll.node.active = false;
            this.depositScroll.node.parent.getChildByName("noDataTip").active = true;
        }
        

    }
    
    onWithdrawRecordMsg(data){
        console.log("data = ",data);
        const record = data.record;
        if(record.length > 0){            
            this.withdrawScroll.node.active = true;
            this.withdrawScroll.node.parent.getChildByName("noDataTip").active = false;
            this.withdrawScroll.dataList = record;
        }else{
            this.withdrawScroll.node.active = false;
            this.withdrawScroll.node.parent.getChildByName("noDataTip").active = true;
        }
    }

    onBetsRecordMsg(data){
        console.log("data = ",data);
        const record = data.record;
        if(record.length > 0){            
            this.betScroll.node.active = true;
            this.betScroll.node.parent.getChildByName("noDataTip").active = false;
            this.betScroll.dataList = record;
        }else{
            this.betScroll.node.active = false;
            this.betScroll.node.parent.getChildByName("noDataTip").active = true;
        }
    }

    onReportRecordMsg(data){
        console.log("data = ",data);
        const record = data.report;
        if(record.length > 0){            
            this.reportScroll.node.active = true;
            this.reportScroll.node.parent.getChildByName("noDataTip").active = false;
            this.reportScroll.dataList = record;
        }else{
            this.reportScroll.node.active = false;
            this.reportScroll.node.parent.getChildByName("noDataTip").active = true;
        }
    }

    formatYMD(date): string {
        const y = date.getFullYear();
        const m = String(date.getMonth() + 1).padStart(2, "0"); // 月份从 0 开始
        const d = String(date.getDate()).padStart(2, "0");
        return `${y}-${m}-${d}`;
    }

    
    flushDeposit(item,data,index){
        this.setNodeString(item.getChildByName("id"),data.playerId)
        this.setNodeString(item.getChildByName("date"),this.formatTimestamp(Number(data.createTime)))
        this.setNodeString(cc.find("amountLayout/amount",item),data.rewardNum)
        this.setNodeString(cc.find("orderIdLayout/orderId",item),data.transId)
    }

    flushWithdraw(item,data,index){
        this.setNodeString(item.getChildByName("id"),data.playerId)
        this.setNodeString(item.getChildByName("date"),this.formatTimestamp(Number(data.createTime)))
        this.setNodeString(cc.find("amountLayout/amount",item),data.rewardNum)
        this.setNodeString(cc.find("orderIdLayout/orderId",item),data.transId)
    }

    flushBets(item,data,index){
        let allGameInfo = window["config_ctr"]["allGameInfo"];
        let gameId = data.gameId;
        // let info = allGameInfo[gameId];

        // this.setNodeString(item.getChildByName("name"),info.gameName)
        // this.setNodeString(item.getChildByName("name"),info.gameName)
        this.setNodeString(item.getChildByName("date"),this.formatTimestamp(Number(data.time)))
        this.setNodeString(cc.find("betsLayout/num",item),Number(data.betAmount)+"")
        this.setNodeString(cc.find("validBetsLayout/num",item),Number(data.validAmount)+"")
        this.setNodeString(cc.find("gameTypeLayout/num",item),data.gameType)
        this.setNodeString(cc.find("totalWLayout/num",item),Number(data.winLoseAmount)+"")
        // this.setNodeString(cc.find("orderIdLayout/orderId",item),data.transId)
    }
    flushReports(item,data,index){
        let allGameInfo = window["config_ctr"]["allGameInfo"];
        let gameId = data.gameId;
        // let info = allGameInfo[gameId];

        // this.setNodeString(item.getChildByName("name"),info.gameName)
        // this.setNodeString(item.getChildByName("name"),info.gameName)
        this.setNodeString(item.getChildByName("date"),data.dateTeg)
        this.setNodeString(cc.find("betsLayout/num",item),Number(data.betAmount)+"")
        this.setNodeString(cc.find("validBetsLayout/num",item),Number(data.validAmount)+"")
        this.setNodeString(cc.find("gameTypeLayout/num",item),data.gameType)
        this.setNodeString(cc.find("totalWLayout/num",item),Number(data.winLoseAmount)+"")
        // this.setNodeString(cc.find("orderIdLayout/orderId",item),data.transId)
    }

    getCurrentDayRange(date){
        const start = new Date(date);
        return {
            start: this.formatYMD(start),
            end: this.formatYMD(start)
        };
    }

    getLastDayRange(date){
         // 昨天
        const yesterday = new Date(date);
        yesterday.setDate(date.getDate() - 1);

        // 昨天开始（00:00:00）
        const start = new Date(yesterday);
        start.setHours(0, 0, 0, 0);

        // 昨天结束（23:59:59）
        const end = new Date(yesterday);
        end.setHours(23, 59, 59, 999);

        return {
            start: this.formatYMD(start),
            end: this.formatYMD(end)
        };
    }

    // const { start, end } = getLastWeekRange(new Date());
    getLastWeekRange(date: Date = new Date()): { start: string, end: string } {
        const day = date.getDay() || 7; // 星期天=0，转成7
        const endDate = new Date(date);
        endDate.setDate(date.getDate() - day); // 上周日

        const startDate = new Date(endDate);
        startDate.setDate(endDate.getDate() - 6); // 上周一

        return {
            start: this.formatYMD(startDate),
            end: this.formatYMD(endDate)
        };
    }

    // const { start, end } = this.getCurrentWeekRange(new Date());
    getCurrentWeekRange(date: Date = new Date()): { start: string, end: string } {
        const day = date.getDay() || 7; // 周日=0，转成7
        const monday = new Date(date);
        monday.setDate(date.getDate() - day + 1); // 本周一

        return {
            start: this.formatYMD(monday),
            end: this.formatYMD(date)
        };
    }

    getCurrentMonthRange(date: Date = new Date()): { start: string, end: string } {
        // 本月第一天
        const firstDay = new Date(date.getFullYear(), date.getMonth(), 1);
        // 今天
        const today = date;

        return {
            start: this.formatYMD(firstDay),
            end: this.formatYMD(today)
        };
    }

    getLastMonthRange(date: Date = new Date()): { start: string, end: string } {
        // 上个月的第一天
        const firstDay = new Date(date.getFullYear(), date.getMonth() - 1, 1);
        // 上个月的最后一天 = 本月第一天 - 1
        const lastDay = new Date(date.getFullYear(), date.getMonth(), 0);

        return {
            start: this.formatYMD(firstDay),
            end: this.formatYMD(lastDay)
        };
    }


    setToType(isChecked:boolean){
        this.getCom("agree_to", cc.Toggle).isChecked = isChecked;
    }

    
    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "关闭":                
                window["AssetsUtil"].hideUiByBundleUrl("pre_record",this.node);
            break;

            case "betTab1":
                let node = event.target.getChildByName("ToggleContainer");
                node.active = !node.active;
            break;
            case "betTab2":
                
            break;
            case "betTab3":
                
            break;
            case "betTab4":
                
            break;

            case "reportTab1":
                
            break;
            case "reportTab2":
                
            break;
            case "reportTab3":
                
            break;
            case "clearAllTab":

            break;

            
        }
    }

    onTypeToggle(event,customEventData){
        if(customEventData == "deposit"){

        }else if(customEventData == "withdraw"){

        }else if(customEventData == "bet"){

        }else if(customEventData == "report"){

        }
    }

    onTopToggle(index){
        // cc.find("scale_node/bg/ToggleContainer/toggle1",this.node).getComponent(cc.Toggle).isChecked = !isRegister;
        // cc.find("scale_node/bg/ToggleContainer/toggle2",this.node).getComponent(cc.Toggle).isChecked = isRegister;
        cc.find("mask/scale_node/ToggleContainer/toggle"+index,this.node).getComponent(cc.Toggle).isChecked = true;

    }

    passwordCheck(event){
        const tcustomToggle = event.target.getComponent(customToggle);
        tcustomToggle.isChecked = !tcustomToggle.isChecked
        let editBox:cc.EditBox = tcustomToggle.targetEditBox;
        let str = editBox.string;
        editBox.inputFlag = tcustomToggle.isChecked ? cc.EditBox.InputFlag.DEFAULT:cc.EditBox.InputFlag.PASSWORD;
        editBox.string = str;
        console.log(event);
    }

    flushSelectType(){
        let betPanel = cc.find("mask/scale_node/ToggleContainer/toggle3/checkmark/betPanel",this.node);
        let dateType = betPanel.getChildByName("tabFrame1").getComponent(customTab).getSelectType();        
        let stateType = betPanel.getChildByName("tabFrame2").getComponent(customTab).getSelectType();        
        let gameType = betPanel.getChildByName("tabFrame3").getComponent(customTab).getSelectType();  
        let platformType = betPanel.getChildByName("tabFrame4").getComponent(customTab).getSelectType();  
        let sGameType = "" 
        let sPlatform = ""
        if(gameType == 0){

        }else{
            sGameType = betPanel.getChildByName("tabFrame3").getComponent(customTab).contentStr[gameType];
        }  

        if(platformType == 0){

        }else{
            sPlatform = betPanel.getChildByName("tabFrame4").getComponent(customTab).contentStr[platformType];
        } 
        const {start,end} = this.getDate(dateType);
        this.askMsg(2311,{
            state:this.getState(stateType)+"",
            gameType:sGameType,
            platform:sPlatform,
            startDate:start,
            endDate:end,
            page:0
        })
    }

    flushReportSelectType(){
        let betPanel = cc.find("mask/scale_node/ToggleContainer/toggle4/checkmark/betPanel",this.node);
        let dateType = betPanel.getChildByName("tabFrame1").getComponent(customTab).getSelectType();        
        let gameType = betPanel.getChildByName("tabFrame2").getComponent(customTab).getSelectType();  
        let platformType = betPanel.getChildByName("tabFrame3").getComponent(customTab).getSelectType();  
        let sGameType = "" 
        let sPlatform = ""
        if(gameType == 0){

        }else{
            sGameType = betPanel.getChildByName("tabFrame2").getComponent(customTab).contentStr[gameType];
        }  

        if(platformType == 0){

        }else{
            sPlatform = betPanel.getChildByName("tabFrame3").getComponent(customTab).contentStr[platformType];
        } 
        const {start,end} = this.getDate(dateType);
        this.askMsg(2312,{
            gameType:sGameType,
            platform:sPlatform,
            startDate:start,
            endDate:end,
            page:0
        })
    }

    getDate(dateType){
        let start = "";
        let end = "";
        if(dateType == 0){
            start = this.getCurrentDayRange(new Date()).start;
            end = this.getCurrentDayRange(new Date()).end;
        }else if(dateType == 1){
            start = this.getLastDayRange(new Date()).start;
            end = this.getLastDayRange(new Date()).end;
        }else if(dateType == 2){
            start = this.getCurrentWeekRange(new Date()).start;
            end = this.getCurrentWeekRange(new Date()).end;
        }else if(dateType == 3){
            start = this.getLastWeekRange(new Date()).start;
            end = this.getLastWeekRange(new Date()).end;
        }else if(dateType == 4){
            start = this.getCurrentMonthRange(new Date()).start;
            end = this.getCurrentMonthRange(new Date()).end;
        }else if(dateType == 5){
            start = this.getLastMonthRange(new Date()).start;
            end = this.getLastMonthRange(new Date()).end;
        }

        return{start,end};
    }

    getState(stateType){
        let state = ""
        if(stateType == 0){

        }else if(stateType == 1){
            state = "0"
        }else if(stateType == 2){
            state = "1";
        }else if(stateType == 3){
            state = "-1";            
        }

        return state;
    }

}
