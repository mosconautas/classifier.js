import { StoredExample } from "../value-object";

export interface IPrototypeProvider<T> {
    load(): Promise<StoredExample<T>[]>;
}
