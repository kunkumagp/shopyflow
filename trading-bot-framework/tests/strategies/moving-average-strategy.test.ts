import { MovingAverageStrategy } from '../../src/strategies/moving-average-strategy';
import { Order } from '../../src/models/order';
import { Trade } from '../../src/models/trade';

describe('MovingAverageStrategy', () => {
    let strategy: MovingAverageStrategy;

    beforeEach(() => {
        strategy = new MovingAverageStrategy();
    });

    test('should execute a trade when conditions are met', () => {
        const mockOrder = new Order('1', 'buy', 100, 'open');
        const mockMarketData = [
            { close: 100 },
            { close: 105 },
            { close: 110 },
            { close: 115 },
            { close: 120 },
        ];

        const result = strategy.execute(mockMarketData, mockOrder);
        expect(result).toBeTruthy();
        expect(mockOrder.status).toBe('executed');
    });

    test('should evaluate market conditions correctly', () => {
        const mockMarketData = [
            { close: 100 },
            { close: 105 },
            { close: 110 },
            { close: 115 },
            { close: 120 },
        ];

        const evaluation = strategy.evaluate(mockMarketData);
        expect(evaluation).toBeDefined();
        expect(evaluation.shouldBuy).toBe(true);
    });

    test('should not execute a trade when conditions are not met', () => {
        const mockOrder = new Order('2', 'sell', 100, 'open');
        const mockMarketData = [
            { close: 120 },
            { close: 115 },
            { close: 110 },
            { close: 105 },
            { close: 100 },
        ];

        const result = strategy.execute(mockMarketData, mockOrder);
        expect(result).toBeFalsy();
        expect(mockOrder.status).toBe('open');
    });
});