/**
 * 基础 Component 模块
*/


const { ccclass, property } = cc._decorator;

@ccclass
export default class BaseComponent extends cc.Component {
    private nodeDic: Map<string, any>
    tweenTar = [];
    onLoad() {
        window.addEventListener("resize",this.onResize.bind(this))
        this.onResize();
    }

    protected onDestroy(): void {
        window.removeEventListener("resize",this.onResize.bind(this))

    }
    //把节点存进map里。方便下次使用
    saveMap(name: string, node: Node) {
        if (!this.nodeDic) {
            this.nodeDic = new Map();
        }
        this.nodeDic.set(name, node);
    }
    //获取map的数据
    getMap(name: string): any {
        if (!this.nodeDic) {
            this.nodeDic = new Map();
        }
        var _node = this.nodeDic.get(name);
        return _node;
    }
    //删除map
    deleMap() {
        if (this.nodeDic) {
            this.nodeDic.clear();
            this.nodeDic = null;
        }

    }

    start() {

    }
    onEnable() {

    }
    onDisable() {
        // console.log("BaseComponent onDisable");
        this.deleMap();
    }
    showUiAc() {

    }

    isLandscape = true;
    onResize(){
        return;
        var size = cc.view.getCanvasSize();
        console.log("onresize size",size);
        if (this.isLandscape != this.checkHor()){
            this.isLandscape = this.checkHor();
            
        }
        this.setLayout();
    }

    private setLayout():void{
        if (this.isLandscape) this.layoutLandscape();
        else this.layoutPortrait();
    }
    m_designSize
    /**
     * 切换到横屏
     */
    layoutLandscape(): void{};
    /**
    * 切换到竖屏
    */
    layoutPortrait(): void{
        var canvaSize = cc.view.getCanvasSize();
        this.m_designSize = new cc.Size(720,1280);
        var rw = canvaSize.width;
        var rh = canvaSize.height;
        var finalW = rw;
        var finalH = rh;
        if(cc.sys.isBrowser){
            finalW = window.innerWidth;
            finalH = window.innerHeight;
        }
        var scale = 1;
        if ((finalW / finalH) > (this.m_designSize.width / this.m_designSize.height)) {
            scale = finalH/this.m_designSize.height
            finalH = this.m_designSize.height;
            finalW = finalH * rw / rh;
            console.log("onresize1 切换到竖版 ",finalW,finalH)
        }
        else {
            scale = finalH/this.m_designSize.height
            finalW = this.m_designSize.width;
            finalH = finalW * rh / rw;
            console.log("onresize2 切换到竖版 ",finalW,finalH)
        }

        this.node && this.node.setContentSize(finalW,finalH);
        // this.node && (this.node.scale = scale);
        cc.view.setDesignResolutionSize(finalW, finalH, cc.ResolutionPolicy.FIXED_WIDTH);

    };

    public checkHor(): boolean {
        // let size = cc.visibleRect;
        let size = cc.view.getViewportRect();
        console.log("onresize checkHor size = ",size);
        // let size = cc.view.getFrameSize();
        return size.width >= size.height;
    }

