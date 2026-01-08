export class Trade {
    tradeId: string;
    price: number;
    quantity: number;
    timestamp: Date;

    constructor(tradeId: string, price: number, quantity: number, timestamp: Date) {
        this.tradeId = tradeId;
        this.price = price;
        this.quantity = quantity;
        this.timestamp = timestamp;
    }

    getTradeDetails() {
        return {
            tradeId: this.tradeId,
            price: this.price,
            quantity: this.quantity,
            timestamp: this.timestamp,
        };
    }
}