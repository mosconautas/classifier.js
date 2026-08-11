import { Guid } from '@mosconautas/crypto';

export class Launch {
    public readonly id: string;
    public readonly value: number;
    public readonly historic: string | null;
    public readonly issuedOn: Date;
    public readonly categoryId: string;

    constructor(params: Launch.Params) {
        this.id = params.id ?? Guid.uuid();
        this.value = params.value;
        this.historic = params.historic ?? null;
        this.issuedOn = params.issuedOn ?? new Date();
        this.categoryId = params.categoryId;
    }
}

export namespace Launch {
    export interface Params {
        id?: string;
        value: number;
        historic?: string | null;
        issuedOn?: Date;
        categoryId: string;
    }
}