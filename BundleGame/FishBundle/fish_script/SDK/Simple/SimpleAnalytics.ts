import * as SDK from './SimpleInterface'
import SimpleUtils from './SimpleUtils';

export default class SimpleAnalytics {
    adapter:SDK.SimpleBridge
    constructor(adapter:SDK.SimpleBridge){
        this.adapter = adapter;
    }

    sendLog(ev: string, params: {}): boolean {
        this.adapter.log(ev,params);
        return true;
    }

    //helpful log
    /*
    * store  GooglePlay or AppleAppStore
    * transactionID // 支付订单id,用于去重
    * productID 品相id
    * purchaseDate 购买日期 2020-01-01 00:00:00 格式
    * currency 货币 CNY USD etc
    * priceString $0.99 带上符合显示的
    * price 类似 0.99 6.99
    */

    logPaySuccess(store:String, transactionID:String, productID:String,purchaseDate:Date, price:Number, priceString:String, currency:String )
    {
        var dateStr = SimpleUtils.toGmtString(purchaseDate);
        var param = {
            "store":store,
            "transactionID": transactionID,
            "productID": productID,
            "purchaseDate": dateStr,
            "currency": currency,
            "priceString": priceString,
            "price": price.toFixed(5)
        }
        this.sendLog("pay_success", param);
    }
}