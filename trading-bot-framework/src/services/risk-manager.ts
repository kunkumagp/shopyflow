class RiskManager {
    private riskPercentage: number;
    private maxDrawdown: number;

    constructor(riskPercentage: number, maxDrawdown: number) {
        this.riskPercentage = riskPercentage;
        this.maxDrawdown = maxDrawdown;
    }

    public calculatePositionSize(accountBalance: number, entryPrice: number, stopLossPrice: number): number {
        const riskAmount = accountBalance * this.riskPercentage;
        const riskPerShare = entryPrice - stopLossPrice;
        return Math.floor(riskAmount / riskPerShare);
    }

    public isWithinMaxDrawdown(currentBalance: number, peakBalance: number): boolean {
        const drawdown = (peakBalance - currentBalance) / peakBalance;
        return drawdown <= this.maxDrawdown;
    }
}

export default RiskManager;