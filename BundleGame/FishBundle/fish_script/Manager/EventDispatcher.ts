/**
 * 事件注册分发类
 */

export default class EventDispatcher {

    /** 监听数组 */  
    private static listeners : any = {};  
  
    /**   
     * 注册事件  
     * @param name 事件名称  
     * @param callback 回调函数  
     * @param context 上下文  
     */  
    public static register(name: string, callback: Function, context: any) {  
        let observers: Observer[] = EventDispatcher.listeners[name];  
        if (!observers) {  
            EventDispatcher.listeners[name] = [];  
        }  
        EventDispatcher.listeners[name].push(new Observer(callback, context));  
    }  
  
    /**  
     * 移除事件  
     * @param name 事件名称  
     * @param context 上下文  
     */  
    public static remove(name: string, context: any) {  
        let observers: Observer[] = EventDispatcher.listeners[name];  
        if (!observers) return;  
        for (let i = 0; i < observers.length; i++) {  
            let observer = observers[i];  
            if (observer.compare(context)) {  
                observers.splice(i, 1);  
                break;  
            }  
        }  
        if (observers.length == 0) {  
            delete EventDispatcher.listeners[name];  
        }  
    }  
  
    /**  
     * 发送事件  
     * @param name 事件名称  
     */  
    public static notify(name: string, ...args: any[]) {  
        let observers: Observer[] = EventDispatcher.listeners[name];  
        if (!observers) return;  
        let length = observers.length;  
        for (let i = 0; i < length; i++) {  
            let observer = observers[i];  
            observer.notify(name, ...args);  
        }  
    }  

}

/**  
 * 观察者  
 */  
class Observer {  
    /** 回调函数 */  
    private callback: Function = null!;  
    /** 上下文 */  
    private context: any = null;  
  
    constructor(callback: Function, context: any) {  
        let self = this;  
        self.callback = callback;  
        self.context = context;  
    }  
  
    /**  
     * 发送通知  
     * @param args 不定参数  
     */  
    notify(...args: any[]): void {  
        let self = this;  
        self.callback.call(self.context, ...args);  
    }  
  
    /**  
     * 上下文比较  
     * @param context 上下文  
     */  
    compare(context: any): boolean {  
        return context == this.context;  
    }  
}  