

import BaseComponent from "../../common/baseComponent/BaseComponent";

const {ccclass, property} = cc._decorator;

@ccclass
export default class pre_tip extends BaseComponent {

    trueFunc = null;
    cancelFunc = null;
    onEnable(): void {
        this.getNode("cancel_btn").active = true
    }

    initView(msg:string, trueFunc:Function|null = null, cancelFunc:Function|null = null, type:number = 2,islogin:boolean = false){
        console.log("测试点 显示界面 000 ");
        this.setString("msg_lb", msg);
        console.log("测试点 显示界面 111 ");
        this.trueFunc = trueFunc;
        console.log("测试点 显示界面 222 ");
        this.cancelFunc = cancelFunc;
        console.log("测试点 显示界面 333 ");
        switch(type){
            case 1:
                console.log("测试点 显示界面 444 ");
                this.setActive("cancel_btn", false);
                this.setActive("true_btn", true);
                console.log("测试点 显示界面 555 ");
            break;
            case 2:
                console.log("测试点 显示界面 666 ");
                this.setActive("cancel_btn", true);
                this.setActive("true_btn", true);
                console.log("测试点 显示界面 777 ");
            break;
        }

        if(islogin)
        {
            this.setActive("true_btn", false);
            this.setActive("true_btn", true);
        }
    }

    setSureBtn(){
        this.getNode("cancel_btn").active = false
    }

    onClickBtn(event:cc.Event, data:string){
        switch(data){
            case "确定":
                window["AssetsUtil"].hideSecondUi("pre_tip");
                if(this.trueFunc){
                    this.trueFunc();
                }
                
            break;
            case "取消":
                window["AssetsUtil"].hideSecondUi("pre_tip");
                if(this.cancelFunc){
                    this.cancelFunc();
                }
                
            break;
        }
        window["AssetsUtil"].hideSecondUi("pre_tip");
    }
}
