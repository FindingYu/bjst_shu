const { ccclass, property } = cc._decorator;

@ccclass
export default class ComputePos{

    // @property({ type: cc.Graphics, tooltip: '瞄准线作图' })
    // graphic_line : cc.Graphics = null;

    // @property({ type: cc.Node, tooltip: '球' })
    // ball : cc.Node = null;

    startPos:cc.Vec2 = null;

    vertexPos1:cc.Vec2 = null; //四个顶点 左下
    vertexPos2:cc.Vec2 = null; //左上
    vertexPos3:cc.Vec2 = null; //右上
    vertexPos4:cc.Vec2 = null; //右下

    tatolTime = 0;

    tatolDistance = 0;

    dianNum = 0;

    speed = 26.6;

    num = 0;

    constructor(speed:number){
        this.speed = speed;
        this.init();
    }

    init() {
        this.initVertexPos();
        this.num = 0;
    }

    initVertexPos(){
        let width = (cc.view.getDesignResolutionSize().width - cc.view.getVisibleSize().width)/2;
        this.vertexPos1= new cc.Vec2(width,0); //四个顶点
        this.vertexPos2= new cc.Vec2(width,720);
        this.vertexPos3= new cc.Vec2(cc.view.getDesignResolutionSize().width - width,720);
        this.vertexPos4= new cc.Vec2(cc.view.getDesignResolutionSize().width - width,0);
    }

    onTouchStart(touch: cc.Vec2,angle:number) {
        this._cur_length = 0;
        // 计算射线
        this.tatolTime = 0
        this.tatolDistance = 0;
        this.dianNum = 0;
    }

    private _cur_length: number = 0;
    onTouchMove(touch: cc.Event.EventTouch) {
        
    }

    onTouchEnd(touch: cc.Event.EventTouch) {
        // this.graphic_line.clear();
    }