    //开始播放入场动作
    starInAcCallFunc() {
        console.log("开始播放入场动作");
        var _mask = this.node.getChildByName("mask");
        if (_mask) {
            _mask.active = false;
        }
    }
    //入场动作回调
    showInAcCallFunc() {
        console.log("入场动作回调");
        var _mask = this.node.getChildByName("mask");
        if (_mask) {
            _mask.active = true;
            _mask.opacity = 0;
            this.playAwayAddAc(_mask,1,null,0,255);
        }
        cc.game.emit("finishShowIn", this.node.uuid);
    }
    //开始播放出场动作
    starOutAcCallFunc() {
        console.log("开始播放出场动作");
        var _mask = this.node.getChildByName("mask");
        if (_mask) {
            _mask.active = false;
        }
    }
    //出场动作回调
    showOutAcCallFunc() {
        console.log("出场动作回调");
        var _mask = this.node.getChildByName("mask");
        if (_mask) {
            _mask.active = false;
        }
        cc.game.emit("finishShowOut", this.node.name);
    }
    //获取节点,若取不到，会遍历脚本所在的根节点。找到名字对应的节点
    getNode(name: string): any {
        var self = this;
        if (!this.node) {
            return;
        }
        if (!this.node.getChildByName) {
            return;
        }
        var _node = this.node.getChildByName(name);
        if (_node) {
            return _node;
        } else {
            // _node = this.getMap(name);
            // if (_node) {
            //     return _node;
            // } else {
                var _findFlag = false;
                var findNodeTree = function (node: any) {
                    for (let i in node.children) {
                        if (_findFlag) {
                            return;
                        }
                        let _findNode = node.children[i];
                        // console.log("name ", _findNode.name);
                        if (_findNode.name == name) {
                            _node = _findNode;
                            _findFlag = true;
                            // self.saveMap(name, _findNode);
                            return;
                        }
                        if (_findNode.children.length) {
                            findNodeTree(_findNode);
                        }
                    }
                }
                findNodeTree(this.node);
                if (_findFlag) {
                    return _node;
                }
            // }
        }
    }
    getNodeByCanvas(name: string): cc.Node | null {
        var _starNode = cc.find("Canvas");
        var _findFlag = false;
        var _node;
        var findNodeTree = function (node: any) {
            for (let i in node.children) {
                if (_findFlag) {
                    return;
                }
                let _findNode = node.children[i];
                if (_findNode.name == name) {
                    _node = _findNode;
                    _findFlag = true;
                    return;
                }
                if (_findNode.children.length) {
                    findNodeTree(_findNode);
                }
            }
        }
        findNodeTree(_starNode);
        if (_findFlag) {
            return _node;
        }
        return;
    }
    //获取指定二级界面的指定节点
    getNodeByUiNameAndNodeName(uiName:string, nodeName:string){
        var _uiNode:cc.Node|null = null;
        if(uiName == "Canvas"){
            _uiNode = cc.find("Canvas");
        }else{
            _uiNode = window["AssetsUtil"].getUiByName(uiName);
        }
        if(_uiNode){
            var _starNode = _uiNode;
            var _findFlag = false;
            var _node;
            var findNodeTree = function (node: any) {
                for (let i in node.children) {
                    if (_findFlag) {
                        return;
                    }
                    let _findNode = node.children[i];
                    if (_findNode.name == nodeName) {
                        _node = _findNode;
                        _findFlag = true;
                        return;
                    }
                    if (_findNode.children.length) {
                        findNodeTree(_findNode);
                    }
                }
            }
            findNodeTree(_starNode);
            if (_findFlag) {
                return _node;
            }
            return;
        }
    }
    getNodeByPath(path: string) {
        var _pathList = path.split("/");
        var _starNode = cc.find("Canvas");
        for (let i in _pathList) {
            let _path = _pathList[i];
            _starNode = _starNode.getChildByName(_path);
            if (!_starNode) {
                console.log("没找到节点 ", _path);
                return;
            }
        }
        return _starNode;
    }
    //类似于 cc.find 。可以从指定的节点开始查找逐级查找
    findNode(url: string, findNode: cc.Node | null = null): cc.Node | null {
        var _list = url.split("/");
        var _node = this.node;
        if (findNode) {
            _node = findNode;
        }
        var _returnNode = _node.getChildByName(_list[0]);
        for (var i = 1; i < _list.length; i++) {
            if (_returnNode) {
                _returnNode = _returnNode.getChildByName(_list[i]);
            }
        }
        return _returnNode;
    }
    //设置显隐
    setActive(name: string, show: boolean) {
        var _node = this.getNode(name);
        if (_node) {
            _node.active = show;
        }
    }
    //设置文本信息
    setString(name: string, msg: string) {
        var _node = this.getNode(name);
        if (_node) {
            _node.getComponent(cc.Label).string = msg;
        }
    }
    //设置节点文本信息
    setNodeString(node:cc.Node, msg: string) {
        
        if (node) {
            node.getComponent(cc.Label).string = msg;
        }
    }
    //获取组件
    getCom(name: string, com: any): any {
        var _node = this.getNode(name);
        if (_node) {
            return _node.getComponent(com);
        }
    }
    //获取两个点之间的距离
    getDisByPoint(p1:cc.Vec2, p2:cc.Vec2):number{
        var _delePos = cc.v2(p2.x - p1.x, p2.y - p1.y);
        return _delePos.len();
    }
    //获取两个节点之间的距离
    getDisByNode(node1:cc.Node, node2:cc.Node){
        var _p1 = this.getWorldPos(node1);
        var _p2 = this.getWorldPos(node2);
        return this.getDisByPoint(_p1, _p2);
    }
    //获取节点的世界坐标
    getWorldPos(node: cc.Node): cc.Vec2 {
        var _pos = cc.v2(0, 0);
        if(node.parent){
            _pos = node.parent.convertToWorldSpaceAR(node.getPosition());
        }
        return _pos;
    }
    //节点的世界坐标转化本地坐标
    worldPosToSpacePos(node: cc.Node, worldPos): cc.Vec2 {
        var _pos = cc.v2(0, 0);
        if(node){
            _pos = node.convertToNodeSpaceAR(worldPos);
        }
        return _pos;
    }
    //节点的本地坐标转化成另一个节点的本地坐标
    nodeSpacePosToNodeSpacePos(node1: cc.Node, node2: cc.Node) {
        var _pos = this.getWorldPos(node1);
        return this.worldPosToSpacePos(node2, _pos);
    }
    //播放跳跃动作(获得物品动作) Button_chuWuJie
    playJumpAc(acNode: cc.Node) {
        this.stopMoveAc(acNode);
        var _Pos = acNode.getPosition();
        var _bagNode = cc.find("Canvas/Node_menu/scaleNode/Layout_menu/Button_chuWuJie");
        var _tarPos = this.nodeSpacePosToNodeSpacePos(_bagNode, acNode.parent);
        var _jumpX = _Pos.x + (_tarPos.x - _Pos.x) * 0.7;
        var _dt = (_Pos.y - _tarPos.y) / 4000;
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .then(cc.jumpTo(0.3, cc.v2(_jumpX, _Pos.y), 100, 1))
            .to(_dt, { position: cc.v3(_tarPos.x, _tarPos.y, 0) })
            .call(() => {
                acNode.removeFromParent();
            })
            .start()
    }
    //播放跳跃动作(获得物品动作2)
    playJumpAc2(acNode: cc.Node, dire: boolean, posY: number, dt: number = 0.5) {
        this.stopMoveAc(acNode);
        var _Pos = acNode.getPosition();
        var _dt = (_Pos.y + 100 + cc.winSize.height) / 5000;
        if (dire) {//往右跳
            this.tweenTar[acNode.uuid] = cc.tween(acNode)
                .then(cc.jumpTo(0.5, cc.v2(this.randomNum(0, 300), posY), 300, 1))
                .then(cc.delayTime(0.5))
                .call(() => {
                    acNode.removeFromParent();
                })
                .start()
        } else {//往左跳
            this.tweenTar[acNode.uuid] = cc.tween(acNode)
                .then(cc.jumpTo(0.5, cc.v2(-this.randomNum(0, 300), posY), 300, 1))
                .then(cc.delayTime(0.5))
                .call(() => {
                    acNode.removeFromParent();
                })
                .start()
        }
    }
    //播放条约动作 
    playJumpAc3(acNode: cc.Node, endPos: cc.Vec2, callFUnc: Function | null = null, dt: number = 0.5) {
        this.stopMoveAc(acNode);
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .then(cc.jumpTo(dt, endPos, 200, 1))
            .call(() => {
                if (callFUnc) {
                    callFUnc();
                }
            })
            .start()
    }
    //播放条约动作 
    playJumpAc4(acNode: cc.Node, endPos: cc.Vec2, callFUnc: Function | null = null, dt: number = 0.6) {
        this.stopMoveAc(acNode);
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .then(cc.jumpTo(dt, endPos, 80, 1))
            .call(() => {
                if (callFUnc) {
                    callFUnc();
                }
            })
            .start()
    }
    //播放条约动作 
    playJumpAc5(acNode: cc.Node, endPos: cc.Vec2, callFUnc: Function | null = null, dt: number = 0.5) {
        this.stopMoveAc(acNode);
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .then(cc.jumpTo(dt, endPos, 500, 1))
            .call(() => {
                if (callFUnc) {
                    callFUnc();
                }
            })
            .start()
    }
    playJumpAcByHeight(acNode: cc.Node, endPos: cc.Vec2, callFUnc: Function | null = null, dt: number = 0.5, height:number) {
        this.stopMoveAc(acNode);
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .then(cc.jumpTo(dt, endPos, height, 1))
            .call(() => {
                if (callFUnc) {
                    callFUnc();
                }
            })
            .start()
    }
    //移动动作
    playMoveToAc(acNode: cc.Node, tarPos: cc.Vec2, speed: number = 10, func: any = null) {
        this.stopMoveAc(acNode);
        var _pos = acNode.getPosition();
        var _disPos = cc.v2(tarPos.x - _pos.x, tarPos.y - _pos.y);
        var _dt = _disPos.mag() / speed;
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .to(_dt, { position: cc.v3(tarPos.x, tarPos.y, 0) })
            .call(() => {
                if (func) {
                    func(acNode);
                }
            })
            .start()
    }
    //等待动作
    playWaitAc(acNode: cc.Node, time:number = 1, func: any = null){
        this.stopMoveAc(acNode);
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .then(cc.delayTime(time))
            .call(() => {
                if(func){
                    func();
                }
            })
            .start()
    }
    playMoveByTime(acNode: cc.Node, tarPos: cc.Vec2, time: number = 0.5, func: any = null) {
        this.stopMoveAc(acNode);
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .to(time, { position: cc.v3(tarPos.x, tarPos.y, 0) })
            .call(() => {
                if (func) {
                    func(acNode);
                }
            })
            .start()
    }
    stopMoveAc(acNode: cc.Node) {
        if (this.tweenTar[acNode.uuid]) {
            this.tweenTar[acNode.uuid].stop();
        }
    }
    //移动到节点
    moveToNode(tarNode: cc.Node, acNode: cc.Node | null = null, callFunc: any = null, speed: number = 10) {
        if (!tarNode) {
            if (callFunc) {
                callFunc();
            }
            return;
        }
        if (!tarNode.isValid) {
            if (callFunc) {
                callFunc();
            }
            return;
        }
        var _tarWorldPos = tarNode.parent.convertToWorldSpaceAR(tarNode.getPosition());//世界坐标
        var _tarSpacePos = acNode.parent.convertToNodeSpaceAR(_tarWorldPos);//本地坐标
        this.playMoveToAc(acNode, _tarSpacePos, speed, callFunc);
    }
    //移动到节点列表
    moveToNodeList(tarNodeList: cc.Node[], acNode: cc.Node | null = null, callFunc: any = null, speed: number = 10){
        let _indexList = [];
        for(let i in tarNodeList){
            _indexList.push(i);
        }
        let _runFunc = function(){
            let _index = _indexList.shift();
            if(_index){
                let _tarNode = tarNodeList[_index];
                this.moveToNode(_tarNode, acNode, _runFunc, speed);
            }else{
                if (callFunc) {
                    callFunc();
                }
            }
        }.bind(this);
        _runFunc();
    }
    //移动缩放
    playMoveAndScale(acNode: cc.Node, tarPos: cc.Vec2, speed: number = 10, callFunc: any = null){
        this.stopMoveAc(acNode);
        var _pos = acNode.getPosition();
        var _disPos = cc.v2(tarPos.x - _pos.x, tarPos.y - _pos.y);
        var _dt = _disPos.mag() / speed;
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .to(_dt, { position: cc.v3(tarPos.x, tarPos.y, 100), scale: 1 })
            .call(() => {
                if (callFunc) {
                    callFunc(acNode);
                }
            })
            .start()
    }
    //播放缩放
    playScaleAcX(acNode: cc.Node, starScale: number = 1, endScale: number = 1, time: number = 10, callFunc: any = null){
        this.stopMoveAc(acNode);
        acNode.scaleX = starScale;
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .to(time, { scaleX: endScale })
            .call(() => {
                // console.log("x轴缩放 ", acNode.scaleX);
                if (callFunc) {
                    callFunc(acNode);
                    // console.log("x轴缩放2 ", acNode.scaleX);
                }
            })
            .start()
    }
    playScaleAc(acNode: cc.Node, starScale: number = 1, endScale: number = 1, time: number = 10, callFunc: any = null){
        this.stopMoveAc(acNode);
        acNode.scale = starScale;
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .to(time, { scale: endScale })
            .call(() => {
                // console.log("x轴缩放 ", acNode.scale);
                if (callFunc) {
                    callFunc(acNode);
                    // console.log("x轴缩放2 ", acNode.scale);
                }
            })
            .start()
    }
    //跟随节点
    followToNode(tarNode: cc.Node, acNode: cc.Node | null = null) {
        var self = this;
        var timeTar = setInterval(function () {
            if (tarNode.isValid && acNode.isValid) {
                self.moveToNode(tarNode, acNode);
            } else {
                clearInterval(timeTar);
            }
        }, 50);
    }
    //移动渐隐
    playMoveAndAwayReduceAc(acNode: cc.Node, tarPos: cc.Vec2, speed: number = 10, callFunc: any = null) {
        this.stopMoveAc(acNode);
        var _pos = acNode.getPosition();
        var _disPos = cc.v2(tarPos.x - _pos.x, tarPos.y - _pos.y);
        var _dt = _disPos.mag() / speed;
        this.tweenTar[acNode.uuid] = cc.tween(acNode)
            .to(_dt, { position: cc.v3(tarPos.x, tarPos.y, 100), opacity: 0 })
            .call(() => {
                if (callFunc) {
                    callFunc(acNode);
                }
            })
            .start()
    }
    //渐隐动作
    playAwayReduceAc(acNode: cc.Node, dt: number = 0.1, callFunc: any = null, tarOpacity:number = 0) {
        cc.tween(acNode)
            .to(dt, { opacity: tarOpacity })
            .call(() => {
                if (callFunc) {
                    callFunc(acNode);
                }
            })
            .start()
    }
    //渐显动作
    playAwayAddAc(acNode: cc.Node, dt: number = 0.1, callFunc: any = null, starOpacity:number = 0, tarOpacity:number = 255) {
        acNode.opacity = starOpacity;
        cc.tween(acNode)
            .to(dt, { opacity: tarOpacity })
            .call(() => {
                if (callFunc) {
                    callFunc(acNode);
                }
            })
            .start()
    }
    //播放动画
    playAc(acNode: cc.Node | null = null, aniName: string = "default", callFunc: any = null, loopPlay: boolean = true) {
        this.playSpineAc(acNode, aniName, callFunc, loopPlay);
        this.playAnimationAc(acNode, aniName, callFunc);
    }
    //播放spine动画
    playSpineAc(acNode: cc.Node | null = null, aniName: string = "default", callFunc: any = null, loopPlay: boolean = true, speed:number = 0): boolean {
        if (!acNode) {
            acNode = this.node;
            if (!acNode) {
                return false;
            }
        }
        var _Skeleton = acNode.getComponent(sp.Skeleton);
        if (_Skeleton) {
            // _Skeleton.clearTracks();
            _Skeleton.setEndListener(function () {
                if (callFunc) {
                    callFunc();
                }
            });
            if(speed){
                _Skeleton.timeScale = speed;
            }
            _Skeleton.loop = loopPlay;
            _Skeleton.animation = aniName;
            return true;
        }
        return false;
    }

    
    //获取当前动画名称
    getCurSpineAnimationName(acNode: cc.Node | null = null):string{
        if (!acNode) {
            acNode = this.node;
            if (!acNode) {
                return "";
            }
        }
        var _Skeleton = acNode.getComponent(sp.Skeleton);
        if (_Skeleton) {
            return _Skeleton.animation;
        }
    }
    //切换皮肤
    changeSkin(acNode: cc.Node, skinName:string) {
        let sk: sp.Skeleton = acNode.getComponent(sp.Skeleton);
        sk.setSkin(skinName);//换装
    }
    //换装
    /**
     * 用外部图片局部换装
     * @param sk   骨骼动画
     * @param slotName  需要替换的插槽名称
     * @param texture   外部图片
     * @param attachmentName   附件名
     * 
     */
    public changeSlot(sk: sp.Skeleton, slotName: string, texture: cc.Texture2D, attachmentName:string) {
        //获取插槽
        let slot = sk.findSlot(slotName);
        // //获取挂件
        let skeletonData = sk.skeletonData.getRuntimeData();
        let slotIndex = skeletonData.findSlotIndex(slotName);
        let skin = skeletonData.findSkin("default");
        var att = skin.getAttachment(slotIndex, attachmentName);
        //创建region
        let skeletonTexture = new sp["SkeletonTexture"]();
        skeletonTexture.setRealTexture(texture)
        let page = new sp.spine.TextureAtlasPage()
        page.name = texture.name
        page.uWrap = sp.spine.TextureWrap.ClampToEdge
        page.vWrap = sp.spine.TextureWrap.ClampToEdge
        page.texture = skeletonTexture
        page.texture.setWraps(page.uWrap, page.vWrap)
        page.width = texture.width
        page.height = texture.height

        let region = new sp.spine.TextureAtlasRegion()
        region.page = page
        region.width = texture.width
        region.height = texture.height
        region.originalWidth = texture.width
        region.originalHeight = texture.height

        region.rotate = false
        region.u = 0
        region.v = 0
        region.u2 = 1
        region.v2 = 1
        region.texture = skeletonTexture
        //替换region
        att.region = region
        att.setRegion(region);
        att.updateOffset();
        slot.attachment = att;
        //     // att.updateUVs();
    }
    clearSlot(sk: sp.Skeleton, slotName: string){
        //获取插槽
        let slot = sk.findSlot(slotName);
        var att = null;
    }
    //播放animation
    playAnimationAc(acNode: cc.Node | null = null, aniName: string = "default", callFunc: any = null): boolean {
        if (!acNode) {
            acNode = this.node;
            if (!acNode) {
                return false;
            }
        }
        var _anim = acNode.getComponent(cc.Animation);
        if (_anim) {
            _anim.targetOff(_anim);
            _anim.once("finished", function () {
                if (callFunc) {
                    callFunc();
                }
            });
            _anim.play(aniName);
            return true;
        }
        return false;
    }
    stopAction(acNode: cc.Node | null = null) {
        if (!acNode) {
            acNode = this.node;
            if (!acNode) {
                return false;
            }
        }
        cc.Tween.stopAllByTarget(acNode);
        var _anim = acNode.getComponent(cc.Animation);
        if (_anim) {
            _anim.stop();
        }
    }
    //通过index播放动画
    playAnimationByIndex(acNode: cc.Node | null = null, index: number = 0, callFunc: any = null) {
        if (!acNode) {
            acNode = this.node;
            if (!acNode) {
                return false;
            }
        }
        var _anim = acNode.getComponent(cc.Animation);
        if (_anim) {
            var _list = _anim.getClips();
            _anim.targetOff(_anim);
            _anim.once("finished", function () {
                if (callFunc) {
                    callFunc();
                }
            });
            _anim.play(_list[index].name);
            return true;
        }
    }
    //播放 progressBar 变化动作
    playProgressBarAc(acNode: cc.Node | null = null, tarProgress: number, dt: number = 100) {
        var _progress = acNode.getComponent(cc.ProgressBar);
        var _curProgress = _progress.progress;
        var _per = (tarProgress - _curProgress) / 10;
        var _count = 0;
        var _timer = setInterval(function () {
            _progress.progress += _per;
            _count++;
            if (_count >= 10) {
                clearInterval(_timer);
            }
        }, dt / 10);
    }
    playAddProgressBarAc(acNode: cc.Node | null = null, addProgress: number, dt: number = 100) {
        var _progress = acNode.getComponent(cc.ProgressBar);
        var _per = (addProgress) / 10;
        var _count = 0;
        var _timer = setInterval(function () {
            _progress.progress += _per;
            _count++;
            if (_count >= 10) {
                clearInterval(_timer);
            }
        }, dt / 10);
    }
    //播放音效
    playSoundsByName(clipName: string, loop: boolean = false, callFunc: any = null) {
        var _result = window["GameMain"].audioManager.playSoundsByName(clipName, loop, callFunc);
        if (!_result) {
            //播放失败，尝试动态加载资源
            var _url = window["GameMain"].audioManager.getAssetUrl(clipName);
            if (_url) {
                //找到资源路径，开始动态加载
                cc.game.emit("addLoadTask", _url, function (asset) {
                    if (asset) {
                        //加载成功，再次播放
                        window["GameMain"].audioManager.playSoundsByName(clipName, loop, callFunc);
                    }
                }.bind(this), 1);
            }
        }
    }
    /**
     * 
     * @param node 
     * @param isgray 是否置灰
     * @param subgray node子节点是否置灰（递归置灰）
     */

