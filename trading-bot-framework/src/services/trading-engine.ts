import { NotificationService } from './notification-service';
import { MovingAverageStrategy } from '../strategies/moving-average-strategy';
import { BinanceExchange } from '../exchanges/binance-exchange';
import { Candle } from '../models/candle';

interface TradingConfig {
    apiKey: string;
    apiSecret: string;
    tradingMode: string;
    tradingPairs: string[];
    totalBudget: number;
    tradingAmount: number;
    maxOpenTrades: number;
    riskManagement: {
        riskPercentage: number;
        stopLossPercent: number;
        takeProfitPercent: number;
        maxDailyLoss: number;
        maxDrawdown: number;
        positionSizing: string;
    };
    notificationSettings: {
        emailAlerts: boolean;
        smsAlerts: boolean;
        email: string;
    };
    strategy: string;
    exchange: string;
}

interface Signal {
    action: 'BUY' | 'SELL' | 'HOLD';
    confidence: number;
    reason: string;
}

interface Position {
    symbol: string;
    side: 'long' | 'short';
    entryPrice: number;
    amount: number;
    stopLoss: number;
    takeProfit: number;
    timestamp: Date;
}

export class TradingEngine {
    private config: TradingConfig;
    private notificationService: NotificationService;
    private exchange: BinanceExchange;
    private shortMA: MovingAverageStrategy;
    private longMA: MovingAverageStrategy;
    private isRunning: boolean = false;
    private dailyPnL: number = 0;
    private totalPnL: number = 0;
    private openPositions: Position[] = [];
    private tradeCount: number = 0;

    constructor(config: TradingConfig, notificationService: NotificationService) {
        this.config = config;
        this.notificationService = notificationService;
        
        const isPaperTrading = config.tradingMode === 'paper';
        this.exchange = new BinanceExchange(config.apiKey, config.apiSecret, isPaperTrading);
        
        this.shortMA = new MovingAverageStrategy(10);
        this.longMA = new MovingAverageStrategy(20);
    }

    public async start(): Promise<void> {
        console.log('\n' + '='.repeat(60));
        console.log('🤖 TRADING BOT STARTED');
        console.log('='.repeat(60));
        console.log(`💵 Budget: $${this.config.totalBudget}`);
        console.log(`📊 Trading Pairs: ${this.config.tradingPairs.join(', ')}`);
        console.log(`💰 Trade Size: $${this.config.tradingAmount}`);
        console.log(`🎯 Mode: ${this.config.tradingMode.toUpperCase()} TRADING`);
        console.log(`⛔ Stop Loss: ${this.config.riskManagement.stopLossPercent}%`);
        console.log(`✅ Take Profit: ${this.config.riskManagement.takeProfitPercent}%`);
        console.log(`🚨 Max Daily Loss: $${this.config.riskManagement.maxDailyLoss}`);
        console.log('='.repeat(60) + '\n');

        if (this.config.tradingMode === 'paper') {
            console.log('📝 PAPER TRADING MODE - No real money will be used');
            console.log('   This is perfect for testing your strategy!\n');
        } else {
            console.log('⚠️  LIVE TRADING MODE - Real money will be used!');
            console.log('   Make sure you understand the risks!\n');
        }
        
        this.isRunning = true;
        
        this.notificationService.subscribe((message) => {
            console.log(`📧 ${message}`);
        });
        
        // Main trading loop
        while (this.isRunning) {
            // Check daily loss limit
            if (this.dailyPnL <= -this.config.riskManagement.maxDailyLoss) {
                console.log('\n🛑 DAILY LOSS LIMIT REACHED! Stopping trading for today.');
                this.notificationService.notify(`Daily loss limit of $${this.config.riskManagement.maxDailyLoss} reached!`);
                break;
            }

            await this.tick();
            await this.sleep(10000); // Check every 10 seconds
        }
    }

    public stop(): void {
        console.log('\n🛑 Stopping Trading Engine...');
        this.printSummary();
        this.isRunning = false;
    }

    private async tick(): Promise<void> {
        try {
            for (const pair of this.config.tradingPairs) {
                console.log(`\n⏱️  [${new Date().toLocaleTimeString()}] Analyzing ${pair}...`);
                
                // Fetch real market data
                const candles = await this.exchange.fetchCandles(pair, '1m', 50);
                
                if (candles.length === 0) {
                    console.log('   ⚠️ No market data available');
                    continue;
                }

                const currentPrice = candles[candles.length - 1].close;
                
                // Check existing positions for stop loss / take profit
                await this.checkPositions(pair, currentPrice);
                
                // Feed prices to moving averages
                for (const candle of candles.slice(-5)) {
                    this.shortMA.execute(candle.close);
                    this.longMA.execute(candle.close);
                }
                
                const shortMAValue = this.shortMA.evaluate();
                const longMAValue = this.longMA.evaluate();
                
                const signal = this.analyzeSignal(shortMAValue, longMAValue, currentPrice);
                
                console.log(`   💵 Price: $${currentPrice.toFixed(2)}`);
                console.log(`   📈 Short MA: ${shortMAValue?.toFixed(2) || 'N/A'} | Long MA: ${longMAValue?.toFixed(2) || 'N/A'}`);
                console.log(`   📊 Signal: ${signal.action} (${(signal.confidence * 100).toFixed(0)}% confidence)`);
                
                // Execute trade if conditions are met
                if (this.shouldTrade(signal)) {
                    await this.executeTrade(pair, signal, currentPrice);
                }
            }

            // Print balance summary
            const balance = await this.exchange.fetchBalance();
            console.log(`\n   💼 Balance: USDT: $${balance['USDT']?.toFixed(2) || '0'} | Daily P&L: $${this.dailyPnL.toFixed(2)}`);
            
        } catch (error) {
            console.error('   ❌ Error in trading tick:', error);
        }
    }

