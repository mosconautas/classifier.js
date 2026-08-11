import { config, IConfiguration } from "@mosconautas/config";
import { IEmbedding, IKnowledgeRepository } from "../ports";

export class Trainer<T> {
    constructor(
        private readonly _embedder: IEmbedding,
        private readonly _repository: IKnowledgeRepository<T>,
        private readonly _config: IConfiguration<Trainer.Config> = config(Trainer.DEFAULT_CONFIG),
    ) {}

    public async learn(input: Trainer.Input<T>): Promise<void> {
        const embedding = await this._embedder.embed(input.text);
        const closest = await this._repository.closest(input.scope, embedding, input.label);

        if (closest && closest.similarity >= this._config.require("dedupeThreshold")) {
            await this._repository.reinforce(closest.example.ref);
            return;
        }

        await this._repository.insert(input.scope, {
            label: input.label,
            payload: input.payload,
            embedding: embedding,
        });
    }
}

export namespace Trainer {
    export interface Config {
        dedupeThreshold: number;
    }

    export const DEFAULT_CONFIG: Config = {
        dedupeThreshold: 0.97,
    };

    export interface Input<T> {
        scope: string;
        text: string;
        label: T;
        payload?: unknown;
    }
}