    /**
     * @description 计算射线
     * @param startLocation 起始位置 世界坐标系
     * @param vector_dir 单位方向向量
     */
    drawRayCast(startAngle:number, time:number = 16,startPos:cc.Vec2,call:Function){
        this.num += 1;
        if(this.num > 40){
            // console.log("计算次数过多")
            return;
        }
        let angle = Math.abs(startAngle);
        let outAngle = 0;
        let norX = 0;
        let norY = 0;
        if(startAngle > 0){
            let hypotenuse = 0;//斜边长度；
            let endPos:cc.Vec2 = null
            if(Math.abs(angle) == 90){
                endPos = new cc.Vec2(startPos.x,0);
                hypotenuse = 720;
                outAngle = -90;
                // this.drawAimLine(startPos,endPos);
            }else{
                let _vertexAngle = 0;//开始点与(1,0)的夹角
                let _angle = 0;//开始点在向量方向与垂直的角度
                let _radian = 0;//开始点在向量方向与垂直的弧度
                if(angle > 90){
                    _radian = (Math.abs(angle) - 90) * Math.PI/180;
                    _angle = Math.abs(angle) - 90;
                    _vertexAngle = this.radianToAngle((new cc.Vec2(startPos.x -this.vertexPos1.x,startPos.y - this.vertexPos1.y)).angle(new cc.Vec2(1,0)));
                }else{
                    _radian = (90 - Math.abs(angle)) * Math.PI/180;
                    _angle = 90 - Math.abs(angle);
                    _vertexAngle = 180 - Math.abs(this.radianToAngle((new cc.Vec2(startPos.x -this.vertexPos4.x,startPos.y - this.vertexPos4.y)).angle(new cc.Vec2(1,0))));//开始点与(1,0)的夹角
                }
                
                // if(angle < 0){
                let _startAngle = 90 - _angle;//开始点在向量方向与(1,0)的角度
                
                if(_startAngle > _vertexAngle){//大于，物体将与下边边框碰撞；
                    hypotenuse = startPos.y/Math.cos(_radian);//斜边长度；
                    norX = this.speed * Math.sin(_radian);
                    norY = this.speed * Math.cos(_radian);
                    if(String(hypotenuse/this.speed).indexOf(".")>-1){
                        hypotenuse = Math.ceil(hypotenuse/this.speed) * this.speed;
                    }
                    let time_d = Math.ceil(hypotenuse/this.speed);
                    
                    if(angle > 90){
                        endPos = startPos.subtract(new cc.Vec2(norX * time_d,norY * time_d));
                        outAngle = -(180 - _startAngle);
                    }else{
                        endPos = new cc.Vec2(startPos.x + norX * time_d,startPos .y - norY * time_d);
                        outAngle = -_startAngle;
                    }
                    
                }else if(_startAngle == _vertexAngle){
                    if(angle > 90){
                        endPos = this.vertexPos1;
                    }else{
                        endPos = this.vertexPos4;
                    }
                }else if(_startAngle < _vertexAngle){
                    if(angle > 90){
                        hypotenuse = startPos.x/Math.sin(_radian);//斜边长度；
                        norX = this.speed * Math.sin(_radian);
                        norY = this.speed * Math.cos(_radian);
                        if(String(hypotenuse/this.speed).indexOf(".")>-1){
                            hypotenuse = Math.ceil(hypotenuse/this.speed) * this.speed;
                        }
                        let time_d = Math.ceil(hypotenuse/this.speed);
                        endPos = startPos.subtract(new cc.Vec2(norX * time_d,norY * time_d));
                        outAngle =  _startAngle;
                    }else{
                        hypotenuse = (this.vertexPos4.x - startPos.x)/Math.sin(_radian);//斜边长度；
                        norX = this.speed * Math.sin(_radian);
                        norY = this.speed * Math.cos(_radian);
                        if(String(hypotenuse/this.speed).indexOf(".")>-1){
                            hypotenuse = Math.ceil(hypotenuse/this.speed) * this.speed;
                        }
                        let time_d = Math.ceil(hypotenuse/this.speed);
                        endPos = new cc.Vec2(startPos.x + norX * time_d,startPos .y - norY * time_d);
                        outAngle = 180 - _startAngle;
                    }
                }   
            }
            
            let _time = time - hypotenuse/this.speed;
            if(_time < 0){
                this.tatolTime += time;
                this.tatolDistance += time * this.speed;
                endPos = startPos.add((new cc.Vec2(endPos.x - startPos.x ,endPos.y - startPos.y).normalize()).mul(time * this.speed))
                let info = { angle:startAngle,pos:endPos };
                call(info);
                return;
            }else{
                this.tatolTime += hypotenuse/this.speed;
                this.tatolDistance += hypotenuse;
            }
            // this.drawAimLine(startPos,endPos);
            this.drawRayCast(outAngle,_time,endPos,call)
                
        }else{
            let hypotenuse = 0;//斜边长度；
            let endPos:cc.Vec2 = null
            if(angle == 90){
                endPos = new cc.Vec2(startPos.x,this.vertexPos2.y);
                hypotenuse = 720;
                outAngle = 90;
                // this.drawAimLine(startPos,endPos);
            }else{
                let _vertexAngle = 0;//开始点与(0,720)的夹角
                let _angle = 0;//开始点在向量方向与垂直的角度
                let _radian = 0;//开始点在向量方向与垂直的弧度
                if(angle > 90){
                    _radian = (Math.abs(angle) - 90) * Math.PI/180;
                    _angle = Math.abs(angle) - 90;
                    _vertexAngle = this.radianToAngle((new cc.Vec2(this.vertexPos2.x - startPos.x,this.vertexPos2.y - startPos.y)).angle(new cc.Vec2(this.vertexPos2.x,720)));
                }else{
                    _radian = (90 - Math.abs(angle)) * Math.PI/180;
                    _angle = 90 - Math.abs(angle);
                    _vertexAngle = Math.abs(this.radianToAngle((new cc.Vec2(startPos.x - this.vertexPos3.x,startPos.y - this.vertexPos3.y)).angle(new cc.Vec2(0,-720))));//开始点与(1,0)的夹角
                }
                
                // if(angle < 0){
                let _startAngle = _angle;//开始点在向量方向与(1,0)的角度
                
                if(_startAngle > _vertexAngle){//大于，物体将与左边边边框碰撞；
                    // hypotenuse = startPos.x/Math.sin(_radian);//斜边长度；
                    if(angle > 90){
                        hypotenuse = startPos.x/Math.sin(_radian);
                        norX = this.speed * Math.sin(_radian);
                        norY = this.speed * Math.cos(_radian);
                        if(String(hypotenuse/this.speed).indexOf(".")>-1){
                            hypotenuse = Math.ceil(hypotenuse/this.speed) * this.speed;
                        }
                        let time_d = Math.ceil(hypotenuse/this.speed);
                        endPos = new cc.Vec2(startPos.x- norX * time_d,startPos.y + norY * time_d);
                        outAngle = -(90 - _startAngle);
                    }else{
                        hypotenuse = (this.vertexPos3.x - startPos.x)/Math.sin(_radian);
                        norX = this.speed * Math.sin(_radian);
                        norY = this.speed * Math.cos(_radian);
                        if(String(hypotenuse/this.speed).indexOf(".")>-1){
                            hypotenuse = Math.ceil(hypotenuse/this.speed) * this.speed;
                        }
                        let time_d = Math.ceil(hypotenuse/this.speed);
                        endPos = startPos.add(new cc.Vec2(norX * time_d,norY * time_d));
                        outAngle = -(90 + _startAngle);
                    }
                    
                }else if(_startAngle == _vertexAngle){
                    hypotenuse = startPos.x/Math.sin(_radian);//斜边长度；
                    if(String(hypotenuse/this.speed).indexOf(".")>-1){
                        hypotenuse = Math.ceil(hypotenuse/this.speed) * this.speed;
                    }
                    if(angle > 90){
                        endPos = this.vertexPos2;
                    }else{
                        endPos = this.vertexPos3;
                    }
                }else if(_startAngle < _vertexAngle){
                    hypotenuse = (this.vertexPos2.y - startPos.y)/Math.cos(_radian);//斜边长度；
                    norX = this.speed * Math.sin(_radian);
                    norY = this.speed * Math.cos(_radian);
                    if(String(hypotenuse/this.speed).indexOf(".")>-1){
                        hypotenuse = Math.ceil(hypotenuse/this.speed) * this.speed;
                    }
                    let time_d = Math.ceil(hypotenuse/this.speed);
                    
                    if(angle > 90){
                        endPos = new cc.Vec2(startPos.x- norX * time_d,startPos.y + norY * time_d);
                        outAngle = 90 + _startAngle;
                    }else{
                        endPos = startPos.add(new cc.Vec2(norX * time_d,norY * time_d));
                        outAngle = 90 - _startAngle;
                    }
                }
            }
            
            let _time = time - hypotenuse/this.speed;
            if(_time < 0){
                this.tatolTime += time;
                this.tatolDistance += time * this.speed;
                endPos = startPos.add((new cc.Vec2(endPos.x - startPos.x ,endPos.y - startPos.y).normalize()).mul(time * this.speed))
                let info = { angle:startAngle,pos:endPos };
                call(info);
                return;
            }else{
                this.tatolTime += hypotenuse/this.speed;
                this.tatolDistance += hypotenuse;
            }
            
            // this.drawAimLine(startPos,endPos);
            this.drawRayCast(outAngle,_time,endPos,call)
        }

        // // 剩余长度
        // const left_length = AIM_LINE_MAX_LENGTH - this._cur_length;
        // if (left_length <= 0) return;
        // // 计算线的终点位置
        // const endLocation = startLocation.add(vector_dir.mul(left_length));
        // // 射线测试
        // // 检测给定的线段穿过哪些碰撞体，可以获取到碰撞体在线段穿过碰撞体的那个点的法线向量和其他一些有用的信息。 
        // const results = cc.director.getPhysicsManager().rayCast(startLocation, endLocation, cc.RayCastType.Closest);
        // if (results.length > 0) {
        //     const result = results[0];
        //     // 指定射线与穿过的碰撞体在哪一点相交。
        //     const point = result.point;
        //     // 画入射线段
        //     this.drawAimLine(startLocation, point);
        //     // 计算长度
        //     const line_length = point.sub(startLocation).mag();
        //     // 计算已画长度
        //     this._cur_length += line_length;
        //     // 指定碰撞体在相交点的表面的法线单位向量。
        //     const vector_n = result.normal;
        //     // 入射单位向量
        //     const vector_i = vector_dir;
        //     // 反射单位向量
        //     const vector_r = vector_i.sub(vector_n.mul(2 * vector_i.dot(vector_n)));
        //     // 接着计算下一段
        //     this.drawRayCast(point, vector_r);
        // } else {
        //     // 画剩余线段
        //     this.drawAimLine(startLocation, endLocation);
        // }


    }