    private shouldTrade(signal: Signal): boolean {
        // Don't trade if signal is HOLD
        if (signal.action === 'HOLD') return false;
        
        // Don't trade if confidence is too low
        if (signal.confidence < 0.5) return false;
        
        // Don't exceed max open trades
        if (this.openPositions.length >= this.config.maxOpenTrades) {
            console.log('   ⚠️ Max open trades reached');
            return false;
        }
        
        return true;
    }

    private async checkPositions(symbol: string, currentPrice: number): Promise<void> {
        for (let i = this.openPositions.length - 1; i >= 0; i--) {
            const position = this.openPositions[i];
            if (position.symbol !== symbol) continue;

            const pnlPercent = ((currentPrice - position.entryPrice) / position.entryPrice) * 100;
            const pnl = (currentPrice - position.entryPrice) * position.amount;

            // Check stop loss
            if (currentPrice <= position.stopLoss) {
                console.log(`   🛑 STOP LOSS triggered for ${symbol}!`);
                await this.closePosition(position, currentPrice, 'Stop Loss');
                this.openPositions.splice(i, 1);
            }
            // Check take profit
            else if (currentPrice >= position.takeProfit) {
                console.log(`   ✅ TAKE PROFIT triggered for ${symbol}!`);
                await this.closePosition(position, currentPrice, 'Take Profit');
                this.openPositions.splice(i, 1);
            }
        }
    }

    private async closePosition(position: Position, currentPrice: number, reason: string): Promise<void> {
        const pnl = (currentPrice - position.entryPrice) * position.amount;
        this.dailyPnL += pnl;
        this.totalPnL += pnl;

        await this.exchange.placeOrder({
            type: 'market',
            side: 'sell',
            amount: position.amount,
            price: currentPrice,
            symbol: position.symbol
        });

        const pnlPercent = ((currentPrice - position.entryPrice) / position.entryPrice) * 100;
        console.log(`   📤 Closed ${position.symbol}: ${reason}`);
        console.log(`   💰 P&L: $${pnl.toFixed(2)} (${pnlPercent.toFixed(2)}%)`);
        
        this.notificationService.notify(`Position closed: ${position.symbol} | ${reason} | P&L: $${pnl.toFixed(2)}`);
    }

    private analyzeSignal(shortMA: number | null, longMA: number | null, currentPrice: number): Signal {
        if (shortMA === null || longMA === null) {
            return { action: 'HOLD', confidence: 0, reason: 'Insufficient data' };
        }

        const maDiff = shortMA - longMA;
        const maDiffPercent = Math.abs(maDiff / longMA);

        if (maDiff > 0 && maDiffPercent > 0.001) {
            return { 
                action: 'BUY', 
                confidence: Math.min(maDiffPercent * 10, 1), 
                reason: 'Short MA above Long MA (Bullish)' 
            };
        } else if (maDiff < 0 && maDiffPercent > 0.001) {
            return { 
                action: 'SELL', 
                confidence: Math.min(maDiffPercent * 10, 1), 
                reason: 'Short MA below Long MA (Bearish)' 
            };
        }

        return { action: 'HOLD', confidence: 0.5, reason: 'No clear trend' };
    }

    private async executeTrade(pair: string, signal: Signal, price: number): Promise<void> {
        // Calculate position size based on trade amount
        const amount = this.config.tradingAmount / price;
        
        // Calculate stop loss and take profit
        const stopLossPrice = price * (1 - this.config.riskManagement.stopLossPercent / 100);
        const takeProfitPrice = price * (1 + this.config.riskManagement.takeProfitPercent / 100);

        console.log(`\n   🎯 EXECUTING ${signal.action} ORDER`);
        console.log(`   📍 Entry: $${price.toFixed(2)}`);
        console.log(`   🛑 Stop Loss: $${stopLossPrice.toFixed(2)} (-${this.config.riskManagement.stopLossPercent}%)`);
        console.log(`   ✅ Take Profit: $${takeProfitPrice.toFixed(2)} (+${this.config.riskManagement.takeProfitPercent}%)`);

        if (signal.action === 'BUY') {
            try {
                await this.exchange.placeOrder({
                    type: 'market',
                    side: 'buy',
                    amount: amount,
                    price: price,
                    symbol: pair
                });

                // Track the position
                this.openPositions.push({
                    symbol: pair,
                    side: 'long',
                    entryPrice: price,
                    amount: amount,
                    stopLoss: stopLossPrice,
                    takeProfit: takeProfitPrice,
                    timestamp: new Date()
                });

                this.tradeCount++;
                this.notificationService.notify(`BUY ${pair} @ $${price.toFixed(2)} | SL: $${stopLossPrice.toFixed(2)} | TP: $${takeProfitPrice.toFixed(2)}`);
                
            } catch (error) {
                console.log(`   ❌ Order failed: ${error}`);
            }
        }
    }

    private printSummary(): void {
        console.log('\n' + '='.repeat(60));
        console.log('📊 TRADING SESSION SUMMARY');
        console.log('='.repeat(60));
        console.log(`Total Trades: ${this.tradeCount}`);
        console.log(`Daily P&L: $${this.dailyPnL.toFixed(2)}`);
        console.log(`Total P&L: $${this.totalPnL.toFixed(2)}`);
        console.log(`Open Positions: ${this.openPositions.length}`);
        console.log('='.repeat(60) + '\n');
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    public async fetchMarketData(): Promise<any> {
        return await this.exchange.fetchMarketData(this.config.tradingPairs[0]);
    }
}