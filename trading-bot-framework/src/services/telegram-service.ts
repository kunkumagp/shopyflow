import axios from 'axios';

/**
 * Telegram Notification Service
 * 
 * Sends trade alerts and updates to your Telegram bot
 * 
 * Setup:
 * 1. Message @BotFather on Telegram
 * 2. Send /newbot and follow instructions
 * 3. Copy the bot token
 * 4. Start a chat with your bot
 * 5. Get your chat ID by messaging the bot and visiting:
 *    https://api.telegram.org/bot<YOUR_TOKEN>/getUpdates
 */
export class TelegramService {
    private botToken: string;
    private chatId: string;
    private enabled: boolean;
    private baseUrl: string;

    constructor(botToken: string, chatId: string) {
        this.botToken = botToken;
        this.chatId = chatId;
        this.enabled = botToken !== '' && chatId !== '';
        this.baseUrl = `https://api.telegram.org/bot${botToken}`;
        
        if (!this.enabled) {
            console.log('📱 Telegram notifications disabled (no token/chat ID configured)');
        }
    }

    /**
     * Send a text message
     */
    public async sendMessage(message: string): Promise<boolean> {
        if (!this.enabled) return false;

        try {
            await axios.post(`${this.baseUrl}/sendMessage`, {
                chat_id: this.chatId,
                text: message,
                parse_mode: 'HTML'
            });
            return true;
        } catch (error) {
            console.error('Telegram send failed:', error);
            return false;
        }
    }

    /**
     * Send trade execution alert
     */
    public async sendTradeAlert(trade: {
        action: 'BUY' | 'SELL';
        symbol: string;
        price: number;
        amount: number;
        stopLoss: number;
        takeProfit: number;
        reason: string;
    }): Promise<void> {
        const emoji = trade.action === 'BUY' ? '🟢' : '🔴';
        const message = `
${emoji} <b>${trade.action} SIGNAL</b> ${emoji}

📊 <b>Symbol:</b> ${trade.symbol}
💵 <b>Price:</b> $${trade.price.toFixed(2)}
📦 <b>Amount:</b> $${trade.amount.toFixed(2)}
🛑 <b>Stop Loss:</b> $${trade.stopLoss.toFixed(2)}
✅ <b>Take Profit:</b> $${trade.takeProfit.toFixed(2)}

📝 <b>Reason:</b> ${trade.reason}
⏰ ${new Date().toLocaleString()}`;

        await this.sendMessage(message);
    }

    /**
     * Send position closed alert
     */
    public async sendCloseAlert(trade: {
        symbol: string;
        entryPrice: number;
        exitPrice: number;
        pnl: number;
        pnlPercent: number;
        reason: string;
    }): Promise<void> {
        const emoji = trade.pnl >= 0 ? '💰' : '📉';
        const pnlEmoji = trade.pnl >= 0 ? '✅' : '❌';
        
        const message = `
${emoji} <b>POSITION CLOSED</b> ${emoji}

📊 <b>Symbol:</b> ${trade.symbol}
📥 <b>Entry:</b> $${trade.entryPrice.toFixed(2)}
📤 <b>Exit:</b> $${trade.exitPrice.toFixed(2)}
${pnlEmoji} <b>P&L:</b> $${trade.pnl.toFixed(2)} (${trade.pnlPercent.toFixed(2)}%)

📝 <b>Reason:</b> ${trade.reason}
⏰ ${new Date().toLocaleString()}`;

        await this.sendMessage(message);
    }

    /**
     * Send daily summary
     */
    public async sendDailySummary(summary: {
        totalTrades: number;
        winningTrades: number;
        losingTrades: number;
        totalPnL: number;
        winRate: number;
        bestTrade: number;
        worstTrade: number;
        currentBalance: number;
    }): Promise<void> {
        const emoji = summary.totalPnL >= 0 ? '📈' : '📉';
        
        const message = `
${emoji} <b>DAILY TRADING SUMMARY</b> ${emoji}

📊 <b>Total Trades:</b> ${summary.totalTrades}
✅ <b>Winners:</b> ${summary.winningTrades}
❌ <b>Losers:</b> ${summary.losingTrades}
🎯 <b>Win Rate:</b> ${summary.winRate.toFixed(1)}%

💰 <b>Total P&L:</b> $${summary.totalPnL.toFixed(2)}
🏆 <b>Best Trade:</b> $${summary.bestTrade.toFixed(2)}
💔 <b>Worst Trade:</b> $${summary.worstTrade.toFixed(2)}

💼 <b>Current Balance:</b> $${summary.currentBalance.toFixed(2)}

⏰ ${new Date().toLocaleDateString()}`;

        await this.sendMessage(message);
    }

    /**
     * Send indicator analysis
     */
    public async sendAnalysis(analysis: {
        symbol: string;
        price: number;
        rsi: number | null;
        macdHistogram: number | null;
        bbPosition: string;
        overallSignal: string;
        confidence: number;
    }): Promise<void> {
        const message = `
📊 <b>MARKET ANALYSIS</b>

🪙 <b>${analysis.symbol}</b>
💵 Price: $${analysis.price.toFixed(2)}

📈 <b>Indicators:</b>
• RSI: ${analysis.rsi?.toFixed(1) || 'N/A'}
• MACD Histogram: ${analysis.macdHistogram?.toFixed(4) || 'N/A'}
• Bollinger: ${analysis.bbPosition}

🎯 <b>Signal:</b> ${analysis.overallSignal}
💪 <b>Confidence:</b> ${(analysis.confidence * 100).toFixed(0)}%

⏰ ${new Date().toLocaleTimeString()}`;

        await this.sendMessage(message);
    }

    /**
     * Send error alert
     */
    public async sendError(error: string): Promise<void> {
        const message = `
🚨 <b>ERROR ALERT</b> 🚨

${error}

⏰ ${new Date().toLocaleString()}`;

        await this.sendMessage(message);
    }

    /**
     * Send bot started notification
     */
    public async sendBotStarted(config: {
        mode: string;
        budget: number;
        pairs: string[];
    }): Promise<void> {
        const message = `
🤖 <b>TRADING BOT STARTED</b> 🚀

📝 <b>Mode:</b> ${config.mode.toUpperCase()}
💵 <b>Budget:</b> $${config.budget}
📊 <b>Pairs:</b> ${config.pairs.join(', ')}

⏰ ${new Date().toLocaleString()}`;

        await this.sendMessage(message);
    }

    /**
     * Test the connection
     */
    public async testConnection(): Promise<boolean> {
        if (!this.enabled) {
            console.log('Telegram not configured');
            return false;
        }

        try {
            const response = await axios.get(`${this.baseUrl}/getMe`);
            console.log(`✅ Telegram connected: @${response.data.result.username}`);
            await this.sendMessage('🤖 Trading Bot connected successfully!');
            return true;
        } catch (error) {
            console.error('❌ Telegram connection failed:', error);
            return false;
        }
    }
}
