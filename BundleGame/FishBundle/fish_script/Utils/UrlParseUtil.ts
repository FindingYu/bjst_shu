export default class UrlParseUtil {

    static _keyStr = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/" 
    /**
     * 字符串解码 ascii->base64
     * @param name - 加密的字符串
     * @returns {string} 返回解码后的字符串
     */
    public decodedUrl(name: string): string {
        var obj: any = document.getElementById(name);
        if (obj) {
            var decodedStr = window.atob(obj.getAttribute("value")); //字符串解码 ascii->base64
            // console.log(name + "解码的值是" + decodedStr);
            return decodedStr;
        } else {
            // console.log("没取到" + name + "的值");
            return ""
        }
    }

    /**
     * 字符串编码 base64->ascii
     * @param name - 解码后的字符串
     * @returns {string} 返回加密的字符串
     */
    public encodedUrl(name: string): string {
        if (name) {
            var encodedStr = window.btoa(name); //字符串编码 base64->ascii
            // console.log(name + "编码的值是" + encodedStr);
            return encodedStr;
        } else {
            // console.log("没取到" + name + "的值");
            return "";
        }
    }

    /**
     * 获取网页解码后的字符串
     * @param name - 加密字符串的字段名
     * @returns {string} 返回解码后的字符串
     */
    public urlGetvalue(name: string) {
        var obj: any = document.getElementById(name);
        if (obj) {
            var value = this.utf8to16(this.base64decode(obj.getAttribute("value")));
            // console.log(name + "的值是" + value);
            return value;
        } else {
            // console.log("没取到" + name + "的值");
        }
    }

    /**
     * base64解码
     * @param input - 加密的字符串
     * @returns {string} 返回解码后的字符串
     */
    public base64decode(input: string): string {
        var output = "";
        var chr1, chr2, chr3;
        var enc1, enc2, enc3, enc4;
        var i = 0;
        input = input.replace(/[^A-Za-z0-9\+\/\=]/g, "");
        while (i < input.length) {
            enc1 = UrlParseUtil._keyStr.indexOf(input.charAt(i++));
            enc2 = UrlParseUtil._keyStr.indexOf(input.charAt(i++));
            enc3 = UrlParseUtil._keyStr.indexOf(input.charAt(i++));
            enc4 = UrlParseUtil._keyStr.indexOf(input.charAt(i++));
            chr1 = (enc1 << 2) | (enc2 >> 4);
            chr2 = ((enc2 & 15) << 4) | (enc3 >> 2);
            chr3 = ((enc3 & 3) << 6) | enc4;
            output = output + String.fromCharCode(chr1);
            if (enc3 != 64) {
                output = output + String.fromCharCode(chr2);
            }
            if (enc4 != 64) {
                output = output + String.fromCharCode(chr3);
            }
        }
        return output;
    }

    /**
     * utf8转utf16
     * @param str - utf8字符串
     * @returns {string} 返回utf16字符串
     */
    public utf8to16(str: string): string {
        var out, i, len, c;
        var char2, char3;
        out = "";
        len = str.length;
        i = 0;
        while (i < len) {
            c = str.charCodeAt(i++);
            switch (c >> 4) {
                case 0:
                case 1:
                case 2:
                case 3:
                case 4:
                case 5:
                case 6:
                case 7:
                    out += str.charAt(i - 1);
                    break;
                case 12:
                case 13:
                    char2 = str.charCodeAt(i++);
                    out += String.fromCharCode(((c & 0xF) << 6) | (char2 & 0x3F));
                    break;
                case 14:
                    char2 = str.charCodeAt(i++);
                    char3 = str.charCodeAt(i++);
                    out += String.fromCharCode(((c & 0x0F) << 12) | ((char2 & 0x3F) << 6) | ((char3 & 0x3F) << 0));
                    break;
            }
        }
        return out;
    }

    /**
     * 获取url传递参数，js获取url？号后面的参数
     * @returns {Object} 返回所有参数对象
     */
    public static getRequest(): any {
        var url = location.search; //获取url中"?"符后的字串
        let theRequest: any = {};
        if (url.indexOf("?") != -1) {
            var str = url.substr(1);
            let strs = str.split("&");
            for (var i = 0; i < strs.length; i++) {
                theRequest[strs[i].split("=")[0]] = decodeURIComponent(strs[i].split("=")[1]);
            }
        }

        return theRequest;
    }

    /**
     * 获取指定的URL参数值 URL:https://static.fg.blizzmi.cn/game?type=h5&gamecode=fish_mm&language=zh-cn&username=&token=6DA4E2C33BFA9906
     * 参数：paramName URL参数
     * 调用方法:getParam("language")
     * 返回值:zh-cn
     */
    public getParam(paramName: string): any {
        var paramValue = "";
        var isFound = !1;
        var searchUrl = location.search;
        if (searchUrl.indexOf("?") == 0 && searchUrl.indexOf("=") > 1) {
            var arrSource = unescape(searchUrl).substring(1, searchUrl.length).split("&");

            var i = 0;
            while (i < arrSource.length && !isFound) {
                if (arrSource[i].indexOf("=") > 0 && arrSource[i].split("=")[0].toLowerCase() == paramName.toLowerCase()) {
                    paramValue = arrSource[i].split("=")[1];
                    isFound = !0;
                }
                i++;
            }

        }
        return paramValue;
    }
}
