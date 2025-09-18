const { ccclass, property } = cc._decorator;

@ccclass
export default class RotatingCircle extends cc.Component {

    @property(cc.Node)
    circleNode: cc.Node = null;  // 圆圈的节点

    @property([cc.Node])
    buttons: cc.Node[] = [];     // 围绕圆圈的按钮数组

    private isDraggingCircle: boolean = false; // 标记是否拖动圆圈
    private isDraggingButton: boolean = false;  // 标记是否拖动按钮
    private startAngle: number = 0;

    onLoad() {
        this.updateButtonPositions();

        this.circleNode.on(cc.Node.EventType.TOUCH_START, this.onCircleTouchStart, this);
        this.circleNode.on(cc.Node.EventType.TOUCH_MOVE, this.onCircleTouchMove, this);
        this.circleNode.on(cc.Node.EventType.TOUCH_END, this.onCircleTouchEnd, this);
        this.circleNode.on(cc.Node.EventType.TOUCH_CANCEL, this.onCircleTouchEnd, this);

        this.buttons.forEach(button => {
            button.on(cc.Node.EventType.TOUCH_START, this.onButtonTouchStart, this);
            // button.on(cc.Node.EventType.TOUCH_MOVE, this.onButtonTouchMove, this);
            button.on(cc.Node.EventType.TOUCH_END, this.onButtonTouchEnd, this);
            button.on(cc.Node.EventType.TOUCH_CANCEL, this.onButtonTouchEnd, this);
        });
    }

    updateButtonPositions() {
        let radius = this.circleNode.width / 2;  // 获取圆圈的半径
        let buttonCount = this.buttons.length;   // 获取按钮数量

        this.buttons.forEach((button, index) => {
            let angle = (index / buttonCount) * 2 * Math.PI;
            let x = radius * Math.cos(angle);
            let y = radius * Math.sin(angle);
            button.setPosition(x, y);
            button.angle = 0;  // 确保按钮始终朝上
        });
    }

    firstpos=null
    onCircleTouchStart(event: cc.Event.EventTouch) {
        if (!this.isDraggingButton) {
            this.isDraggingCircle = true;

            let touchPos = event.getLocation();
            let localPos = this.circleNode.convertToNodeSpaceAR(touchPos);
            this.firstpos = touchPos
            this.startAngle = Math.atan2(localPos.y, localPos.x);  // 获取触摸开始时的角度
        }
    }

    // onCircleTouchMove(event: cc.Event.EventTouch) {
    //     if (this.isDraggingCircle) {
    //         let touchPos = event.getLocation();
    //         // let localPos = this.circleNode.convertToNodeSpaceAR(touchPos);

    //         // let newAngle = Math.atan2(localPos.y, localPos.x);
    //         // let deltaAngle = newAngle - this.startAngle;
    //         // let deltaAngleDeg = cc.misc.radiansToDegrees(deltaAngle);

    //         // this.circleNode.angle += deltaAngleDeg;
            

    //         // this.buttons.forEach(button => {
    //         //     button.angle -= deltaAngleDeg;
    //         // });

    //         // this.startAngle = newAngle;

    //         if(this.firstpos.y  > touchPos.y){
    //             this.isDraggingCircle = false
    //             // 向下
    //             for (let index = 0; index < this.buttons.length; index++) {
    //                 let element = this.buttons[index];
    //                 if(element.getComponent(cc.Toggle).isChecked){
    //                     let newindex = index - 1
    //                     if(newindex < 0){
    //                         newindex = 9
    //                     }

    //                     console.log("1111111")
    //                     console.log(newindex,this.buttons[newindex])
    //                     this.rotateButtonToRight(this.buttons[newindex])
    //                 }
    //             }
    //         }else if(this.firstpos.y  < touchPos.y){
    //             this.isDraggingCircle = false
    //             for (let index = 0; index < this.buttons.length; index++) {
    //                 let element = this.buttons[index];
    //                 if(element.getComponent(cc.Toggle).isChecked){
    //                     let newindex = index + 1
    //                     if(newindex > 9){
    //                         newindex = 0
    //                     }

