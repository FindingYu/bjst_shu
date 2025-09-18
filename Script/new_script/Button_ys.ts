// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html

const { ccclass, property } = cc._decorator;

@ccclass
export default class Button_ys extends cc.Component {

    onLoad() {
        window['mybuttonclick'] = {
            myFunction: (message: string) => {
                console.log("Message from Android: " + message);
                // 你可以在这里执行更多的逻辑
                if(message == "安卓关闭"){
                    cc.game.emit("guanbigame")
                }
            }
        };
    }
}

