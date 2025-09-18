
import GlobalCsvData, { EFishType, IFishSetting } from "../../../Data/GlobalCsvDatafish";
import PopupManager from "../../../Manager/PopupManager";
import GameData, { ILockSelelct } from "../../Core/Player/GameData";
import GameDefine from "../../Define/GameDefine";
import GameResManager from "../../Resource/GameResManager";
import SkillManager from "../../Skill/SkillManger";

const {ccclass, property} = cc._decorator;

@ccclass
export default class LockSelectUI extends cc.Component {
    /**上面的鱼类型选择按钮 */
    @property(cc.Node)
    fishTypeItem:cc.Node = null;
    /**鱼类型分类区域 */
    @property(cc.Node)
    fishTypeContentItem:cc.Node = null;
    /**鱼类型图片 */
    @property(cc.Node)
    fishtypeIconItem:cc.Node = null;
    /**全选按钮 */
    @property(cc.Node)
    allSelectBtn:cc.Node = null;
    /**取消全选按钮 */
    @property(cc.Node)
    unAllSelectBtn:cc.Node = null;
    /**子弹数量选择按钮 */
    @property(cc.Node)
    bulletNumBtn:cc.Node = null;
    /**中大奖时停止选择按钮 */
    @property(cc.Node)
    bigRewardBtn:cc.Node = null;
    /**增加子弹数 */
    @property(cc.Node)
    addBulletNum:cc.Node = null;
    /**减少子弹数 */
    @property(cc.Node)
    subBulletNum:cc.Node = null;
    /**增加中大奖倍数 */
    @property(cc.Node)
    addBigreward:cc.Node = null;
    /**减少中大奖倍数 */
    @property(cc.Node)
    subBigreward:cc.Node = null;
    /**子弹数 */
    @property(cc.Label)
    bulletNumL:cc.Label = null;
    /**大奖数 */
    @property(cc.Label)
    bigRewardL:cc.Label = null;
    /**锁定模式 */
    @property(cc.Node)
    lockModel:cc.Node = null;
    /**定向模式 */
    @property(cc.Node)
    autoModel:cc.Node = null;
    /**启动 */
    @property(cc.Node)
    defineBtn:cc.Node = null;
    /**取消 */
    @property(cc.Node)
    closebtn:cc.Node = null;
    /**遮罩 */
    @property(cc.Node)
    heidiMask:cc.Node = null;
    /**开启狂暴 */
    @property(cc.Node)
    openFrenzyBtn:cc.Node = null;
    /**玩法说明 */
    @property(cc.Node)
    wanfaBtn:cc.Node = null;
    /**鱼周边光 */
    @property(cc.SpriteFrame)
    lightFish:cc.SpriteFrame[] = [];

    lockSelectInfo:ILockSelelct = {
        fishType:[],
        fishLockId:[],
        isBulletNum:false,
        isBigReward:false,
        bulletNum:10,
        bigReward:10,
        modelType:1,
        isGet:false,
        isOpen:false,
        isFrenzy:false,
        shootbulletNum:0,
        bigRewardNum:0,
    }

