import { i18nMgr } from "../i18n/i18nMgr";

/**
 * MathUtil: 数学计算相关工具接口
 */
export default class MathUtil {
    /**
     * 误差值
     */
    public static readonly EPSILON: number = 1.0e-6;

    /**
     * 临时点
     */
    private static readonly _TEMP_P = new cc.Vec2();

    public static EPS = 0.00001;

    /**
     * 获取权重值
     * @param {number[]} list 权重值列表 
     * @return {number} 返回随机到的权重list下标
     */
    public static getWeight(list: number[]): number {
        let count = 0;
        let newList = [];
        for (let w of list) {
            count += w;
            newList.push(count);
        }
        let val = Math.random() * count;
        for (let i = 0; i < newList.length; i++) {
            let cur = newList[i];
            if (val < cur) {
                return i;
            }
        }
        return -1;
    }

    /**
     * 角度转弧度
     * @param deg 角度
     */
    public static readonly DEG_TO_RAD = Math.PI / 180;
    public static degToRad(deg: number): number {
        return deg * MathUtil.DEG_TO_RAD;
    }

    /**
     * 弧度转角度
     * @param rad 弧度
     */
    public static readonly RAD_TO_DEG = 180 / Math.PI;
    public static radToDeg(rad: number): number {
        return rad * MathUtil.RAD_TO_DEG;
    }

    /**
     * 本地坐标变换到世界坐标
     * @param worldPos 世界坐标
     * @param yaw 朝向（角度）
     * @param localPos 本地偏移
     */
    public static localToWorld(worldPos: cc.Vec2, yaw: number, localOffset: cc.Vec2): cc.Vec2 {
        let wp = new cc.Vec2();
        let rad = yaw * MathUtil.DEG_TO_RAD;
        let sin = Math.sin(rad);
        let cos = Math.cos(rad);
        wp.x = localOffset.x * cos - localOffset.y * sin;
        wp.y = localOffset.x * sin + localOffset.y * cos;
        if (worldPos) {
            wp.x += worldPos.x;
            wp.y += worldPos.y;
        }
        return wp;
    }

    /**
     * 截取变量到指定范围
     * @param v 变量
     * @param min 最小值
     * @param max 最大值
     */
    public static clamp(v: number, min: number, max: number): number {
        if (v < min) v = min;
        if (v > max) v = max;
        return v;
    }

    /**
     * 截取坐标
     * @param p 坐标
     * @param size 大小范围
     */
    public static clampPoint(p: cc.Vec2, size: cc.Vec2): void {
        if (p.x < 0) p.x = 0;
        if (p.y < 0) p.y = 0;
        if (p.x > size.x) p.x = size.x;
        if (p.y > size.y) p.y = size.y;
    }

    /**
     * 求反射向量
     * @param dir 方向
     * @param normal 法线
     */
    public static reflectDirSelf(dir: cc.Vec2, normal: cc.Vec2): void {
        let len = dir.dot(normal) * 2;
        dir.x = dir.x - normal.x * len;
        dir.y = dir.y - normal.y * len;
    }

    /**
     * 根据方向计算角度
     * @param dir 方向
     */
    public static calcYaw(dir: cc.Vec2): number {
        dir.normalize();
        let a = Math.asin(dir.x);
        if (dir.y < 0) {
            a = Math.PI - a;
        }
        return a * MathUtil.RAD_TO_DEG;
    }

    /**
     * 归一化角度(0 ~ 360)
     * @param yaw 角度
     */
    public static normalizeYaw(yaw: number): number {
        let r = yaw % 360;
        if (r < 0) {
            r += 360;
        }
        return r;
    }

