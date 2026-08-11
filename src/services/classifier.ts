import { config, IConfiguration } from "@mosconautas/config";
import { ClassifierContext, IClassifier, IClassifierStrategy, IEmbedding } from "../ports";
import { Classification, RankedLabel } from "../value-object";

export class Classifier<T> implements IClassifier<T> {
    constructor(
        private readonly _embedder: IEmbedding,
        private readonly _strategies: readonly IClassifierStrategy<T>[],
        private readonly _config: IConfiguration<Classifier.Config> = config(Classifier.DEFAULT_CONFIG),
    ) {}

    public async classify(text: string, scope: string): Promise<Classification<T>> {
        const ctx: ClassifierContext = {
            scope: scope,
            text: text,
            embedding: await this._embedder.embed(text),
        };

        let best = Classification.unknown<T>(text);

        for (const strategy of this._strategies) {
            const decision = this.decide(text, await strategy.rank(ctx));
            if (decision.isMatched) {
                return decision;
            }

            if (decision.isUncertain && this.stronger(decision, best)) {
                best = decision;
            }
        }

        return best;
    }

    private decide(query: string, ranked: RankedLabel<T>[]): Classification<T> {
        const top = ranked[0];
        if (!top || top.confidence < this._config.require("threshold.low")) {
            return Classification.unknown(query);
        }

        const runnerUp = ranked[1];
        const margin = runnerUp ? top.confidence - runnerUp.confidence : Number.POSITIVE_INFINITY;

        const clearsHigh = top.confidence >= this._config.require("threshold.high");
        const clearsMargin = margin >= this._config.require("minMargin");

        const labels = ranked.slice(0, this._config.require("maxLabels"));

        return clearsHigh && clearsMargin
            ? Classification.matched(query, labels)
            : Classification.uncertain(query, labels);
    }

    private stronger(a: Classification<T>, b: Classification<T>): boolean {
        return (a.best?.confidence ?? 0) > (b.best?.confidence ?? 0);
    }
}

export namespace Classifier {
    export interface Config {
        threshold: {
            low: number;
            high: number;
        };
        minMargin: number;
        maxLabels: number;
    }

    export const DEFAULT_CONFIG: Config = {
        threshold: { low: 0.7, high: 0.82 },
        minMargin: 0.05,
        maxLabels: 3,
    };
}
