import GlobalCsvData from "../../../Data/GlobalCsvDatafish";
import GlobalUserData from "../../../Data/GlobalUserData";
import { FLightLine, IBullet, ShootInfo } from "../../Define/GameInterface";
import { GameScene } from "../../GameScene";
import BulletManager from "./BulletManager";

const { ccclass, property } = cc._decorator;

@ccclass()
export default class BaseBullet extends cc.Component implements IBullet {
    //子弹价值
    private bulletPrize: number = 0
    //子弹等级
    private bulletLevel: number = 0;
    //子弹所属玩家
    private playerId: number = 0;
    //打中鱼的ID
    private hitFishId: number = 0;
    //子弹状态是否发射
    private isAlive: boolean = false;
    //飞行轨迹
    //y = kt+b
    public flightLine: FLightLine = null;
    //是否是机器人
    private isRobot: boolean = false;
    //子弹锁定鱼Id
    lockFishId: number = 0;
    //子弹ID
    private bulletId: number = 0;
    private shootPos: cc.Vec3 = null;

    onLoad() {

    }

    //每帧更新函数 外部调用
    public updateFrame(dt?: number): void {
        this.changeBulletPos(dt);
    }

    public shoot(shootInfo: ShootInfo,isWeapon: boolean) {

    }

    public onCollisionEnter(other: any) {

    }
    
    initFLightLine(shootInfo: ShootInfo, isWeapon: boolean,speed?:number) {
        let flight = <FLightLine>{
            k: 0,
            b: 0,
            x: 0,
            y: 0,
            direction: 0,
            degree: 0,
            speed: 0,
            x_add: 0,
            y_add: 0
        };
        let player = GameScene.getInstance().getPlayerByUid(shootInfo.userId)
        if (isWeapon) {
            flight.speed = window["config_ctr"].getBatteryConfById(player.getBatteryId()).bulletSpeed/(60/2)
        }else{
            flight.speed = speed ? speed : window["config_ctr"].getBatteryConfById(player.getBatteryId()).bulletViolent/(60/2)
        }
        this.flightLine = flight;
    }

    //每一帧改变子弹的位置
    changeBulletPos(dt?: number): void {
        if(!this.flightLine){
            return;
        }
        this.flightLine.x += this.flightLine.x_add;
        this.flightLine.y += this.flightLine.y_add;
        this.changeFightLine(this.flightLine.x, this.flightLine.y, dt);
        this.node.position = cc.v3(this.flightLine.x, this.flightLine.y);
    }

    //检查是否改变飞行轨迹参数
    changeFightLine(x: number, y: number, dt?: number): void {
        let screenWidth = cc.view.getDesignResolutionSize().height * cc.view.getVisibleSize().width / cc.view.getVisibleSize().height
        let deviationWidth = (cc.view.getDesignResolutionSize().width - screenWidth) / 2
        if (x <= deviationWidth) {
            this.flightLine.x = deviationWidth;
            this.flightLine.k = -this.flightLine.k;
            this.flightLine.direction = 1;
            this.flightLine.degree = Math.atan(this.flightLine.k);
            this.changeBulletDegree(dt);
        } else if (x >= cc.view.getDesignResolutionSize().width - deviationWidth) {
            this.flightLine.x = cc.view.getDesignResolutionSize().width - deviationWidth;
            this.flightLine.k = -this.flightLine.k;
            this.flightLine.direction = 0;
            this.flightLine.degree = Math.atan(this.flightLine.k);
            this.changeBulletDegree(dt);
        } else if (y <= 0) {
            if (this.flightLine.direction < 2) {
                this.flightLine.y = 0;
                this.flightLine.k = -this.flightLine.k;
                this.flightLine.degree = Math.atan(this.flightLine.k);
            } else {
                this.flightLine.y = 0;
                this.flightLine.direction = 2;
            }
            this.changeBulletDegree(dt);
        } else if (y >= cc.view.getDesignResolutionSize().height) {
            if (this.flightLine.direction < 2) {
                this.flightLine.y = cc.view.getDesignResolutionSize().height;
                this.flightLine.k = -this.flightLine.k;
                this.flightLine.degree = Math.atan(this.flightLine.k);
            } else {
                this.flightLine.y = cc.view.getDesignResolutionSize().height;
                this.flightLine.direction = 3;
            }
            this.changeBulletDegree(dt);
        }
    }

