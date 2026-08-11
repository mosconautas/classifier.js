import { FirestoreMapper } from "@mosconautas/firestore";
import { Launch } from "../../entities";

export class FirestoreLaunchMapper extends FirestoreMapper<Launch, FirestoreLaunchMapper.Schema> {
    public toEntity(json: FirestoreLaunchMapper.Schema): Launch {
        return new Launch({
            id: json.id,
            value: json.value,
            historic: json.historic,
            issuedOn: json.issued_on,
            categoryId: json.category_id,
        });
    }

    public toJSON(entity: Launch): FirestoreLaunchMapper.Schema {
        return {
            id: entity.id,
            value: entity.value,
            historic: entity.historic,
            issued_on: entity.issuedOn,
            category_id: entity.categoryId,
        };
    }
}

export namespace FirestoreLaunchMapper {
    export interface Schema {
        id: string;
        value: number;
        historic: string | null;
        issued_on: Date;
        category_id: string;
    }
}
