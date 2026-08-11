import { ICaching } from "@mosconautas/caching";
import { IConfiguration } from "@mosconautas/config";
import { IEmbedding } from "./ports";
import { Embedding } from "./value-object";

export class CachedEmbedding implements IEmbedding {
    constructor(
        private readonly model: string,
        private readonly inner: IEmbedding,
        private readonly cache: ICaching,
        private readonly config: IConfiguration<CachedEmbedding.Config>,
    ) {}

    public async embed(text: string): Promise<Embedding> {
        const key = `${this.model}:${text}`;
        const hit = await this.cache.get(key, { parse: (json: string) => new Embedding(JSON.parse(json)) });
        if (hit) {
            return hit;
        }

        const embedding = await this.inner.embed(text);
        await this.cache.set(key, embedding, {
            timeToLiveInSeconds: this.config.getOrDefault("timeToLiveInSeconds", { defaultValue: undefined }),
            stringify: (embedding) => {
                const props: Embedding.Props = {
                    model: embedding.model,
                    provider: embedding.provider,
                    vector: embedding.vector,
                };

                return JSON.stringify(props);
            },
        });

        return embedding;
    }

    public async embedMany(texts: string[]): Promise<Embedding[]> {
        return Promise.all(texts.map((t) => this.embed(t)));
    }
}

export namespace CachedEmbedding {
    export interface Config {
        timeToLiveInSeconds?: number;
    }
}
