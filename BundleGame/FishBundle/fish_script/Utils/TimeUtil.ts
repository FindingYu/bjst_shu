import { i18nMgr } from "../i18n/i18nMgr";

/*
     *将时间切割："2017-05-24 13:08:53"
     * 返回 {year:2071,month:5,day:24}
     */
export function splitTimeStr(str: string) {
    var yearMonthStr = str.split("-");
    var dayStr = yearMonthStr[2].split(" ");
    var obj = {
        year: parseInt(yearMonthStr[0]),
        month: parseInt(yearMonthStr[1]),
        day: parseInt(dayStr[0])
    };
    return obj;
}

//得到标准时区的时间的函数
export function getLocalTime(i ?: any | 8) {
    //参数i为时区值数字，比如北京为东八区则输进8,西5输入-5
    if (typeof i !== 'number') return;
    var d = new Date();
    //得到1970年一月一日到现在的秒数
    var len = d.getTime();
    //本地时间与GMT时间的时间偏移差
    var offset = d.getTimezoneOffset() * 60000;
    //得到现在的格林尼治时间
    var utcTime = len + offset;
    return new Date(utcTime + 3600000 * i);
}

//index 时区（东八区 index = 8） 和协调时间相差的时区。time 时间戳
export function getTimeByTimeZone(time: any, index: any) {
    if (typeof index !== 'number') return;
    var d = new Date();
    //本地时间与GMT时间的时间偏移差
    var offset = d.getTimezoneOffset() * 60000;
    //得到现在的格林尼治时间
    var utcTime = time + offset;
    return new Date(utcTime + 3600000 * index);
}

//通过时间戳 返回 格式化时间 2017/06/26 19:09:00
export function getTimeFormatYear(cdt: any) {
    var curYear = cdt.getFullYear();
    var curMonth = cdt.getMonth() + 1;
    var curDay = cdt.getDate();
    var curHour = cdt.getHours();
    var curMinutes = cdt.getMinutes();
    curMinutes = curMinutes >= 10 ? curMinutes : "0" + curMinutes;
    var curSecond = cdt.getSeconds();
    curSecond = curSecond >= 10 ? curSecond : "0" + curSecond;
    return curYear + "/" + curMonth + "/" + curDay + "-" + curHour + ":" + curMinutes + ":" + curSecond;
}

//通过时间戳 返回 格式化时间 2017年6月26日
export function getZHTimeFormatYear(cdt: any) {
    var curYear = cdt.getFullYear();
    var curMonth = cdt.getMonth() + 1;
    var curDay = cdt.getDate();
    
    return curYear + i18nMgr._getLabel("nian") + curMonth + i18nMgr._getLabel("yue") + curDay + i18nMgr._getLabel("ri")
}

export function getTimeFormatDay(s:any){
    var hours  = Math.floor(s/3600) ;
    var minutes = Math.floor(s/60)%60  ;
    var seconds  = s%60 ;
    if (hours <= 0 ) {
        return (minutes < 10 ? "0" + minutes : minutes) + ":" + (seconds < 10 ? "0" + seconds : seconds)
    }else{
        return (hours < 10 ? "0" + hours : hours) + ":" + (minutes < 10 ? "0" + minutes : minutes) + ":" + (seconds < 10 ? "0" + seconds : seconds)
    }
}
/**
 * 倒计时
 * @param endTimeN 结束时间
 * @param offsetMs 服务器时间偏差
 * @return {d:number,h:number,m:number,s:number,seconds:number}
 */
export function getCountDown(endTimeN:number,offsetMs:number):{d:number,h:number,m:number,s:number,seconds:number}{
    let endTime = new Date(Number(endTimeN));
    let seconds = Number((endTime.getTime() - (Number(new Date().getTime()) + offsetMs)) / 1000);//两个时间点的时间差(秒)
    let d = Number.parseInt((seconds / 3600 / 24) +"");//得到天数
    let h = Number.parseInt((seconds / 3600 % 24) + "");//小时
    let m = Number.parseInt((seconds / 60 % 60) + "");//分钟
    let s = Number.parseInt((seconds % 60) + "");//秒
    
    return { d : d , h : h , m : m , s : s , seconds : seconds };
}

/**
 * 获取两个时间戳相差的天数
 * @param date_1 开始时间的时间戳
 * @param date_2 结束时间的时间戳
 * @returns 
 */
export function getDiffDay(date_1:number, date_2:number) {

    let diffDate = date_2 - date_1 // 取相差毫秒数的绝对值
    let curDate = new Date(date_1);
    let seconds = 24 * 60 * 60 - (curDate.getHours() * 60 * 60 + curDate.getMinutes() * 60 + curDate.getSeconds());
    seconds *= 1000;//开始时间离当前结束还有多少毫秒
    if(diffDate <= seconds){
        return 0;//当天
    }else{
        return Math.ceil((diffDate - seconds) / (1000 * 3600 * 24)) // 向上取整 
    }
}

export let TIMEZONE = 8;

//时区 这里是按照美东时间 -4 时区 万利版本用北京时区
if (navigator.userAgent.indexOf("APP_Type/wlcasino") > -1) {
    TIMEZONE = 8;
} else {
    TIMEZONE = -4;
}

/**
时间格式化
*/
export function formatDate(val) {
    var date = new Date(Number(val)); //时间戳为10位需*1000，时间戳为13位的话不需乘1000
    var Y = date.getFullYear();
    var M = (date.getMonth() + 1 < 10 ? "0" + (date.getMonth() + 1) : date.getMonth() + 1);
    var D = date.getDate();
    var h = date.getHours();
    var m = date.getMinutes();
    var s = (date.getSeconds() < 10 ? "0" + (date.getSeconds()) : date.getSeconds());
    return {Y:Y,M:M,D:D,h:h,m:m,s:s};
}

/**
 * @description 得到本月、上月、下月的起始、结束日期
 * @param {String} type 有两种选择，"s"代表开始,"e"代表结束
 * @param {Number} months 不传或0代表本月，-1代表上月，1代表下月
*/
export function getCurMonth(type):{Y:number,M:number,D:number,h:number,m:number,s:number} {
    const now = new Date(); // 当前日期
    let nowYear = now.getFullYear(); // 当前年
    const nowMonth = now.getMonth(); // 当前月
    nowYear += (nowYear < 2000) ? 1900 : 0;  let result;
    if (type === 's') {
        const monthStartDate = new Date(nowYear, nowMonth, 1);
        result = this.formatDate(monthStartDate);
    } else {
        const monthStartDate = new Date(nowYear, nowMonth, 1);
        const monthEndDate = new Date(nowYear, nowMonth + 1, 1);
        const days = (monthEndDate.getTime() - monthStartDate.getTime()) / (1000 * 60 * 60 * 24);
        result = this.formatDate(new Date(nowYear, nowMonth, days));
    }
    return result;
}  