    /**
     * 计算角度差(-180 ~ 180)
     * @param srcYaw 起始角度
     * @param dstYaw 结束角度
     */
    public static calcDeltaYaw(srcYaw: number, dstYaw: number): number {
        let a1 = MathUtil.normalizeYaw(srcYaw);
        let a2 = MathUtil.normalizeYaw(dstYaw);
        let d = a2 - a1;
        if (d < -180) {
            d += 360;
        }
        else if (d > 180) {
            d -= 360;
        }
        return d;
    }

    /**
     * 根据角度计算方向
     * @param yaw 角度
     * @param out 输出方向
     */
    public static calcDir(yaw: number, out: cc.Vec2 = null!): cc.Vec2 {
        if (!out) {
            out = new cc.Vec2();
        }
        let rad = MathUtil.degToRad(yaw);
        out.x = Math.sin(rad);
        out.y = Math.cos(rad);
        return out;
    }

    /**
     * 距离平方
     * @param p1 点1
     * @param p2 点2
     */
    public static distSq(p1: cc.Vec3, p2: cc.Vec3): number {
        let dx = p1.x - p2.x;
        let dy = p1.y - p2.y;
        return dx * dx + dy * dy;
    }

    /**
     * 距离
     * @param p1 点1
     * @param p2 点2
     */
    public static dist(p1: cc.Vec3, p2: cc.Vec3): number {
        let distSq = MathUtil.distSq(p1, p2);
        if (distSq < 1.0 - 6) {
            return 0;
        }
        return Math.sqrt(distSq);
    }

    /**
     * 斜率
     * @param p1 点1
     * @param p2 点2
     */
    public static getSlope(pos: cc.Vec3, aimPos: cc.Vec3) {
        return (aimPos.y - pos.y) / (aimPos.x - pos.x);
    }

    /**
     * 插值
     * @param a a
     * @param b b
     * @param t 插值因子
     */
    public static lerp(a: number, b: number, t: number): number {
        return a * (1 - t) + b * t;
    }

    /**
     * 旋转坐标
     * @param p 点
     * @param yaw 朝向
     */
    public static rotatePosSelf(p: cc.Vec2, yaw: number): void {
        let rad = -yaw * MathUtil.DEG_TO_RAD;
        let sin = Math.sin(rad);
        let cos = Math.cos(rad);
        let x = p.x;
        let y = p.y;
        p.x = x * cos - y * sin;
        p.y = x * sin + y * cos;
    }

    /**
     * 线段相交检测(TODO 交点算法有问题)
     * @param a0 线段a起点
     * @param a1 线段a终点
     * @param b0 线段b起点
     * @param b1 线段b终点
     * @param p 交点
     */
    public static segmentIntersectSegment(a0: cc.Vec2, a1: cc.Vec2, b0: cc.Vec2, b1: cc.Vec2, p: cc.Vec2 = null!): boolean {
        let ax = a1.x - a0.x;
        let ay = a1.y - a0.y;
        let bx = b1.x - b0.x;
        let by = b1.y - b0.y;

        // 平行或共线
        let cross = ax * by - ay * bx;
        if (cross > -MathUtil.EPSILON && cross < MathUtil.EPSILON) {
            return false;
        }

        let dx = b0.x - a0.x;
        let dy = b0.y - a0.y;
        let inv = 1 / cross;

        let s = (dx * ay - dy * ax) * inv;
        if (s < 0 || s > 1) {
            return false;
        }

        let t = (dx * by - dy * bx) * inv;
        if (t < 0 || t > 1) {
            return false;
        }

        if (p) {
            p.x = a0.x + s * ax;
            p.y = a0.y + t * ay;
        }
        return true;
    }
    /**
     * 求两线段交点
     * @param a 线段a起点
     * @param b 线段a终点
     * @param c 线段b起点
     * @param d 线段b终点
     * @returns 交点
     */
     public static segmentsIntr(a:cc.Vec2, b:cc.Vec2, c:cc.Vec2, d:cc.Vec2):any{ 
 
        // 三角形abc 面积的2倍 
        let area_abc = (a.x - c.x) * (b.y - c.y) - (a.y - c.y) * (b.x - c.x); 
        
        // 三角形abd 面积的2倍 
        let area_abd = (a.x - d.x) * (b.y - d.y) - (a.y - d.y) * (b.x - d.x); 
        
        // 面积符号相同则两点在线段同侧,不相交 (对点在线段上的情况,本例当作不相交处理); 
        if ( area_abc*area_abd>=0 ) { 
            return false; 
        } 
        
        // 三角形cda 面积的2倍 
        let area_cda = (c.x - a.x) * (d.y - a.y) - (c.y - a.y) * (d.x - a.x); 
        // 三角形cdb 面积的2倍 
        // 注意: 这里有一个小优化.不需要再用公式计算面积,而是通过已知的三个面积加减得出. 
        let area_cdb = area_cda + area_abc - area_abd ; 
        if ( area_cda * area_cdb >= 0 ) { 
            return false; 
        } 
        
        //计算交点坐标 
        let t = area_cda / ( area_abd- area_abc ); 
        let dx= t*(b.x - a.x), 
        dy= t*(b.y - a.y); 
            return new cc.Vec2(a.x + dx,a.y + dy); 
    }

