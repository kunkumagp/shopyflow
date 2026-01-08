import { BaseExchange } from './base-exchange';
import { Candle } from '../models/candle';

interface Order {
    type: string;
    side: 'buy' | 'sell';
    amount: number;
    price: number;
    symbol: string;
}

interface Trade {
    id: string;
    symbol: string;
    side: 'buy' | 'sell';
    amount: number;
    price: number;
    cost: number;
    fee: number;
    timestamp: Date;
}

export class BinanceExchange extends BaseExchange {
    private apiKey: string;
    private apiSecret: string;
    private ccxt: any;
    private exchange: any;
    private isPaperTrading: boolean;
    private paperBalance: { [key: string]: number };
    private paperTrades: Trade[];

    constructor(apiKey: string, apiSecret: string, paperTrading: boolean = true) {
        super();
        this.apiKey = apiKey;
        this.apiSecret = apiSecret;
        this.isPaperTrading = paperTrading;
        this.paperBalance = { 'USDT': 100, 'BTC': 0, 'ETH': 0 };
        this.paperTrades = [];

        // Initialize CCXT
        this.initExchange();
    }

    private async initExchange(): Promise<void> {
        try {
            const ccxt = await import('ccxt');
            this.ccxt = ccxt;
            
            if (this.isPaperTrading) {
                // Use Binance public API for market data only
                this.exchange = new ccxt.binance({
                    enableRateLimit: true,
                });
                console.log('📊 Paper Trading Mode - Using public market data');
            } else {
                // Use authenticated API for real trading
                this.exchange = new ccxt.binance({
                    apiKey: this.apiKey,
                    secret: this.apiSecret,
                    enableRateLimit: true,
                    options: {
                        defaultType: 'spot',
                    }
                });
                console.log('💰 Live Trading Mode - Connected to Binance');
            }
        } catch (error) {
            console.log('⚠️ CCXT not loaded, using simulation mode');
        }
    }

    async fetchCurrentPrice(symbol: string): Promise<number> {
        try {
            if (this.exchange) {
                const ticker = await this.exchange.fetchTicker(symbol);
                return ticker.last;
            }
        } catch (error) {
            console.log(`Using simulated price for ${symbol}`);
        }
        
        // Fallback to simulated price
        return this.getSimulatedPrice(symbol);
    }

    async fetchCandles(symbol: string, timeframe: string = '1m', limit: number = 100): Promise<Candle[]> {
        try {
            if (this.exchange) {
                const ohlcv = await this.exchange.fetchOHLCV(symbol, timeframe, undefined, limit);
                return ohlcv.map((candle: number[]) => new Candle(
                    candle[1], // open
                    candle[2], // high
                    candle[3], // low
                    candle[4], // close
                    candle[5], // volume
                    candle[0]  // timestamp
                ));
            }
        } catch (error) {
            console.log(`Error fetching candles: ${error}`);
        }
        
        // Return simulated candles
        return this.getSimulatedCandles(symbol, limit);
    }

    async placeOrder(order: Order): Promise<Trade> {
        const price = await this.fetchCurrentPrice(order.symbol);
        const cost = order.amount * price;
        const fee = cost * 0.001; // 0.1% Binance fee

        if (this.isPaperTrading) {
            return this.executePaperTrade(order, price, cost, fee);
        } else {
            return this.executeRealTrade(order);
        }
    }

    private async executePaperTrade(order: Order, price: number, cost: number, fee: number): Promise<Trade> {
        const [base, quote] = order.symbol.split('/');
        
        if (order.side === 'buy') {
            if (this.paperBalance[quote] < cost + fee) {
                throw new Error(`Insufficient ${quote} balance. Have: ${this.paperBalance[quote]}, Need: ${cost + fee}`);
            }
            this.paperBalance[quote] -= (cost + fee);
            this.paperBalance[base] = (this.paperBalance[base] || 0) + order.amount;
        } else {
            if ((this.paperBalance[base] || 0) < order.amount) {
                throw new Error(`Insufficient ${base} balance. Have: ${this.paperBalance[base]}, Need: ${order.amount}`);
            }
            this.paperBalance[base] -= order.amount;
            this.paperBalance[quote] += (cost - fee);
        }

        const trade: Trade = {
            id: `paper_${Date.now()}`,
            symbol: order.symbol,
            side: order.side,
            amount: order.amount,
            price: price,
            cost: cost,
            fee: fee,
            timestamp: new Date()
        };

        this.paperTrades.push(trade);
        console.log(`📝 Paper Trade: ${order.side.toUpperCase()} ${order.amount} ${base} @ $${price.toFixed(2)}`);
        console.log(`   💼 New Balance: ${base}: ${this.paperBalance[base]?.toFixed(6) || 0}, ${quote}: $${this.paperBalance[quote]?.toFixed(2)}`);
        
        return trade;
    }

    private async executeRealTrade(order: Order): Promise<Trade> {
        try {
            const result = await this.exchange.createOrder(
                order.symbol,
                'market',
                order.side,
                order.amount
            );
            
            console.log(`💰 Real Trade Executed: ${order.side.toUpperCase()} ${order.amount} ${order.symbol}`);
            
            return {
                id: result.id,
                symbol: order.symbol,
                side: order.side,
                amount: result.filled,
                price: result.average,
                cost: result.cost,
                fee: result.fee?.cost || 0,
                timestamp: new Date()
            };
        } catch (error) {
            console.error('❌ Trade execution failed:', error);
            throw error;
        }
    }

    async fetchMarketData(pair: string): Promise<Candle[]> {
        return this.fetchCandles(pair, '1m', 100);
    }

    async fetchOrderStatus(orderId: string): Promise<any> {
        if (this.isPaperTrading) {
            const trade = this.paperTrades.find(t => t.id === orderId);
            return trade ? { status: 'filled', ...trade } : { status: 'not_found' };
        }
        
        // Real order status
        // Would need symbol to fetch - simplified for now
        return { status: 'filled' };
    }

    async fetchBalance(): Promise<{ [key: string]: number }> {
        if (this.isPaperTrading) {
            return this.paperBalance;
        }

        try {
            const balance = await this.exchange.fetchBalance();
            return balance.total;
        } catch (error) {
            console.error('Error fetching balance:', error);
            return {};
        }
    }

    getTradeHistory(): Trade[] {
        return this.paperTrades;
    }

    getProfitLoss(): number {
        const initialBalance = 100; // Starting USDT
        const currentUSDT = this.paperBalance['USDT'] || 0;
        
        // Calculate value of crypto holdings
        let cryptoValue = 0;
        // This would need current prices - simplified
        
        return currentUSDT - initialBalance + cryptoValue;
    }

    private getSimulatedPrice(symbol: string): number {
        const basePrices: { [key: string]: number } = {
            'BTC/USDT': 45000,
            'ETH/USDT': 2500,
            'BNB/USDT': 300,
        };
        const base = basePrices[symbol] || 100;
        return base * (1 + (Math.random() - 0.5) * 0.02);
    }

    private getSimulatedCandles(symbol: string, count: number): Candle[] {
        const candles: Candle[] = [];
        let price = this.getSimulatedPrice(symbol);
        const now = Date.now();

        for (let i = count - 1; i >= 0; i--) {
            const change = (Math.random() - 0.5) * 0.01;
            const open = price;
            price = price * (1 + change);
            const close = price;
            const high = Math.max(open, close) * (1 + Math.random() * 0.005);
            const low = Math.min(open, close) * (1 - Math.random() * 0.005);
            const volume = Math.random() * 1000;

            candles.push(new Candle(open, high, low, close, volume, now - i * 60000));
        }

        return candles;
    }
}