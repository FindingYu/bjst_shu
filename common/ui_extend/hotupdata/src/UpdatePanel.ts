

const { ccclass, property } = cc._decorator;

@ccclass
export default class UpdatePanel extends cc.Component {

    @property(cc.Label)
    info: cc.Label = <any>null;

    @property(cc.ProgressBar)
    byteProgress: cc.ProgressBar = <any>null;

    @property(cc.Label)
    byteLabel: cc.Label = <any>null;

    @property(cc.Node)
    checkBtn: cc.Node = <any>null;

    @property(cc.Node)
    retryBtn: cc.Node = <any>null;

    @property(cc.Node)
    updateBtn: cc.Node = <any>null;
}
