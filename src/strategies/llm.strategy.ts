import { ILlm, Prompt } from "@mosconautas/llm";
import { z } from "zod";
import { ClassifierContext, IClassifierStrategy, ILabelProvider } from "../ports";
import { RankedLabel } from "../value-object";

export class LlmStrategy<T> implements IClassifierStrategy<T> {
    public readonly name = "llm";

    constructor(
        private readonly _llm: ILlm,
        private readonly _options: LlmStrategy.Options<T>,
        private readonly _provider: ILabelProvider<T>,
    ) {}

    public async rank(ctx: ClassifierContext): Promise<RankedLabel<T>[]> {
        const candidates = await this._provider.candidates(ctx);
        if (candidates.length === 0) {
            return [];
        }

        const index = new Map(candidates.map((label) => [this._options.key(label), label]));
        const keys = [...index.keys()] as [string, ...string[]];

        const schema = z.object({
            picks: z
                .array(
                    z.object({
                        key: z.enum(keys),
                        confidence: z.number().min(0).max(1),
                    }),
                )
                .max(this._options.maxPicks),
        });

        const prompt = this._options.prompt({
            ctx: ctx,
            key: this._options.key,
            maxPicks: this._options.maxPicks,
            candidates: candidates,
        });

        const { data } = await this._llm.generate({
            schema: schema,
            prompt: prompt,
            schemaName: this._options.schemaName ?? "ranking",
        });

        return data.picks
            .map((pick) => {
                const label = index.get(pick.key);
                if (!label) {
                    return null;
                }

                return new RankedLabel<T>({
                    label: label,
                    confidence: pick.confidence,
                    mass: pick.confidence,
                    source: this.name,
                    evidence: [],
                });
            })
            .filter((x): x is RankedLabel<T> => x !== null)
            .sort((a, b) => b.confidence - a.confidence);
    }
}

export namespace LlmStrategy {
    export interface PromptInput<T> {
        ctx: ClassifierContext;
        candidates: T[];
        key: (label: T) => string;
        maxPicks: number;
    }

    export interface Options<T> {
        maxPicks: number;
        key: (label: T) => string;
        prompt: (input: PromptInput<T>) => Prompt;
        schemaName?: string;
    }
}
