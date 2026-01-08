import { getMACD } from '../utils/indicators';

export interface Signal {
    action: 'BUY' | 'SELL' | 'HOLD';
    confidence: number;
    reason: string;
    indicator: string;
    value?: { macd: number; signal: number; histogram: number };
}

/**
 * MACD (Moving Average Convergence Divergence) Strategy
 * 
 * - MACD crosses above Signal line: Bullish - BUY
 * - MACD crosses below Signal line: Bearish - SELL
 * - Histogram shows momentum strength
 */
export class MACDStrategy {
    private fastPeriod: number;
    private slowPeriod: number;
    private signalPeriod: number;
    private prices: number[] = [];
    private prevHistogram: number | null = null;

    constructor(
        fastPeriod: number = 12,
        slowPeriod: number = 26,
        signalPeriod: number = 9
    ) {
        this.fastPeriod = fastPeriod;
        this.slowPeriod = slowPeriod;
        this.signalPeriod = signalPeriod;
    }

    public addPrice(price: number): void {
        this.prices.push(price);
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
        const macd = getMACD(this.prices);
        
        if (macd === null) {
            return {
                action: 'HOLD',
                confidence: 0,
                reason: `Insufficient data (need ${this.slowPeriod} prices)`,
                indicator: 'MACD'
            };
        }

        const { histogram } = macd;
        
        // Detect crossover
        if (this.prevHistogram !== null) {
            // Bullish crossover: histogram went from negative to positive
            if (this.prevHistogram < 0 && histogram > 0) {
                const confidence = Math.min(Math.abs(histogram) * 100 + 0.6, 1);
                this.prevHistogram = histogram;
                return {
                    action: 'BUY',
                    confidence,
                    reason: `MACD Bullish Crossover (Histogram: ${histogram.toFixed(4)})`,
                    indicator: 'MACD',
                    value: macd
                };
            }

            // Bearish crossover: histogram went from positive to negative
            if (this.prevHistogram > 0 && histogram < 0) {
                const confidence = Math.min(Math.abs(histogram) * 100 + 0.6, 1);
                this.prevHistogram = histogram;
                return {
                    action: 'SELL',
                    confidence,
                    reason: `MACD Bearish Crossover (Histogram: ${histogram.toFixed(4)})`,
                    indicator: 'MACD',
                    value: macd
                };
            }
        }

        this.prevHistogram = histogram;

        // No crossover - check trend strength
        if (histogram > 0) {
            return {
                action: 'HOLD',
                confidence: 0.5,
                reason: `MACD Bullish Trend (Histogram: ${histogram.toFixed(4)})`,
                indicator: 'MACD',
                value: macd
            };
        } else {
            return {
                action: 'HOLD',
                confidence: 0.5,
                reason: `MACD Bearish Trend (Histogram: ${histogram.toFixed(4)})`,
                indicator: 'MACD',
                value: macd
            };
        }
    }

    public getMACDValues(): { macd: number; signal: number; histogram: number } | null {
        return getMACD(this.prices);
    }

    public reset(): void {
        this.prices = [];
        this.prevHistogram = null;
    }
}
