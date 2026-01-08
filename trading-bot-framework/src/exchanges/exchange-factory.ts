import { BaseExchange } from './base-exchange';
import { BinanceExchange } from './binance-exchange';
import { OandaExchange } from './oanda-exchange';
import { DerivExchange } from './deriv-exchange';
import { config } from '../config/config';

export type ExchangeType = 'binance' | 'forex' | 'oanda' | 'deriv';

export interface ExchangeConfig {
    type: ExchangeType;
    apiKey?: string;
    apiSecret?: string;
    accountId?: string;
    appId?: string;
    paperTrading?: boolean;
}

/**
 * Exchange Factory
 * Creates the appropriate exchange instance based on configuration
 */
export class ExchangeFactory {
    /**
     * Create an exchange instance
     */
    static create(exchangeConfig?: ExchangeConfig): BaseExchange {
        const cfg = exchangeConfig || this.getConfigFromEnv();
        const isPaperTrading = cfg.paperTrading ?? (config.tradingMode === 'paper');

        console.log(`\n📊 Initializing ${cfg.type.toUpperCase()} Exchange (${isPaperTrading ? 'Demo' : 'Live'} Mode)`);

        switch (cfg.type) {
            case 'binance':
                return this.createBinance(cfg, isPaperTrading);
            
            case 'forex':
            case 'oanda':
                return this.createOanda(cfg, isPaperTrading);
            
            case 'deriv':
                return this.createDeriv(cfg, isPaperTrading);
            
            default:
                console.log(`⚠️ Unknown exchange: ${cfg.type}, defaulting to Binance`);
                return this.createBinance(cfg, isPaperTrading);
        }
    }

    private static createBinance(cfg: ExchangeConfig, isPaperTrading: boolean): BinanceExchange {
        const apiKey = cfg.apiKey || process.env.BINANCE_API_KEY || '';
        const apiSecret = cfg.apiSecret || process.env.BINANCE_API_SECRET || '';
        
        console.log('🪙 Binance Exchange - Crypto Trading');
        console.log('   Available: BTC/USDT, ETH/USDT, SOL/USDT, etc.');
        
        return new BinanceExchange(apiKey, apiSecret, isPaperTrading);
    }

    private static createOanda(cfg: ExchangeConfig, isPaperTrading: boolean): OandaExchange {
        const apiKey = cfg.apiKey || process.env.OANDA_API_KEY || '';
        const accountId = cfg.accountId || process.env.OANDA_ACCOUNT_ID || '';
        const isPractice = isPaperTrading || process.env.OANDA_PRACTICE === 'true';
        
        console.log('💱 OANDA Exchange - Forex Trading');
        console.log('   Available: EUR/USD, GBP/USD, USD/JPY, etc.');
        
        return new OandaExchange(apiKey, accountId, isPractice);
    }

    private static createDeriv(cfg: ExchangeConfig, isPaperTrading: boolean): DerivExchange {
        const apiToken = cfg.apiKey || process.env.DERIV_API_TOKEN || '';
        const appId = cfg.appId || process.env.DERIV_APP_ID || '1089';
        
        console.log('🎰 Deriv Exchange - Synthetic Indices & Forex');
        console.log('   Available: Volatility 75, Boom/Crash, EUR/USD, etc.');
        
        return new DerivExchange(apiToken, appId, isPaperTrading);
    }

    private static getConfigFromEnv(): ExchangeConfig {
        const exchangeType = (process.env.EXCHANGE || 'binance').toLowerCase() as ExchangeType;
        
        return {
            type: exchangeType,
            paperTrading: config.tradingMode === 'paper'
        };
    }

    /**
     * Get recommended trading pairs for each exchange
     */
    static getRecommendedPairs(exchangeType: ExchangeType): string[] {
        switch (exchangeType) {
            case 'binance':
                return [
                    'BTC/USDT',   // Bitcoin - most liquid
                    'ETH/USDT',   // Ethereum
                    'SOL/USDT',   // Solana - good volatility
                    'BNB/USDT',   // Binance Coin
                    'XRP/USDT'    // Ripple
                ];
            
            case 'forex':
            case 'oanda':
                return [
                    'EUR/USD',    // Most liquid forex pair
                    'GBP/USD',    // Cable
                    'USD/JPY',    // Dollar/Yen
                    'AUD/USD',    // Aussie
                    'EUR/GBP'     // Euro/Pound
                ];
            
            case 'deriv':
                return [
                    'R_75',        // Volatility 75 Index - popular
                    'R_100',       // Volatility 100 Index
                    'BOOM500N',    // Boom 500
                    'CRASH500N',   // Crash 500
                    'frxEURUSD'    // Forex via Deriv
                ];
            
            default:
                return ['BTC/USDT'];
        }
    }

