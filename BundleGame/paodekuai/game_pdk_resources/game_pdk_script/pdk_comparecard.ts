// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
type Card = { value: number; point: number }; // 定义牌的类型

export class pdk_comparecard {
    private cards: Card[];

    constructor(cards: Card[]) {
        this.cards = cards;
    }

    // 1,单2，2对2 3三联对 4，4条
    //获取特殊拍牌型
    private getTeshuCards(mycards:Card[],type:number){
        let tesh = []
        let list = this.getCombinations(mycards,4) //四条
        let list1 = this.getCombinations(mycards,6) //三连对
        let list2 = this.getCombinations(mycards,8) //四连对
        
        if(type == 1){
            for (let index = 0; index < list.length; index++) {
                let element = list[index];
                this.cards = element
                let cardtype = this.getHandType(4)
                if(cardtype){
                    tesh.push(element)
                    
                }

            }

            for (let index = 0; index < list1.length; index++) {
                let element = list1[index];
                this.cards = element
                let cardtype = this.getHandType(5)
                if(cardtype){
                    tesh.push(element)
                    
                }
            }

            for (let index = 0; index < list2.length; index++) {
                let element = list2[index];
                this.cards = element
                let cardtype = this.getHandType(6)
                if(cardtype){
                    console.log("检测4连队",list2)
                    tesh.push(element)
                    
                }
            }
        }
        else if(type == 2){
            for (let index = 0; index < list.length; index++) {
                let element = list[index];
                this.cards = element
                let cardtype = this.getHandType(4)
                if(cardtype){
                    tesh.push(element)
                    
                }

            }

            for (let index = 0; index < list2.length; index++) {
                let element = list2[index];
                this.cards = element
                let cardtype = this.getHandType(6)
                console.log("四连对",cardtype)
                if(cardtype){
                    tesh.push(element)
                    
                }
            }
        }
        else if(type == 3){
            for (let index = 0; index < list.length; index++) {
                let element = list[index];
                this.cards = element
                let cardtype = this.getHandType(4)
                if(cardtype){
                    tesh.push(element)
                    
                }

            }

            for (let index = 0; index < list2.length; index++) {
                let element = list2[index];
                this.cards = element
                let cardtype = this.getHandType(6)
                if(cardtype){
                    tesh.push(element)
                    
                }
            }
        }
        else if(type == 4){

            for (let index = 0; index < list2.length; index++) {
                let element = list2[index];
                this.cards = element
                let cardtype = this.getHandType(6)
                if(cardtype){
                    tesh.push(element)
                    
                }
            }
        }    

        return tesh
    }

    //获取该牌型的所有牌组合
    public getAllCard(mycards:any,cardType:number,putcards:any,shunNum?:number){
        let list = []
        let newcards = []
        let max = this.getMaxCard(putcards)
        console.log("最大的牌",max)
        if(cardType == 1)
        {
            for (let index = 0; index < mycards.length; index++) {
                const element = mycards[index];
                let max1 = element
                if(this.isCardGreaterThan(max1,max)){
                    newcards.push([max1])
                }
            }

            if(max.value == 15){
                let teshu = this.getTeshuCards(mycards,1)
                for (let index = 0; index < teshu.length; index++) {
                    let element = teshu[index];
                    newcards.push(element)
                }
            }

            newcards = this.keepUniqueValueGroups(newcards)
            console.log("选中后的组合",newcards)
            let allnewlist = this.getBestCardsArray(newcards,mycards,cardType)
            
            return allnewlist
        }else if(cardType == 2){
            
            list = this.getCombinations(mycards,2)
            if(max.value == 15){
                let teshu = this.getTeshuCards(mycards,2)
                for (let index = 0; index < teshu.length; index++) {
                    let element = teshu[index];
                    newcards.push(element)
                }
            }
            
        }else if(cardType == 3){
            list = this.getCombinations(mycards,3)
            
        }else if(cardType == 4){
            list = this.getCombinations(mycards,4)
            let teshu = this.getTeshuCards(mycards,4)
            for (let index = 0; index < teshu.length; index++) {
                let element = teshu[index];
                newcards.push(element)
            }
            
        }else if(cardType == 5){
            list = this.getCombinations(mycards,6)
            let teshu = this.getTeshuCards(mycards,3)
            for (let index = 0; index < teshu.length; index++) {
                let element = teshu[index];
                newcards.push(element)
            }
            
        }else if(cardType == 6){
            list = this.getCombinations(mycards,8)
            
        }else if(cardType == 7){
            list = this.getCombinations(mycards,shunNum)
            
        }
        
        
        for (let index = 0; index < list.length; index++) {
            const element = list[index];
            this.cards = element
            let cardtype = this.getHandType(cardType)
            if(cardtype){
                
                let max1 = this.getMaxCard(this.cards)
                if(this.isCardGreaterThan(max1,max)){
                    newcards.push(element)
                }
                
            }
        }

        newcards = this.keepUniqueValueGroups(newcards)
        console.log("选中后的组合",newcards)
        let allnewlist = this.getBestCardsArray(newcards,mycards,cardType)
        
        return allnewlist
    }

