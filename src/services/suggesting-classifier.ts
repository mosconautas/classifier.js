import { IClassifier, ISuggester, ISuggestingClassifier } from "../ports";
import { Classification } from "../value-object";

export class SuggestingClassifier<T> implements ISuggestingClassifier<T> {
    constructor(
        private readonly _classifier: IClassifier<T>,
        private readonly _suggester: ISuggester,
        private readonly _existing: ISuggestingClassifier.ExistingCallback,
    ) {}

    public async classify(text: string, scope: string): Promise<ISuggestingClassifier.Result<T>> {
        const classification = await this._classifier.classify(text, scope);

        if (classification.status !== Classification.Status.Unknown) {
            return { classification: classification, suggestions: [] };
        }

        const existing = await this._existing(scope);
        const suggestions = await this._suggester.suggest({ scope, text, existing });

        return { classification: classification, suggestions: suggestions };
    }
}