    //                     console.log("2222222")
    //                     console.log(newindex,this.buttons)
    //                     this.rotateButtonToRight(this.buttons[newindex])
    //                 }
    //             }
    //         }
    //     }
    // }



    onCircleTouchMove(event: cc.Event.EventTouch) {
        if (this.isDraggingCircle) {
            let touchPos = event.getLocation();
    
            // 计算起始触摸位置和当前触摸位置的距离
            let delta = touchPos.sub(this.firstpos);  // 计算两点之间的向量差
            let distance = delta.mag();               // 获取向量的模（即距离）
    
            // 只有当移动超过5个像素时才触发旋转逻辑
            if (distance > 5) {
                // 停止拖动，防止多次触发
                this.isDraggingCircle = false;
    
                // 根据触摸移动的方向判断是向上还是向下滑动
                if (delta.y < 0) {
                    // 向下滑动
                    for (let index = 0; index < this.buttons.length; index++) {
                        let element = this.buttons[index];
                        if (element.getComponent(cc.Toggle).isChecked) {
                            

                            let newindex = index + 1;
                            if (newindex >= this.buttons.length) {
                                newindex = 0; // 循环到第一个按钮
                            }
    
                            console.log("向下滑动 -> 旋转到新按钮：", newindex, this.buttons[newindex]);
                            this.rotateButtonToRight1(this.buttons[newindex]);
                            // this.buttons[newindex].getComponent(cc.Toggle).isChecked = true


                            let toggle = this.buttons[newindex].getComponent(cc.Toggle);
            
                            if (toggle) {
                                if (!toggle.isChecked) {
                                    toggle.isChecked = true;  // 强制将 isChecked 设置为 true

                                    // 手动执行第一个事件处理函数
                                    if (toggle.checkEvents.length > 0) {
                                        const event = toggle.checkEvents[0];  // 获取第一个事件
                                        const customEventData = event.customEventData; // 获取 customEventData
                                        
                                        console.log("Custom Event Data:", customEventData); // 打印或使用 customEventData
                                        
                                        cc.game.emit("rotationselectgame",customEventData);
                                    }
                                }
                            }


                            break;
                        }
                    }
                } else if (delta.y > 0) {
                    // 向上滑动
                    for (let index = 0; index < this.buttons.length; index++) {
                        let element = this.buttons[index];
                        if (element.getComponent(cc.Toggle).isChecked) {
                            let newindex = index - 1;
                            if (newindex < 0) {
                                newindex = this.buttons.length - 1; // 循环到最后一个按钮
                            }
    
                            console.log("向上滑动 -> 旋转到新按钮：", newindex, this.buttons[newindex]);
                            this.rotateButtonToRight1(this.buttons[newindex]);
                            // this.buttons[newindex].getComponent(cc.Toggle).isChecked = true



                            let toggle = this.buttons[newindex].getComponent(cc.Toggle);
            
                            if (toggle) {
                                if (!toggle.isChecked) {
                                    toggle.isChecked = true;  // 强制将 isChecked 设置为 true

                                    // 手动执行第一个事件处理函数
                                    if (toggle.checkEvents.length > 0) {
                                        const event = toggle.checkEvents[0];  // 获取第一个事件
                                        const customEventData = event.customEventData; // 获取 customEventData
                                        
                                        console.log("Custom Event Data:", customEventData); // 打印或使用 customEventData
                                        
                                        cc.game.emit("rotationselectgame",customEventData);
                                    }
                                }
                            }
                            break;
                        }
                    }
                }
            }
        }
    }
    


    
    
    

