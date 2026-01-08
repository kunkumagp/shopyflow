export class Order {
    constructor(
        public orderId: string,
        public type: 'buy' | 'sell',
        public status: 'pending' | 'completed' | 'canceled',
        public quantity: number,
        public price: number,
        public createdAt: Date = new Date()
    ) {}

    public getOrderDetails() {
        return {
            orderId: this.orderId,
            type: this.type,
            status: this.status,
            quantity: this.quantity,
            price: this.price,
            createdAt: this.createdAt,
        };
    }
}