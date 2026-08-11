import { StoredExample } from "./stored-example.value-object";

export class Neighbor<T> {
    public readonly example: StoredExample<T>;
    public readonly similarity: number;

    constructor(props: Neighbor.Props<T>) {
        this.example = props.example;
        this.similarity = props.similarity;
    }
}

export namespace Neighbor {
    export interface Props<T> {
        example: StoredExample<T>;
        similarity: number;
    }
}