    onCircleTouchEnd(event: cc.Event.EventTouch) {
        this.isDraggingCircle = false;
        console.log("松开拖动");
    
        // // 找到 y 最接近 0 且 x 大于 0 的按钮
        // let closestButton = this.getClosestButtonToRight();
        
        // if (closestButton) {
        //     // closestButton.getComponent(cc.Toggle).isChecked = true
        //     let toggle = closestButton.getComponent(cc.Toggle);
            
        //     if (toggle) {
        //         if (!toggle.isChecked) {
        //             toggle.isChecked = true;  // 强制将 isChecked 设置为 true

        //             // 手动执行第一个事件处理函数
        //             if (toggle.checkEvents.length > 0) {
        //                 const event = toggle.checkEvents[0];  // 获取第一个事件
        //                 const customEventData = event.customEventData; // 获取 customEventData
                        
        //                 console.log("Custom Event Data:", customEventData); // 打印或使用 customEventData
                        
        //                 cc.game.emit("rotationselectgame",customEventData);
        //             }
        //         }
        //     }
        //     this.rotateButtonToRight(closestButton);  // 调用旋转方法
        // }
    }
    
    // 获取 y 最接近 0 且 x 大于 0 的按钮
    getClosestButtonToRight(): cc.Node {
        let closestButton: cc.Node = null;
        let minY = Number.MAX_VALUE;  // 用于存储最小的 y 值
    
        this.buttons.forEach(button => {
            let buttonWorldPos = button.convertToWorldSpaceAR(cc.Vec2.ZERO);  // 获取按钮的世界坐标
            let circleWorldPos = this.circleNode.convertToWorldSpaceAR(cc.Vec2.ZERO);  // 获取圆圈的世界坐标
    
            // 计算按钮相对于圆心的局部坐标
            let localX = buttonWorldPos.x - circleWorldPos.x;
            let localY = buttonWorldPos.y - circleWorldPos.y;
    
            // 找到 x 大于 0 且 y 最接近 0 的按钮
            if (localX > 0 && Math.abs(localY) < minY) {
                minY = Math.abs(localY);
                closestButton = button;
            }
        });
    
        return closestButton;
    }
    

    onButtonTouchStart(event: cc.Event.EventTouch) {
        // this.isDraggingCircle = false;
        // this.isDraggingButton = true;
        // let touchPos = event.getLocation();
        // let button = event.currentTarget;
        // this.startAngle = this.getButtonAngle(button); // 设置开始角度为按钮的角度

        this.buttons.forEach(button => {
            button.getComponent(cc.Toggle).interactable = true;
        });
        this.isDraggingButton = false;
        let button = event.currentTarget;
        console.log("点击按钮:", button);

        
        this.rotateButtonToRight1(button);  // 调用旋转方法
        let toggle = button.getComponent(cc.Toggle);
            
        if (toggle) {
            if (!toggle.isChecked) {
                toggle.isChecked = true;  // 强制将 isChecked 设置为 true

                // 手动执行第一个事件处理函数
                if (toggle.checkEvents.length > 0) {
                    const event = toggle.checkEvents[0];  // 获取第一个事件
                    const customEventData = event.customEventData; // 获取 customEventData
                    
                    console.log("Custom Event Data:", customEventData); // 打印或使用 customEventData
                    
                    cc.game.emit("rotationselectgame",customEventData);
                }
            }
        }
    }

    onButtonTouchMove(event: cc.Event.EventTouch) {
        if (this.isDraggingButton) {
            // 禁用按钮的交互
            this.buttons.forEach(button => {
                button.getComponent(cc.Toggle).isChecked = false;
                button.getComponent(cc.Toggle).interactable = false;
            });

            let touchPos = event.getLocation();
            let localPos = this.circleNode.convertToNodeSpaceAR(touchPos);
    
            let newAngle = Math.atan2(localPos.y, localPos.x);
            let deltaAngle = newAngle - this.startAngle;
            let deltaAngleDeg = cc.misc.radiansToDegrees(deltaAngle);
    
            // 设置一个角度阈值，以减少不必要的更新
            const angleThreshold = 0; // 调整此值以平衡灵敏度和闪烁
            if (Math.abs(deltaAngleDeg) > angleThreshold) {
                this.circleNode.angle += deltaAngleDeg;
    
                // 更新按钮的角度
                this.buttons.forEach(button => {
                    button.angle -= deltaAngleDeg;  // 更新每个按钮的角度
                });
    
                this.startAngle = newAngle; // 更新起始角度
            }
        }
    }

    
    
    
    
    
    

