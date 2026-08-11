// strategies/prototype-classifier.strategy.ts
import { Selector } from "@mosconautas/data";
import { aggregate } from "../aggregate";
import { ClassifierContext, IClassifierStrategy, IPrototypeProvider } from "../ports";
import { Neighbor, RankedLabel, StoredExample } from "../value-object";

export class PrototypeStrategy<TEntity> implements IClassifierStrategy<TEntity> {
    public readonly name = "prototype";

    private _loading: Promise<StoredExample<TEntity>[]> | null = null;

    constructor(
        private readonly _key: Selector<TEntity, string>,
        private readonly _provider: IPrototypeProvider<TEntity>,
        private readonly _config: PrototypeStrategy.Config,
    ) {}

    public async rank(ctx: ClassifierContext): Promise<RankedLabel<TEntity>[]> {
        const prototypes = await this._ensure();

        const neighbors = prototypes.map(
            (example) =>
                new Neighbor<TEntity>({
                    example: example,
                    similarity: ctx.embedding.similarity(example.embedding),
                }),
        );

        return await aggregate({
            key: this._key,
            floor: this._config.floor,
            source: this.name,
            neighbors: neighbors,
        });
    }

    public invalidate(): void {
        this._loading = null;
    }

    private _ensure(): Promise<StoredExample<TEntity>[]> {
        return (this._loading ??= this._provider.load());
    }
}

export namespace PrototypeStrategy {
    export interface Config {
        floor: number;
    }
}