    fishConf:any = null;
    /**是否显示旋风精灵 */
    isShowSpirit:boolean = false;
    /**鱼图片节点 */
    fishIconNodeL:Map<number,Map<number,{
        node:cc.Node,
        idx:number,
        type:number,
        fishId:number
    }>> = new Map<number,Map<number,{
        node:cc.Node,
        idx:number,
        type:number,
        fishId:number
    }>>();
    //--------------------------------------------
    bulletNumConf = [10,50,100,200,500,1000,5000];
    bigRewardConf = [10,50,100,200,500,1000,5000];
    //--------------------------------------------
    showFlag = false;
    onEnable(): void {
        this.showFlag = true;
        this.init();
    }
    onDisable(): void {
        this.showFlag = false;
    }
    init(){
        // Object.assign(this.lockSelectInfo,GameData.getLockSelectInfo());//浅拷贝
        console.log("测试 初始化鱼锁定界面");
        this.lockSelectInfo = JSON.parse(JSON.stringify(GameData.getLockSelectInfo()));
        this.lockSelectInfo.isOpen = false;
        this.fishConf = window["config_ctr"].getAnalysisFishSetting();///是否深拷贝
        let fishConfList = this.fishConf;
        fishConfList.sort((a,b)=>{
            if(b.fishType == a.fishType){
                return b.ratioMax - a.ratioMax;
            }
            return b.fishType - a.fishType;
        })
        for (let index = 0; index < fishConfList.length; index++) {
            const config = fishConfList[index];
            if(config.fishType == 99 || config.id == 100212){//100212 忍者龟
                continue;
            }else{
                let beginTime = new Date(config.showBegin);
                let endTime = new Date(config.showEnd);
                let newTime = new Date();
                if(newTime.getTime() < beginTime.getTime() || newTime > endTime){
                    continue;
                }
            }
            this.initFishType(config);
            this.initFishTypeContent(config);
        }
        this.initInfo();
        this.allSelectBtn.on("click",this.onClick,this);
        this.unAllSelectBtn.on("click",this.onClick,this);
        this.bulletNumBtn.on("click",this.onClick,this);
        this.bigRewardBtn.on("click",this.onClick,this);
        this.addBulletNum.on("click",this.onClick,this);
        this.addBigreward.on("click",this.onClick,this);
        this.lockModel.on("click",this.onClick,this);
        this.autoModel.on("click",this.onClick,this);
        // this.defineBtn.on("click",this.onClick,this);
        // this.closebtn.on("click",this.onClick,this);
        this.subBulletNum.on("click",this.onClick,this);
        this.subBigreward.on("click",this.onClick,this);
        this.openFrenzyBtn.on("click",this.onClick,this);
        this.wanfaBtn.on("click",this.onClick,this);
    }

    initInfo(){
        this.switchModel(this.lockSelectInfo.modelType);
        this.updateBulletNum();
        this.updateBigReward();
        this.updateSelectBulletNum();
        this.updateSelectBigReward();
        this.updateOpenFrenzy();
    }

