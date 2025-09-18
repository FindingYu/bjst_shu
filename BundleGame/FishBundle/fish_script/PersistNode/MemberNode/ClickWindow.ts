import { GAME_MSG_TYPE } from "../../Config/MessageType";
import EventDispatcher from "../../Manager/EventDispatcher";
import MathUtil from "../../Utils/MathUtils";

const {ccclass, property} = cc._decorator;

@ccclass
export default class ClickWindow extends cc.Component {
    @property(sp.Skeleton)
    dianjiSpine: sp.Skeleton = null!;

    onLoad(){
        this.dianjiSpine.node.active = false 
        this.node.on(cc.Node.EventType.TOUCH_END, this.touchEventCallFunc, this);
        // @ts-ignore
        this.node._touchListener.setSwallowTouches(false);  //先注册事件 再调 才会有_touchListener
    }
    
    //触摸事件回调
    touchEventCallFunc(touch: cc.Event.EventTouch) {
        EventDispatcher.notify(GAME_MSG_TYPE.EVENT_CLICK_START, {pos:this.node.convertToWorldSpaceAR(touch.getLocation())});

        this.dianjiSpine.node.active = true 
        this.dianjiSpine.node.position = cc.v3(touch.getLocation().x,touch.getLocation().y)

        let spineData: any = this.dianjiSpine.skeletonData;
        let ramdon = MathUtil.GetRandomNum(1,spineData._skeletonCache.animations.length)
        let animation = spineData._skeletonCache.animations[ramdon - 1]

        this.dianjiSpine.setAnimation(0, animation.name, false);
        // 注册动画的结束回调
        this.dianjiSpine.setTrackCompleteListener(this.dianjiSpine.getCurrent(0),(trackEntry:any, loopCount:any) => {
            this.dianjiSpine.node.active = false 
        });
    }
}
