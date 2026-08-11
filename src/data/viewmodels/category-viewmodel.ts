import { IViewModel } from "@mosconautas/data";
import { Category } from "../../entities";

export class CategoryViewModel implements IViewModel<Category, CategoryViewModel.Schema> {
    public toEntity(json: CategoryViewModel.Schema): Category {
        return new Category({
            id: json.id,
            name: json.name,
            description: json.description,
        });
    }

    public toJSON(entity: Category): CategoryViewModel.Schema {
        return {
            id: entity.id,
            name: entity.name,
            description: entity.description,
        };
    }
}

export namespace CategoryViewModel {
    export interface Schema {
        id: string;
        name: string;
        description: string | null;
    }
}
