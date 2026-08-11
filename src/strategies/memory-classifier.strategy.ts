import { aggregate } from "../aggregate";
import { IClassifierStrategy, IKnowledgeRepository } from "../ports";
import { Embedding, RankedLabel } from "../value-object";

export class MemoryStrategy<T> implements IClassifierStrategy<T> {
    public readonly name = "memory";

    constructor(
        private readonly key: (label: T) => string,
        private readonly config: MemoryStrategy.Config,
        private readonly repository: IKnowledgeRepository<T>,
    ) {}

    public async rank(ctx: { scope: string; text: string; embedding: Embedding }): Promise<RankedLabel<T>[]> {
        const neighbors = await this.repository.nearest(ctx.scope, ctx.embedding, this.config.k);

        return aggregate({
            key: this.key,
            floor: this.config.floor,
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
