
/**
 * 资源加载界面
 */
const { ccclass, property, menu } = cc._decorator;
var dbtype = cc.Enum({
    native_asset: 0,
    animation_clip: 1,
    audio_clip: 2,
    bitmap_font: 3,
    typescript: 4,
    javascript: 5,
    json: 6,
    particle: 7,
    prefab: 8,
    scene: 9,
    texture_packer: 10,
    sprite_frame: 11,
    texture: 12,
    ttf_font: 13,
    text: 14,
    label_atlas: 15,
    buffer: 16,
    mesh: 17,
    fbx: 18,
    skeleton_animation_clip: 19,
    skeleton: 20,
    material: 21,
    effect: 22,
    physics_material: 23,
    script: 24,
    font: 25,
    spine: 26,
    tiled_map: 27,
    dragonbones: 28,
    dragonbones_atlas: 29
});
var controlType = cc.Enum({
    forever: 0,  //《永恒类型》，    资源永久保存，不做控制 。                   初始场景加载资源
    control: 1,  //《控制类型》，    资源保存受控制，会把不常用的资源删除。       初始场景不加载资源
    free: 2,    //《自由类型》，   资源不做保存，用完即删除。下次用再加载。      初始场景不加载资源
});
var loadType = cc.Enum({
    CONFIG: 0,//配置表
    DIR: 1//问价夹
});
@ccclass('TaskInfo')
export class TaskInfo {
    @property({
        displayName: "资源类型",
        tooltip: "资源类型",
        type: dbtype
    })
    public assetType = dbtype.native_asset;
    @property({
        displayName: "资源路径",
        tooltip: "资源路径",
    })
    public assetUrl = "";
    @property({
        displayName: "资源控制类型",
        tooltip: "资源控制类型",
    })
    public controlType = 0;
}
@ccclass('DireInfo')
export class DireInfo {
    @property({
        displayName: "文件夹资源类型",
        tooltip: " forever:永恒类型,资源永久保存，初始场景加载资源。\n control:控制类型,资源受控制，初始场景不加载资源。\n free:自由类型，资源不保存，初始场景不加载资源。",
        type: controlType
    })
    public controlType = controlType.control;
    @property({
        displayName: "资源路径",
        tooltip: "资源路径",
    })
    public assetUrl = "";
}
@ccclass
@menu("UI扩展组件/资源加载/资源加载组件")
export default class LoadViewCtr extends cc.Component {

    @property({
        displayName: "运行时自动加载",
        tooltip: "是否在游戏运行时自动加载资源",

    })
    public autoLoad = true;

    @property({
        displayName: "加载指令",
        tooltip: "接收到该指令时，开始加载资源。",
        visible() {
            return !this.autoLoad;
        }
    })
    public loadKey = "starLoad";
    @property({
        displayName: "加载方式",
        tooltip: "CONFIG：配置表加载。\nDIR：文件夹加载。",
        type: loadType
    })
    public loadType = loadType.CONFIG;

    @property({
        displayName: "完成指令",
        tooltip: "资源加载完成时，向外发送该事件。",
        visible: true,
    })
    public finishKey = "finishLoad";

    @property({
        displayName: "是否显示加载进度条",
        tooltip: "是否显示加载进度条",
    })
    public showBar = true;

    @property({
        displayName: "进度条节点",
        tooltip: "进度条节点",
        type: cc.Node,
        visible() {
            return this.showBar;
        }
    })
    public loadBar: cc.Node | null = null;

    @property({
        displayName: "批量赋值信息",
        tooltip: "请配合【批量获取资源路径插件】使用。入口在编辑器上方菜单栏的【扩展】-【批量获取资源路径】,快捷键F1",
        visible: true,
    })
    public taskMsg = "";

    @property({
        displayName: "加载任务列表",
        tooltip: "加载任务列表。",
        visible() {
            return this.loadType == loadType.CONFIG;
        },
        type: [TaskInfo],
    })
    public taskList: TaskInfo[] = [];
    @property({
        displayName: "资源文件夹列表",
        tooltip: "资源文件夹列表",
        visible() {
            return this.loadType == loadType.DIR;
        },
        type: [DireInfo],
    })
    public dirList: DireInfo[] = [];