    onButtonTouchEnd(event: cc.Event.EventTouch) {
        // 禁用按钮的交互
        // this.buttons.forEach(button => {
        //     button.getComponent(cc.Toggle).interactable = true;
        // });
        // this.isDraggingButton = false;
        // let button = event.currentTarget;
        // console.log("点击按钮:", button);
        // this.rotateButtonToRight1(button);  // 调用旋转方法
    }

    // // 自动旋转指定按钮到最右边的位置（y = 0，x > 0）
    rotateButtonToRight(button: cc.Node) {
        let buttonWorldPos = button.convertToWorldSpaceAR(cc.Vec2.ZERO);  // 获取按钮的世界坐标
        let circleWorldPos = this.circleNode.convertToWorldSpaceAR(cc.Vec2.ZERO);  // 获取圆圈的世界坐标

        // 计算按钮相对于圆心的角度
        let targetAngleRad = Math.atan2(buttonWorldPos.y - circleWorldPos.y, buttonWorldPos.x - circleWorldPos.x);
        let targetAngleDeg = cc.misc.radiansToDegrees(targetAngleRad);

        // 计算将按钮旋转到最右边需要的角度
        let angleToRotate = -targetAngleDeg;  // 最右边的按钮应处于0度位置

        // 旋转圆圈
        this.circleNode.angle += angleToRotate;

        // 更新每个按钮的旋转角度，确保它们保持朝上
        this.buttons.forEach(b => {
            b.angle -= angleToRotate;
        });
    }

    rotateButtonToRight1(button: cc.Node) {
        let buttonWorldPos = button.convertToWorldSpaceAR(cc.Vec2.ZERO);  // 获取按钮的世界坐标
        let circleWorldPos = this.circleNode.convertToWorldSpaceAR(cc.Vec2.ZERO);  // 获取圆圈的世界坐标
    
        // 计算按钮相对于圆心的角度
        let targetAngleRad = Math.atan2(buttonWorldPos.y - circleWorldPos.y, buttonWorldPos.x - circleWorldPos.x);
        let targetAngleDeg = cc.misc.radiansToDegrees(targetAngleRad);
    
        // 计算将按钮旋转到最右边需要的角度
        let angleToRotate = -targetAngleDeg;  // 最右边的按钮应处于0度位置
    
        // 使用 tween 来控制旋转动画
        cc.tween(this.circleNode)
            .to(0.1, { angle: this.circleNode.angle + angleToRotate })  // 0.5 秒旋转到目标角度
            .call(() => {
                // 在旋转动画完成后，更新每个按钮的旋转角度，确保它们保持朝上
                // this.buttons.forEach(b => {
                //     b.angle -= angleToRotate;
                // });
            })
            .start();

        this.buttons.forEach(element => {
            // 使用 tween 来控制旋转动画
            cc.tween(element)
                .to(0.1, { angle: element.angle - angleToRotate })  // 0.5 秒旋转到目标角度
                .call(() => {
                    // 在旋转动画完成后，更新每个按钮的旋转角度，确保它们保持朝上
                    // this.buttons.forEach(b => {
                    //     b.angle -= angleToRotate;
                    // });
                })
                .start();
        });
    }
    

    // 获取按钮相对于圆心的角度
    getButtonAngle(button: cc.Node): number {
        let buttonWorldPos = button.convertToWorldSpaceAR(cc.Vec2.ZERO);
        let circleWorldPos = this.circleNode.convertToWorldSpaceAR(cc.Vec2.ZERO);
        let angle = Math.atan2(buttonWorldPos.y - circleWorldPos.y, buttonWorldPos.x - circleWorldPos.x);
        return cc.misc.radiansToDegrees(angle);
    }
}