    //设置子弹角度
    changeBulletDegree(dt?: number): void {
        if (this.flightLine.direction == 1) {
            this.node.angle = -(90 - this.flightLine.degree * 180 / Math.PI);
        } else if (this.flightLine.direction == 0) {
            this.node.angle = -(-90 - this.flightLine.degree * 180 / Math.PI);
        } else if (this.flightLine.direction == 2) {
            this.node.angle = 0;
        } else if (this.flightLine.direction == 3) {
            this.node.angle = -180;
        }
        this.setXAndYAdd(dt);
    }

    //设置X轴和Y轴分量
    setXAndYAdd(dt?: number) {
        this.flightLine.x_add = this.flightLine.speed * Math.cos(this.flightLine.degree);
        let dtValue = dt == undefined ? 1 : 60 * dt;
        if (this.flightLine.direction == 1) {
            this.flightLine.x_add = this.flightLine.speed * Math.cos(this.flightLine.degree) * dtValue;
            this.flightLine.y_add = this.flightLine.speed * Math.sin(this.flightLine.degree) * dtValue;
        } else if (this.flightLine.direction == 0) {
            this.flightLine.x_add = -this.flightLine.speed * Math.cos(this.flightLine.degree) * dtValue;
            this.flightLine.y_add = -this.flightLine.speed * Math.sin(this.flightLine.degree) * dtValue;
        } else if (this.flightLine.direction == 2) {
            this.flightLine.x_add = 0;
            this.flightLine.y_add = this.flightLine.speed * dtValue;
        } else {
            this.flightLine.x_add = 0;
            this.flightLine.y_add = -this.flightLine.speed * dtValue;
        }
    }

    //设置子弹的生存状态
    setBulletIsLive(isTrue: boolean): void {
        this.isAlive = isTrue;
        !isTrue && BulletManager.getInstance().removeBullet(this.node)
    }

    //获取子弹的生存状态
    getBulletIsLive(): boolean {
        return this.isAlive;
    }

    //设置子弹的价值
    setBulletPrice(price: number): void {
        this.bulletPrize = price;
    }
    getBulletPrice(): number {
        return this.bulletPrize;
    }

    //获取子弹所属玩家ID
    getPlayerId(): number {
        return this.playerId;
    }

    setPlayId(playId: number) {
        this.playerId = playId;
        if(this.playerId == window["net_ctr"].getPlayId()){
            this.node.opacity = 255;
        }else{
            this.node.opacity = 100;
        }
    }

    //设置子弹的等级
    setBulletLevel(level: number): void {
        this.bulletLevel = level;
    }
    getBulletLevel(): number {
        return this.bulletLevel;
    }

    getIsRobot(): boolean {
        return this.isRobot;
    }

    setIsRobot(isRobot: boolean) {
        this.isRobot = isRobot;
    }

    setFLightLine(flight: FLightLine) {
        this.flightLine = flight;
    }

    getFLightLine(): FLightLine {
        return this.flightLine;
    }

    setShootPos(pos: any) {
        this.shootPos = pos;
    }

    getShootPos(): cc.Vec3 {
        return this.shootPos;
    }

    setBulletId(id: number): void {
        this.bulletId = id;
    }
    getBulletId(): number {
        return this.bulletId;
    }

    setLockFishId(fishId: number) {
        this.lockFishId = fishId;
    }

    getLockFishId(): number {
        return this.lockFishId;
    }
    /** 设置移动速度 */
    setFlightLineSpeed(speed:number) {
        this.flightLine.speed *= speed
        this.flightLine.x_add *= speed;
        this.flightLine.y_add *= speed;
    }

    onDestroy(): void {
        this.node.stopAllActions();
    }
}

