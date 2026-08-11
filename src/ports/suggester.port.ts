import { Classification, SuggestedLabel } from "../value-object";

export interface ISuggester {
    suggest(input: ISuggester.Input): Promise<SuggestedLabel[]>;
}

export namespace ISuggester {
    export interface Input {
        scope: string;
        text: string;
        existing: readonly string[];
    }
}

export interface ISuggestingClassifier<T> {
    classify(text: string, scope: string): Promise<ISuggestingClassifier.Result<T>>;
}

export namespace ISuggestingClassifier {
    export type ExistingCallback = (scope: string) => Promise<readonly string[]>;

    export interface Result<T> {
        classification: Classification<T>;
        suggestions: readonly SuggestedLabel[];
    }
}
