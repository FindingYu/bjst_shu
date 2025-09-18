// Learn TypeScript:
//  - https://docs.cocos.com/creator/manual/en/scripting/typescript.html
// Learn Attribute:
//  - https://docs.cocos.com/creator/manual/en/scripting/reference/attributes.html
// Learn life-cycle callbacks:
//  - https://docs.cocos.com/creator/manual/en/scripting/life-cycle-callbacks.html
type Card = { value: number; point: number }; // 定义牌的类型

export class tpt_pokerData {
    private cards: Card[];

    constructor(cards: Card[]) {
        this.cards = cards;
    }

    public getHandType(): number {
        const cardCount: { [key: number]: number } = {}; // 记录每种牌的数量

        // 统计每种牌的数量
        for (const card of this.cards) {
            cardCount[card.value] = (cardCount[card.value] || 0) + 1;
        }

        const uniqueCards = Object.keys(cardCount).map(Number); // 获取唯一的牌值
        uniqueCards.sort((a, b) => a - b); // 排序

        // 判断牌型
        const handType = this.determineHandType(cardCount, uniqueCards);

        return handType;
    }

    private determineHandType(cardCount: { [key: number]: number }, uniqueCards: number[]): number {
        const counts = Object.values(cardCount);

        // 检查四条
        if (this.isFourOfAKind()) {
            return 4;
        }

        // 检查三条
        if (this.isThreeOfAKind()) {
            return 3;
        }

        // 检查三连对
        if (this.isThreeLinkedPair()) {
            return 5;
        }

        // 检查四连对
        if (this.isFourLinkedPair()) {
            return 6;
        }

        // 检查五连对
        if (this.isFiveLinkedPair()) {
            return 8;
        }

        // 检查六连对
        if (this.isSixLinkedPair()) {
            return 9;
        }

        // 检查顺子
        if (this.isStraight()) {
            return 7;
        }

        // 检查对子
        if (this.isPair()) {
            return 2;
        }

        if (this.cards.length == 1) {
            return 1;
        }

        console.log("未知牌型")
        return 0;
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


