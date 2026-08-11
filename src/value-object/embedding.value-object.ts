import { EmbeddingDimensionMismatchException, EmbeddingModelMismatchException } from "../facade";

export class Embedding {
    public readonly model: string;
    public readonly provider: string;
    public readonly vector: number[];

    public get dimensions(): number {
        return this.vector.length;
    }

    constructor(props: Embedding.Props) {
        this.model = props.model;
        this.provider = props.provider;
        this.vector = props.vector;
    }

    public similarity(other: Embedding): number {
        this._compatible(other);

        return this.dot(other) / (this.magnitude() * other.magnitude());
    }

    public distance(other: Embedding): number {
        this._compatible(other);

        let sum = 0;

        for (let i = 0; i < this.vector.length; i++) {
            const delta = this.vector[i] - other.vector[i];
            sum += delta * delta;
        }

        return Math.sqrt(sum);
    }

    public normalized(): Embedding {
        const magnitude = this.magnitude();

        if (magnitude === 0) {
            return this;
        }

        return new Embedding({
            provider: this.provider,
            model: this.model,
            vector: this.vector.map((value) => value / magnitude),
        });
    }

    private dot(other: Embedding): number {
        let result = 0;

        for (let i = 0; i < this.vector.length; i++) {
            result += this.vector[i] * other.vector[i];
        }

        return result;
    }

    private magnitude(): number {
        let result = 0;

        for (const value of this.vector) {
            result += value * value;
        }

        return Math.sqrt(result);
    }

    private _compatible(other: Embedding): void {
        if (this.dimensions !== other.dimensions) {
            throw new EmbeddingDimensionMismatchException();
        }

        if (this.model !== other.model) {
            throw new EmbeddingModelMismatchException();
        }
    }
}

export namespace Embedding {
    export interface Props {
        model: string;
        provider: string;
        vector: number[];
    }
}
