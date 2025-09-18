import BaseComponent from "../../common/baseComponent/BaseComponent";
// Marquee.ts
const { ccclass, property } = cc._decorator;

@ccclass
export default class pre_pmd extends BaseComponent {

    @property(cc.Label)
    label: cc.Label = null;  // 关联 Label 组件

    speed: number = 300;  // 控制滚动速度的基准（每秒）

    private currentIndex: number = 0;  // 当前显示的文本行索引
    private textData: string[] = [];  // 存储每一行文本

    private tween: cc.Tween = null;  // 存储 tween 动画

    onLoad() {
        this.label.string = '';  // 初始化 Label 为空
    }

    onEnable(): void {
        // this.setPmd();  // 启动时初始化文本数据
        this.getNode("paomadeng").active = false
        
        // cc.game.on("2209", this.onPingMsg, this)
        // this.scheduleOnce(function(){
        //     window["net_ctr"].askMsg(2209, {
        //         type:0
        //     });
        // }.bind(this),1)

        // window["net_ctr"].askMsg(2209, {
        //             type:0
        //         });
        
    }

    onDisable(): void {
        if (this.tween) {
            this.tween.stop();  // 停止现有动画
        }
        // cc.game.off("2209", this.onPingMsg, this)
    }

    // 初始化文本数据
    public onPingMsg(data:any) {
        console.log("跑马灯长度测试",data)
        if(data.type != 0)
        {
            return
        }
        
        this.textData = [];
        for (let index = 0; index < data.detail.length; index++) {
            let itemdata = data.detail[index]
            let ss = "Time: " + this.timestampToDate(Number(itemdata.createTime)) + " Congrats, " + itemdata.playerIcon.name + "have invited a friend and earned another chance to draw more rewards";

            this.textData.push(ss);
            console.log("玩家邀请")
        }
        console.log("跑马灯长度",this.textData.length)
        

        // 重置当前索引
        this.currentIndex = 0;

        // 设置 Label 为第一行文本
        this.label.string = this.textData[this.currentIndex];
        if(this.textData.length > 0){
            this.getNode("paomadeng").active = true
            this.startAnimation();  // 启动动画
        }else{
            this.getNode("paomadeng").active = false
        }

    }

    timestampToDate(timestamp) {
        // 创建 Date 对象，时间戳需要乘以 1000（单位：秒 -> 毫秒）
        const date = new Date(timestamp);
    
        // 获取年、月、日
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');  // 月份从 0 开始，所以需要加 1
        const day = String(date.getDate()).padStart(2, '0');  // 日期需要补零
    
        // 返回格式化后的日期字符串
        return `${year}-${month}-${day}`;
    }

    // 启动动画
    startAnimation() {
        if (this.textData.length === 0) return;

        // 计算动画的持续时间，确保每行文字按照设定速度从右到左滚动
        const labelWidth = this.label.node.width + 250;
        const nodeWidth = 676;
        const distance = labelWidth + nodeWidth;  // 文本从右到左需要的距离
        let duration = distance / this.speed;  // 按照 speed 计算滚动时间（单位：秒）
        
        // 将 Label 的起始位置设置为屏幕右边外
        this.label.node.setPosition(nodeWidth / 2, 0);

        // 启动一个循环的动画，使文本从右到左滚动
        this.tween = cc.tween(this.label.node)
            .to(duration, { x: -labelWidth }, { easing: 'linear' })  // 动画平滑从右到左
            .call(() => {
                // 动画结束后，切换到下一行文本
                this.currentIndex = (this.currentIndex + 1) % this.textData.length;
                this.label.string = this.textData[this.currentIndex];  // 更新文本

                // 重置文本位置到屏幕右侧，重新启动动画
                this.label.node.setPosition(nodeWidth / 2, 0);
                this.startAnimation();  // 递归调用，保持动画循环
            })
            .start();
    }
}
