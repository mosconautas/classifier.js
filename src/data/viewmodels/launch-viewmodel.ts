import { IViewModel } from "@mosconautas/data";
import { Launch } from "../../entities";

export class LaunchViewModel implements IViewModel<Launch, LaunchViewModel.Schema> {
    public toEntity(json: LaunchViewModel.Schema): Launch {
        return new Launch({
            id: json.id,
            value: json.value,
            historic: json.historic,
            issuedOn: json.issuedOn,
            categoryId: json.categoryId,
        });
    }

    public toJSON(entity: Launch): LaunchViewModel.Schema {
        return {
            id: entity.id,
            value: entity.value,
            historic: entity.historic,
            issuedOn: entity.issuedOn,
            categoryId: entity.categoryId,
        };
    }
}

export namespace LaunchViewModel {
    export interface Schema {
        id: string;
        value: number;
        historic: string | null;
        issuedOn: Date;
        categoryId: string;
    }
}
