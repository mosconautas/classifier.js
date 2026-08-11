import { Embedding } from "../value-object";

export interface IEmbedding {
    embed(text: string): Promise<Embedding>;
    embedMany(texts: string[]): Promise<Embedding[]>;
}
