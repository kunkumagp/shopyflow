export type OrderType = 'buy' | 'sell';

export interface Order {
    id: string;
    type: OrderType;
    quantity: number;
    price: number;
    status: 'pending' | 'completed' | 'canceled';
}

export interface Trade {
    id: string;
    price: number;
    quantity: number;
    timestamp: Date;
}

export interface Candle {
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
    timestamp: Date;
}

export interface Config {
    apiKey: string;
    apiSecret: string;
    tradingPairs: string[];
    riskManagement: {
        maxDrawdown: number;
        positionSize: number;
    };
}