import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';

interface TradeData {
    id: string;
    symbol: string;
    action: 'BUY' | 'SELL';
    price: number;
    amount: number;
    pnl?: number;
    timestamp: Date;
    status: 'open' | 'closed';
}

interface DashboardState {
    balance: { [key: string]: number };
    dailyPnL: number;
    totalPnL: number;
    trades: TradeData[];
    positions: any[];
    indicators: {
        rsi: number | null;
        macd: number | null;
        bbUpper: number | null;
        bbLower: number | null;
    };
    currentPrice: number;
    lastSignal: string;
    winRate: number;
    totalTrades: number;
}

export class Dashboard {
    private app: express.Application;
    private server: any;
    private io: Server;
    private port: number;
    private state: DashboardState;

    constructor(port: number = 3000) {
        this.port = port;
        this.app = express();
        this.server = createServer(this.app);
        this.io = new Server(this.server);
        
        this.state = {
            balance: { USDT: 100, BTC: 0 },
            dailyPnL: 0,
            totalPnL: 0,
            trades: [],
            positions: [],
            indicators: {
                rsi: null,
                macd: null,
                bbUpper: null,
                bbLower: null
            },
            currentPrice: 0,
            lastSignal: 'HOLD',
            winRate: 0,
            totalTrades: 0
        };

        this.setupRoutes();
        this.setupSocketIO();
    }

    private setupRoutes(): void {
        // Serve the dashboard HTML
        this.app.get('/', (req, res) => {
            res.send(this.getHTML());
        });

        // API endpoints
        this.app.get('/api/state', (req, res) => {
            res.json(this.state);
        });
    }

    private setupSocketIO(): void {
        this.io.on('connection', (socket) => {
            console.log('📊 Dashboard client connected');
            socket.emit('state', this.state);

            socket.on('disconnect', () => {
                console.log('📊 Dashboard client disconnected');
            });
        });
    }

    public start(): void {
        this.server.listen(this.port, () => {
            console.log(`\n📊 Dashboard running at http://localhost:${this.port}\n`);
        });
    }

    public stop(): void {
        this.server.close();
    }

    // Update methods called by trading engine
    public updatePrice(price: number): void {
        this.state.currentPrice = price;
        this.io.emit('price', price);
    }

    public updateBalance(balance: { [key: string]: number }): void {
        this.state.balance = balance;
        this.io.emit('balance', balance);
    }

    public updatePnL(daily: number, total: number): void {
        this.state.dailyPnL = daily;
        this.state.totalPnL = total;
        this.io.emit('pnl', { daily, total });
    }

    public updateIndicators(indicators: DashboardState['indicators']): void {
        this.state.indicators = indicators;
        this.io.emit('indicators', indicators);
    }

    public updateSignal(signal: string): void {
        this.state.lastSignal = signal;
        this.io.emit('signal', signal);
    }

    public addTrade(trade: TradeData): void {
        this.state.trades.unshift(trade);
        if (this.state.trades.length > 50) {
            this.state.trades.pop();
        }
        this.state.totalTrades++;
        this.io.emit('trade', trade);
    }

    public updatePositions(positions: any[]): void {
        this.state.positions = positions;
        this.io.emit('positions', positions);
    }

    public updateWinRate(winRate: number): void {
        this.state.winRate = winRate;
        this.io.emit('winRate', winRate);
    }

