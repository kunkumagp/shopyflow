export abstract class BaseStrategy {
    abstract execute(): Promise<void>;
    abstract evaluate(): Promise<number>;
}