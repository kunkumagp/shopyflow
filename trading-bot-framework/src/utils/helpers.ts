export function calculatePercentageChange(oldValue: number, newValue: number): number {
    if (oldValue === 0) {
        throw new Error("Old value cannot be zero for percentage change calculation.");
    }
    return ((newValue - oldValue) / oldValue) * 100;
}

export function formatCurrency(value: number, currencySymbol: string = '$'): string {
    return `${currencySymbol}${value.toFixed(2)}`;
}

export function sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
}

export function isValidNumber(value: any): boolean {
    return typeof value === 'number' && !isNaN(value);
}