    onClick(button:cc.Button){
        if(!PopupManager.getInstance().checkInterval()) return;

        switch (button.node) {
            case this.allSelectBtn:
                window["DD_LOG"].addWithMsg("dd_fish7","捕鱼锁定页面全选按钮")
                this.allSelect();
                break;
            case this.unAllSelectBtn:
                window["DD_LOG"].addWithMsg("dd_fish7","捕鱼锁定页面取消全选按钮")
                this.unAllSelect();
                break;
            case this.bulletNumBtn:
                window["DD_LOG"].addWithMsg("dd_fish8","捕鱼锁定页面攻击速度按钮")
                this.switchSelectBulletNum();
                break;
            case this.bigRewardBtn:
                window["DD_LOG"].addWithMsg("dd_fish9","捕鱼锁定页面攻击时间按钮")
                this.switchSelectBigReward();
                break;
            case this.addBulletNum:
                window["DD_LOG"].addWithMsg("dd_fish10","捕鱼锁定页面增加攻击速度按钮")
                this.switchBulletNum(true);
                break;
            case this.addBigreward:
                window["DD_LOG"].addWithMsg("dd_fish11","捕鱼锁定页面增加攻击时间按钮")
                this.switchBigRewardNum(true);
                break;
            case this.lockModel:
                window["DD_LOG"].addWithMsg("dd_fish16","捕鱼锁定页面锁定模式按钮")
                this.switchModel(1);
                break;
            case this.autoModel:
                window["DD_LOG"].addWithMsg("dd_fish15","捕鱼锁定页面定向模式按钮")
                this.switchModel(2);
                break;
            case this.defineBtn:
                window["DD_LOG"].addWithMsg("dd_fish14","捕鱼锁定页面确定按钮")
                this.deFineUI();
                // console.log("测试点 defineBtn 111 ");
                break;
            case this.closebtn:
                window["DD_LOG"].addWithMsg("dd_fish17","捕鱼锁定页面关闭按钮")
                this.closeUI();
                break;
            case this.subBulletNum:
                window["DD_LOG"].addWithMsg("dd_fish12","捕鱼锁定页面取消攻击速度按钮")
                this.switchBulletNum(false);
                break;
            case this.subBigreward:
                window["DD_LOG"].addWithMsg("dd_fish13","捕鱼锁定页面取消攻击时间按钮")
                this.switchBigRewardNum(false);
                break;
            case this.openFrenzyBtn:
                window["DD_LOG"].addWithMsg("dd_fish18","捕鱼锁定页面开启狂暴按钮")
                this.switchOpenFrenzy();
                break;
            case this.wanfaBtn:
                window["DD_LOG"].addWithMsg("dd_fish19","捕鱼锁定页面玩法按钮")
                this.wanfaBtn.parent.getChildByName("desc").active = !this.wanfaBtn.parent.getChildByName("desc").active;
                break;
            default:
                break;
        }
    }
    onClickBtn(event:any, data:any){
        switch(data){
            case "确定":
                window["DD_LOG"].addWithMsg("dd_fish14","捕鱼锁定页面确定按钮")
                // console.log("测试点 onClickBtn 确定 111 ");
                this.deFineUI();
                // console.log("测试点 onClickBtn 确定 222 ");
                
            break;
            case "取消":
                window["DD_LOG"].addWithMsg("dd_fish17","捕鱼锁定页面关闭按钮")
                // console.log("测试点 onClickBtn 取消 111 ");
                this.closeUI();
                // console.log("测试点 onClickBtn 取消 222 ");
            break;
        }
    }
    initFishType(config:IFishSetting){
        let type = this.getFishType(config);
        if(!this.fishTypeItem.parent.getChildByName(type + "")){
            let itemNode = cc.instantiate(this.fishTypeItem);
            itemNode.active = true;
            itemNode.name = type + "";
            this.fishTypeItem.parent.addChild(itemNode);
            let selectNode = itemNode.getChildByName("select");
            itemNode.getChildByName("name").getComponent(cc.Label).string = this.getNameByType(type) + "";
            selectNode.getChildByName("icon").active = this.lockSelectInfo.fishType.includes(type);
            itemNode.on("click",()=>{
                if(!PopupManager.getInstance().checkInterval()) return;

                if(this.lockSelectInfo.modelType == 2){
                    return;
                }

                let idx = this.lockSelectInfo.fishType.indexOf(type)
                if(idx >= 0){
                    selectNode.getChildByName("icon").active = false;
                    this.lockSelectInfo.fishType.splice(idx,1);
                    this.switchFishTypeItemSelect(type,false);
                }else{
                    selectNode.getChildByName("icon").active = true;
                    this.lockSelectInfo.fishType.push(type);
                    this.switchFishTypeItemSelect(type,true);
                }
            });
        }
    }

