import GlobalCsvData, { ERoomType } from "../Data/GlobalCsvDatafish";
import { i18nMgr } from "../i18n/i18nMgr";

const { ccclass, property } = cc._decorator;

@ccclass
export default class TextConversManager {

    private static _instance: TextConversManager = null!; //单例
    public static getInstance(): TextConversManager {
        if (this._instance == null) {
            this._instance = new TextConversManager();
        }
        return this._instance;
    }

    /**获取道具item名字 */
    getItemNameById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`item.name.${id}`)
    }

    /**获取道具item描述 */
    getItemDescById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`item.text.${id}`)
    }

    /**获取道具获取途径 */
    getItemWayTextById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`item.way_text.${id}`)
    }

    /**获取免费活动 */
    getActiveFreedrawById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`active_freedraw.name.${id}`)
    }

    /**获取鱼名称 */
    getFishNameById(id:number){
        id = GlobalCsvData.getInstance().getFishInfoById(id).resId;
        let languageConfig = window["config_ctr"].getLanguageRometeMsg(`fish.name.${id}`);
        if(languageConfig){
            return window["config_ctr"].getLanguageRometeMsg(`fish.name.${id}`)
        }else{
            return new Promise<any>((resolve)=>{
                GlobalCsvData.getInstance().analysislanguageConf(()=>{
                    resolve(window["config_ctr"].getLanguageRometeMsg(`fish.name.${id}`));
                });
            }) 
        }
    }

    /**获取鱼描述 */
    getFishDescById(id:number){
        let languageConfig = window["config_ctr"].getLanguageRometeMsg(`fish.desc.${id}`);
        if(languageConfig){
            return window["config_ctr"].getLanguageRometeMsg(`fish.desc.${id}`)
        }else{
            return new Promise<any>((resolve)=>{
                GlobalCsvData.getInstance().analysislanguageConf(()=>{
                    resolve(window["config_ctr"].getLanguageRometeMsg(`fish.desc.${id}`));
                });
            }) 
        }
    }

    /**获取新手A引导 */
    getGuidanceIntroduceAById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`guidance.introduceA.${id}`)
    }

    /**获取新手B引导 */
    getGuidanceIntroduceBById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`guidance.introduceB.${id}`)
    }
    
    /**获取触发引导 */
    getGuidanceTriggerIntroduceById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`guidance_trigger.introduceB.${id}`)
    }

    /**活动重心 */
    getActiveCenterById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`active_center.name.${id}`)
    }
    
    /**欢乐捕鱼任务名称 */
    getHappyFishingTaskById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`active_happyfishing_task.name.${id}`)
    }

    /**免费鱼币名称 */
    getFreeCoinNameById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`free_coin.name.${id}`)
    }

    /**免费鱼币描述 */
    getFreeCoinDescById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`free_coin.describe.${id}`)
    }

    /**免费鱼币名称 */
    getFreeExchangeNameById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`free_exchange.name.${id}`)
    }

    /**免费鱼币描述 */
    getFreeExchangeDescById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`free_exchange.describe.${id}`)
    }

    /**游戏任务名称 */
    getGameDrawTaskConfById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`game_draw_task.text.${id}`)
    }

    /**新手成长任务名称 */
    getNewGrowTaskNameById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`new_grow_task.text.${id}`)
    }

    /**房间名称 */
    getRoomNameById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`room.name.${id}`)
    }

    /**捕鱼豪华礼盒名称 */
    getShipLogGiftDescById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`ship_log_gift.text.${id}`)
    }

    /**航海日记任务名称 */
    getShipLogTaskById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`ship_log_task.text.${id}`)
    }

    /**每日任务名称 */
    getTaskEveryDayNameById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`task_everyday.name.${id}`)
    }

    /**每日任务描述 */
    getTaskEveryDayDescById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`task_everyday.text.${id}`)
    }

    /**模块描述 */
    getTextConfById(id:number){
        let languageConfig = window["config_ctr"].getLanguageRometeMsg(`text.announcement_txt.${id}`);
        if(languageConfig){
            return window["config_ctr"].getLanguageRometeMsg(`text.announcement_txt.${id}`)
        }else{
            return new Promise<any>((resolve)=>{
                GlobalCsvData.getInstance().analysislanguageConf(()=>{
                    resolve(window["config_ctr"].getLanguageRometeMsg(`text.announcement_txt.${id}`));
                });
            }) 
        }
    }

    /**走马灯描述 */
    getMarqueeTextConfById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`marquee.announcement_txt.${id}`)
    }

    /**每日任务描述 */
    getVipConfById(id:number){
        return window["config_ctr"].getLanguageRometeMsg(`VIP.text.${id}`)
    }

    /**邮件描述 */
    getEmailConfById(id:number, subKey:string):string{
        return window["config_ctr"].getLanguageRometeMsg(`email.${subKey}.${id}`)[0];
    }
    /**获取快三玩法类型 */
    getKSTypeById(id:number):string{
        return window["config_ctr"].getLanguageRometeMsg(`bet_type.type.${id}`)[0];
    }
    /**获取快三玩法名字 */
    getKSNameById(id:number):string{
        return window["config_ctr"].getLanguageRometeMsg(`bet_type.name.${id}`)[0];
    }
    /**获取天命赐福获取方式文字 */
    getGodsSourceById(id:number,param:string):string{
        return window["config_ctr"].getLanguageRometeMsg(`active_god_source.${param}.${id}`)[0];
    }
}