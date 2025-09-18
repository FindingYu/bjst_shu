import { GAME_MSG_TYPE } from "../../../Config/MessageType";
import { FoodType, PLAYER_INFO_ITEM } from "../../../Data/GlobalDefine";
import GlobalUserData from "../../../Data/GlobalUserData";
import EventDispatcher from "../../../Manager/EventDispatcher";
import PopupManager from "../../../Manager/PopupManager";
import FoodCallItem from "./FoodCallItem";

const {ccclass, property} = cc._decorator;

@ccclass
export default class FoodCall extends cc.Component {

    @property(cc.Node)
    foodItems:cc.Node = null;

    @property(cc.Prefab)
    foodCallItem: cc.Prefab = null;

    public isShow:boolean = false 

    onLoad(){
        EventDispatcher.register(GAME_MSG_TYPE.EVENT_ACTIVE_FOOD, this.respones, this);
    }

    onDestroy(){
        EventDispatcher.remove(GAME_MSG_TYPE.EVENT_ACTIVE_FOOD, this);
    }

    respones(eventName:string,data:any){
        if (data.playerId == window["net_ctr"].getPlayId()) {
            if (eventName == GAME_MSG_TYPE.EVENT_ACTIVE_FOOD) {
                for (let index = 0; index < data.items.length; index++) {
                    if (data.items[index].itemId >= PLAYER_INFO_ITEM.MAPO_TOUFU && 
                        data.items[index].itemId <= PLAYER_INFO_ITEM.WHITE_GOURD) {
                        let foodItem = this.foodItems.getChildByName("content").getChildByName(data.items[index].itemId.toString())
                        if (!cc.isValid(foodItem)) {
                            foodItem = cc.instantiate(this.foodCallItem)   
                            foodItem.name = data.items[index].itemId.toString()
                            this.foodItems.getChildByName("content").addChild(foodItem)
                        } 
    
                        let foodItemCom = foodItem.getComponent(FoodCallItem)
                        foodItemCom.setFoodInfo(data.items[index])
                    }
                }
            }
    
            this.scheduleOnce(this.switchShow,0)
        }
    }

    switchShow(){
        this.foodItems.width = this.foodItems.getChildByName("content").width
        this.foodItems.getChildByName("food_btn").x = -this.foodItems.width/2
        this.foodItems.stopAllActions();
        if (this.isShow) {
            this.isShow = false
            cc.tween(this.foodItems)
                .to(0.2 , { x : 0} )
                .call(()=>{
                    this.foodItems.active = false;
                })
                .start();
        }else{
            this.isShow = true
            this.foodItems.active = true;
            cc.tween(this.foodItems).to(0.2 , { x : this.foodItems.width} ).start();
        }
    }

    updateFoodNum(id: any, num: number,showTips:boolean = false){
        let foodItem = this.foodItems.getChildByName("content").getChildByName(id.toString())
        if (cc.isValid(foodItem)) {
            let foodItemCom = foodItem.getComponent(FoodCallItem)
            foodItemCom.updateFoodInfo({itemId:id,num:num})

            if (showTips) {
                cc.tween(foodItem).to(0.192, { scale:1.1}).
                    to(0.192, { scale: 1.0 }).to(0.192, { scale: 1.1 }).to(0.192, { scale: 1.0 }).start();
            }
        }
    }

    showFood(){
        if(!PopupManager.getInstance().checkInterval()) return;
        PopupManager.getInstance().showFoodUI({type:FoodType.HOUSE})
    }

    getIsNoShow(){
        return !this.isShow && this.foodItems.x == 0;
    }
}