    setGray(node: cc.Node, isgray: boolean = true, subgray: boolean = false) {
        // console.log("====置灰节点名称====", node.name);
        let str = isgray ? cc.Material.BUILTIN_NAME.GRAY_SPRITE : cc.Material.BUILTIN_NAME.SPRITE;
        let material = cc.Material.getBuiltinMaterial(str + "");
        for (let i in node.children) {
            let target = node.children[i];
            let targetComp = target.getComponent(cc.Sprite) || target.getComponent(cc.Label);
            targetComp && targetComp.setMaterial(0, material);
            if (target.children.length > 0) {
                this.setGray(target, isgray, subgray);
            }
        }
    }
    setSpriteGray(node: cc.Node, isgray: boolean = true, subgray: boolean = false) {
        let str = isgray ? cc.Material.BUILTIN_NAME.GRAY_SPRITE : cc.Material.BUILTIN_NAME.SPRITE;
        let material = cc.Material.getBuiltinMaterial(str + "");
        let targetComp = node.getComponent(cc.Sprite) || node.getComponent(cc.Label);
        targetComp && targetComp.setMaterial(0, material);
        for (let i in node.children) {
            let target = node.children[i];
            let targetComp = target.getComponent(cc.Sprite);
            targetComp && targetComp.setMaterial(0, material);
            if (target.children.length > 0) {
                this.setSpriteGray(target, isgray, subgray);
            }
        }
    }
    //生成从minNum到maxNum的随机数
    randomNum(minNum: number, maxNum: number) {
        return Math.round(Math.random() * (maxNum - minNum) + minNum);
    }
    //把数据保存在本地缓存
    saveDate(key: string, date: String) {
        cc.sys.localStorage.setItem(key, date);
    }
    //获取本地缓存数据
    getDate(key: string) {
        var date = cc.sys.localStorage.getItem(key);
        return date;
    }

