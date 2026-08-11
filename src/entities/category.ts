import { Guid } from "@mosconautas/crypto";

export class Category {
    public readonly id: string;
    public readonly name: string;
    public readonly description: string | null;

    constructor(params: Category.Params) {
        this.id = params.id ?? Guid.uuid();
        this.name = params.name;
        this.description = params.description ?? null;
    }
}

export namespace Category {
    export interface Params {
        id?: string;
        name: string;
        description?: string | null;
    }
}
