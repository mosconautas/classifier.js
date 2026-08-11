import { IConfiguration } from "@mosconautas/config";
import { Selector } from "@mosconautas/data";
import { aggregate } from "../aggregate";
import { IClassifierStrategy, IKnowledgeRepository } from "../ports";
import { Embedding, RankedLabel } from "../value-object";

export class MemoryStrategy<TEntity> implements IClassifierStrategy<TEntity> {
    public readonly name = "memory";

    constructor(
        private readonly _key: Selector<TEntity, string>,
        private readonly _repository: IKnowledgeRepository<TEntity>,
        private readonly _config: IConfiguration<MemoryStrategy.Config>,
    ) {}

    public async rank(context: { scope: string; text: string; embedding: Embedding }): Promise<RankedLabel<TEntity>[]> {
        const neighbors = await this._repository.nearest(context.scope, context.embedding, this._config.require("k"));

        return await aggregate({
            key: this._key,
            floor: this._config.require("floor"),
            source: this.name,
            neighbors: neighbors,
        });
    }
}

export namespace MemoryStrategy {
    export interface Config {
        k: number;
        floor: number;
    }
}
