import { RSIStrategy } from './rsi-strategy';
import { MACDStrategy } from './macd-strategy';
import { BollingerBandsStrategy } from './bollinger-bands-strategy';
import { getSMA } from '../utils/indicators';

export interface CombinedSignal {
    action: 'BUY' | 'SELL' | 'HOLD';
    confidence: number;
    reason: string;
    indicators: {
        rsi: { action: string; value: number | null; confidence: number };
        macd: { action: string; histogram: number | null; confidence: number };
        bollingerBands: { action: string; position: string; confidence: number };
        movingAverage: { action: string; trend: string; confidence: number };
    };
    agreementScore: number;  // How many indicators agree
}

/**
 * Combined Multi-Indicator Strategy
 * 
 * Uses multiple indicators and requires agreement for stronger signals:
 * - RSI: Overbought/Oversold levels
 * - MACD: Trend direction and crossovers
 * - Bollinger Bands: Price relative to bands
 * - Moving Averages: Trend confirmation
 * 
 * Signal strength is based on how many indicators agree
 */
export class CombinedStrategy {
    private rsiStrategy: RSIStrategy;
    private macdStrategy: MACDStrategy;
    private bbStrategy: BollingerBandsStrategy;
    private prices: number[] = [];
    private shortMAPeriod: number;
    private longMAPeriod: number;

    constructor(config?: {
        rsiPeriod?: number;
        rsiOversold?: number;
        rsiOverbought?: number;
        macdFast?: number;
        macdSlow?: number;
        macdSignal?: number;
        bbPeriod?: number;
        bbStdDev?: number;
        shortMAPeriod?: number;
        longMAPeriod?: number;
    }) {
        const c = config || {};
        
        this.rsiStrategy = new RSIStrategy(
            c.rsiPeriod || 14,
            c.rsiOversold || 30,
            c.rsiOverbought || 70
        );
        
        this.macdStrategy = new MACDStrategy(
            c.macdFast || 12,
            c.macdSlow || 26,
            c.macdSignal || 9
        );
        
        this.bbStrategy = new BollingerBandsStrategy(
            c.bbPeriod || 20,
            c.bbStdDev || 2
        );

        this.shortMAPeriod = c.shortMAPeriod || 10;
        this.longMAPeriod = c.longMAPeriod || 20;
    }

    public addPrice(price: number): void {
        this.prices.push(price);
        this.rsiStrategy.addPrice(price);
        this.macdStrategy.addPrice(price);
        this.bbStrategy.addPrice(price);
        
        if (this.prices.length > 100) {
            this.prices.shift();
        }
    }

    public addPrices(prices: number[]): void {
        for (const price of prices) {
            this.addPrice(price);
        }
    }

