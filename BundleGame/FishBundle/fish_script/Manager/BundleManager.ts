import { i18nMgr } from "../i18n/i18nMgr";
import PopupManager from "./PopupManager";

export type CompletedBundleCallBack = (error: any | Error, bundle: cc.AssetManager.Bundle) => void;
export type LoadResCompletedCallBack = (error: any | Error, resources: any) => void;
export type LoadResProgressCallBack = (finished: number, total: number, resources: cc.AssetManager.RequestItem) => void;
export type PreLoadResCompletedCallBack = (error: any | Error, resources: cc.AssetManager.RequestItem[]) => void;

/**
*** 处理bundle资源包的加载
*/


export class BundleMgr {
    private static instance: BundleMgr = null!;
    public static getInstance(): BundleMgr {
        if (!this.instance) {
            this.instance = new BundleMgr();
        }
        return this.instance;
    }

    /**
 * 加载bundle
 * @param name 地址或名称
 * @param onCompleted 加载完成回调
 */
    public loadBundle(name: string, onCompleted: CompletedBundleCallBack | null) {
        cc.assetManager.loadBundle(name, onCompleted);
    }

    /**
 * 加载bundle，通过hash指定的方式
 * @param name 
 * @param hashV 
 * @param onCompleted 
 */
    public loadBundleByHash(name: string, hashV: string, onCompleted: CompletedBundleCallBack | null) {
        //assetManager.loadBundle(name, { version: `${hashV}` }, onCompleted);
    }

    /**
 * 获取加载过缓存下来的bundle资源
 * @param name 
 */
    getBundle(name: string): cc.AssetManager.Bundle | null {
        return cc.assetManager.getBundle(name);
    }

    /**
 * 移除加载过缓存下来的bundle资源
 * @param cc.AssetManager.Bundle 
 */
    removeBundle(name: cc.AssetManager.Bundle) {
        cc.assetManager.removeBundle(name);
    }

    /**
 * 加载bundle中的资源
 * @param name bundle名
 * @param url 资源路径
 * @param type 资源类型
 * @param loadCompleted 
 */
    loadRes4Bundle(name: string, url: string, type: typeof cc.Asset | null, loadCompleted: LoadResCompletedCallBack) {
        if(!i18nMgr.loadI18nRes(name,url,type,loadCompleted)){
            let finishCallBack = (error: any, bundle: cc.AssetManager.Bundle) => {
                if (!error) {
                    bundle.load(url, type, loadCompleted);
                }
            }
            cc.assetManager.loadBundle(name, finishCallBack);
        }
    }


    /**
 * 加载bundle中dir中资源
 * @param name bundle名
 * @param url 资源路径
 * @param loadCompleted 
 */
    loadDirRes4Bundle(name: string, url: string, type: typeof cc.Asset,loadProgress: LoadResProgressCallBack, loadCompleted: LoadResCompletedCallBack) {
        let finishCallBack = (error: any, bundle: cc.AssetManager.Bundle) => {
            if (!error) {
                if (type) {
                    bundle.loadDir(url, type,loadProgress,loadCompleted);
                } else {
                    bundle.loadDir(url,loadProgress,loadCompleted);
                }
            }
        }
        cc.assetManager.loadBundle(name, finishCallBack);
    }

    /**
 * 加载bundle中的场景
 * @param name bundle名
 * @param sceneUrl 场景资源路径
 * @param type 资源类型
 * @param loadCompleted 
 * @returns 该方法只会加载场景，而不会运行场景，如需运行请使用 `cc.director.runScene` 
 */
    loadScene(name: string, sceneUrl: string, loadCompleted: LoadResCompletedCallBack) {
        let finishCallBack = (error: any, bundle: any) => {
            if (!error) {
                bundle.loadScene(sceneUrl, loadCompleted);
            }
        }
        cc.assetManager.loadBundle(name, finishCallBack);
    }

    /**
 * 预加载bundle中的场景
 * @param name bundle名
 * @param sceneUrl 场景资源路径
 * @param loadCompleted 加载进度 
 */
    preloadScene(name: string, sceneUrl: string, loadProgress: LoadResProgressCallBack,loadCallBack:Function = null) {
        let finishCallBack = (error: any, bundle: cc.AssetManager.Bundle) => {
            if (!error) {
                bundle.preloadScene(sceneUrl,loadProgress,(err?: Error | null) =>{
                    cc.director.loadScene(sceneUrl,loadCallBack || null);
                })
            }
        }
        cc.assetManager.loadBundle(name, finishCallBack);
    }

    /**
 * 预加载bundle中的资源
 * @param name 
 * @param url 
 * @param type 
 * @param loadCompleted 
 */
    preloadRes(name: string, url: string, type: typeof cc.Asset, preloadCompleted: PreLoadResCompletedCallBack) {
        let finishCallBack = (error: any, bundle: cc.AssetManager.Bundle) => {
            if (!error) {
                bundle.preload(url, type, preloadCompleted);
            }
        }
        cc.assetManager.loadBundle(name, finishCallBack);
    }

    /**
 * 预加载bundle中dir中的资源
 * @param name 
 * @param url 
 * @param loadProgress 
 * @param preloadCompleted 
 */
    preloadDirRes(name: string, url: string, loadProgress: LoadResProgressCallBack, preloadCompleted: PreLoadResCompletedCallBack) {
        let finishCallBack = (error: any, bundle: cc.AssetManager.Bundle) => {
            if (!error) {
                bundle.preloadDir(url, loadProgress, preloadCompleted);
            }
        }
        cc.assetManager.loadBundle(name, finishCallBack);
    }

    /**
 * 释放所有属于asset-bundle的资源
 */
    relaseAllBundle(name: string) {
        let bundle = cc.assetManager.getBundle(name);
        if (bundle)
            bundle.releaseAll();
    }

    /**
 * 释放bundle中的某个资源
 * @param name 
 * @param url 
 * @param type 
 */
    relaseBundleRes(name: string, url: string, type: typeof cc.Asset) {
        let bundle = cc.assetManager.getBundle(name);
        if (bundle)
            bundle.release(url, type);
    }

    /**
     * 
     * @param url 文件路径
     * @param callback 回调
     * @param asset_type 类型
     * @returns 
     */
    loadAsset(url:string,  callback:Function, asset_type:typeof cc.Asset):void{
        if(typeof(callback) != "function"){
            cc.error("Error callback")
            return
        }

        let res:any = cc.resources.get(url, asset_type);
        if(res)
        {
            callback(res);
            return;
        }
        cc.resources.load(url, asset_type,(completedCount:number, totalCount:number):void=>{
        },(err:any, res:any):void=>{
            if(err)
            {
                cc.warn("loadAsset error", err);
                callback(null)
                return;
            }
            callback(res); 
        });
    }
}