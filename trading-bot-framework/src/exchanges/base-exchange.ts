import { Candle } from '../models/candle';

export abstract class BaseExchange {
    abstract placeOrder(order: any): Promise<any>;
    abstract fetchMarketData(pair: string): Promise<any>;
    abstract fetchOrderStatus(orderId: string): Promise<any>;
    abstract fetchCandles(symbol: string, timeframe: string, limit: number): Promise<Candle[]>;
    abstract fetchBalance(): Promise<{ [key: string]: number }>;
    abstract fetchCurrentPrice(symbol: string): Promise<number>;
}