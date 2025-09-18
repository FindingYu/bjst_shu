import EventDispatcher from "../Manager/EventDispatcher";
const { ccclass, property } = cc._decorator;

@ccclass
export default class BaseEvent extends cc.Component {

    private _Events: any = {}

    //开始(继承需调用super.onLoad)
    onLoad() {}

    //结束(继承需调用super.onDestroy)
    onDestroy() {
        this.clearListener()
    }

    clearListener() {
        for (let key in this._Events) {
            let tags = this._Events[key]
            for (let tag of tags) {
                EventDispatcher.remove(key, tag)
            }
        }
    }
    //事件监听
    public addEventListener(key: any, func: Function, tag = this) {
        EventDispatcher.register(key, func, tag)
        if (!this._Events[key]) this._Events[key] = []
        this._Events[key].push(tag)
    }
}

