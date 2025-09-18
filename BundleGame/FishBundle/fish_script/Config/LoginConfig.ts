/**ip端口配置 */
export const WEB_SOCKET_CONFIG = {
    platform: "devZJ",         // dev 本地环境 uat 远程 prod 正式
    host: "",                //ip
    port: 8111,              //端口号
    protocol: "ws",          //前缀
    suffix: "/websocket",    //协议前缀
    autoReconnect: 3         //-1 永久重连，0不自动重连，其他正整数为自动重试次数
}

/**加密密钥
* @param key aes加密的key 
* @param iv aes加密的iv
*/
export const SECRET_KEY = {
    KEY: "milai",
    IV: "fish"
}

/**1-游客 2-微信 4-手机 8-FB 16-谷歌 */
export const LOGIN_TYPE = {  
    NONE : 0,
    PC : 1,
    WX : 2,
    PHONE : 4,
    FB : 8,
    GOOGLE : 16
}

/**登录平台 */
export const LOGIN_CHANNEL = { 
    /**测试 */
    TEST:"test",
    /**尚游 */
    SHANGYOU:"shangyou",
    /**乐信 */
    LEXIN:"lexin",
    /**海外 */
    OVERSEAS:"overseas",
    /**同城游 */
    TONGCHENGYOU:"tongchengyou",
    /**西柚 */
    XIYOU:"xiyou",
    /**海外苹果 */
    IOSOVERSEAS:"iosoverseas",
}

export const FISH_VERSION = "1.0.121";