    // 线段起点// 线段终点// 圆心坐标
    // ptStart cc.v2(x,y)
    // ptEnd cc.v2(x,y)
    // ptCenter cc.v2(x,y)
    // Radius cc.v2(x,y)
    // 两个焦点
    // ptInter1 {x:0,y:0}       这个传入在引用 可以作为一个处理结果
    // ptInter2  {x:0,y:0}      这个引入在引用 可以作为一个处理结果
    public static LineInterCircle(ptStart: cc.Vec2, ptEnd: cc.Vec2, ptCenter: cc.Vec2, Radius: number, ptInter1: cc.Vec2, ptInter2: cc.Vec2) {
        ptInter1.x = ptInter2.x = 65535;
        ptInter1.y = ptInter2.y = 65535;

        var fDis = Math.sqrt((ptEnd.x - ptStart.x) * (ptEnd.x - ptStart.x) + (ptEnd.y - ptStart.y) * (ptEnd.y - ptStart.y));

        var d = cc.v2(0, 0);
        d.x = (ptEnd.x - ptStart.x) / fDis;
        d.y = (ptEnd.y - ptStart.y) / fDis;

        var E = { x: 0, y: 0 };
        E.x = ptCenter.x - ptStart.x;
        E.y = ptCenter.y - ptStart.y;
        var a = E.x * d.x + E.y * d.y;
        var a2 = a * a;
        var e2 = E.x * E.x + E.y * E.y;
        var r2 = Radius * Radius;
        if ((r2 - e2 + a2) < 0) {
            return false;
        }
        else {
            let f = Math.sqrt(r2 - e2 + a2);
            let t = a - f;
            if (((t - 0.0) > -this.EPS) && (t - fDis) < this.EPS) {
                ptInter1.x = ptStart.x + t * d.x;
                ptInter1.y = ptStart.y + t * d.y;
            }
            t = a + f;
            if (((t - 0.0) > -this.EPS) && (t - fDis) < this.EPS) {
                ptInter2.x = ptStart.x + t * d.x;
                ptInter2.y = ptStart.y + t * d.y;
            }

            return true;
        }
    }

    public static pRotateByAngle(v: cc.Vec2, pivot: cc.Vec2, angle: number) {
        var r = cc.v2(v.x - pivot.x, v.y - pivot.y);
        var cosa = Math.cos(angle), sina = Math.sin(angle);
        var t = r.x;
        r.x = t * cosa - r.y * sina + pivot.x;
        r.y = t * sina + r.y * cosa + pivot.y;
        return r;
    };

    /**
     * 是否相等
     * @param a a
     * @param b b
     */
    public static fEqual(a: number, b: number): boolean {
        let n = a - b;
        if (n > -MathUtil.EPSILON && n < MathUtil.EPSILON) {
            return true;
        }
        return false;
    }

