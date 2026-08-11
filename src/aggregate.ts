import { Selector } from "@mosconautas/data";
import { Neighbor, RankedLabel, StoredExample } from "./value-object";

export interface Bucket<T> {
    label: T;
    mass: number;
    maxSim: number;
    evidence: StoredExample<T>[];
}

export async function aggregate<TEntity>(params: {
    key: Selector<TEntity, string>;
    neighbors: Neighbor<TEntity>[];
    floor: number;
    source: string;
}): Promise<RankedLabel<TEntity>[]> {
    const buckets = new Map<string, Bucket<TEntity>>();

    for (const { example, similarity } of params.neighbors) {
        if (similarity < params.floor) {
            continue;
        }

        const key = await params.key(example.label);
        const weight = similarity * Math.log1p(example.weight);
        const bucket =
            buckets.get(key) ?? ({ label: example.label, maxSim: 0, mass: 0, evidence: [] } as Bucket<TEntity>);

        bucket.maxSim = Math.max(bucket.maxSim, similarity);
        bucket.mass += weight;
        bucket.evidence.push(example);

        buckets.set(key, bucket);
    }

    return [...buckets.values()]
        .map(
            (bucket) =>
                new RankedLabel<TEntity>({
                    label: bucket.label,
                    mass: bucket.mass,
                    source: params.source,
                    evidence: bucket.evidence,
                    confidence: bucket.maxSim,
                }),
        )
        .sort((a, z) => z.mass - a.mass);
}
