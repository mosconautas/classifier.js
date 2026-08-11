import { StoredExample } from "../value-object";
import { ClassifierContext } from "./classifier.strategy";

export interface IPrototypeProvider<T> {
    load(): Promise<StoredExample<T>[]>;
}

export interface ILabelProvider<T> {
    candidates(ctx: ClassifierContext): Promise<T[]>;
}