    /**
     * 点到射线的投影
     * @param origin 射线起点
     * @param dir 射线方向（归一化后的）
     * @param p 点
     */
    public static projectRay(origin: cc.Vec2, dir: cc.Vec2, p: cc.Vec2): number {
        MathUtil._TEMP_P.x = p.x - origin.x;
        MathUtil._TEMP_P.y = p.y - origin.y;
        let dot = MathUtil._TEMP_P.dot(dir);
        return dot;
    }

    //设置节点的透明度 
    public static setOpacity(node: cc.Node, opacity: number) {
        if (node) {
            node.opacity = opacity;
        }
    }

    //获取节点的透明度 
    public static getOpacity(node: cc.Node) {
        if (node) {
            return node.opacity;
        }
    }

    /**检测手机号是否合法 */
    public static checkPhone(phone: string) {
        if (!(/^1[3456789]\d{9}$/.test(phone))) {
            return false;
        }
        return true
    }

    /**身份证号合法性验证 支持15位和18位身份证号支持地址编码、出生日期、校验位验证 */
    public static IdCodeValid(code: string) {
        //支持15位和18位身份证号
        //支持地址编码、出生日期、校验位验证
        var city: { [key: string]: string } = { 11: "北京", 12: "天津", 13: "河北", 14: "山西", 15: "内蒙古", 21: "辽宁", 22: "吉林", 23: "黑龙江 ", 31: "上海", 32: "江苏", 33: "浙江", 34: "安徽", 35: "福建", 36: "江西", 37: "山东", 41: "河南", 42: "湖北 ", 43: "湖南", 44: "广东", 45: "广西", 46: "海南", 50: "重庆", 51: "四川", 52: "贵州", 53: "云南", 54: "西藏 ", 61: "陕西", 62: "甘肃", 63: "青海", 64: "宁夏", 65: "新疆", 71: "台湾", 81: "香港", 82: "澳门", 91: "国外 " };
        var row = {
            'pass': true,
            'msg': '验证成功'
        };
        if (!code || !/^\d{6}(18|19|20)?\d{2}(0[1-9]|1[012])(0[1-9]|[12]\d|3[01])\d{3}(\d|[xX])$/.test(code)) {
            row = {
                'pass': false,
                'msg': '身份证号格式错误'
            };
        } else if (!city[code.substr(0, 2)]) {
            row = {
                'pass': false,
                'msg': '身份证号地址编码错误'
            };
        } else {
            //18位身份证需要验证最后一位校验位
            if (code.length == 18) {
                let code_: any[] = code.split('');
                //∑(ai×Wi)(mod 11)
                //加权因子
                var factor = [7, 9, 10, 5, 8, 4, 2, 1, 6, 3, 7, 9, 10, 5, 8, 4, 2];
                //校验位
                var parity = [1, 0, 'X', 9, 8, 7, 6, 5, 4, 3, 2];
                var sum = 0;
                var ai;
                var wi = 0;
                for (var i = 0; i < 17; i++) {
                    ai = code_[i];
                    wi = factor[i];
                    sum += Number(ai) * wi;
                }
                if (parity[sum % 11] != code[17].toUpperCase()) {
                    row = {
                        'pass': false,
                        'msg': '身份证号校验位错误'
                    };
                }
            }
        }
        return row;
    }

    //生成min-max之间的随机数 生成的是整数
    public static GetRandomNum(min: number, max: number): number {
        var Range = max - min;
        var Rand = Math.random();
        return parseInt(min + Math.round(Rand * Range) + "");
    }

