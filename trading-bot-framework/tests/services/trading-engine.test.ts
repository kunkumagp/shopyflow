import { TradingEngine } from '../../src/services/trading-engine';
import { Order } from '../../src/models/order';
import { Trade } from '../../src/models/trade';

describe('TradingEngine', () => {
    let tradingEngine: TradingEngine;

    beforeEach(() => {
        tradingEngine = new TradingEngine();
    });

    test('should execute a trade successfully', () => {
        const order = new Order('1', 'buy', 100, 'open');
        const trade = tradingEngine.executeTrade(order);
        expect(trade).toBeInstanceOf(Trade);
        expect(trade.orderId).toBe(order.id);
        expect(trade.status).toBe('completed');
    });

    test('should handle order execution failure', () => {
        const order = new Order('2', 'sell', 0, 'open'); // Invalid order
        expect(() => tradingEngine.executeTrade(order)).toThrow('Order execution failed');
    });

    test('should fetch current market data', () => {
        const marketData = tradingEngine.getMarketData();
        expect(marketData).toHaveProperty('price');
        expect(marketData).toHaveProperty('volume');
    });
});