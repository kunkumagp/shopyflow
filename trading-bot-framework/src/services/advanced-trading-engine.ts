import { NotificationService } from './notification-service';
import { TelegramService } from './telegram-service';
import { Dashboard } from './dashboard';
import { BaseExchange } from '../exchanges/base-exchange';
import { ExchangeFactory, ExchangeType } from '../exchanges/exchange-factory';
import { CombinedStrategy } from '../strategies/combined-strategy';
import { MovingAverageStrategy } from '../strategies/moving-average-strategy';
import { Candle } from '../models/candle';
import { getRSI, getMACD, getBollingerBands } from '../utils/indicators';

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
    strategy: string;
    telegram: {
        botToken: string;
        chatId: string;
    };
    dashboard: {
        enabled: boolean;
        port: number;
    };
    notificationSettings: {
        emailAlerts: boolean;
        smsAlerts: boolean;
        email: string;
    };
    exchange: string;
}

interface Position {
    id: string;
    symbol: string;
    side: 'long' | 'short';
    entryPrice: number;
    amount: number;
    stopLoss: number;
    takeProfit: number;
    timestamp: Date;
}

interface TradeRecord {
    id: string;
    symbol: string;
    action: 'BUY' | 'SELL';
    entryPrice: number;
    exitPrice?: number;
    amount: number;
    pnl?: number;
    pnlPercent?: number;
    timestamp: Date;
    closedAt?: Date;
    reason?: string;
}

export class AdvancedTradingEngine {
    private config: TradingConfig;
    private notificationService: NotificationService;
    private telegramService: TelegramService;
    private dashboard: Dashboard | null;
    private exchange: BaseExchange;
    private combinedStrategy: CombinedStrategy;
    private isRunning: boolean = false;
    
    // Performance tracking
    private dailyPnL: number = 0;
    private totalPnL: number = 0;
    private openPositions: Position[] = [];
    private tradeHistory: TradeRecord[] = [];
    private winningTrades: number = 0;
    private losingTrades: number = 0;
    private priceHistory: number[] = [];

    constructor(
        config: TradingConfig,
        notificationService: NotificationService,
        telegramService: TelegramService,
        dashboard: Dashboard | null
    ) {
        this.config = config;
        this.notificationService = notificationService;
        this.telegramService = telegramService;
        this.dashboard = dashboard;
        
        // Use Exchange Factory to create the appropriate exchange
        this.exchange = ExchangeFactory.create({
            type: config.exchange as ExchangeType,
            apiKey: config.apiKey,
            apiSecret: config.apiSecret,
            paperTrading: config.tradingMode === 'paper'
        });
        
        // Print exchange comparison for user
        ExchangeFactory.printExchangeComparison();
        
        // Initialize combined strategy with all indicators
        this.combinedStrategy = new CombinedStrategy({
            rsiPeriod: 14,
            rsiOversold: 30,
            rsiOverbought: 70,
            macdFast: 12,
            macdSlow: 26,
            macdSignal: 9,
            bbPeriod: 20,
            bbStdDev: 2,
            shortMAPeriod: 10,
            longMAPeriod: 20
        });
    }

    public async start(): Promise<void> {
        this.printStartBanner();
        this.isRunning = true;
        
        // Subscribe to internal notifications
        this.notificationService.subscribe((message) => {
            console.log(`📧 ${message}`);
        });
        
        // Main trading loop
        while (this.isRunning) {
            // Check daily loss limit
            if (this.dailyPnL <= -this.config.riskManagement.maxDailyLoss) {
                console.log('\n🛑 DAILY LOSS LIMIT REACHED! Stopping trading for today.');
                await this.telegramService.sendError(`Daily loss limit of $${this.config.riskManagement.maxDailyLoss} reached. Bot stopped.`);
                break;
            }

            await this.tick();
            await this.sleep(10000); // Check every 10 seconds
        }

        this.printSummary();
    }

    public stop(): void {
        console.log('\n🛑 Stopping Trading Engine...');
        this.isRunning = false;
    }