    //是否已开始加载资源任务，防止重复操作
    private starTaskFlag: boolean = false;
    _typeList = [
        cc.Asset,
        cc.AnimationClip,
        cc.AudioClip,
        cc.BitmapFont,
        cc.TypeScript,
        // cc.JavaScript,5
        "",
        cc.JsonAsset,
        cc.ParticleAsset,
        cc.Prefab,
        cc.SceneAsset,
        cc.SpriteAtlas,
        cc.SpriteFrame,
        cc.Texture2D,
        cc.TTFFont,
        cc.TextAsset,
        cc.LabelAtlas,
        cc.BufferAsset,
        cc.Mesh,
        // cc.Model,18
        "",
        cc.SkeletonAnimationClip,
        sp.Skeleton,
        cc.Material,
        cc.EffectAsset,
        cc.PhysicsMaterial,
        // cc.Script,24
        "",
        cc.Font,
        sp.SkeletonData,
        cc.TiledMapAsset,
        dragonBones.DragonBonesAsset,
        dragonBones.DragonBonesAtlasAsset,
    ]
    onLoad() {
        // if (typeof window.jsb === 'object') {
        //     const hotUpdateSearchPaths = localStorage.getItem('HotUpdateSearchPaths');
        //     if (hotUpdateSearchPaths) {
        //         const paths: string[] = JSON.parse(hotUpdateSearchPaths);
        //         jsb.fileUtils.setSearchPaths(paths);
        
        //         const fileList: string[] = [];
        //         const storagePath: string = paths[0] || '';
        //         const tempPath: string = storagePath + '_temp/';
        //         const baseOffset: number = tempPath.length;
        
        //         if (jsb.fileUtils.isDirectoryExist(tempPath) && !jsb.fileUtils.isFileExist(tempPath + 'project.manifest.temp')) {
        //             jsb.fileUtils.listFilesRecursively(tempPath, fileList);
        //             fileList.forEach(srcPath => {
        //                 const relativePath: string = srcPath.substr(baseOffset);
        //                 const dstPath: string = storagePath + relativePath;
        
        //                 if (srcPath[srcPath.length - 1] === '/') {
        //                     jsb.fileUtils.createDirectory(dstPath);
        //                 } else {
        //                     if (jsb.fileUtils.isFileExist(dstPath)) {
        //                         jsb.fileUtils.removeFile(dstPath);
        //                     }
        //                     // 读取原文件内容
        //                     const fileData = jsb.fileUtils.getStringFromFile(srcPath);
        //                     // 将内容写入新文件
        //                     jsb.fileUtils.writeStringToFile(fileData, dstPath);
        //                     // 删除原文件
        //                     jsb.fileUtils.removeFile(srcPath);
        //                 }
        //             });
        //             jsb.fileUtils.removeDirectory(tempPath);
        //         }
        //     }
        // }



        //进度条显示
        if (this.showBar) {
            if (this.loadBar) {
                this.loadBar.active = true;
            }
        } else {
            if (this.loadBar) {
                this.loadBar.active = false;
            }
        }

        // this.loadBar.active = false;
        if(window["net_ctr"].IS_H5){
            
            this.loadBar.active = true
            this.loadBar.getChildByName("msg").active = true
            // return
        }

        // if(window["net_ctr"].IS_H5){
            
        //     cc.game.emit("finishLoad");
        //     return
        // }
        
        //开场自动加载资源
        if (this.autoLoad) {
            console.log("热更新 ， 自动加载资源");
            this.loadAsset();
        }
        console.log("热更新 ， onLoad");
    }
    onEnable() {
        console.log("热更新 ， onEnable");
        if (!this.autoLoad) {
            cc.game.on(this.loadKey, this.loadAsset, this);
            console.log("热更新 ，注册开始加载资源实践");
        }
    }
    onDisable() {
        console.log("热更新 ， onDisable");
        if (!this.autoLoad) {
            cc.game.off(this.loadKey, this.loadAsset, this);
            console.log("热更新 ，注销开始加载资源实践");
        }
    }
    //设置进度信息
    setBarPro(count: number, all: number) {
        if (this.loadBar) {
            var _per = count / all;
            this.loadBar.getComponent(cc.ProgressBar).progress = _per;
            // this.loadBar.getComponent(cc.ProgressBar).progress = 0;
            var _msg = this.loadBar.getChildByName("msg");
            if (_msg) {
                _msg.getComponent(cc.Label).string = (100 * _per).toFixed(2) + "%";
            }
        }
    }
    addTaskInfo(num: number) {
        var starIndex = this.taskList.length;
        for (let i = 0; i < num; i++) {
            this.taskList[starIndex] = new TaskInfo();
            starIndex++;
        }
    }
    getAssertType(type: number = 0): any {
        // 5 18 24 对应的三种类型不存在了
        return this._typeList[type];
    }
    getIndexByType(type: any): number {
        return this._typeList.indexOf(type);
    }
    //加载资源
    loadAsset() {
        console.log("热更新 ， 开始加载资源");
        switch (this.loadType) {
            case loadType.CONFIG:
                this.loadAssetByConfig();
                break;
            case loadType.DIR:
                this.loadAssetByDir();
                break;
        }
    }
    //配置表得方式加载资源
    loadAssetByConfig() {
        if (!this.starTaskFlag) {
            this.starTaskFlag = true;
            let _maxTask = this.taskList.length;
            let _count = 0;
            var self = this;
            for (let i in this.taskList) {
                let _taskInfo = this.taskList[i];
                let _type = this.getAssertType(_taskInfo.assetType);
                if (_type != "") {
                    if (_taskInfo.controlType) {
                        //控制类型或者自由类型
                        _count++;
                        self.saveAsset(_taskInfo.assetUrl, 0, _taskInfo.assetType);
                        self.setBarPro(_count, _maxTask);
                        if (_count == _maxTask) {
                            console.log("加载完成1");
                            cc.game.emit(self.finishKey);
                        }
                    } else {
                        //永恒类型
                        cc.resources.load(_taskInfo.assetUrl, _type, function (err, assert) {
                            _count++;
                            if (assert) {
                                self.saveAsset(_taskInfo.assetUrl, assert, _taskInfo.assetType);
                                self.setBarPro(_count, _maxTask);
                            }
                            if (_count == _maxTask) {
                                console.log("加载完成2");
                                cc.game.emit(self.finishKey);
                            }
                        });
                    }
                } else {
                    if (_taskInfo.controlType) {
                        //控制类型或者自由类型
                        _count++;
                        self.saveAsset(_taskInfo.assetUrl, 0, _taskInfo.assetType);
                        self.setBarPro(_count, _maxTask);
                        if (_count == _maxTask) {
                            console.log("加载完成3");
                            cc.game.emit(self.finishKey);
                        }
                    } else {
                        //永恒类型
                        cc.resources.load(_taskInfo.assetUrl, function (err, assert) {
                            _count++;
                            if (assert) {
                                self.saveAsset(_taskInfo.assetUrl, assert, _taskInfo.assetType);
                                self.setBarPro(_count, _maxTask);
                            }
                            if (_count == _maxTask) {
                                console.log("加载完成4");
                                cc.game.emit(self.finishKey);
                            }
                        });
                    }
                }



            }

        }
    }
    //
    //文件夹得方式加载资源
    loadAssetByDir() {
        //根据文件夹自动填充配置表
        var _typeList = [
            cc.AnimationClip,
            cc.AudioClip,
            cc.JsonAsset,
            cc.ParticleAsset,
            cc.Prefab,
            cc.SpriteAtlas,
            cc.SpriteFrame,
        ]
        var _curTime = new Date().getTime();
        for (let i in this.dirList) {
            let _config = this.dirList[i];
            let _path = _config.assetUrl;
            console.log("文件夹信息 ", _path);
            for (let j = 0; j < _typeList.length; j++) {
                let _type = _typeList[j];
                var _info = cc.resources.getDirWithPath(_path, _type);
                for (let k in _info) {
                    this.taskList.push({
                        assetType: this.getIndexByType(_type),  //资源类型（json/图片/预制体/音频.....）
                        assetUrl: _info[k].path,                //资源路径
                        controlType: _config.controlType,       //资源控制类型
                    });
                    // console.log("资源路径 ", _info[k].path);
                }
            }
        }
        var _endTime = new Date().getTime();
        console.log("查找耗时 ", _endTime - _curTime);
        this.loadAssetByConfig();
    }
    //资源保存接口，现在资源统一保存在 AssetsManager ,需要改变存储逻辑，重写此函数即可。
    saveAsset(url: string, asset: any, assetType: number = dbtype.prefab) {
        if (window["GameMain"]) {
            switch (assetType) {
                case dbtype.json://json资源存进 DataManager 里
                    // window["GameMain"].dataManager.addAsset(url, asset);
                    window["Config_Ctr"]?(window["Config_Ctr"].JsonDat[url] = asset):(console.log("Config_Ctr丢失"));
                    break;
                case dbtype.audio_clip://音频资源存进 AudioManager 里
                    // window["GameMain"].audioManager.addAsset(url, asset);
                    break;
                default://其他资源存进 AssetsManager 里
                    // window["GameMain"].assetsManager.addAsset(url, asset);
                    asset.addRef();
                    break;
            }
        }

    }
    // update (dt) {}
}
