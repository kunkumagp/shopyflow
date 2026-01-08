// src/main.ts - Trading Bot Entry Point

import { config } from './config/config';
import { AdvancedTradingEngine } from './services/advanced-trading-engine';
import { NotificationService } from './services/notification-service';
import { TelegramService } from './services/telegram-service';
import { Dashboard } from './services/dashboard';

async function main() {
    console.log('\n');
    console.log('╔════════════════════════════════════════════════════════════╗');
    console.log('║          🤖 ADVANCED TRADING BOT v2.0 🤖                  ║');
    console.log('║      RSI | MACD | Bollinger Bands | Moving Averages       ║');
    console.log('╚════════════════════════════════════════════════════════════╝');
    console.log('\n');

    // Initialize services
    const notificationService = new NotificationService();
    
    // Initialize Telegram
    const telegramService = new TelegramService(
        config.telegram.botToken,
        config.telegram.chatId
    );
    
    // Initialize Dashboard
    let dashboard: Dashboard | null = null;
    if (config.dashboard.enabled) {
        dashboard = new Dashboard(config.dashboard.port);
        dashboard.start();
    }

    // Initialize Trading Engine
    const tradingEngine = new AdvancedTradingEngine(
        config,
        notificationService,
        telegramService,
        dashboard
    );

    // Handle graceful shutdown
    process.on('SIGINT', async () => {
        console.log('\n\n🛑 Shutting down gracefully...');
        tradingEngine.stop();
        if (dashboard) dashboard.stop();
        process.exit(0);
    });

    // Test Telegram connection if configured
    if (config.telegram.botToken) {
        await telegramService.testConnection();
        await telegramService.sendBotStarted({
            mode: config.tradingMode,
            budget: config.totalBudget,
            pairs: config.tradingPairs
        });
    }

    // Start the trading engine
    await tradingEngine.start();
}

main().catch(error => {
    console.error('❌ Fatal error starting the trading bot:', error);
    process.exit(1);
});