    //判断整理后的牌是否已经有相同值的牌
    keepUniqueValueGroups(cardGroups: Card[][]): Card[][] {
        // 用于存储已出现的相同 value 集合
        const uniqueGroups: Set<string> = new Set();
        const result: Card[][] = [];
    
        // 遍历所有子数组
        for (const group of cardGroups) {
            // 提取子数组中的所有 value，并将其排序为字符串形式
            const values = group.map(card => card.value).sort((a, b) => a - b).join(',');
    
            // 如果这个 value 组合没有出现过，则保留
            if (!uniqueGroups.has(values)) {
                uniqueGroups.add(values);
                result.push(group);
            }
        }
    
        return result;
    }

    //获取最好牌型列表
    getBestCardsArray(cardslist:any,handCards:any,cardType:number)
    {
        let newList = []
        if(cardType == 1){
            for (let index = 0; index < cardslist.length; index++) {
                let cardData = cardslist[index][0];
                if(this.hasStraightWithCard1(handCards,cardData)){
                    if (!this.hasStraightWithCard(handCards,cardData)) {
                        newList.push([cardData])
                        console.log("不存在对子或顺子",handCards,cardData)
                    }
                    else{
                        console.log("存在对子或顺子",handCards,cardData)
                    }
                }else{
                    if (!this.hasPair(handCards,cardData) && !this.hasStraightWithCard(handCards,cardData)) {
                        newList.push([cardData])
                        console.log("不存在对子或顺子",handCards,cardData)
                    }
                    else{
                        console.log("存在对子或顺子",handCards,cardData)
                    }
                }
                
            }

            if(newList.length < 1){
                console.log("没有最优的牌")
                // newList = this.pokerSortMax(cardslist)
                return cardslist.sort((a, b) => a.value - b.value).reverse()
            }
            else{
                return newList
            }
        }
        else if(cardType == 2){
            for (let index = 0; index < cardslist.length; index++) {
                let cardData = cardslist[index][0];
                if (!this.hasThreeOfAKind(handCards,cardData) && !this.hasStraightWithCard1(handCards,cardData)) {
                    newList.push(cardslist[index])
                    console.log("不存在三条或顺子",handCards,cardData)

                }
                else{
                    console.log("存在三条或顺子",handCards,cardData)
                }
            }

            if(newList.length < 1){
                console.log("没有最优的牌")
                // newList = this.pokerSortMax(cardslist)
                return cardslist.sort((a, b) => a.value - b.value).reverse()
            }
            else{
                return newList
            }
        }
        else{
            newList = cardslist
        }

        return newList
    }


    // 判断是否存在对子
    hasPair(cards: any, card: any): boolean {
        // 检查数组中是否存在和给定牌相同 value 的另一张牌
        return cards.filter(c => c.value === card.value).length >= 2;
    }

