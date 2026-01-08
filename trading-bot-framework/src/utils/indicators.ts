// ============================================
// TECHNICAL INDICATORS LIBRARY
// ============================================

/**
 * Simple Moving Average (SMA)
 */
export function calculateSMA(data: number[], period: number): number[] {
    const sma: number[] = [];
    for (let i = 0; i <= data.length - period; i++) {
        const slice = data.slice(i, i + period);
        const average = slice.reduce((sum, value) => sum + value, 0) / period;
        sma.push(average);
    }
    return sma;
}

/**
 * Get single SMA value from recent data
 */
export function getSMA(data: number[], period: number): number | null {
    if (data.length < period) return null;
    const slice = data.slice(-period);
    return slice.reduce((sum, value) => sum + value, 0) / period;
}

/**
 * Exponential Moving Average (EMA)
 */
export function calculateEMA(data: number[], period: number): number[] {
    const ema: number[] = [];
    const k = 2 / (period + 1);
    ema[0] = data[0];

    for (let i = 1; i < data.length; i++) {
        ema[i] = (data[i] - ema[i - 1]) * k + ema[i - 1];
    }
    return ema;
}

/**
 * Get single EMA value
 */
export function getEMA(data: number[], period: number): number | null {
    if (data.length < period) return null;
    const ema = calculateEMA(data, period);
    return ema[ema.length - 1];
}

/**
 * Relative Strength Index (RSI)
 * - RSI > 70: Overbought (consider selling)
 * - RSI < 30: Oversold (consider buying)
 */
export function calculateRSI(data: number[], period: number = 14): number[] {
    const rsi: number[] = [];
    let avgGain = 0;
    let avgLoss = 0;

    // First RSI calculation
    for (let i = 1; i <= period; i++) {
        const change = data[i] - data[i - 1];
        if (change > 0) avgGain += change;
        else avgLoss += Math.abs(change);
    }

    avgGain /= period;
    avgLoss /= period;

    // First RSI value
    const firstRS = avgLoss === 0 ? 100 : avgGain / avgLoss;
    rsi.push(100 - (100 / (1 + firstRS)));

    // Subsequent RSI values using smoothed averages
    for (let i = period + 1; i < data.length; i++) {
        const change = data[i] - data[i - 1];
        const gain = change > 0 ? change : 0;
        const loss = change < 0 ? Math.abs(change) : 0;

        avgGain = (avgGain * (period - 1) + gain) / period;
        avgLoss = (avgLoss * (period - 1) + loss) / period;

        const rs = avgLoss === 0 ? 100 : avgGain / avgLoss;
        rsi.push(100 - (100 / (1 + rs)));
    }

    return rsi;
}

/**
 * Get current RSI value
 */
export function getRSI(data: number[], period: number = 14): number | null {
    if (data.length < period + 1) return null;
    const rsi = calculateRSI(data, period);
    return rsi[rsi.length - 1];
}

/**
 * MACD (Moving Average Convergence Divergence)
 * - MACD line crosses above Signal line: Bullish
 * - MACD line crosses below Signal line: Bearish
 */
export interface MACDResult {
    macdLine: number[];
    signalLine: number[];
    histogram: number[];
}

export function calculateMACD(
    data: number[],
    fastPeriod: number = 12,
    slowPeriod: number = 26,
    signalPeriod: number = 9
): MACDResult {
    const fastEMA = calculateEMA(data, fastPeriod);
    const slowEMA = calculateEMA(data, slowPeriod);
    
    // MACD Line = Fast EMA - Slow EMA
    const macdLine: number[] = [];
    for (let i = 0; i < data.length; i++) {
        macdLine.push(fastEMA[i] - slowEMA[i]);
    }
    
    // Signal Line = EMA of MACD Line
    const signalLine = calculateEMA(macdLine, signalPeriod);
    
    // Histogram = MACD Line - Signal Line
    const histogram: number[] = [];
    for (let i = 0; i < macdLine.length; i++) {
        histogram.push(macdLine[i] - signalLine[i]);
    }
    
    return { macdLine, signalLine, histogram };
}

/**
 * Get current MACD values
 */
export function getMACD(data: number[]): { macd: number; signal: number; histogram: number } | null {
    if (data.length < 26) return null;
    const result = calculateMACD(data);
    return {
        macd: result.macdLine[result.macdLine.length - 1],
        signal: result.signalLine[result.signalLine.length - 1],
        histogram: result.histogram[result.histogram.length - 1]
    };
}

/**
 * Bollinger Bands
 * - Price touches upper band: Potential overbought
 * - Price touches lower band: Potential oversold
 */
export interface BollingerBands {
    upper: number[];
    middle: number[];
    lower: number[];
}

export function calculateBollingerBands(
    data: number[],
    period: number = 20,
    stdDevMultiplier: number = 2
): BollingerBands {
    const upper: number[] = [];
    const middle: number[] = [];
    const lower: number[] = [];
    
    for (let i = period - 1; i < data.length; i++) {
        const slice = data.slice(i - period + 1, i + 1);
        const sma = slice.reduce((sum, val) => sum + val, 0) / period;
        
        // Calculate standard deviation
        const squaredDiffs = slice.map(val => Math.pow(val - sma, 2));
        const variance = squaredDiffs.reduce((sum, val) => sum + val, 0) / period;
        const stdDev = Math.sqrt(variance);
        
        middle.push(sma);
        upper.push(sma + stdDevMultiplier * stdDev);
        lower.push(sma - stdDevMultiplier * stdDev);
    }
    
    return { upper, middle, lower };
}

/**
 * Get current Bollinger Bands values
 */
export function getBollingerBands(data: number[], period: number = 20): { upper: number; middle: number; lower: number } | null {
    if (data.length < period) return null;
    const bands = calculateBollingerBands(data, period);
    return {
        upper: bands.upper[bands.upper.length - 1],
        middle: bands.middle[bands.middle.length - 1],
        lower: bands.lower[bands.lower.length - 1]
    };
}

/**
 * Average True Range (ATR) - Volatility indicator
 */
export function calculateATR(
    highs: number[],
    lows: number[],
    closes: number[],
    period: number = 14
): number[] {
    const trueRanges: number[] = [];
    
    for (let i = 1; i < closes.length; i++) {
        const highLow = highs[i] - lows[i];
        const highClose = Math.abs(highs[i] - closes[i - 1]);
        const lowClose = Math.abs(lows[i] - closes[i - 1]);
        trueRanges.push(Math.max(highLow, highClose, lowClose));
    }
    
    // Calculate ATR as EMA of True Range
    return calculateEMA(trueRanges, period);
}

/**
 * Stochastic Oscillator
 */
export function calculateStochastic(
    highs: number[],
    lows: number[],
    closes: number[],
    kPeriod: number = 14,
    dPeriod: number = 3
): { k: number[]; d: number[] } {
    const kValues: number[] = [];
    
    for (let i = kPeriod - 1; i < closes.length; i++) {
        const highSlice = highs.slice(i - kPeriod + 1, i + 1);
        const lowSlice = lows.slice(i - kPeriod + 1, i + 1);
        const highestHigh = Math.max(...highSlice);
        const lowestLow = Math.min(...lowSlice);
        
        const k = ((closes[i] - lowestLow) / (highestHigh - lowestLow)) * 100;
        kValues.push(k);
    }
    
    // %D is SMA of %K
    const dValues = calculateSMA(kValues, dPeriod);
    
    return { k: kValues, d: dValues };
}