    initFishTypeContent(config:IFishSetting){
        var self = this;
        let type = this.getFishType(config);
        let fishTypeContentNode = this.fishTypeContentItem.parent.getChildByName(type + "");
        if(!fishTypeContentNode){
            fishTypeContentNode = cc.instantiate(this.fishTypeContentItem);
            fishTypeContentNode.active = true;
            this.fishTypeContentItem.parent.addChild(fishTypeContentNode);
            let str = Array.from(this.getNameByType(type));
            fishTypeContentNode.getChildByName("typeNode").getChildByName("name").getComponent(cc.Label).string = str.join("\n") + "";
            fishTypeContentNode.name = type + "";
        }
        let fishLayout = fishTypeContentNode.getChildByName("fishLayout");
        let isSpiritFish = GlobalCsvData.getInstance().isSpiritFish(config.id);
        if((isSpiritFish && (this.isShowSpirit || config.id != GameDefine.FISHID.CYCLONE_FISH)) || fishLayout.getChildByName(config.id + "")){
            return;
        }

        if(isSpiritFish){
            this.isShowSpirit = true;
        }
        let fishtypeIconNode:cc.Node = null;
        fishtypeIconNode = cc.instantiate(this.fishtypeIconItem);
        fishtypeIconNode.active = true;
        let lightNode = fishtypeIconNode.getChildByName("light");
        lightNode.getComponent(cc.Sprite).spriteFrame = this.lightFish[type - 1];
        if(!this.fishIconNodeL.get(type)){
            this.fishIconNodeL.set(type,new Map<number,{
                node:cc.Node,
                idx:number,
                type:number,
                fishId:number
            }>());
        }
        let iconInfo = {
            node:fishtypeIconNode,
            idx:-1,
            type:type,
            fishId:config.id
        };
        this.fishIconNodeL.get(type).set(config.id,iconInfo);
        fishLayout.addChild(fishtypeIconNode);
        fishtypeIconNode.name = config.id + "";
        GameResManager.getInstance().loadWheelFishNetRes(config.killImg).then((res)=>{
            if(self.showFlag){
                if(res){
                    let icon = fishtypeIconNode?.getChildByName("mask")?.getChildByName("icon");
                    if(icon){
                        icon.getComponent(cc.Sprite).spriteFrame = res;
                        if(type == 5 || type == 4){
                            icon.scale = 0.4
                        }
                    }
                    
                }else{
                    cc.log(iconInfo);
                }
            }
            
        },()=>{
        })
        let ratioStr = "";
        if(type != 3){
            if(config.ratioMax <= 0 || config.ratioMin == config.ratioMax){
                ratioStr = config.ratioMin + "x";
            }else{
                ratioStr = config.ratioMin + "x-" + config.ratioMax + "x" ;
            }
        }else{
            fishtypeIconNode.getChildByName("bsdi").active = false;
        }
        
        let idx = this.lockSelectInfo.fishLockId.indexOf(config.id);
        let selectNode = fishtypeIconNode.getChildByName("selectNode");
        if(idx >= 0){
            iconInfo.idx = idx + 1;
            selectNode.getChildByName("idx").getComponent(cc.Label).string = iconInfo.idx + "";
            selectNode.active = true;
            lightNode.active = false;
        }

        fishtypeIconNode.getChildByName("ratio").getComponent(cc.Label).string = ratioStr;
        fishtypeIconNode.on("click",()=>{
            if(!PopupManager.getInstance().checkInterval()) return;

            if(selectNode.active){

                var _config = this.getFishConfigById(config.id);
                var _type = this.getFishType(_config);
                this.switchIconItemSelect(this.fishIconNodeL.get(_type).get(config.id),false);
            }else{
                this.switchIconItemSelect(iconInfo,true);
            }
            this.checkAllSelectByType(type);
        });
    }
    getFishConfigById(id:number){
        for(let i in this.fishConf){
            let _msg = this.fishConf[i];
            if(_msg.id == id){
                return _msg;
            }
        }
    }
    getLightColor(type:number){
        if(type == 5){
            return cc.color(255,0,189);
        }else if(type == 4){
            return cc.color(205,122,255);
        }else if(type == 3){
            return cc.color(255,117,0);
        }else if(type == 2){
            return cc.color(5,181,255);
        }else{
            return cc.color(69,193,6);
        }
    }

    getNameByType(type:number){
        if(type == EFishType.ROOM_BOSS){
            return "BOSS Hũ"; // 特殊海王
        }else if(type == EFishType.REWARD_BOSS){
            return "BOSS Xu";
        }else if(type == EFishType.SKILL_FISH){
            return "Cá Kỹ Năng";
        }else if(type == EFishType.REWARD_FISH){
            return "Cá Hũ";
        }else{
            return "Cá Thường";
        }
    }