    /**
     * @description 画瞄准线
     * @param startLocation 起始位置 世界坐标系
     * @param endLocation 结束位置 世界坐标系
     */
    private drawAimLine(startLocation: cc.Vec2, endLocation: cc.Vec2) {
        // // 转换坐标
        // const graphic_startLocation = this.graphic_line.node.convertToNodeSpaceAR(startLocation);
        // this.graphic_line.moveTo(graphic_startLocation.x, graphic_startLocation.y);
        // // 画小圆圆
        // // 间隔
        // const delta = 80;
        // // 方向
        // const vector_dir = endLocation.sub(startLocation);
        // // 数量
        // const total_count = Math.round(vector_dir.mag() / delta);
        // // 每次间隔向量​
        // vector_dir.normalizeSelf().mulSelf(delta);
        // for (let index = 0; index < total_count; index++) {
        //     graphic_startLocation.addSelf(vector_dir)
        //     this.graphic_line.circle(graphic_startLocation.x, graphic_startLocation.y, 2);
        //     this.dianNum += 1;
        // }
    }

    /**已知角度求向量 对比向量为（0,1） */
    degreesToVectors(degree) {
        let radian = cc.misc.degreesToRadians(degree);// 将角度转换为弧度
        let comVec = cc.v2(1, 0);    // 一个水平向右的对比向量
        let dirVec = comVec.rotate(-radian);    // 将对比向量旋转给定的弧度返回一个新的向量
        return dirVec;
    }

