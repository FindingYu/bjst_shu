
const { ccclass, property } = cc._decorator;


export default class SimpleUtils extends cc.Component {
    static debug: boolean = true;
    static getTimestamp(): number {
        return Math.round(new Date().getTime() / 1000)
    }

    static getRandomInt(max): number {
        return Math.floor(Math.random() * Math.floor(max));
    }
    
    static log(a: string) {
        cc.log("simple:" + a);
    }

    static isEditor(): boolean {
        return !(cc.sys.os === cc.sys.OS_IOS || cc.sys.os === cc.sys.OS_ANDROID);
    }

    static getDictOrDefault(dict: {}, key: string, dv) {
        if (key in dict) {
            return dict[key];
        }
        else {
            return dv;
        }
    }

    static getLongOrDefault(dict: {}, key: string, dv) {
        if (key in dict && dict[key] > 0) {
            return dict[key];
        }
        else {
            return dv;
        }
    }

    static addPrefixZero(s: string, length: number): string {
        if (s.length < length) {
            var r = "";
            for (var i = 0; i < length - s.length; i++) {
                r += "0";
            }
            return r + s;
        }
        else return s;
    }
    static toGmtString(d: Date): string {
        var year = this.addPrefixZero(d.getUTCFullYear().toString(), 4);
        var month = this.addPrefixZero(d.getUTCMonth().toString(), 2);
        var day = this.addPrefixZero(d.getUTCDay().toString(), 2);
        var hour = this.addPrefixZero(d.getUTCHours().toString(), 2);
        var min = this.addPrefixZero(d.getUTCMinutes().toString(), 2);
        var seco = this.addPrefixZero(d.getUTCSeconds().toString(), 2);
        return year + "-" + month + "-" + day + " " + hour + ":" + min + ":" + seco;
    }
}
