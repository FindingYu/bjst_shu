import GlobalCsvData, { IFishRouteConf } from "../../Data/GlobalCsvDatafish";
import { IFishInfo, IFishPath, IFishPathObject, IFishPointPath } from "../Define/GameInterface";

const { ccclass, property } = cc._decorator;

@ccclass('FishPathManager')
export default class FishPathManager {

    //单例为了 获取缓存的服务器数据
    private static _instance: FishPathManager = null!;
    public static getInstance(): FishPathManager {
        if (this._instance == null) {
            this._instance = new FishPathManager();
        }
        return this._instance;
    }

    //鱼的路径
    public fishPathArray: IFishPath[] = [];

    private fishPointArray: { [index: number]: any } = {};

    //是否加载成功
    public isLoaded = false;

    //加载鱼路径的配置表
    public loadCsvPathConfig(context: any, func: Function) {
        let fishRouteConf =  window["config_ctr"].getJsonMsg("FishLineRouteConf");
        fishRouteConf.forEach((value:IFishRouteConf, key:number) => {
            let fishPath: IFishPath = <IFishPath>{};
            let pathArray: IFishPathObject[] = [];
            fishPath.pathId = value.id;
            let fishPathObj: IFishPathObject;
            let routeArrays = value.routeArray.split("|");
            for (let index = 0; index < routeArrays.length; index++) {  //最后点
                let elements = routeArrays[index].split(";");

                fishPathObj = <IFishPathObject>{};
                fishPathObj.animation_name = elements[9]; //动画名称
                fishPathObj.animtion_speed = Number(elements[8]); //动画速度
                fishPathObj.type = Number(elements[7]); //曲线类型
                fishPathObj.time = Number(elements[6]) //曲线时间

                let posArr: cc.Vec3[] = [];
                if (fishPathObj.type == 3) { //点
                    posArr.push(new cc.Vec3(Number(elements[0]), Number(elements[1])));

                    fishPathObj.speed = 0; //点速度0
                    fishPathObj.pointArray = posArr;
                    pathArray.push(fishPathObj);

                }else{  //1直线 2曲线
                    for (let i = 0; i < 6;) { //前面6个点都是坐标
                        posArr.push(new cc.Vec3(Number(elements[i]), Number(elements[i + 1])));
                        i += 2
                    }

                    //下一段前两个点需要加进来
                    let _elements = routeArrays[index + 1].split(";");
                    posArr.push(new cc.Vec3(Number(_elements[0]), Number(_elements[1])));

                    //计算长度 求速度
                    fishPathObj.speed = Number(elements[10]) //曲线速度
                    fishPathObj.pointArray = posArr;
                    pathArray.push(fishPathObj);

                    if (index == routeArrays.length - 2) { //直线 曲线 最后一段不解析
                        break
                    }
                }
            }
            fishPath.pathArray = pathArray;
            this.fishPathArray.push(fishPath);
        })

        this.isLoaded = true
        // console.log(`fishPathConfig already complete!`,this.fishPathArray.length);
        if (context && func) {
            func.call(context);
        }
    }

    //解析召唤鱼
    parseCustomPath(fishInfo: IFishInfo) {
        // console.log("parseCustomPath===>",fishInfo.type,fishInfo.route)
        let routL = fishInfo.route.split("|");
        if(routL.length > 2){ 
            // console.log("普通鱼线===>",fishInfo.pathId)
            return this.getPathInfoById(fishInfo.pathId);
        }

        let spitPaths: string[] = fishInfo.route.split(';');
        let fishPath: IFishPath = <IFishPath>{};
        let pathArray: IFishPathObject[] = [];
        fishPath.pathId = fishInfo.pathId;
        let fishPathObj: IFishPathObject = <IFishPathObject>{};
        let posArr: cc.Vec3[] = [];
        posArr.push(cc.v3(Number(spitPaths[0]), Number(spitPaths[1])));
        posArr.push(cc.v3(Number(spitPaths[0]), Number(spitPaths[1])));
        posArr.push(cc.v3(Number(spitPaths[4]), Number(spitPaths[5])));
        posArr.push(cc.v3(Number(spitPaths[4]), Number(spitPaths[5])));
        let distance = this.getDistance(cc.v2(posArr[0].x, posArr[0].y), cc.v2(posArr[posArr.length - 1].x, posArr[posArr.length - 1].y));
        let speed = distance / Number(spitPaths[6]) / (60*60/60);
        fishPathObj.speed = speed;
        fishPathObj.type = Number(spitPaths[7]);
        fishPathObj.animtion_speed = Number(spitPaths[8]);
        fishPathObj.animation_name = spitPaths[9];
        fishPathObj.pointArray = posArr;
        pathArray.push(fishPathObj);
        fishPath.pathArray = pathArray;
        return fishPath;
    }

