import dotenv from 'dotenv';
import path from 'path';

// Load .env from the project root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

export type ExchangeType = 'binance' | 'forex' | 'oanda' | 'deriv';

// Debug: show which exchange is loaded
console.log(`🔧 Config loaded: EXCHANGE=${process.env.EXCHANGE}, TRADING_PAIR=${process.env.TRADING_PAIR}`);

export const config = {
    // ════════════════════════════════════════════════════════════════════
    // EXCHANGE SELECTION - Choose your trading platform
    // Options: 'binance' (crypto), 'forex'/'oanda' (forex), 'deriv' (synthetic)
    // ════════════════════════════════════════════════════════════════════
    exchange: (process.env.EXCHANGE || 'binance') as ExchangeType,
    
    // Trading Mode: 'paper' for practice, 'live' for real money
    tradingMode: process.env.TRADING_MODE || 'paper',
    
    // ════════════════════════════════════════════════════════════════════
    // BINANCE (Cryptocurrency) - Set EXCHANGE=binance
    // ════════════════════════════════════════════════════════════════════
    binance: {
        apiKey: process.env.BINANCE_API_KEY || '',
        apiSecret: process.env.BINANCE_API_SECRET || '',
        defaultPairs: ['BTC/USDT', 'ETH/USDT', 'SOL/USDT'],
    },
    
    // ════════════════════════════════════════════════════════════════════
    // OANDA (Forex) - Set EXCHANGE=forex or EXCHANGE=oanda
    // ════════════════════════════════════════════════════════════════════
    oanda: {
        apiKey: process.env.OANDA_API_KEY || '',
        accountId: process.env.OANDA_ACCOUNT_ID || '',
        practice: process.env.OANDA_PRACTICE !== 'false',
        defaultPairs: ['EUR/USD', 'GBP/USD', 'USD/JPY'],
    },
    
    // ════════════════════════════════════════════════════════════════════
    // DERIV (Synthetic Indices & Forex) - Set EXCHANGE=deriv
    // ════════════════════════════════════════════════════════════════════
    deriv: {
        apiToken: process.env.DERIV_API_TOKEN || '',
        appId: process.env.DERIV_APP_ID || '1089',
        defaultPairs: ['R_75', 'R_100', 'frxEURUSD'],
    },
    
    // Legacy API fields (for backward compatibility)
    apiKey: process.env.API_KEY || process.env.BINANCE_API_KEY || 'your_api_key',
    apiSecret: process.env.API_SECRET || process.env.BINANCE_API_SECRET || 'your_api_secret',
    
    // Trading Pairs - auto-selects based on exchange if not set
    tradingPairs: (process.env.TRADING_PAIR || 'BTC/USDT').split(','),
    
    // Budget Configuration
    totalBudget: Number(process.env.TOTAL_BUDGET) || 100,
    tradingAmount: Number(process.env.TRADE_AMOUNT) || 10, // $10 per trade
    maxOpenTrades: Number(process.env.MAX_OPEN_TRADES) || 3,
    
    // Risk Management (CRUCIAL for small accounts!)
    riskManagement: {
        riskPercentage: Number(process.env.RISK_PERCENTAGE) || 2, // Risk 2% per trade
        stopLossPercent: Number(process.env.STOP_LOSS_PERCENT) || 3, // 3% stop loss
        takeProfitPercent: Number(process.env.TAKE_PROFIT_PERCENT) || 5, // 5% take profit
        maxDailyLoss: Number(process.env.MAX_DAILY_LOSS) || 10, // Stop if lose $10/day
        maxDrawdown: 0.2, // 20% max drawdown before stopping
        positionSizing: 'fixed',
    },
    
    // Strategy: 'simple' or 'combined'
    strategy: process.env.STRATEGY || 'combined',
    
    // Telegram Configuration
    telegram: {
        botToken: process.env.TELEGRAM_BOT_TOKEN || '',
        chatId: process.env.TELEGRAM_CHAT_ID || '',
    },
    
    // Dashboard Configuration
    dashboard: {
        enabled: process.env.DASHBOARD_ENABLED === 'true',
        port: Number(process.env.DASHBOARD_PORT) || 3000,
    },
    
    // Notifications
    notificationSettings: {
        emailAlerts: true,
        smsAlerts: false,
        email: process.env.NOTIFICATION_EMAIL || '',
    },
};

/**
 * Get the default trading pair for the selected exchange
 */
export function getDefaultPair(): string {
    switch (config.exchange) {
        case 'binance':
            return 'BTC/USDT';
        case 'forex':
        case 'oanda':
            return 'EUR/USD';
        case 'deriv':
            return 'R_75';
        default:
            return 'BTC/USDT';
    }
}