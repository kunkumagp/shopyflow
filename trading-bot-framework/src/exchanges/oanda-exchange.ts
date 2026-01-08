import { BaseExchange } from './base-exchange';
import { Candle } from '../models/candle';
import axios from 'axios';

/**
 * OANDA Forex Exchange
 * 
 * Supports: EUR/USD, GBP/USD, USD/JPY, and 70+ forex pairs
 * 
 * Setup:
 * 1. Create account at https://www.oanda.com
 * 2. Go to "Manage API Access" in account settings
 * 3. Generate a personal access token
 * 4. Get your account ID from the account page
 */

interface ForexOrder {
    type: string;
    side: 'buy' | 'sell';
    amount: number;
    price: number;
    symbol: string;
}

interface ForexTrade {
    id: string;
    symbol: string;
    side: 'buy' | 'sell';
    amount: number;
    price: number;
    cost: number;
    fee: number;
    timestamp: Date;
}

export class OandaExchange extends BaseExchange {
    private apiKey: string;
    private accountId: string;
    private isPaperTrading: boolean;
    private baseUrl: string;
    private paperBalance: { [key: string]: number };
    private paperTrades: ForexTrade[];
    private openPositions: Map<string, any>;

    constructor(apiKey: string, accountId: string, paperTrading: boolean = true) {
        super();
        this.apiKey = apiKey;
        this.accountId = accountId;
        this.isPaperTrading = paperTrading;
        
        // OANDA has separate URLs for practice and live
        this.baseUrl = paperTrading 
            ? 'https://api-fxpractice.oanda.com'
            : 'https://api-fxtrade.oanda.com';
        
        this.paperBalance = { 'USD': 100 };
        this.paperTrades = [];
        this.openPositions = new Map();

        console.log(`💱 OANDA Forex ${paperTrading ? 'Practice' : 'Live'} Mode initialized`);
    }

    /**
     * Available Forex Pairs
     */
    static getAvailablePairs(): string[] {
        return [
            'EUR/USD', 'GBP/USD', 'USD/JPY', 'USD/CHF',
            'AUD/USD', 'USD/CAD', 'NZD/USD', 'EUR/GBP',
            'EUR/JPY', 'GBP/JPY', 'EUR/CHF', 'AUD/JPY',
            'GBP/CHF', 'EUR/AUD', 'EUR/CAD', 'AUD/CAD'
        ];
    }

    /**
     * Convert pair format: EUR/USD -> EUR_USD
     */
    private formatPair(pair: string): string {
        return pair.replace('/', '_');
    }

    /**
     * Fetch current price for a pair
     */
    async fetchCurrentPrice(symbol: string): Promise<number> {
        if (this.isPaperTrading && !this.apiKey) {
            return this.getSimulatedForexPrice(symbol);
        }

        try {
            const instrument = this.formatPair(symbol);
            const response = await axios.get(
                `${this.baseUrl}/v3/accounts/${this.accountId}/pricing`,
                {
                    headers: { 'Authorization': `Bearer ${this.apiKey}` },
                    params: { instruments: instrument }
                }
            );
            
            const price = response.data.prices[0];
            return (parseFloat(price.bids[0].price) + parseFloat(price.asks[0].price)) / 2;
        } catch (error) {
            console.log(`Using simulated price for ${symbol}`);
            return this.getSimulatedForexPrice(symbol);
        }
    }

    /**
     * Fetch candlestick data
     */
    async fetchCandles(symbol: string, timeframe: string = 'M1', limit: number = 100): Promise<Candle[]> {
        if (this.isPaperTrading && !this.apiKey) {
            return this.getSimulatedCandles(symbol, limit);
        }

        try {
            const instrument = this.formatPair(symbol);
            const granularity = this.convertTimeframe(timeframe);
            
            const response = await axios.get(
                `${this.baseUrl}/v3/instruments/${instrument}/candles`,
                {
                    headers: { 'Authorization': `Bearer ${this.apiKey}` },
                    params: { granularity, count: limit, price: 'M' }
                }
            );

            return response.data.candles.map((candle: any) => new Candle(
                parseFloat(candle.mid.o),
                parseFloat(candle.mid.h),
                parseFloat(candle.mid.l),
                parseFloat(candle.mid.c),
                candle.volume,
                new Date(candle.time).getTime()
            ));
        } catch (error) {
            console.log(`Error fetching OANDA candles: ${error}`);
            return this.getSimulatedCandles(symbol, limit);
        }
    }

    /**
     * Place an order
     */
    async placeOrder(order: ForexOrder): Promise<ForexTrade> {
        const price = await this.fetchCurrentPrice(order.symbol);
        // Forex spread is typically 0.0001-0.0003 for major pairs
        const spread = price * 0.0001;
        const fee = order.amount * spread;

        if (this.isPaperTrading) {
            return this.executePaperTrade(order, price, fee);
        } else {
            return this.executeRealTrade(order, price);
        }
    }

