/**
 *
 * @file SqlUtil.ts
 * @author dream
 * @description 本地化存储方案
 *
 */

import { EncryptUtil } from "./EncryptUtil";
import { md5 } from "./Md5";

export module SqlUtil {

    let _key: string | null = null;
    let _iv: string | null = null;

    /**
     * 初始化密钥
     * @param key aes加密的key 
     * @param iv aes加密的iv
     */
    export function init(key: string, iv: string) {
        _key = md5(key);
        _iv = md5(iv);
    }

    /**
     * 存储
     * @param key 存储key
     * @param value 存储值
     * @returns 
     */
    export function set(key: string, value: any) {
        if (null == key) {
            // console.log("存储的key不能为空");
            return;
        }
        
        if (null == value) {
            // console.log(key,"存储的值为空，则直接移除该存储");
            remove(key);
            return;
        }
        if (typeof value === 'function') {
            // console.log("储存的值不能为方法");
            return;
        }
        if (typeof value === 'object') {
            try {
                value = JSON.stringify(value);
            } catch (e) {
                // console.log(`解析失败，str=${value}`);
                return;
            }
        } else if (typeof value === 'number') {
            value = value + "";
        }
        if (!CC_PREVIEW && null != _key && null != _iv) {
            try {
                value = EncryptUtil.aesEncrypt(value, _key, _iv);
            } catch (e) {
                value = null;
            }

        }
        cc.sys.localStorage.setItem(key, value);
    }

    /**
     * 获取
     * @param key 获取的key
     * @param defaultValue 获取的默认值
     * @returns 
     */
    export function get(key: string, defaultValue?: any) {
        if (null == key) {
            // console.log("存储的key不能为空");
            return;
        }
       
        let str: string | null = cc.sys.localStorage.getItem(key);
        if (null != str && '' !== str && !CC_PREVIEW && null != _key && null != _iv) {
            try {
                str = EncryptUtil.aesDecrypt(str, _key, _iv);
            } catch (e) {
                str = null;
            }

        }
        if (null === str) {
            return defaultValue;
        }
        if (typeof defaultValue === 'number') {
            return Number(str) || 0;
        }
        if (typeof defaultValue === 'boolean') {
            return "true" == str; // 不要使用Boolean("false");
        }
        if (typeof defaultValue === 'object') {
            try {
                return JSON.parse(str);
            } catch (e) {
                // console.log("解析数据失败,str=" + str);
                return defaultValue;
            }

        }
        return str;
    }

    /**
     * 移除某个值
     * @param key 需要移除的key 
     * @returns 
     */
    export function remove(key: string) {
        if (null == key) {
            // console.log("存储的key不能为空");
            return;
        }
       
        cc.sys.localStorage.removeItem(key);
    }
}