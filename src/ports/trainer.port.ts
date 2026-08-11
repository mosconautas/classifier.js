export interface ITrainer<T> {
    learn(input: ITrainer.Input<T>): Promise<void>;
}

export namespace ITrainer {
    export interface Input<T> {
        scope: string;
        text: string;
        label: T;
        payload?: unknown;
    }
}