    public analyze(): CombinedSignal {
        // Get individual signals
        const rsiSignal = this.rsiStrategy.analyze();
        const macdSignal = this.macdStrategy.analyze();
        const bbSignal = this.bbStrategy.analyze();
        const maSignal = this.analyzeMovingAverages();

        // Count votes
        let buyVotes = 0;
        let sellVotes = 0;
        let totalConfidence = 0;

        const signals = [rsiSignal, macdSignal, bbSignal, maSignal];
        
        for (const signal of signals) {
            if (signal.action === 'BUY') {
                buyVotes++;
                totalConfidence += signal.confidence;
            } else if (signal.action === 'SELL') {
                sellVotes++;
                totalConfidence += signal.confidence;
            }
        }

        // Determine final action based on agreement
        let action: 'BUY' | 'SELL' | 'HOLD' = 'HOLD';
        let confidence = 0;
        let agreementScore = 0;
        let reason = '';

        // Strong BUY: 3+ indicators agree
        if (buyVotes >= 3) {
            action = 'BUY';
            agreementScore = buyVotes;
            confidence = Math.min((totalConfidence / buyVotes) * (buyVotes / 4) + 0.2, 1);
            reason = `Strong BUY: ${buyVotes}/4 indicators agree`;
        }
        // Strong SELL: 3+ indicators agree
        else if (sellVotes >= 3) {
            action = 'SELL';
            agreementScore = sellVotes;
            confidence = Math.min((totalConfidence / sellVotes) * (sellVotes / 4) + 0.2, 1);
            reason = `Strong SELL: ${sellVotes}/4 indicators agree`;
        }
        // Moderate signal: 2 indicators agree
        else if (buyVotes === 2 && sellVotes === 0) {
            action = 'BUY';
            agreementScore = 2;
            confidence = Math.min(totalConfidence / 2 * 0.5, 0.6);
            reason = `Moderate BUY: 2/4 indicators agree`;
        }
        else if (sellVotes === 2 && buyVotes === 0) {
            action = 'SELL';
            agreementScore = 2;
            confidence = Math.min(totalConfidence / 2 * 0.5, 0.6);
            reason = `Moderate SELL: 2/4 indicators agree`;
        }
        // Mixed or no clear signal
        else {
            action = 'HOLD';
            agreementScore = 0;
            confidence = 0.3;
            reason = `Mixed signals: BUY(${buyVotes}) SELL(${sellVotes}) - No clear trend`;
        }

        // Build detailed indicator summary
        const rsiValue = this.rsiStrategy.getRSIValue();
        const macdValue = this.macdStrategy.getMACDValues();
        const shortMA = getSMA(this.prices, this.shortMAPeriod);
        const longMA = getSMA(this.prices, this.longMAPeriod);

        return {
            action,
            confidence,
            reason,
            agreementScore,
            indicators: {
                rsi: {
                    action: rsiSignal.action,
                    value: rsiValue,
                    confidence: rsiSignal.confidence
                },
                macd: {
                    action: macdSignal.action,
                    histogram: macdValue?.histogram || null,
                    confidence: macdSignal.confidence
                },
                bollingerBands: {
                    action: bbSignal.action,
                    position: bbSignal.reason,
                    confidence: bbSignal.confidence
                },
                movingAverage: {
                    action: maSignal.action,
                    trend: shortMA && longMA ? (shortMA > longMA ? 'Bullish' : 'Bearish') : 'Unknown',
                    confidence: maSignal.confidence
                }
            }
        };
    }

    private analyzeMovingAverages(): { action: 'BUY' | 'SELL' | 'HOLD'; confidence: number; reason: string } {
        const shortMA = getSMA(this.prices, this.shortMAPeriod);
        const longMA = getSMA(this.prices, this.longMAPeriod);

        if (shortMA === null || longMA === null) {
            return {
                action: 'HOLD',
                confidence: 0,
                reason: 'Insufficient data for MA'
            };
        }

        const diff = (shortMA - longMA) / longMA;

        if (diff > 0.001) {
            return {
                action: 'BUY',
                confidence: Math.min(diff * 50 + 0.5, 1),
                reason: `Short MA > Long MA (Bullish)`
            };
        } else if (diff < -0.001) {
            return {
                action: 'SELL',
                confidence: Math.min(Math.abs(diff) * 50 + 0.5, 1),
                reason: `Short MA < Long MA (Bearish)`
            };
        }

        return {
            action: 'HOLD',
            confidence: 0.5,
            reason: 'MAs are close (No trend)'
        };
    }

    public getIndicatorSummary(): string {
        const signal = this.analyze();
        const i = signal.indicators;
        
        return `
┌─────────────────────────────────────────────────────────┐
│                  INDICATOR SUMMARY                       │
├─────────────────────────────────────────────────────────┤
│ RSI:        ${i.rsi.action.padEnd(6)} │ Value: ${i.rsi.value?.toFixed(1) || 'N/A'}  │ Conf: ${(i.rsi.confidence * 100).toFixed(0)}%
│ MACD:       ${i.macd.action.padEnd(6)} │ Hist: ${i.macd.histogram?.toFixed(4) || 'N/A'} │ Conf: ${(i.macd.confidence * 100).toFixed(0)}%
│ BB:         ${i.bollingerBands.action.padEnd(6)} │ ${i.bollingerBands.position.substring(0, 20)}
│ MA:         ${i.movingAverage.action.padEnd(6)} │ Trend: ${i.movingAverage.trend}
├─────────────────────────────────────────────────────────┤
│ COMBINED:   ${signal.action.padEnd(6)} │ Agreement: ${signal.agreementScore}/4 │ Conf: ${(signal.confidence * 100).toFixed(0)}%
│ ${signal.reason}
└─────────────────────────────────────────────────────────┘`;
    }

    public reset(): void {
        this.prices = [];
        this.rsiStrategy.reset();
        this.macdStrategy.reset();
        this.bbStrategy.reset();
    }
}
