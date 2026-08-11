import { Classification, Embedding, RankedLabel } from "../value-object";

export interface IClassifier<T> {
    classify(text: string, scope: string): Promise<Classification<T>>;
}

export interface IClassifierStrategy<T> {
    readonly name: string;

    rank(context: ClassifierContext): Promise<RankedLabel<T>[]>;
}

export type ClassifierContext = {
    scope: string;
    text: string;
    embedding: Embedding;
};
