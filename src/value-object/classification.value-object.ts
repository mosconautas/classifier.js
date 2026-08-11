import { RankedLabel } from "./ranked-label.value-object";

export class Classification<T> {
    public readonly status: Classification.Status;
    public readonly query: string;
    public readonly labels: readonly RankedLabel<T>[];

    public get isMatched(): boolean {
        return this.status === Classification.Status.Matched;
    }

    public get isUncertain(): boolean {
        return this.status === Classification.Status.Uncertain;
    }

    private constructor(props: Classification.Props<T>) {
        this.status = props.status;
        this.query = props.query;
        this.labels = props.labels;
    }

    public get best(): RankedLabel<T> | null {
        if (this.labels.length === 0) {
            return null;
        }

        return this.labels.reduce((prev, current) => (prev.mass > current.mass ? prev : current));
    }

    public static matched<T>(query: string, labels: RankedLabel<T>[]) {
        return new Classification({ status: Classification.Status.Matched, query: query, labels: labels });
    }
    public static uncertain<T>(query: string, labels: RankedLabel<T>[]) {
        return new Classification({ status: Classification.Status.Uncertain, query: query, labels: labels });
    }
    public static unknown<T>(query: string) {
        return new Classification<T>({ status: Classification.Status.Unknown, query: query, labels: [] });
    }
}

export namespace Classification {
    export enum Status {
        Matched = "matched",
        Uncertain = "uncertain",
        Unknown = "unknown",
    }

    export interface Props<T> {
        status: Status;
        query: string;
        labels: RankedLabel<T>[];
    }
}
