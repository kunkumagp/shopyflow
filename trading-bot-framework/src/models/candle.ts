export class Candle {
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    timestamp: number;

    constructor(open: number, high: number, low: number, close: number, volume: number, timestamp: number) {
        this.open = open;
        this.high = high;
        this.low = low;
        this.close = close;
        this.volume = volume;
        this.timestamp = timestamp;
    }
}