/**
 * 适配位置 父节点锚点为（0,0）
 * @parentNode 父节点
 * @param node 适配的节点
 * @param pos 节点要设置的位置 可传
 * @returns 
 */
 export function setPosition(parentNode: cc.Node ,node: cc.Node, pos?: cc.Vec2) {
    let Pos = parentNode.convertToNodeSpaceAR(pos)
    node.setPosition(Pos)
}

/**
 * 获取ios刘海屏宽度
 */
 export function getBangsWidth():number {
    let bangsWidth = 0

    if (cc.sys.platform === cc.sys.WECHAT_GAME || (cc.sys.isBrowser && cc.sys.os != cc.sys.OS_WINDOWS )) {
        let screenProportion = cc.view.getVisibleSize().width/cc.view.getVisibleSize().height
        if(Math.floor(screenProportion) >= Math.floor(19/9))
        {
            bangsWidth = 54
        }
    } else if (cc.sys.platform === cc.sys.ANDROID || 
        cc.sys.platform === cc.sys.IPHONE || 
        cc.sys.platform === cc.sys.IPAD) {
        let screenProportion = cc.view.getVisibleSize().width/cc.view.getVisibleSize().height
        if(Math.floor(screenProportion) >= Math.floor(19/9))
        {
            bangsWidth = 54
        }
    }

    return bangsWidth
}

/**越过iphoneX底边白色条 */
export function getBangsHeigh():number {
    let bangsHeigh = 0

    if (cc.sys.platform === cc.sys.WECHAT_GAME) {
        let wxSystemInfo = wx.getSystemInfoSync()
        let isIOS = wxSystemInfo.system.indexOf('iOS') >= 0;
        if (isIOS) {
            let screenProportion = wxSystemInfo.screenWidth/wxSystemInfo.screenHeight
            if(Math.floor(screenProportion) >= Math.floor(19/9))
            {
                bangsHeigh = 20
            }
        }
    } else if (cc.sys.platform === cc.sys.IPHONE || 
        cc.sys.platform === cc.sys.IPAD) {
        let screenProportion = cc.view.getVisibleSize().width/cc.view.getVisibleSize().height
        if(Math.floor(screenProportion) >= Math.floor(19/9))
        {
            bangsHeigh = 20
        }
    }

    return bangsHeigh
}