

const {ccclass, property} = cc._decorator;

@ccclass
export default class BarSlider extends cc.Component {
    @property({
        displayName:"滑动器",
        tooltip:"滑动器",
        type:cc.Slider
    })
    slider:cc.Slider|null = null;
    @property({
        displayName: "进度条",
        tooltip: "进度条",
        type: cc.ProgressBar
    })
    progress: cc.ProgressBar | null = null;
    onLoad(): void {
        if(this.slider){
            var eventHandler = new cc.Component.EventHandler();
            eventHandler.target = this.node;
            eventHandler.component = "BarSlider";
            eventHandler.handler = "onSlider";
            eventHandler.customEventData = "onSlider";
            this.slider.slideEvents.push(eventHandler);
        }    
    }
    onSlider(){
        console.log("-------------");
        this.progress.progress = this.slider.progress;
    }
    update(){
        // this.progress.progress = this.slider.progress;
    }
}