    /**选择单个鱼 */
    switchIconItemSelect(info:{node:cc.Node,idx:number,type:number,fishId:number},isSelect:boolean){
        if(!info){
            return;
        }
        let selectNode = info.node.getChildByName("selectNode");
        selectNode.active = isSelect;
        info.node.getChildByName("light").active = !isSelect;
        if(isSelect){
            this.lockSelectInfo.fishLockId.push(info.fishId);
            info.idx = this.lockSelectInfo.fishLockId.length;
            selectNode.getChildByName("idx").getComponent(cc.Label).string = info.idx + "";
        }else{
            let idx = this.lockSelectInfo.fishLockId.indexOf(info.fishId);
            if(idx >= 0){
                for (let index = 0; index < this.lockSelectInfo.fishLockId.length; index++) {
                    const element = this.lockSelectInfo.fishLockId[index];
                    if(index > idx){
                        let iconInfo1 = this.fishIconNodeL.get(this.getFishType(this.getFishConfigById(element))).get(element);
                        let selectNode1 = iconInfo1.node.getChildByName("selectNode");
                        selectNode1.getChildByName("idx").getComponent(cc.Label).string = index + "";
                        iconInfo1.idx = index;
                    }
                }
                this.lockSelectInfo.fishLockId.splice(idx,1);
            }
            
            info.idx = -1;
        }
    }
    /**选择单类型鱼 */
    switchFishTypeItemSelect(type:number,isSelect:boolean){
        this.fishIconNodeL.get(type).forEach((iconInfo,key)=>{
            if(isSelect){
                if(iconInfo.idx <= 0){
                    this.switchIconItemSelect(iconInfo,true);
                }
            }else{
                if(iconInfo.idx > 0){
                    this.switchIconItemSelect(iconInfo,false);
                }
            }
        })
    }
    /**判断此类型是否全选 */
    checkAllSelectByType(type:number){
        let isAll = true;
        this.fishIconNodeL.get(type).forEach((info)=>{
            if(info.idx <= 0){
                isAll = false;
            }
        })

        this.switchTypeAllSelect(type,isAll);
        return isAll;
    }
    /**传入类型和是否全选来显示上方类型按钮 */
    switchTypeAllSelect(type:number,isAll:boolean){
        let typeItem = this.fishTypeItem.parent.getChildByName(type + "");
        let typeIcon = typeItem?.getChildByName("select").getChildByName("icon");
        let idx = this.lockSelectInfo.fishType.indexOf(type);
        if(isAll){
            if(typeIcon){
                typeIcon.active = isAll;
            }
            if(idx < 0){
                this.lockSelectInfo.fishType.push(type);
            }
        }else{
            if(typeIcon){
                typeIcon.active = isAll;
            }
            if(idx >= 0){
                this.lockSelectInfo.fishType.splice(idx,1);
            }
        }
    }
    /**全选 */
    allSelect(){
        if(this.lockSelectInfo.fishType.length != this.fishIconNodeL.size){
            this.lockSelectInfo.fishType.length = 0;
            let fishType = Array.from(this.fishIconNodeL.keys());
            fishType.sort((a,b)=>{
                return b - a;
            })
            this.lockSelectInfo.fishLockId.length = 0;
            for (let index = 0; index < fishType.length; index++) {
                const element = fishType[index];
                let iconInfo = this.fishIconNodeL.get(element);
                iconInfo.forEach((info)=>{
                    this.switchIconItemSelect(info,true);
                })
                this.switchTypeAllSelect(element,true);
            }
        }
    }
    /**取消全选 */
    unAllSelect(){
        this.lockSelectInfo.fishType.length = 0;
        this.lockSelectInfo.fishLockId.length = 0;
        this.fishIconNodeL.forEach((iconInfo,type)=>{
            iconInfo.forEach((info)=>{
                this.switchIconItemSelect(info,false);
            })
            this.switchTypeAllSelect(type,false);
        })
    }

