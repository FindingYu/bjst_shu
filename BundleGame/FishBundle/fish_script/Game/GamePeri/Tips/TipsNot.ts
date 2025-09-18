const {ccclass, property} = cc._decorator;

@ccclass
export default class TipsNot extends cc.Component {

    @property(cc.Label)
    title: cc.Label = null;

    @property(cc.Toggle)
    check: cc.Toggle = null;

    onLoad(){
       this.check.isChecked = false 
    }

    /**设置提示内容 和选中回调 */
    setInfo(contents: any) {
        this.title.string = contents
    }

    isCheck(){
        return this.check.isChecked
    }

    setCheck(){
        this.check.isChecked = !this.check.isChecked 
    }
}
