// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
import HttpRequest from "../NetWork/Http/HttpRequest";

window["DD_LOG"] = {
    dd_data:[],
    add(name:string){
        // window["DD_LOG"].dd_data
        let num = this.getdata(name)
        let msg = window["DD_Details"].dd_data[name]
        let newdata = {
            name:name,
            msg:msg,
            count:num+1
        }
        console.log("新增打点",newdata)
        if(num > 0){
            for (let index = 0; index < this.dd_data.length; index++) {
                let dat = this.dd_data[index];
                if(dat["name"] == name){
                    this.dd_data[index] = newdata
                }
            }
        }else{
            this.dd_data.push(newdata)
        }
        
    },
    addWithMsg(name:string,gamemsg:string){
        // window["DD_LOG"].dd_data
        let num = this.getdata(name)
        let newdata = {
            name:name,
            msg:gamemsg,
            count:num+1
        }
        console.log("新增打点",newdata)
        if(num > 0){
            for (let index = 0; index < this.dd_data.length; index++) {
                let dat = this.dd_data[index];
                if(dat["name"] == name){
                    this.dd_data[index] = newdata
                }
            }
        }else{
            this.dd_data.push(newdata)
        }
    },
    updateAdd(){

    },
    getdata(name:string){
        let count = 0
        this.dd_data.forEach(element => {
            if(element["name"] == name){
                count = element["count"]
            }
        });

        return count
    },
    up_lode(){
        if(this.dd_data.length > 0){
            let updata = {
                "playerId":Number(window["net_ctr"].getPlayId()),
                "vip":Number(window["net_ctr"].getPlayerVip()),
                "gold":Number(window["net_ctr"].getPlayCoin()),
                "deviceType":window["net_ctr"].getDevice(),
                "deviceId":window["net_ctr"].getDeviceId1(),
                "data":this.dd_data
            }
    
            let url = "http://" + window["net_ctr"].WEB_SOCKET_CONFIG.host + ":" + window["net_ctr"].WEB_SOCKET_CONFIG.port + "/usercenter/playerUpload2"
            console.log("打点上报:",updata)
            //上传
            HttpRequest.HttpPost(url,updata).then(function(response:any) {
                this.clearndata();
                console.log("打点上报成功。清理数据",response);
                }.bind(this), function() {
                    this.clearndata();
                    // console.log("大点上报成功1。清理数据");
                }.bind(this))
        }
        
    },
    clearndata(){
        this.dd_data = []
    }
}