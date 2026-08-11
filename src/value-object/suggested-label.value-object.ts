export class SuggestedLabel {
    public readonly key: string;
    public readonly name: string;
    public readonly description: string;
    public readonly confidence: number;
    public readonly rationale: string;

    constructor(props: SuggestedLabel.Props) {
        this.key = props.key;
        this.name = props.name;
        this.description = props.description;
        this.confidence = props.confidence;
        this.rationale = props.rationale;
    }
}

export namespace SuggestedLabel {
    export interface Props {
        key: string;
        name: string;
        description: string;
        confidence: number;
        rationale: string;
    }
}
