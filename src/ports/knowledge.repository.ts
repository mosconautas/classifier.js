import { Id } from "@mosconautas/crypto";
import { Embedding, Neighbor } from "../value-object";

export interface IKnowledgeRepository<T> {
    nearest(scope: string, embedding: Embedding, k: number): Promise<Neighbor<T>[]>;

    closest(scope: string, embedding: Embedding, label: T): Promise<Neighbor<T> | null>;

    insert(
        scope: string,
        example: {
            label: T;
            embedding: Embedding;
            payload?: unknown;
        },
    ): Promise<void>;

    reinforce(ref: Id): Promise<void>;
}