    formatDate(date: Date): string {
        const pad = (n: number) => n.toString().padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ` +
                `${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
    }

    //显示登录注册
    showLoginRegistUI(callback:Function|null){
        window["AssetsUtil"].showUiByBundleUrl("prefab/pre_loginRegister",cc.Prefab,"secondRes",(node)=>{
            
            if(callback) callback(node);
        });

    }

    //数字转金额
    num2Coin(num){
        return window["Util"].numToRmb(num);
    }

    coin2Num(num,fixNum=0){
        if(fixNum > 0){
            return (Number(num)*window['net_ctr'].huilv).toFixed(fixNum);
        }
        return (Number(num)*window['net_ctr'].huilv);
    }

    //显示floattip
    showFloatTip(tip){
        window["public_ctr"].showFloatTip(tip);
    }

    //
    getPlayerInfo(key:string|null=null){
        
        if(key){
            if(!window["gameData_ctr"].getPlayerInfo()) return ""
            return window["gameData_ctr"].getPlayerInfo()[key];
        }
        if(!window["gameData_ctr"].getPlayerInfo()) return null;
        return window["gameData_ctr"].getPlayerInfo()
    }

    showUIByBundleUrl(pfabUrl,callback=null){
        window["AssetsUtil"].showUiByBundleUrl(pfabUrl,cc.Prefab,"secondRes",(showNode)=>{
                if(callback) callback(showNode);
            });
    }
    hideUIByBundleUrl(pfabUrl){
        window["AssetsUtil"].hideUiByBundleUrl(pfabUrl);
    }

    askMsg(type,obj){
        window["net_ctr"].askMsg(type, obj);
    }

    loadBundleAssert(url,assetType,bundleName,callback){
        window['AssetsUtil'].loadBundleAssert(url,assetType,bundleName,callback)
    }

    vipInfo = null;
    getVipInfo(callback){
        if(this.vipInfo) return this.vipInfo;
        window["net_ctr"].loadJson("VipConf", function(json:any){
            // console.log("vip配置"+json2)
            this.vipinfo = json;            
            if(callback) callback(json);
        }.bind(this));
        return false;
        
    }

    getNationRateCoin(num,fixNum=null){
        if(!fixNum) return num/window['net_ctr'].huilv;

        return (num/window['net_ctr'].huilv).toFixed(fixNum);
        
    }

    formatTimestamp(timestamp: number): string {
        const date = new Date(timestamp);

        const pad = (n: number) => n.toString().padStart(2, "0");

        const day = pad(date.getDate());
        const month = pad(date.getMonth() + 1); // 月份从 0 开始
        const year = date.getFullYear();

        const hours = pad(date.getHours());
        const minutes = pad(date.getMinutes());
        const seconds = pad(date.getSeconds());

        return `${day}/${month}/${year} ${hours}:${minutes}:${seconds}`;
    }

}
