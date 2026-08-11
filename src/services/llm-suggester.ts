import { IConfiguration } from "@mosconautas/config";
import { Converter } from "@mosconautas/data";
import { ILlm, Prompt } from "@mosconautas/llm";
import { z } from "zod";
import { ISuggester } from "../ports";
import { SuggestedLabel } from "../value-object";

export class LlmSuggester implements ISuggester {
    constructor(
        private readonly _llm: ILlm,
        private readonly _config: IConfiguration<LlmSuggester.Config>,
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
                .max(this._config.require("maxSuggestions")),
        });

        const prompt = await this._config.require("prompt")({
            scope: input.scope,
            text: input.text,
            existing: input.existing,
            maxSuggestions: this._config.require("maxSuggestions"),
        });

        const { data } = await this._llm.generate({
            schema: schema,
            schemaName: this._config.getOrDefault("schemaName", { defaultValue: "suggestions" }),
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

    export interface Config {
        prompt: Converter<PromptInput, Prompt>;
        schemaName?: string;
        maxSuggestions: number;
    }
}