    // 判断是否存在顺子（13-14-15不能组成顺子）
    hasStraightWithCard(cards: any, card: any): boolean {
        // console.log("查顺子",card,cards)
        let newCardlist = []
        let lastcard = null
        for (let index = 0; index < cards.length; index++) {
            let element = cards[index];
            if(lastcard)
            {
                if(element.value != lastcard.value){
                    newCardlist.push(element)
                }
            }else{
                newCardlist.push(element)
            }

            lastcard = element
        }

        let isHaveShun = false
        // console.log("所有牌",newCardlist)
        for (let index = 0; index < newCardlist.length; index++) {
            let element = newCardlist[index];
            if(card.value == element.value){
                
                //前两张
                if(index-2 >= 0){
                    let card1 = newCardlist[index - 2]
                    // console.log("前两张",card1,card)
                    if(card1.value+2 == card.value && card.value != 15){
                        // 当前已经可以组成顺子。检测是否要拆
                        //当自己是对子的情况
                        if(this.hasPair(cards, card) && (!this.hasPair(cards, newCardlist[index - 2]) && !this.hasPair(cards, newCardlist[index - 1]))){
                            //自己是对子。另外两张对子牌存在对子。要拆掉
                            
                        }else if(!this.hasPair(cards, card) && (this.hasPair(cards, newCardlist[index - 2]) && this.hasPair(cards, newCardlist[index - 1]))){
                            //自己不是对子。另外两张顺都是对子的情况要拆掉
                            if(index - 3 >= 0){
                                if(newCardlist[index - 3].value == card.value-3){
                                    return true
                                }
                            }
                        }
                        else{
                            console.log("成顺1",card)
                            return true
                        }


                        
                    }
                }

                // 前后各一张
                if(index-1 >= 0 && index + 1 < newCardlist.length){
                    let card1 = newCardlist[index - 1]
                    let card2 = newCardlist[index + 1]
                    if(card1.value+1 == card.value && card2.value-1 == card.value && card2.value != 15){

                        //当自己是对子的情况
                        if(this.hasPair(cards, card) && (!this.hasPair(cards,card1) && !this.hasPair(cards, card2))){
                            //自己是对子。另外两张对子牌存在对子。要拆掉
                            
                        }else if(!this.hasPair(cards, card) && (this.hasPair(cards, card1) && this.hasPair(cards, card2))){
                            //自己不是对子。另外两张顺都是对子的情况要拆掉
                            

                        }
                        else{
                            console.log("成顺2",card)
                            return true
                        }
                    }
                }

                //后两张
                if(index+2 < newCardlist.length){
                    let card1 = newCardlist[index + 2]
                    if(card1.value-2 == card.value && card1.value != 15){

                        //当自己是对子的情况
                        if(this.hasPair(cards, card) && (!this.hasPair(cards, newCardlist[index + 2]) && !this.hasPair(cards, newCardlist[index + 1]))){
                            //自己是对子。另外两张对子牌存在对子。要拆掉
                
                        }else if(!this.hasPair(cards, card) && (this.hasPair(cards, newCardlist[index + 2]) && this.hasPair(cards, newCardlist[index + 1]))){
                            //自己不是对子。另外两张顺都是对子的情况要拆掉
                            if(index + 3 < newCardlist.length){
                                if(newCardlist[index + 3].value == card.value+3 && card.value+3 != 15){
                                    return true
                                }
                            }
                        }
                        else{
                            console.log("成顺3",card)
                            return true
                        }
                    }
                }
            }
        }
    
        // 未找到顺子
        return false;
    }



    // 判断是否存在顺子（13-14-15不能组成顺子）
    hasStraightWithCard1(cards: any, card: any): boolean {
        // console.log("查顺子",card,cards)
        let newCardlist = []
        let lastcard = null
        for (let index = 0; index < cards.length; index++) {
            let element = cards[index];
            if(lastcard)
            {
                if(element.value != lastcard.value){
                    newCardlist.push(element)
                }
            }else{
                newCardlist.push(element)
            }

            lastcard = element
        }

        let isHaveShun = false
        // console.log("所有牌",newCardlist)
        for (let index = 0; index < newCardlist.length; index++) {
            let element = newCardlist[index];
            if(card.value == element.value){
                
                //前两张
                if(index-2 >= 0){
                    let card1 = newCardlist[index - 2]
                    // console.log("前两张",card1,card)
                    if(card1.value+2 == card.value && card.value != 15){
                        // 当前已经可以组成顺子。检测是否要拆
                        return true

                        
                    }
                }

                // 前后各一张
                if(index-1 >= 0 && index + 1 < newCardlist.length){
                    let card1 = newCardlist[index - 1]
                    let card2 = newCardlist[index + 1]
                    if(card1.value+1 == card.value && card2.value-1 == card.value && card2.value != 15){

                        return true
                    }
                }

                //后两张
                if(index+2 < newCardlist.length){
                    let card1 = newCardlist[index + 2]
                    if(card1.value-2 == card.value && card1.value != 15){

                        return true
                    }
                }
            }
        }
    
        // 未找到顺子
        return false;
    }


    // 判断是否存在三条
    hasThreeOfAKind(cards: Card[], card: Card): boolean {
        // 统计手牌中与给定牌 value 相同的数量
        const count = cards.filter(c => c.value === card.value).length;
    
        // 如果数量为 3，则是三条
        return count == 3;
    }

