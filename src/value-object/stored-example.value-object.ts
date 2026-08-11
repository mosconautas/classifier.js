import { Id } from "@mosconautas/crypto";
import { Embedding } from "./embedding.value-object";

export class StoredExample<T> {
    public readonly ref: Id;
    public readonly label: T;
    public readonly embedding: Embedding;
    public readonly weight: number;
    public readonly payload: unknown;

    constructor(props: StoredExample.Props<T>) {
        this.ref = props.ref;
        this.label = props.label;
        this.weight = props.weight ?? 1;
        this.embedding = props.embedding;
        this.payload = props.payload ?? null;
    }
}

export namespace StoredExample {
    export interface Props<T> {
        ref: Id;
        label: T;
        embedding: Embedding;
        weight?: number;
        payload?: unknown;
    }
}
