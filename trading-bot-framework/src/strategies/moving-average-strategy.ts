import { BaseStrategy } from './base-strategy';

export class MovingAverageStrategy {
    private period: number;
    private prices: number[] = [];

    constructor(period: number) {
        this.period = period;
    }

    public execute(price: number): void {
        this.prices.push(price);
        if (this.prices.length > this.period) {
            this.prices.shift();
        }
    }

    public evaluate(): number | null {
        if (this.prices.length < this.period) {
            return null;
        }
        const sum = this.prices.reduce((acc, price) => acc + price, 0);
        return sum / this.period;
    }
}