    getFishType(config:IFishSetting){
        let type = config.fishType;
        if(type == 5){
            type = 4;
        }
        if(type == 7 || type == 99 || type == 6){
            type = 5;
        }

        return type;
    }
    /**选择子弹数量 */
    switchSelectBulletNum(){
        this.lockSelectInfo.isBulletNum = !this.lockSelectInfo.isBulletNum;
        this.updateSelectBulletNum();
    }
    updateSelectBulletNum(){
        this.bulletNumBtn.getChildByName("icon").active = this.lockSelectInfo.isBulletNum;
    }
    /**加减子弹数 */
    switchBulletNum(isAdd:boolean){
        if(this.lockSelectInfo.isBulletNum){
            let idx = this.bulletNumConf.indexOf(this.lockSelectInfo.bulletNum ) + (isAdd ? 1 : -1);
            if(idx > this.bulletNumConf.length - 1){
                idx = this.bulletNumConf.length - 1;
            }
            if(idx < 0){
                idx = 0;
            }
            this.lockSelectInfo.bulletNum  = this.bulletNumConf[idx];
            this.updateBulletNum();
        }
    }
    updateBulletNum(){
        this.lockSelectInfo.shootbulletNum = this.lockSelectInfo.bulletNum;
        this.bulletNumL.getComponent(cc.Label).string = this.lockSelectInfo.bulletNum + "lần";
    }
    /**选择中大奖数量 */
    switchSelectBigReward(){
        this.lockSelectInfo.isBigReward = !this.lockSelectInfo.isBigReward;
        this.updateSelectBigReward();
    }
    updateSelectBigReward(){
        this.bigRewardBtn.getChildByName("icon").active = this.lockSelectInfo.isBigReward;
    }
    /**加减大奖数 */
    switchBigRewardNum(isAdd:boolean){
        if(this.lockSelectInfo.isBigReward){
            let idx = this.bigRewardConf.indexOf(this.lockSelectInfo.bigReward ) + (isAdd ? 1 : -1);
            if(idx > this.bigRewardConf.length - 1){
                idx = this.bigRewardConf.length - 1;
            }
            if(idx < 0){
                idx = 0;
            }
            this.lockSelectInfo.bigReward  = this.bigRewardConf[idx];
            this.updateBigReward();
        }
    }
    updateBigReward(){
        this.bigRewardL.getComponent(cc.Label).string = "x"+this.lockSelectInfo.bigReward;
    }
    /**更改模式 */
    switchModel(model:number){
        this.lockModel.getChildByName("select").active = false;
        this.autoModel.getChildByName("select").active = false;
        let node = this.lockModel;
        let node1 = this.autoModel;
        if(model == 2){
            node = this.autoModel;
            node1 = this.lockModel;
        }
        node.color = cc.color(17,75,153);
        node1.color = cc.color(186,208,250);
        this.lockSelectInfo.modelType = model;
        node.getChildByName("select").active = true;
        this.allSelectBtn.getChildByName("lock").active = this.unAllSelectBtn.getChildByName("lock").active = this.heidiMask.active = model == 2;
         
    }
    /**开启狂暴 */
    switchOpenFrenzy(){
        this.lockSelectInfo.isFrenzy = !this.lockSelectInfo.isFrenzy;
        this.updateOpenFrenzy();
    }
    updateOpenFrenzy(){
        this.openFrenzyBtn.getChildByName("icon").active = this.lockSelectInfo.isFrenzy;
    }

    deFineUI(){
        // console.log("测试点 启动选择器");
        this.lockSelectInfo.isOpen = true;
        GameData.setLockSelectInfo(this.lockSelectInfo)
        this.node.active = false;
        console.log("测试点 启动选择器 mmmmmmmm");
        cc.game.emit("finishLockSelect");
        SkillManager.getInstance().isLockFish = true;
    }

    closeUI(){
        // console.log("测试点 启动选择器 lllll000");
        // this.hide();
        this.node.active = false;
        // console.log("测试点 启动选择器 kkkk22");
    }
}
