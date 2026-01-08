import { getRSI } from '../utils/indicators';

export interface Signal {
    action: 'BUY' | 'SELL' | 'HOLD';
    confidence: number;
    reason: string;
    indicator: string;
    value?: number;
}

/**
 * RSI (Relative Strength Index) Strategy
 * 
 * - RSI < 30: Oversold - Consider BUYING
 * - RSI > 70: Overbought - Consider SELLING
 * - RSI 30-70: Neutral - HOLD
 */
export class RSIStrategy {
    private period: number;
    private oversoldLevel: number;
    private overboughtLevel: number;
    private prices: number[] = [];

    constructor(
        period: number = 14,
        oversoldLevel: number = 30,
        overboughtLevel: number = 70
    ) {
        this.period = period;
        this.oversoldLevel = oversoldLevel;
        this.overboughtLevel = overboughtLevel;
    }

    public addPrice(price: number): void {
        this.prices.push(price);
        // Keep last 100 prices to save memory
        if (this.prices.length > 100) {
            this.prices.shift();
        }
    }

    public addPrices(prices: number[]): void {
        for (const price of prices) {
            this.addPrice(price);
        }
    }

    public analyze(): Signal {
        const rsi = getRSI(this.prices, this.period);
        
        if (rsi === null) {
            return {
                action: 'HOLD',
                confidence: 0,
                reason: `Insufficient data (need ${this.period + 1} prices)`,
                indicator: 'RSI'
            };
        }

        // Strong oversold - BUY signal
        if (rsi < this.oversoldLevel) {
            const strength = (this.oversoldLevel - rsi) / this.oversoldLevel;
            return {
                action: 'BUY',
                confidence: Math.min(0.5 + strength, 1),
                reason: `RSI is ${rsi.toFixed(1)} (Oversold < ${this.oversoldLevel})`,
                indicator: 'RSI',
                value: rsi
            };
        }

        // Strong overbought - SELL signal
        if (rsi > this.overboughtLevel) {
            const strength = (rsi - this.overboughtLevel) / (100 - this.overboughtLevel);
            return {
                action: 'SELL',
                confidence: Math.min(0.5 + strength, 1),
                reason: `RSI is ${rsi.toFixed(1)} (Overbought > ${this.overboughtLevel})`,
                indicator: 'RSI',
                value: rsi
            };
        }

        // Neutral zone
        return {
            action: 'HOLD',
            confidence: 0.5,
            reason: `RSI is ${rsi.toFixed(1)} (Neutral zone ${this.oversoldLevel}-${this.overboughtLevel})`,
            indicator: 'RSI',
            value: rsi
        };
    }

    public getRSIValue(): number | null {
        return getRSI(this.prices, this.period);
    }

    public reset(): void {
        this.prices = [];
    }
}
