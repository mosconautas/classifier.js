import { Neighbor, RankedLabel, StoredExample } from "./value-object";

export interface Bucket<T> {
    label: T;
    mass: number;
    maxSim: number;
    evidence: StoredExample<T>[];
}

export function aggregate<T>(params: {
    neighbors: Neighbor<T>[];
    key: (label: T) => string;
    floor: number;
    source: string;
}): RankedLabel<T>[] {
    const buckets = new Map<string, Bucket<T>>();

    for (const { example, similarity } of params.neighbors) {
        if (similarity < params.floor) continue;
        const key = params.key(example.label);
        const weight = similarity * Math.log1p(example.weight);
        const bucket = buckets.get(key) ?? ({ label: example.label, maxSim: 0, mass: 0, evidence: [] } as Bucket<T>);

        bucket.maxSim = Math.max(bucket.maxSim, similarity);
        bucket.mass += weight;
        bucket.evidence.push(example);

        buckets.set(key, bucket);
    }

    return [...buckets.values()]
        .map(
            (bucket) =>
                new RankedLabel<T>({
                    label: bucket.label,
                    mass: bucket.mass,
                    source: params.source,
                    evidence: bucket.evidence,
                    confidence: bucket.maxSim,
                }),
        )
        .sort((a, z) => z.mass - a.mass);
}
