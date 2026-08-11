import { StoredExample } from "./stored-example.value-object";

export class RankedLabel<T> {
    public readonly label: T;
    public readonly mass: number; // peso para ranquear (proximidade × reforço × qtd)
    public readonly source: string; // qual estratégia produziu
    public readonly confidence: number; // 0..1 — melhor similaridade da evidência
    public readonly evidence: readonly StoredExample<T>[];

    constructor(props: RankedLabel.Props<T>) {
        this.label = props.label;
        this.confidence = props.confidence;
        this.mass = props.mass;
        this.source = props.source;
        this.evidence = props.evidence;
    }
}

export namespace RankedLabel {
    export interface Props<T> {
        label: T;
        confidence: number;
        mass: number;
        source: string;
        evidence: readonly StoredExample<T>[];
    }
}
