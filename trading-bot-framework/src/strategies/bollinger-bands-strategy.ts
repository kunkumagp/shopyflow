import { getBollingerBands } from '../utils/indicators';

export interface Signal {
    action: 'BUY' | 'SELL' | 'HOLD';
    confidence: number;
    reason: string;
    indicator: string;
    value?: { upper: number; middle: number; lower: number; price: number };
}

/**
 * Bollinger Bands Strategy
 * 
 * - Price touches/crosses lower band: Oversold - BUY
 * - Price touches/crosses upper band: Overbought - SELL
 * - Price within bands: HOLD
 */
export class BollingerBandsStrategy {
    private period: number;
    private stdDevMultiplier: number;
    private prices: number[] = [];

    constructor(period: number = 20, stdDevMultiplier: number = 2) {
        this.period = period;
        this.stdDevMultiplier = stdDevMultiplier;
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
        const bands = getBollingerBands(this.prices, this.period);
        const currentPrice = this.prices[this.prices.length - 1];
        
        if (bands === null || !currentPrice) {
            return {
                action: 'HOLD',
                confidence: 0,
                reason: `Insufficient data (need ${this.period} prices)`,
                indicator: 'Bollinger Bands'
            };
        }

        const { upper, middle, lower } = bands;
        const bandWidth = upper - lower;
        
        // Price below lower band - Oversold - BUY
        if (currentPrice <= lower) {
            const distance = (lower - currentPrice) / bandWidth;
            return {
                action: 'BUY',
                confidence: Math.min(0.6 + distance, 1),
                reason: `Price ($${currentPrice.toFixed(2)}) at/below lower band ($${lower.toFixed(2)})`,
                indicator: 'Bollinger Bands',
                value: { upper, middle, lower, price: currentPrice }
            };
        }

        // Price above upper band - Overbought - SELL
        if (currentPrice >= upper) {
            const distance = (currentPrice - upper) / bandWidth;
            return {
                action: 'SELL',
                confidence: Math.min(0.6 + distance, 1),
                reason: `Price ($${currentPrice.toFixed(2)}) at/above upper band ($${upper.toFixed(2)})`,
                indicator: 'Bollinger Bands',
                value: { upper, middle, lower, price: currentPrice }
            };
        }

        // Price near lower band (within 10% of band width)
        if (currentPrice < middle && (currentPrice - lower) / bandWidth < 0.1) {
            return {
                action: 'BUY',
                confidence: 0.5,
                reason: `Price ($${currentPrice.toFixed(2)}) near lower band`,
                indicator: 'Bollinger Bands',
                value: { upper, middle, lower, price: currentPrice }
            };
        }

        // Price near upper band (within 10% of band width)
        if (currentPrice > middle && (upper - currentPrice) / bandWidth < 0.1) {
            return {
                action: 'SELL',
                confidence: 0.5,
                reason: `Price ($${currentPrice.toFixed(2)}) near upper band`,
                indicator: 'Bollinger Bands',
                value: { upper, middle, lower, price: currentPrice }
            };
        }

        // Price in neutral zone
        return {
            action: 'HOLD',
            confidence: 0.5,
            reason: `Price ($${currentPrice.toFixed(2)}) within bands`,
            indicator: 'Bollinger Bands',
            value: { upper, middle, lower, price: currentPrice }
        };
    }

    public getBands(): { upper: number; middle: number; lower: number } | null {
        return getBollingerBands(this.prices, this.period);
    }

    public reset(): void {
        this.prices = [];
    }
}