    private async executePaperTrade(order: ForexOrder, price: number, fee: number): Promise<ForexTrade> {
        const cost = order.amount;
        
        if (order.side === 'buy') {
            if (this.paperBalance['USD'] < cost + fee) {
                throw new Error(`Insufficient USD balance. Have: ${this.paperBalance['USD']}, Need: ${cost + fee}`);
            }
            this.paperBalance['USD'] -= (cost + fee);
            
            // Track position
            this.openPositions.set(order.symbol, {
                side: 'long',
                amount: order.amount,
                entryPrice: price
            });
        } else {
            const position = this.openPositions.get(order.symbol);
            if (position) {
                const pnl = (price - position.entryPrice) * position.amount / position.entryPrice;
                this.paperBalance['USD'] += (order.amount + pnl - fee);
                this.openPositions.delete(order.symbol);
            }
        }

        const trade: ForexTrade = {
            id: `forex_${Date.now()}`,
            symbol: order.symbol,
            side: order.side,
            amount: order.amount,
            price: price,
            cost: cost,
            fee: fee,
            timestamp: new Date()
        };

        this.paperTrades.push(trade);
        console.log(`📝 Forex Paper Trade: ${order.side.toUpperCase()} ${order.amount} ${order.symbol} @ ${price.toFixed(5)}`);
        console.log(`   💼 Balance: USD: $${this.paperBalance['USD']?.toFixed(2)}`);
        
        return trade;
    }

    private async executeRealTrade(order: ForexOrder, price: number): Promise<ForexTrade> {
        try {
            const instrument = this.formatPair(order.symbol);
            const units = order.side === 'buy' ? order.amount : -order.amount;
            
            const response = await axios.post(
                `${this.baseUrl}/v3/accounts/${this.accountId}/orders`,
                {
                    order: {
                        instrument: instrument,
                        units: units.toString(),
                        type: 'MARKET',
                        timeInForce: 'FOK'
                    }
                },
                {
                    headers: { 
                        'Authorization': `Bearer ${this.apiKey}`,
                        'Content-Type': 'application/json'
                    }
                }
            );

            const fill = response.data.orderFillTransaction;
            
            return {
                id: fill.id,
                symbol: order.symbol,
                side: order.side,
                amount: Math.abs(parseFloat(fill.units)),
                price: parseFloat(fill.price),
                cost: Math.abs(parseFloat(fill.units)),
                fee: parseFloat(fill.commission || '0'),
                timestamp: new Date()
            };
        } catch (error) {
            console.error('OANDA order failed:', error);
            throw error;
        }
    }

    async fetchMarketData(pair: string): Promise<Candle[]> {
        return this.fetchCandles(pair, 'M1', 100);
    }

    async fetchOrderStatus(orderId: string): Promise<any> {
        if (this.isPaperTrading) {
            const trade = this.paperTrades.find(t => t.id === orderId);
            return trade ? { status: 'filled', ...trade } : { status: 'not_found' };
        }
        return { status: 'filled' };
    }

    async fetchBalance(): Promise<{ [key: string]: number }> {
        if (this.isPaperTrading) {
            return this.paperBalance;
        }

        try {
            const response = await axios.get(
                `${this.baseUrl}/v3/accounts/${this.accountId}/summary`,
                {
                    headers: { 'Authorization': `Bearer ${this.apiKey}` }
                }
            );
            return { 'USD': parseFloat(response.data.account.balance) };
        } catch (error) {
            console.error('Error fetching OANDA balance:', error);
            return this.paperBalance;
        }
    }

    private convertTimeframe(tf: string): string {
        const map: { [key: string]: string } = {
            '1m': 'M1', '5m': 'M5', '15m': 'M15', '30m': 'M30',
            '1h': 'H1', '4h': 'H4', '1d': 'D', '1w': 'W'
        };
        return map[tf] || 'M1';
    }

    private getSimulatedForexPrice(symbol: string): number {
        const basePrices: { [key: string]: number } = {
            'EUR/USD': 1.0850,
            'GBP/USD': 1.2650,
            'USD/JPY': 148.50,
            'USD/CHF': 0.8750,
            'AUD/USD': 0.6550,
            'USD/CAD': 1.3450,
            'NZD/USD': 0.6150,
            'EUR/GBP': 0.8580
        };
        const base = basePrices[symbol] || 1.0;
        return base * (1 + (Math.random() - 0.5) * 0.002); // ±0.1% variation
    }

    private getSimulatedCandles(symbol: string, count: number): Candle[] {
        const candles: Candle[] = [];
        let price = this.getSimulatedForexPrice(symbol);
        const now = Date.now();

        for (let i = count - 1; i >= 0; i--) {
            const change = (Math.random() - 0.5) * 0.001;
            const open = price;
            price = price * (1 + change);
            const close = price;
            const high = Math.max(open, close) * (1 + Math.random() * 0.0005);
            const low = Math.min(open, close) * (1 - Math.random() * 0.0005);

            candles.push(new Candle(open, high, low, close, Math.random() * 10000, now - i * 60000));
        }

        return candles;
    }
}
