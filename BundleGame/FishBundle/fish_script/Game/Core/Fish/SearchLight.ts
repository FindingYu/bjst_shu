const {ccclass, property} = cc._decorator;

@ccclass
export default class SearchLight extends cc.Component {

    @property({
        type: cc.Sprite
    })
    public sp: cc.Sprite = null;

    private radius:number = 2;
    // 材质对象
    private _materi: cc.MaterialVariant;
    public onLoad() {
        // this.node.on(cc.Node.EventType.TOUCH_START, this.touchBegin, this);
        // this.node.on(cc.Node.EventType.TOUCH_MOVE, this.touchMove, this);
        // this.node.on(cc.Node.EventType.TOUCH_END, this.touchEnd, this);
        // 计算窗口或界面的宽高比，该例子是屏幕的宽高比
        let ratio = cc.winSize.width / cc.winSize.height;
        // 获取材质并初始化纹理的各个属性
        this._materi = this.sp.getMaterial(0);
        // 屏幕宽高比，用于纠正坐标
        this._materi.setProperty("wh_ratio", ratio);  
        // 光源半径
        this._materi.setProperty("light_radius", this.radius);   
        // 光源中心点，默认设置到屏幕外
        this._materi.setProperty("light_center", cc.v2(2.0, 2.0)); 
        // 环境光强度，就是光源没照到的地方亮度。
        this._materi.setProperty("ambient_strength", 0.5);  
        // 光源强度，这里设置为最大1。
        this._materi.setProperty("light_strength", 3); 
        // 光源颜色，这里设置为白光
        this._materi.setProperty("light_color", new cc.Vec4(1, 1, 1, 1)); 
    }

    public touchBegin(event: cc.Event.EventTouch) {
        let touch: cc.Touch = event.touch;
        let center = this.getLightCenter(touch.getLocation());
        this._materi.setProperty("light_center", center);
    }

    public touchMove(event: cc.Event.EventTouch) {
        let touch: cc.Touch = event.touch;
        let center = this.getLightCenter(touch.getLocation());
        this._materi.setProperty("light_center", center);
    }

    public touchEnd(event: cc.Event.EventTouch) {
        this._materi.setProperty("light_center", cc.v2(2.0, 2.0));
    }
    /**设置光源半径 */
    setLightRadius(radius:number){
        this.radius = radius
        this._materi.setProperty("light_radius", this.radius); 
    }

    /**世界坐标 */
    showLight(pos?: cc.Vec2){
        // 光源半径
        if(!this._materi){
            this._materi = this.sp.getMaterial(0);
        }

        if(!pos){
            this.hideLight();
            return;
        }

        let center = this.getLightCenter(pos);
        this._materi.setProperty("light_center", center);
    }

    /** */
    hideLight(){
        // 光源中心点，默认设置到屏幕外
        this._materi.setProperty("light_center", cc.v2(2.0, 2.0));
    }

    /** 根据touch坐标计算光源中心点 */
    public getLightCenter(pos: cc.Vec2): cc.Vec2 {
        let x = pos.x / (cc.winSize.width / 2) - 1;
        let y = pos.y / (cc.winSize.height / 2) - 1;
        return cc.v2(x, y);
    }
}