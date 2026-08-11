// strategies/prototype-classifier.strategy.ts
import { aggregate } from "../aggregate";
import { ClassifierContext, IClassifierStrategy, IPrototypeProvider } from "../ports";
import { Neighbor, RankedLabel, StoredExample } from "../value-object";

export class PrototypeStrategy<T> implements IClassifierStrategy<T> {
    public readonly name = "prototype";

    private _loading: Promise<StoredExample<T>[]> | null = null;

    constructor(
        private readonly key: (label: T) => string,
        private readonly config: PrototypeStrategy.Config,
        private readonly provider: IPrototypeProvider<T>,
    ) {}

    public async rank(ctx: ClassifierContext): Promise<RankedLabel<T>[]> {
        const prototypes = await this._ensure();

        const neighbors = prototypes.map(
            (example) =>
                new Neighbor<T>({
                    example: example,
                    similarity: ctx.embedding.similarity(example.embedding),
                }),
        );

        return aggregate({
            key: this.key,
            floor: this.config.floor,
            source: this.name,
            neighbors: neighbors,
        });
    }

    public invalidate(): void {
        this._loading = null;
    }

    private _ensure(): Promise<StoredExample<T>[]> {
        return (this._loading ??= this.provider.load());
    }
}

export namespace PrototypeStrategy {
    export interface Config {
        floor: number;
    }
}