    //解析击破鱼
    parseProBreakPath(fishInfo: IFishInfo,fishPos: cc.Vec3) {
        let fishPath: IFishPath = <IFishPath>{};
        let pathArray: IFishPathObject[] = [];
        fishPath.pathId = fishInfo.pathId;
        let fishPathObj: IFishPathObject = <IFishPathObject>{};
        let posArr: cc.Vec3[] = [];
        posArr.push(cc.v3(fishPos.x, fishPos.y));
        fishPathObj.speed = 1.0;
        fishPathObj.type = 3;
        fishPathObj.time = fishInfo.gameItem.totalTime
        fishPathObj.animtion_speed = 1.0;
        fishPathObj.animation_name = "";
        fishPathObj.pointArray = posArr;
        pathArray.push(fishPathObj);
        fishPath.pathArray = pathArray;
        return fishPath;
    }

    //计算每一条路径长度
    public countPerPathLength(pointArray: any[]):number {
        let self = this;
        let distance = 0;

        if (pointArray.length == 2) {
            distance = self.getDistance(pointArray[0], pointArray[1]);
        } else if (pointArray.length == 3) {
            let t = 0;
            //取样1000个点 求近似距离 间隔0.001
            while (t < 1) {
                let point0 = self.getTwoLevelBezier(pointArray, t);
                let point1 = self.getTwoLevelBezier(pointArray, t + 0.001);
                distance += self.getDistance(point0, point1);
                t = t + 0.001;
            }
        } else if (pointArray.length == 4) {
            let t = 0;
            //取样1000个点 求近似距离 间隔0.001
            while (t < 1) {
                let point0 = self.getThreeLevelBezier(pointArray, t);
                let point1 = self.getThreeLevelBezier(pointArray, t + 0.001);
                distance += self.getDistance(point0, point1);
                t = t + 0.001;
            }
        }
        return distance;
    };

    //根据参数t(0-1) 返回二阶贝塞尔曲线坐标
    public getTwoLevelBezier(posArray: cc.Vec2[], t: number) {
        let x = 0;
        let y = 0;

        x = (1 - t) * (1 - t) * posArray[0].x + 2 * t * (1 - t) * posArray[1].x + t * t * posArray[2].x;
        y = (1 - t) * (1 - t) * posArray[0].y + 2 * t * (1 - t) * posArray[1].y + t * t * posArray[2].y;

        return cc.v2(x, y);
    };

    //根据参数t(0-1) 返回三阶贝塞尔曲线坐标
    public getThreeLevelBezier(posArray: cc.Vec2[], t: number) {
        let x = 0;
        let y = 0;

        x = (1 - t) * (1 - t) * (1 - t) * posArray[0].x + 3 * t * (1 - t) * (1 - t) * posArray[1].x + 3 * t * t * (1 - t) * posArray[2].x + t * t * t * posArray[3].x;
        y = (1 - t) * (1 - t) * (1 - t) * posArray[0].y + 3 * t * (1 - t) * (1 - t) * posArray[1].y + 3 * t * t * (1 - t) * posArray[2].y + t * t * t * posArray[3].y;

        return cc.v2(x, y);
    };

    //给定两点间的距离
    public getDistance(point1: cc.Vec2, point2: cc.Vec2) {
        let x = point1.x - point2.x;
        let y = point1.y - point2.y;
        return Math.sqrt(x * x + y * y);
    };

