import { IConfiguration } from "@mosconautas/config";
import { Converter, Selector } from "@mosconautas/data";
import { ILlm, Prompt } from "@mosconautas/llm";
import { z } from "zod";
import { ClassifierContext, IClassifierStrategy, ILabelProvider } from "../ports";
import { RankedLabel } from "../value-object";

export class LlmStrategy<TEntity> implements IClassifierStrategy<TEntity> {
    public readonly name = "llm";

    constructor(
        private readonly _key: Selector<TEntity, string>,
        private readonly _llm: ILlm,
        private readonly _provider: ILabelProvider<TEntity>,
        private readonly _config: IConfiguration<LlmStrategy.Config<TEntity>>,
    ) {}

    public async rank(context: ClassifierContext): Promise<RankedLabel<TEntity>[]> {
        const candidates = await this._provider.candidates(context);
        if (candidates.length === 0) {
            return [];
        }

        const index = new Map<string, TEntity>(
            await Promise.all(candidates.map(async (label) => [await this._key(label), label] as [string, TEntity])),
        );
        const keys = [...index.keys()] as [string, ...string[]];

        const schema = z.object({
            picks: z
                .array(
                    z.object({
                        key: z.enum(keys),
                        confidence: z.number().min(0).max(1),
                    }),
                )
                .max(this._config.require("maxPicks")),
        });

        const prompt = await this._config.require("prompt")({
            key: this._key,
            context: context,
            maxPicks: this._config.require("maxPicks"),
            candidates: candidates,
        });

        const { data } = await this._llm.generate({
            schema: schema,
            prompt: prompt,
            schemaName: this._config.require("schemaName") ?? "ranking",
        });

        return data.picks
            .map((pick) => {
                const label = index.get(pick.key);
                if (!label) {
                    return null;
                }

                return new RankedLabel<TEntity>({
                    label: label,
                    confidence: pick.confidence,
                    mass: pick.confidence,
                    source: this.name,
                    evidence: [],
                });
            })
            .filter((x): x is RankedLabel<TEntity> => x !== null)
            .sort((a, b) => b.confidence - a.confidence);
    }
}

export namespace LlmStrategy {
    export interface PromptInput<TEntity> {
        key: (label: TEntity) => string | Promise<string>;
        context: ClassifierContext;
        maxPicks: number;
        candidates: TEntity[];
    }

    export interface Config<TEntity> {
        prompt: Converter<PromptInput<TEntity>, Prompt>;
        maxPicks: number;
        schemaName?: string;
    }
}