    // 判断 a 牌是否比 b 牌大
    isCardGreaterThan(a: any, b: any): boolean {
        if (a.value > b.value) {
            return true;
        } else if (a.value === b.value) {
            return a.point > b.point; // value 相同时，比较 point
        } else {
            return false;
        }
    }

    // 获取本组牌的最大牌并返回牌对象
    getMaxCard(cards: any) {
        if (cards.length === 0) {
            return null;  // 如果牌组为空，返回 null
        }
    
        // 使用 reduce 遍历找到最大值牌对象
        return cards.reduce((maxCard: any, currentCard: any) => {
            if (currentCard.value > maxCard.value) {
                return currentCard;
            } else if (currentCard.value === maxCard.value) {
                // 如果 value 相同，比较 point
                return currentCard.point > maxCard.point ? currentCard : maxCard;
            } else {
                return maxCard;
            }
        });
    }

    getCombinations<T>(arr: T[], combinationSize: number): T[][] {
        let result: T[][] = [];
    
        function helper(start: number, currentCombo: T[]) {
            // 当组合大小达到要求时，将组合添加到结果中
            if (currentCombo.length === combinationSize) {
                result.push([...currentCombo]);
                return;
            }
    
            // 从数组中选择元素，递归构建组合
            for (let i = start; i < arr.length; i++) {
                currentCombo.push(arr[i]);
                helper(i + 1, currentCombo);
                currentCombo.pop();  // 回溯，移除最后一个元素以生成新组合
            }
        }
    
        helper(0, []);
        return result;
    }

    public getHandType(cardtype:number) {
        const cardCount: { [key: number]: number } = {}; // 记录每种牌的数量

        // 统计每种牌的数量
        for (const card of this.cards) {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        }

        const uniqueCards = Object.keys(cardCount).map(Number); // 获取唯一的牌值
        uniqueCards.sort((a, b) => a - b); // 排序

        // 判断牌型
        const handType = this.determineHandType(cardCount, cardtype);

        return handType;
    }

    

    private determineHandType(cardCount: { [key: number]: number }, cardtype: number) {
        const counts = Object.values(cardCount);

        // 检查四条
        if (cardtype == 4) {
            return this.isFourOfAKind();
        }

        // 检查三条
        if (cardtype == 3) {
            return this.isThreeOfAKind();
        }

        // 检查三连对
        if (cardtype == 5) {
            return this.isThreeLinkedPair();
        }

        // 检查四连对
        if (cardtype == 6) {
            return this.isFourLinkedPair();
        }

        // 检查五连对
        // if () {
        //     return this.isFiveLinkedPair();
        // }

        // 检查六连对
        // if (this.isSixLinkedPair()) {
        //     return "六连对";
        // }

        // 检查顺子
        if (cardtype == 7) {
            return this.isStraight();
        }

        // 检查对子
        if (cardtype == 2) {
            return this.isPair();
        }

        // if (this.cards.length == 1) {
        //     return "单张";
        // }

        // console.log("未知牌型")
        return false;
    }

    private isPair(): boolean {
        if(this.cards.length == 2){
            if(this.cards[0].value == this.cards[1].value){
                return true
            }
        }
        return false
    }

    private isThreeOfAKind(): boolean {
        if (this.cards.length === 3) {
            return this.cards[0].value === this.cards[1].value && this.cards[1].value === this.cards[2].value; // 仅存在一组三条
        }
        return false;
    }
    
    private isFourOfAKind(): boolean {
        if (this.cards.length === 4) {
            return this.cards[0].value === this.cards[1].value && 
                   this.cards[1].value === this.cards[2].value && 
                   this.cards[2].value === this.cards[3].value; // 仅存在一组四条
        }
        return false;
    }

            
    private isThreeLinkedPair(): boolean {
        // 先判断是否有6张牌
        if (this.cards.length != 6) return false;
    
        // 获取所有的牌值并统计每个值的数量
        const cardCount: { [key: number]: number } = {};
        for (let card of this.cards) {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        }
    
        // 统计对子数量
        const pairs = Object.values(cardCount).filter(count => count === 2);
    
        // 必须有3个对子
        if (pairs.length !== 3) return false;
    
        // 只保留一张相同的牌进行顺子判断
        const uniquePairs = Object.keys(cardCount).filter(card => cardCount[card] === 2).map(Number);
        return this.areConsecutive(uniquePairs);// 检查是否是顺子
    }
    