    /**
     * Get exchange info
     */
    static getExchangeInfo(exchangeType: ExchangeType): {
        name: string;
        type: string;
        features: string[];
        minimumDeposit: number;
        tradingHours: string;
        website: string;
    } {
        const info = {
            binance: {
                name: 'Binance',
                type: 'Cryptocurrency',
                features: ['Spot Trading', 'Futures', 'Margin', 'Staking'],
                minimumDeposit: 10,
                tradingHours: '24/7',
                website: 'https://binance.com'
            },
            forex: {
                name: 'OANDA',
                type: 'Forex',
                features: ['Forex', 'CFDs', 'Commodities', 'Bonds'],
                minimumDeposit: 0,
                tradingHours: 'Mon-Fri 24h',
                website: 'https://oanda.com'
            },
            oanda: {
                name: 'OANDA',
                type: 'Forex',
                features: ['Forex', 'CFDs', 'Commodities', 'Bonds'],
                minimumDeposit: 0,
                tradingHours: 'Mon-Fri 24h',
                website: 'https://oanda.com'
            },
            deriv: {
                name: 'Deriv',
                type: 'Synthetic Indices & Forex',
                features: ['Synthetic Indices', 'Forex', 'Binary Options', 'Multipliers'],
                minimumDeposit: 5,
                tradingHours: '24/7 (Synthetic Indices)',
                website: 'https://deriv.com'
            }
        };

        return info[exchangeType] || info.binance;
    }

    /**
     * Print exchange comparison
     */
    static printExchangeComparison(): void {
        console.log('\n╔════════════════════════════════════════════════════════════════════════╗');
        console.log('║              💹 EXCHANGE COMPARISON - Which One to Choose?             ║');
        console.log('╠════════════════════════════════════════════════════════════════════════╣');
        
        console.log('║                                                                        ║');
        console.log('║  🪙 BINANCE (Cryptocurrency)                                           ║');
        console.log('║     ├─ Best for: Crypto trading (BTC, ETH, etc.)                       ║');
        console.log('║     ├─ Pros: High liquidity, many coins, 24/7 trading                  ║');
        console.log('║     ├─ Cons: Volatile, requires crypto knowledge                       ║');
        console.log('║     └─ Min Deposit: $10                                                ║');
        
        console.log('║                                                                        ║');
        console.log('║  💱 OANDA (Forex)                                                      ║');
        console.log('║     ├─ Best for: Traditional forex trading                             ║');
        console.log('║     ├─ Pros: Tight spreads, no minimum deposit, regulated              ║');
        console.log('║     ├─ Cons: Market hours (Mon-Fri), lower volatility                  ║');
        console.log('║     └─ Min Deposit: $0                                                 ║');
        
        console.log('║                                                                        ║');
        console.log('║  🎰 DERIV (Synthetic Indices)                                          ║');
        console.log('║     ├─ Best for: Beginners, practice, 24/7 trading                     ║');
        console.log('║     ├─ Pros: 24/7, synthetic indices, small stakes                     ║');
        console.log('║     ├─ Cons: Not real markets, binary options risky                    ║');
        console.log('║     └─ Min Deposit: $5                                                 ║');
        
        console.log('║                                                                        ║');
        console.log('║  📊 RECOMMENDATION for $100 Budget:                                    ║');
        console.log('║     1. Start with PAPER TRADING on any exchange                        ║');
        console.log('║     2. For real trading: Binance (BTC/USDT) or Deriv (R_75)           ║');
        console.log('║     3. Forex requires larger capital for meaningful returns            ║');
        
        console.log('║                                                                        ║');
        console.log('╚════════════════════════════════════════════════════════════════════════╝\n');
    }
}