    private async tick(): Promise<void> {
        try {
            for (const pair of this.config.tradingPairs) {
                console.log(`\n⏱️  [${new Date().toLocaleTimeString()}] Analyzing ${pair}...`);
                
                // Fetch market data
                const candles = await this.exchange.fetchCandles(pair, '1m', 50);
                
                if (candles.length === 0) {
                    console.log('   ⚠️ No market data available');
                    continue;
                }

                const currentPrice = candles[candles.length - 1].close;
                this.priceHistory.push(currentPrice);
                
                // Keep price history manageable
                if (this.priceHistory.length > 100) {
                    this.priceHistory.shift();
                }
                
                // Update strategies with new prices
                const closes = candles.map(c => c.close);
                this.combinedStrategy.addPrices(closes.slice(-5));

                // Check existing positions for stop loss / take profit
                await this.checkPositions(pair, currentPrice);
                
                // Analyze with combined strategy
                const signal = this.combinedStrategy.analyze();
                
                // Calculate individual indicators for display
                const rsi = getRSI(this.priceHistory, 14);
                const macd = getMACD(this.priceHistory);
                const bb = getBollingerBands(this.priceHistory, 20);
                
                // Update dashboard
                if (this.dashboard) {
                    this.dashboard.updatePrice(currentPrice);
                    this.dashboard.updateBalance(await this.exchange.fetchBalance());
                    this.dashboard.updatePnL(this.dailyPnL, this.totalPnL);
                    this.dashboard.updateSignal(signal.action);
                    this.dashboard.updateIndicators({
                        rsi: rsi,
                        macd: macd?.histogram || null,
                        bbUpper: bb?.upper || null,
                        bbLower: bb?.lower || null
                    });
                    this.dashboard.updatePositions(this.openPositions);
                    this.dashboard.updateWinRate(this.getWinRate());
                }

                // Print analysis
                this.printAnalysis(currentPrice, signal, rsi, macd, bb);
                
                // Execute trade if conditions met
                if (this.shouldTrade(signal)) {
                    await this.executeTrade(pair, signal, currentPrice);
                }

                // Print balance
                const balance = await this.exchange.fetchBalance();
                console.log(`\n   💼 Balance: USDT: $${balance['USDT']?.toFixed(2) || '0'} | BTC: ${balance['BTC']?.toFixed(6) || '0'}`);
                console.log(`   📊 Daily P&L: $${this.dailyPnL.toFixed(2)} | Total P&L: $${this.totalPnL.toFixed(2)}`);
                console.log(`   🎯 Win Rate: ${this.getWinRate().toFixed(1)}% (${this.winningTrades}W / ${this.losingTrades}L)`);
            }
        } catch (error) {
            console.error('   ❌ Error in trading tick:', error);
        }
    }

    private printAnalysis(
        price: number,
        signal: any,
        rsi: number | null,
        macd: any,
        bb: any
    ): void {
        console.log(`   💵 Price: $${price.toFixed(2)}`);
        console.log(`   ┌─────────────────────────────────────────────┐`);
        console.log(`   │ RSI: ${rsi?.toFixed(1) || 'N/A'.padStart(6)} │ ${this.getRSIStatus(rsi)}`);
        console.log(`   │ MACD: ${macd?.histogram?.toFixed(4) || 'N/A'.padStart(8)} │ ${this.getMACDStatus(macd)}`);
        console.log(`   │ BB: $${bb?.lower?.toFixed(0) || 'N/A'} - $${bb?.upper?.toFixed(0) || 'N/A'} │ ${this.getBBStatus(price, bb)}`);
        console.log(`   └─────────────────────────────────────────────┘`);
        console.log(`   📊 Combined Signal: ${signal.action} (${(signal.confidence * 100).toFixed(0)}% confidence)`);
        console.log(`   📝 ${signal.reason}`);
        console.log(`   🤝 Agreement: ${signal.agreementScore}/4 indicators`);
    }

    private getRSIStatus(rsi: number | null): string {
        if (rsi === null) return '⚪ N/A';
        if (rsi < 30) return '🟢 OVERSOLD';
        if (rsi > 70) return '🔴 OVERBOUGHT';
        return '⚪ NEUTRAL';
    }

    private getMACDStatus(macd: any): string {
        if (!macd) return '⚪ N/A';
        if (macd.histogram > 0) return '🟢 BULLISH';
        if (macd.histogram < 0) return '🔴 BEARISH';
        return '⚪ NEUTRAL';
    }

    private getBBStatus(price: number, bb: any): string {
        if (!bb) return '⚪ N/A';
        if (price <= bb.lower) return '🟢 AT LOWER';
        if (price >= bb.upper) return '🔴 AT UPPER';
        return '⚪ IN BANDS';
    }

