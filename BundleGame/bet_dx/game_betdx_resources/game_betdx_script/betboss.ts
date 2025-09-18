const { ccclass, property } = cc._decorator;

@ccclass
export default class betboss extends cc.Component {

    @property(cc.Sprite)
    sprite: cc.Sprite = null;

    @property([cc.SpriteFrame])
    spriteFrames: cc.SpriteFrame[] = [];

    @property
    frameInterval: number = 1;

    private currentFrameIndex: number = 0;
    private isPlaying: boolean = false;

    onLoad() {
        // 初始化
        this.currentFrameIndex = 0;
        this.isPlaying = false;

        // 设置初始帧
        if (this.spriteFrames.length > 0) {
            this.sprite.spriteFrame = this.spriteFrames[this.currentFrameIndex];
        }
    }

    start() {
        // 开始帧动画
        this.playAnimation();
    }

    playAnimation() {
        if (!this.isPlaying) {
            this.isPlaying = true;
            this.schedule(this.nextFrame, this.frameInterval); // 每隔 frameInterval 秒执行一次 nextFrame 方法
        }
    }

    nextFrame() {
        // 切换到下一帧
        this.currentFrameIndex++;
        if (this.currentFrameIndex >= this.spriteFrames.length) {
            this.currentFrameIndex = 0; // 循环到第一帧
        }
        this.sprite.spriteFrame = this.spriteFrames[this.currentFrameIndex];
    }

    stopAnimation() {
        if (this.isPlaying) {
            this.isPlaying = false;
            this.unschedule(this.nextFrame);
        }
    }

    // 可以在需要时通过事件或其他方法调用此方法
    onEnable() {
        this.playAnimation();
    }

    // 可以在需要时通过事件或其他方法调用此方法
    onDisable() {
        this.stopAnimation();
    }
}
