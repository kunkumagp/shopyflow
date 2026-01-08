class PortfolioManager {
    private portfolio: { [asset: string]: number };

    constructor() {
        this.portfolio = {};
    }

    public addAsset(asset: string, amount: number): void {
        if (this.portfolio[asset]) {
            this.portfolio[asset] += amount;
        } else {
            this.portfolio[asset] = amount;
        }
    }

    public removeAsset(asset: string, amount: number): void {
        if (this.portfolio[asset]) {
            this.portfolio[asset] -= amount;
            if (this.portfolio[asset] <= 0) {
                delete this.portfolio[asset];
            }
        }
    }

    public getPortfolio(): { [asset: string]: number } {
        return this.portfolio;
    }

    public getTotalValue(prices: { [asset: string]: number }): number {
        let totalValue = 0;
        for (const asset in this.portfolio) {
            if (prices[asset]) {
                totalValue += this.portfolio[asset] * prices[asset];
            }
        }
        return totalValue;
    }
}