

window["gameData_ctr"] = {
    playerInfo: null,//玩家信息
    systemOffsetMs: 0,//系统跟本地时间偏差值
    accountInfo:{},
    roomId: 0,//房间id
    temppsd:0,
    //玩家信息
    setPlayerInfo(playerInfo: any) {
        if(!playerInfo){
            this.playerInfo = playerInfo
            return
        }
        if(playerInfo["playerIcon"]){
            playerInfo.playerId = playerInfo["playerIcon"].playerId;
            playerInfo.nickName = playerInfo["playerIcon"].name;
            playerInfo.icon = playerInfo["playerIcon"].icon;
            playerInfo.sex = playerInfo["playerIcon"].sex;
            playerInfo.showId = playerInfo["playerIcon"].showId;
            playerInfo.vip = playerInfo["playerIcon"].vip;
            playerInfo.vipt = Number(playerInfo["playerIcon"].titleId - 205000);
            let date = new Date(Number(playerInfo.createTime));
            console.log("注册时间",date)
            playerInfo.createTime = date;
        }
        this.playerInfo = playerInfo; // playerIcon
    },
    getPlayerInfo() {
        return this.playerInfo;
    },
    getSystemOffsetMs() {
        return this.systemOffsetMs;
    },
    setSystemOffsetMs(timeMs: number) {
        this.systemOffsetMs = timeMs;
    },
    //房间ID
    setRoomId(id: number) {
        this.roomId = id;
        if(id == -1){
            this.gameType = id;
        }
    },
    getRoomId() {
        return this.roomId;
    },
    setAccountInfo(ac){        
        if(this.temppsd && Number(this.temppsd) > 0){
            let psd = btoa(this.temppsd);
            window["Util"].saveDate("accountInfo",JSON.stringify({account:ac,psd:psd}))
        }
        
    },
    getAccountInfo(){
        let data = window["Util"].getDate("accountInfo");
        if(data){
            return JSON.parse(data);
        }
        return false;
    }
}