    private getHTML(): string {
        return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Trading Bot Dashboard</title>
    <script src="/socket.io/socket.io.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            color: #eee;
            min-height: 100vh;
            padding: 20px;
        }
        .header {
            text-align: center;
            margin-bottom: 30px;
        }
        .header h1 {
            color: #00d4ff;
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        .status {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            background: #00c853;
            color: white;
            font-size: 0.9em;
        }
        .status.paper {
            background: #ff9800;
        }
        .grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
            gap: 20px;
            max-width: 1400px;
            margin: 0 auto;
        }
        .card {
            background: rgba(255,255,255,0.05);
            border-radius: 15px;
            padding: 20px;
            border: 1px solid rgba(255,255,255,0.1);
        }
        .card h2 {
            color: #00d4ff;
            margin-bottom: 15px;
            font-size: 1.2em;
            display: flex;
            align-items: center;
            gap: 10px;
        }
        .stat-value {
            font-size: 2em;
            font-weight: bold;
            margin: 10px 0;
        }
        .stat-value.positive { color: #00c853; }
        .stat-value.negative { color: #ff5252; }
        .stat-label {
            color: #888;
            font-size: 0.9em;
        }
        .indicator-row {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid rgba(255,255,255,0.1);
        }
        .indicator-name { color: #888; }
        .indicator-value { font-weight: bold; }
        .signal-badge {
            display: inline-block;
            padding: 10px 30px;
            border-radius: 10px;
            font-size: 1.5em;
            font-weight: bold;
            margin: 10px 0;
        }
        .signal-badge.BUY { background: #00c853; }
        .signal-badge.SELL { background: #ff5252; }
        .signal-badge.HOLD { background: #555; }
        .trade-list {
            max-height: 300px;
            overflow-y: auto;
        }
        .trade-item {
            display: flex;
            justify-content: space-between;
            padding: 10px;
            margin: 5px 0;
            background: rgba(255,255,255,0.05);
            border-radius: 8px;
        }
        .trade-item.BUY { border-left: 3px solid #00c853; }
        .trade-item.SELL { border-left: 3px solid #ff5252; }
        .position-item {
            padding: 10px;
            margin: 5px 0;
            background: rgba(0,212,255,0.1);
            border-radius: 8px;
            border: 1px solid rgba(0,212,255,0.3);
        }
        .balance-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
        }
        @keyframes pulse {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
        }
        .live-indicator {
            width: 10px;
            height: 10px;
            background: #00c853;
            border-radius: 50%;
            animation: pulse 2s infinite;
            display: inline-block;
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>🤖 Trading Bot Dashboard</h1>
        <span class="status paper"><span class="live-indicator"></span> Paper Trading</span>
    </div>

    <div class="grid">
        <!-- Price Card -->
        <div class="card">
            <h2>💵 Current Price</h2>
            <div class="stat-value" id="currentPrice">$0.00</div>
            <div class="stat-label">BTC/USDT</div>
        </div>

        <!-- Balance Card -->
        <div class="card">
            <h2>💼 Balance</h2>
            <div class="balance-row">
                <span>USDT:</span>
                <span id="balanceUSDT">$100.00</span>
            </div>
            <div class="balance-row">
                <span>BTC:</span>
                <span id="balanceBTC">0.00000000</span>
            </div>
        </div>

        <!-- P&L Card -->
        <div class="card">
            <h2>📈 Profit & Loss</h2>
            <div class="stat-value" id="dailyPnL">$0.00</div>
            <div class="stat-label">Daily P&L</div>
            <div style="margin-top: 15px;">
                <div class="stat-value" id="totalPnL" style="font-size: 1.5em;">$0.00</div>
                <div class="stat-label">Total P&L</div>
            </div>
        </div>

        <!-- Win Rate Card -->
        <div class="card">
            <h2>🎯 Performance</h2>
            <div class="stat-value" id="winRate">0%</div>
            <div class="stat-label">Win Rate</div>
            <div style="margin-top: 15px;">
                <span id="totalTrades">0</span> Total Trades
            </div>
        </div>

        <!-- Signal Card -->
        <div class="card">
            <h2>📊 Current Signal</h2>
            <div class="signal-badge HOLD" id="signalBadge">HOLD</div>
            <div class="stat-label">Based on combined indicators</div>
        </div>

        <!-- Indicators Card -->
        <div class="card">
            <h2>📉 Indicators</h2>
            <div class="indicator-row">
                <span class="indicator-name">RSI (14)</span>
                <span class="indicator-value" id="rsi">--</span>
            </div>
            <div class="indicator-row">
                <span class="indicator-name">MACD Histogram</span>
                <span class="indicator-value" id="macd">--</span>
            </div>
            <div class="indicator-row">
                <span class="indicator-name">BB Upper</span>
                <span class="indicator-value" id="bbUpper">--</span>
            </div>
            <div class="indicator-row">
                <span class="indicator-name">BB Lower</span>
                <span class="indicator-value" id="bbLower">--</span>
            </div>
        </div>

        <!-- Open Positions Card -->
        <div class="card">
            <h2>📌 Open Positions</h2>
            <div id="positions">
                <p style="color: #888;">No open positions</p>
            </div>
        </div>

        <!-- Recent Trades Card -->
        <div class="card" style="grid-column: span 2;">
            <h2>📜 Recent Trades</h2>
            <div class="trade-list" id="trades">
                <p style="color: #888;">No trades yet</p>
            </div>
        </div>
    </div>

    <script>
        const socket = io();

        // Format currency
        function formatCurrency(value, decimals = 2) {
            return '$' + parseFloat(value).toFixed(decimals);
        }

        // Update price
        socket.on('price', (price) => {
            document.getElementById('currentPrice').textContent = formatCurrency(price);
        });

        // Update balance
        socket.on('balance', (balance) => {
            document.getElementById('balanceUSDT').textContent = formatCurrency(balance.USDT || 0);
            document.getElementById('balanceBTC').textContent = (balance.BTC || 0).toFixed(8);
        });

        // Update P&L
        socket.on('pnl', ({ daily, total }) => {
            const dailyEl = document.getElementById('dailyPnL');
            const totalEl = document.getElementById('totalPnL');
            
            dailyEl.textContent = formatCurrency(daily);
            dailyEl.className = 'stat-value ' + (daily >= 0 ? 'positive' : 'negative');
            
            totalEl.textContent = formatCurrency(total);
            totalEl.className = 'stat-value ' + (total >= 0 ? 'positive' : 'negative');
        });

        // Update indicators
        socket.on('indicators', (indicators) => {
            document.getElementById('rsi').textContent = indicators.rsi?.toFixed(1) || '--';
            document.getElementById('macd').textContent = indicators.macd?.toFixed(4) || '--';
            document.getElementById('bbUpper').textContent = indicators.bbUpper ? formatCurrency(indicators.bbUpper) : '--';
            document.getElementById('bbLower').textContent = indicators.bbLower ? formatCurrency(indicators.bbLower) : '--';
        });

        // Update signal
        socket.on('signal', (signal) => {
            const badge = document.getElementById('signalBadge');
            badge.textContent = signal;
            badge.className = 'signal-badge ' + signal;
        });

        // Add trade
        socket.on('trade', (trade) => {
            const tradesEl = document.getElementById('trades');
            if (tradesEl.querySelector('p')) {
                tradesEl.innerHTML = '';
            }
            
            const tradeEl = document.createElement('div');
            tradeEl.className = 'trade-item ' + trade.action;
            tradeEl.innerHTML = \`
                <div>
                    <strong>\${trade.action}</strong> \${trade.symbol}
                    <br><small>\${new Date(trade.timestamp).toLocaleTimeString()}</small>
                </div>
                <div style="text-align: right;">
                    \${formatCurrency(trade.price)}
                    <br><small>\${formatCurrency(trade.amount)} size</small>
                </div>
            \`;
            tradesEl.prepend(tradeEl);
        });

        // Update positions
        socket.on('positions', (positions) => {
            const posEl = document.getElementById('positions');
            if (positions.length === 0) {
                posEl.innerHTML = '<p style="color: #888;">No open positions</p>';
            } else {
                posEl.innerHTML = positions.map(p => \`
                    <div class="position-item">
                        <strong>\${p.symbol}</strong> - \${p.side.toUpperCase()}
                        <br>Entry: \${formatCurrency(p.entryPrice)}
                        <br>SL: \${formatCurrency(p.stopLoss)} | TP: \${formatCurrency(p.takeProfit)}
                    </div>
                \`).join('');
            }
        });

        // Update win rate
        socket.on('winRate', (rate) => {
            document.getElementById('winRate').textContent = rate.toFixed(1) + '%';
        });

        // Initial state
        socket.on('state', (state) => {
            document.getElementById('currentPrice').textContent = formatCurrency(state.currentPrice);
            document.getElementById('balanceUSDT').textContent = formatCurrency(state.balance.USDT || 0);
            document.getElementById('balanceBTC').textContent = (state.balance.BTC || 0).toFixed(8);
            document.getElementById('dailyPnL').textContent = formatCurrency(state.dailyPnL);
            document.getElementById('totalPnL').textContent = formatCurrency(state.totalPnL);
            document.getElementById('winRate').textContent = state.winRate.toFixed(1) + '%';
            document.getElementById('totalTrades').textContent = state.totalTrades;
            
            const signalBadge = document.getElementById('signalBadge');
            signalBadge.textContent = state.lastSignal;
            signalBadge.className = 'signal-badge ' + state.lastSignal;
        });
    </script>
</body>
</html>
        `;
    }
}