    //返回直线的坐标
    public getLinePos(posArray: cc.Vec2[], t: number) {
        let k = (posArray[1].y - posArray[0].y) / (posArray[1].x - posArray[0].x);
        let b = posArray[0].y - k * posArray[0].x;

        let x = posArray[0].x + t * (posArray[1].x - posArray[0].x);
        let y = x * k + b;
        return cc.v2(x, y);
    };

    //返回角度
    public getAngel(point1: cc.Vec2, point2: cc.Vec2) {
        let k = (point2.y - point1.y) / (point2.x - point1.x);
        let angel = Math.atan(k) * 180 / Math.PI;

        return k > 0 ? (90 - angel) : (-90 - angel);
    };

    //获取路径配置是否加载成功
    public getIsLoaded() {
        return this.isLoaded;
    };

    //获得鱼的路径
    public getFishPathArray() {
        return this.fishPathArray;
    };

    //根据pathId获取路径
    public getPathInfoById(pathId: number) {
        for (let obj of this.fishPathArray) {
            if (pathId == obj.pathId) {
                return obj;
            }
        }
        return null;
    }

    public setPathPointToMap(key: number, value: any) {
        this.fishPointArray[key] = value;
    }

    public getPathPointInMap(key: number) {
        return this.fishPointArray[key];
    }

    public generatePathPoints(pathId: number, pointArray: IFishPathObject[], cache: boolean = true): IFishPointPath {
        if (pointArray.length <= 0) return;

        let newPointArray: any[] = pointArray;
        let parsePathIdx = 0
       
        /**全部路径点数组 */
        let fishPointPath: IFishPointPath = <IFishPointPath>{};
        let _pathAllPoints: cc.Vec3[] = [];
        let _animSpeedArray: any[] = [];

        if (newPointArray[parsePathIdx].type == 3) { //点 坐标一直不动
            let fpsCount = 60*60/60
            for (let i = 0; i < pointArray.length; i++) {
                for (let index = 0; index < Math.ceil(Number(newPointArray[i].time*fpsCount)); index++) {
                    _pathAllPoints.push(cc.v3(newPointArray[i].pointArray[0]));
                    _animSpeedArray.push({ name: newPointArray[i].animation_name, speed: newPointArray[i].animtion_speed })
                }
            }
        } else {
            let subPotinArray: cc.Vec2[] = newPointArray[parsePathIdx].pointArray;
            let pathStartPos: cc.Vec2 = cc.v2(subPotinArray[parsePathIdx].x, subPotinArray[parsePathIdx].y);
            let time: number = 0;

            while (true) {
                let position: cc.Vec2 = null;
                if (time < 1) {
                    while (time < 1) {
                        time += 0.0002;
                        if (subPotinArray.length == 4) {      //二阶贝塞尔
                            position = this.getThreeLevelBezier(subPotinArray, time);
                        } else if (subPotinArray.length == 3) {                                   //一阶贝塞尔
                            position = this.getTwoLevelBezier(subPotinArray, time);
                        } else {
                            // console.error(`============鱼线${pathId} 贝塞尔曲线点长度${subPotinArray.length} 有问题========`)
                        }
                        let dis = this.getDistance(cc.v2(position), pathStartPos);
                        if (dis >= newPointArray[parsePathIdx].speed) {
                            _pathAllPoints.push(cc.v3(position));
                            _animSpeedArray.push({ name: newPointArray[parsePathIdx].animation_name, speed: newPointArray[parsePathIdx].animtion_speed })
                            pathStartPos = cc.v2(position.x, position.y)
                        }
                    }
                } else {
                    parsePathIdx++;
                    if (parsePathIdx > newPointArray.length - 1) {
                        break;
                    }
                    time = 0;
                    subPotinArray = newPointArray[parsePathIdx].pointArray;
                }
            }
        }
       
        fishPointPath.pathAllPoints = _pathAllPoints
        fishPointPath.animSpeedArray = _animSpeedArray;
        if (cache) {
            this.setPathPointToMap(pathId, fishPointPath);
        }
        return fishPointPath;
    }
}