    /**已知向量求角度 对比向量为（0,1） */
    vectorsToDegress(dirVec:cc.Vec2) {
        let comVec = cc.v2(1, 0);    // 水平向右的对比向量
        let radian = dirVec.signAngle(comVec);    // 求方向向量与对比向量间的弧度
        let degree = cc.misc.radiansToDegrees(radian);    // 将弧度转换为角度
        return degree;
    }

    /**两点之间的距离 */
    twoPosDistance(pos1:cc.Vec2,pos2:cc.Vec2) {
        return Math.sqrt(Math.pow((pos1.x - pos2.x),2) + Math.pow((pos1.y - pos2.y),2));
    }

    /**弧度to角度 */
    radianToAngle(radian:number) {
        return radian * 180/Math.PI;
    }
    /**角度to弧度*/
    angleToRadian(angle:number) {
        return angle * Math.PI/180;
    }

    /**已知两点间距离和z坐标一和坐标二y坐标求坐标二x坐标 */
    getXBydistanceApos(distance:number,pos1:cc.Vec2,posY:number = 0):number {
        return pos1.x - Math.sqrt(Math.pow(distance,2) - Math.pow((pos1.y - posY),2));
    }
    /**已知两点间距离和z坐标一和坐标二x坐标求坐标二y坐标 */
    getYBydistanceApos(distance:number,pos1:cc.Vec2,posX:number = 0):number {
        return pos1.y - Math.sqrt(Math.pow(distance,2) - Math.pow((pos1.x - posX),2));
    }
}
