import { FirestoreMapper } from "@mosconautas/firestore";
import { Category } from "../../entities";

export class FirestoreCategoryMapper extends FirestoreMapper<Category, FirestoreCategoryMapper.Schema> {
    public toEntity(json: FirestoreCategoryMapper.Schema): Category {
        return new Category({
            id: json.id,
            name: json.name,
            description: json.description,
        });
    }

    public toJSON(entity: Category): FirestoreCategoryMapper.Schema {
        return {
            id: entity.id,
            name: entity.name,
            description: entity.description,
        };
    }
}

export namespace FirestoreCategoryMapper {
    export interface Schema {
        id: string;
        name: string;
        description: string | null;
    }
}