    /**
     * @param str 需要截断的字符串
     * @param maxChars 保留的汉字长度
     * @param suffix 添加的后缀 （注意，如果后缀不为null或者'' ，则要占用一个汉字的位置)
     */
     public static strClamp(str, maxChars, suffix) {
        let toCodePoint = function(unicodeSurrogates:string) {
            let r = [], c = 0, p = 0, i = 0;
            while (i < unicodeSurrogates.length) {
                let pos = i;
                c = unicodeSurrogates.charCodeAt(i++);//返回位置的字符的 Unicode 编码 
                if (c == 0xfe0f) {
                    continue;
                }
                if (p) {
                    let value = (0x10000 + ((p - 0xD800) << 10) + (c - 0xDC00));
                    r.push({
                        v: value,
                        pos: pos,
                    }); //计算4字节的unicode
                    p = 0;
                } else if (0xD800 <= c && c <= 0xDBFF) {
                    p = c; //如果unicode编码在oxD800-0xDBff之间，则需要与后一个字符放在一起
                } else {
                    r.push({
                        v: c,
                        pos: pos
                    }); //如果是2字节，直接将码点转为对应的十六进制形式
                }
            }
            return r;
        }
    
        suffix = suffix==null? '...' : suffix;
        maxChars *= 2;
    
        let codeArr = toCodePoint(str);
        let numChar = 0;
        let index = 0;
        for (let i = 0; i < codeArr.length; ++i) {
            let code = codeArr[i].v;
            let add = 1;
            if (code >= 128) {
                add = 2;
            }
    
            //如果超过了限制，则按上一个为准
            if (numChar + add > maxChars){
                break;
            }
    
            index = i;
    
            //累加
            numChar += add;
        }
    
        if(codeArr.length - 1 == index){
            return str;
        }
    
        let more = suffix? 1:0;
    
        return str.substring(0, codeArr[index - more].pos + 1) + suffix;
    }

    /**金币大于5位数转换 */
    public static goldZhuangH( gold:number,toFixedNum:number = 1) {
        let str = "";
        let _gold = Number(gold);

        let w = Math.pow(10, 4);
        let y = Math.pow(10, 8);
        
        if(i18nMgr.getLanguage() ==  "en"){
            w = Math.pow(10, 3);
            y = Math.pow(10, 6);
        }

        let powNum = Math.pow(10,toFixedNum);
        if(_gold >= y)
        {
            str = Number((Math.floor(_gold / y * powNum) / powNum).toFixed(toFixedNum)) + i18nMgr._getLabel("yi");
        }
        else if (_gold >= w)
        {
            str = Number((Math.floor(_gold / w * powNum) / powNum).toFixed(toFixedNum)) + i18nMgr._getLabel("wan");
        }
        else
        {
            str = toFixedNum > 1 ? _gold.toFixed(toFixedNum) : _gold.toString();
        }

        return str;
    }

    /**金币大于5位数转换 */
    public static digitalConversion( gold:any) {
        let xiaoshu = (gold + "").split(".")[1];
        gold = Number((gold + "").split(".")[0]);
        let result = [ ], counter = 0;
        let num = (gold || 0).toString().split('');
        for (var i = num.length - 1; i >= 0; i--) {
            counter++;
            result.unshift(num[i]);
            if (!(counter % 3) && i != 0) { result.unshift(','); }
        }

        let outGold = result.join("");
        if(xiaoshu){
            outGold += "." + xiaoshu;
        }
        return outGold;
    }

    /**金币float转换 */
    public static goldtoFixed( gold:number) {
        return Number(Number(gold).toFixed(2))
    }

    /**两小数相加减 */
    public static floatSubtract(numA: number, numB: number, decimalPlaces: number = 1) {
        const multiplier = Math.pow(10, decimalPlaces);
        const result = ((numA * multiplier + numB * multiplier) / multiplier).toFixed(decimalPlaces);
        return Number(result);
    }
    
}

// 将接口导出
// tslint:disable-next-line: no-unused-expression
(window as any).it || ((window as any).it = {});
(window as any).it.math = {};
(window as any).it.math.weight = MathUtil.getWeight;