    private isFourLinkedPair(): boolean {
        
        // 先判断是否有8张牌
        if (this.cards.length !== 8) return false;
        // console.log("8张牌")
        // 获取所有的牌值并统计每个值的数量
        const cardCount: { [key: number]: number } = {};
        for (let card of this.cards) {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        }
    
        // 统计对子数量
        const pairs = Object.values(cardCount).filter(count => count === 2);
    
        // 必须有4个对子
        if (pairs.length !== 4) return false;
    
        // 只保留一张相同的牌进行顺子判断
        const uniquePairs = Object.keys(cardCount).filter(card => cardCount[card] === 2).map(Number);
        return this.areConsecutive(uniquePairs);// 检查是否是顺子
    }
    
    private isFiveLinkedPair(): boolean {
        // 先判断是否有10张牌
        if (this.cards.length !== 10) return false;
    
        // 获取所有的牌值并统计每个值的数量
        const cardCount: { [key: number]: number } = {};
        for (let card of this.cards) {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        }
    
        // 统计对子数量
        const pairs = Object.values(cardCount).filter(count => count === 2);
    
        // 必须有5个对子
        if (pairs.length !== 5) return false;
    
        // 只保留一张相同的牌进行顺子判断
        const uniquePairs = Object.keys(cardCount).filter(card => cardCount[card] === 2).map(Number);
        return this.areConsecutive(uniquePairs);// 检查是否是顺子
    }
    
    private isSixLinkedPair(): boolean {
        // 先判断是否有12张牌
        if (this.cards.length !== 12) return false;
    
        // 获取所有的牌值并统计每个值的数量
        const cardCount: { [key: number]: number } = {};
        for (let card of this.cards) {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        }
    
        // 统计对子数量
        const pairs = Object.values(cardCount).filter(count => count === 2);
    
        // 必须有6个对子
        if (pairs.length !== 6) return false;
    
        // 只保留一张相同的牌进行顺子判断
        const uniquePairs = Object.keys(cardCount).filter(card => cardCount[card] === 2).map(Number);
        return this.areConsecutive(uniquePairs); // 检查是否是顺子
    }

    pokerSort(cardlist:any){
        // 排序函数
        cardlist.sort((a, b) => {
            // 首先比较 value 的大小（降序）
            if (b.value !== a.value) {
                return a.value - b.value; // 大的在前
            }
            // 如果 value 相同，则比较 point 的大小（降序）
            return a.point - b.point; // 大的在前
        });

        return cardlist
    }

    pokerSortMax(cardlist:any){
        // 排序函数
        cardlist.sort((a, b) => {
            // 首先比较 value 的大小（降序）
            if (b.value !== a.value) {
                return b.value - a.value; // 大的在前
            }
            // 如果 value 相同，则比较 point 的大小（降序）
            return b.point - a.point; // 大的在前
        });

        return cardlist
    }

    private areConsecutive(cards: number[]): boolean {
        // 首先对牌进行排序
        cards.sort((a, b) => a - b);
    
        for (let i = 0; i < cards.length - 1; i++) {
            // 检查相邻的牌是否相差1
            if (cards[i + 1] - cards[i] !== 1) {
                return false;
            }
        }
    
        // 检查 K-A-2 情况
        if (cards.includes(13) && cards.includes(14) && cards.includes(15)) {
            return false; // K、A、2 不是顺子
        }
    
        return true;
    }
    
    
    
    

    private isStraight(): boolean {
        // 必须至少有3张牌
        if (this.cards.length < 3) return false;
    
        // 将牌的值提取到数组并排序
        const cardValues = this.cards.map(card => card.value).sort((a, b) => a - b);
    
        // 检查是否包含 K-A-2 的组合
        const hasSpecialStraight = cardValues.includes(13) && cardValues.includes(14) && cardValues.includes(15);
        if (hasSpecialStraight) {
            return false; // 如果包含 K-A-2，返回 false
        }
    
        // 检查是否连续
        for (let i = 0; i < cardValues.length - 1; i++) {
            if (cardValues[i] + 1 !== cardValues[i + 1]) {
                return false; // 发现不连续的牌，返回 false
            }
        }
    
        return true; // 所有牌都是连续的
    }
    
    //提示牌算法
    
    
    
    
}


