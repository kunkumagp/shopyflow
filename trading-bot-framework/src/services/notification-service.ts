export class NotificationService {
    private subscribers: Array<(message: string) => void> = [];

    public subscribe(callback: (message: string) => void): void {
        this.subscribers.push(callback);
    }

    public unsubscribe(callback: (message: string) => void): void {
        this.subscribers = this.subscribers.filter(subscriber => subscriber !== callback);
    }

    public notify(message: string): void {
        this.subscribers.forEach(subscriber => subscriber(message));
    }

    public tradeExecuted(orderId: string, price: number, quantity: number): void {
        const message = `Trade executed: Order ID ${orderId}, Price ${price}, Quantity ${quantity}`;
        this.notify(message);
    }

    public marketChange(symbol: string, newPrice: number): void {
        const message = `Market change: ${symbol} new price is ${newPrice}`;
        this.notify(message);
    }
}