    private shouldTrade(signal: any): boolean {
        // Don't trade if signal is HOLD
        if (signal.action === 'HOLD') return false;
        
        // Require at least 2 indicators to agree (for combined strategy)
        if (signal.agreementScore < 2) {
            console.log('   ⚠️ Insufficient indicator agreement');
            return false;
        }
        
        // Don't trade if confidence is too low
        if (signal.confidence < 0.5) {
            console.log('   ⚠️ Confidence too low');
            return false;
        }
        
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

            // Check stop loss
            if (currentPrice <= position.stopLoss) {
                console.log(`\n   🛑 STOP LOSS triggered for ${symbol}!`);
                await this.closePosition(position, currentPrice, 'Stop Loss');
                this.openPositions.splice(i, 1);
            }
            // Check take profit
            else if (currentPrice >= position.takeProfit) {
                console.log(`\n   ✅ TAKE PROFIT triggered for ${symbol}!`);
                await this.closePosition(position, currentPrice, 'Take Profit');
                this.openPositions.splice(i, 1);
            }
        }
    }

    private async closePosition(position: Position, currentPrice: number, reason: string): Promise<void> {
        const pnl = (currentPrice - position.entryPrice) * position.amount;
        const pnlPercent = ((currentPrice - position.entryPrice) / position.entryPrice) * 100;
        
        this.dailyPnL += pnl;
        this.totalPnL += pnl;

        if (pnl >= 0) {
            this.winningTrades++;
        } else {
            this.losingTrades++;
        }

        // Execute sell order
        await this.exchange.placeOrder({
            type: 'market',
            side: 'sell',
            amount: position.amount,
            price: currentPrice,
            symbol: position.symbol
        });

        // Record trade
        const trade = this.tradeHistory.find(t => t.id === position.id);
        if (trade) {
            trade.exitPrice = currentPrice;
            trade.pnl = pnl;
            trade.pnlPercent = pnlPercent;
            trade.closedAt = new Date();
            trade.reason = reason;
        }

        console.log(`   📤 Closed ${position.symbol}: ${reason}`);
        console.log(`   💰 P&L: $${pnl.toFixed(2)} (${pnlPercent.toFixed(2)}%)`);
        
        // Send notifications
        this.notificationService.notify(`Position closed: ${position.symbol} | ${reason} | P&L: $${pnl.toFixed(2)}`);
        
        await this.telegramService.sendCloseAlert({
            symbol: position.symbol,
            entryPrice: position.entryPrice,
            exitPrice: currentPrice,
            pnl,
            pnlPercent,
            reason
        });

        // Update dashboard
        if (this.dashboard) {
            this.dashboard.addTrade({
                id: position.id,
                symbol: position.symbol,
                action: 'SELL',
                price: currentPrice,
                amount: position.amount * currentPrice,
                pnl,
                timestamp: new Date(),
                status: 'closed'
            });
        }
    }

    private async executeTrade(pair: string, signal: any, price: number): Promise<void> {
        // Calculate position size
        const amount = this.config.tradingAmount / price;
        
        // Calculate stop loss and take profit
        const stopLossPrice = price * (1 - this.config.riskManagement.stopLossPercent / 100);
        const takeProfitPrice = price * (1 + this.config.riskManagement.takeProfitPercent / 100);

        console.log(`\n   ╔═══════════════════════════════════════════════════╗`);
        console.log(`   ║         🎯 EXECUTING ${signal.action} ORDER              ║`);
        console.log(`   ╠═══════════════════════════════════════════════════╣`);
        console.log(`   ║ 📍 Entry: $${price.toFixed(2).padStart(10)}                      ║`);
        console.log(`   ║ 🛑 Stop Loss: $${stopLossPrice.toFixed(2).padStart(10)} (-${this.config.riskManagement.stopLossPercent}%)           ║`);
        console.log(`   ║ ✅ Take Profit: $${takeProfitPrice.toFixed(2).padStart(10)} (+${this.config.riskManagement.takeProfitPercent}%)         ║`);
        console.log(`   ║ 📦 Size: $${this.config.tradingAmount.toFixed(2).padStart(10)}                        ║`);
        console.log(`   ╚═══════════════════════════════════════════════════╝`);

        if (signal.action === 'BUY') {
            try {
                await this.exchange.placeOrder({
                    type: 'market',
                    side: 'buy',
                    amount: amount,
                    price: price,
                    symbol: pair
                });

                const positionId = `pos_${Date.now()}`;
                
                // Track the position
                this.openPositions.push({
                    id: positionId,
                    symbol: pair,
                    side: 'long',
                    entryPrice: price,
                    amount: amount,
                    stopLoss: stopLossPrice,
                    takeProfit: takeProfitPrice,
                    timestamp: new Date()
                });

                // Record trade
                this.tradeHistory.push({
                    id: positionId,
                    symbol: pair,
                    action: 'BUY',
                    entryPrice: price,
                    amount: amount,
                    timestamp: new Date()
                });

                // Send notifications
                this.notificationService.notify(`BUY ${pair} @ $${price.toFixed(2)}`);
                
                await this.telegramService.sendTradeAlert({
                    action: 'BUY',
                    symbol: pair,
                    price,
                    amount: this.config.tradingAmount,
                    stopLoss: stopLossPrice,
                    takeProfit: takeProfitPrice,
                    reason: signal.reason
                });

                // Update dashboard
                if (this.dashboard) {
                    this.dashboard.addTrade({
                        id: positionId,
                        symbol: pair,
                        action: 'BUY',
                        price,
                        amount: this.config.tradingAmount,
                        timestamp: new Date(),
                        status: 'open'
                    });
                    this.dashboard.updatePositions(this.openPositions);
                }
                
            } catch (error) {
                console.log(`   ❌ Order failed: ${error}`);
                await this.telegramService.sendError(`Trade execution failed: ${error}`);
            }
        }
    }

    private getWinRate(): number {
        const total = this.winningTrades + this.losingTrades;
        if (total === 0) return 0;
        return (this.winningTrades / total) * 100;
    }

    private printStartBanner(): void {
        console.log('╔════════════════════════════════════════════════════════════╗');
        console.log('║                  TRADING ENGINE STARTED                     ║');
        console.log('╠════════════════════════════════════════════════════════════╣');
        console.log(`║ 💵 Budget: $${this.config.totalBudget.toString().padEnd(10)}                              ║`);
        console.log(`║ 📊 Trading Pairs: ${this.config.tradingPairs.join(', ').padEnd(30)}     ║`);
        console.log(`║ 💰 Trade Size: $${this.config.tradingAmount.toString().padEnd(10)}                            ║`);
        console.log(`║ 🎯 Mode: ${this.config.tradingMode.toUpperCase().padEnd(15)}                          ║`);
        console.log(`║ 📈 Strategy: ${this.config.strategy.toUpperCase().padEnd(15)}                      ║`);
        console.log('╠════════════════════════════════════════════════════════════╣');
        console.log(`║ ⛔ Stop Loss: ${this.config.riskManagement.stopLossPercent}%                                        ║`);
        console.log(`║ ✅ Take Profit: ${this.config.riskManagement.takeProfitPercent}%                                      ║`);
        console.log(`║ 🚨 Max Daily Loss: $${this.config.riskManagement.maxDailyLoss}                                   ║`);
        console.log('╠════════════════════════════════════════════════════════════╣');
        console.log('║ 📊 Indicators: RSI | MACD | Bollinger Bands | MA            ║');
        console.log('╚════════════════════════════════════════════════════════════╝');
        
        if (this.config.tradingMode === 'paper') {
            console.log('\n📝 PAPER TRADING MODE - No real money at risk');
        } else {
            console.log('\n⚠️  LIVE TRADING MODE - Real money is being used!');
        }
        
        if (this.config.dashboard.enabled) {
            console.log(`📊 Dashboard: http://localhost:${this.config.dashboard.port}`);
        }
        console.log('');
    }

    private printSummary(): void {
        console.log('\n');
        console.log('╔════════════════════════════════════════════════════════════╗');
        console.log('║                  TRADING SESSION SUMMARY                    ║');
        console.log('╠════════════════════════════════════════════════════════════╣');
        console.log(`║ Total Trades: ${(this.winningTrades + this.losingTrades).toString().padEnd(10)}                            ║`);
        console.log(`║ Winning Trades: ${this.winningTrades.toString().padEnd(10)}                          ║`);
        console.log(`║ Losing Trades: ${this.losingTrades.toString().padEnd(10)}                           ║`);
        console.log(`║ Win Rate: ${this.getWinRate().toFixed(1).padEnd(10)}%                             ║`);
        console.log('╠════════════════════════════════════════════════════════════╣');
        console.log(`║ Daily P&L: $${this.dailyPnL.toFixed(2).padEnd(10)}                              ║`);
        console.log(`║ Total P&L: $${this.totalPnL.toFixed(2).padEnd(10)}                              ║`);
        console.log(`║ Open Positions: ${this.openPositions.length.toString().padEnd(10)}                          ║`);
        console.log('╚════════════════════════════════════════════════════════════╝');
    }

    private sleep(ms: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, ms));
    }
}
