import { ILlm, Prompt } from "@mosconautas/llm";
import { z } from "zod";
import { ISuggester } from "../ports";
import { SuggestedLabel } from "../value-object";

export class LlmSuggester implements ISuggester {
    constructor(
        private readonly _llm: ILlm,
        private readonly _options: LlmSuggester.Options,
    ) {}

    public async suggest(input: ISuggester.Input): Promise<SuggestedLabel[]> {
        const schema = z.object({
            suggestions: z
                .array(
                    z.object({
                        key: z.string().regex(/^[a-z0-9-]+$/),
                        name: z.string(),
                        description: z.string(),
                        confidence: z.number().min(0).max(1),
                        rationale: z.string(),
                    }),
                )
                .max(this._options.maxSuggestions),
        });

        const prompt = this._options.prompt({
            scope: input.scope,
            text: input.text,
            existing: input.existing,
            maxSuggestions: this._options.maxSuggestions,
        });

        const { data } = await this._llm.generate({
            schema: schema,
            schemaName: this._options.schemaName ?? "suggestions",
            prompt: prompt,
        });

        return data.suggestions.map((s) => new SuggestedLabel(s));
    }
}

export namespace LlmSuggester {
    export interface PromptInput {
        scope: string;
        text: string;
        existing: readonly string[];
        maxSuggestions: number;
    }

    export interface Options {
        maxSuggestions: number;
        prompt: (input: PromptInput) => Prompt;
        schemaName?: string;
    }
}
