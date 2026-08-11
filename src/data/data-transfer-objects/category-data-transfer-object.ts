import { IDataTransferObject } from "@mosconautas/data";
import { IRequest } from "@mosconautas/mvc";
import { Category } from "../../entities";

export class CategoryDataTransferObject implements IDataTransferObject<IRequest, Category> {
    public toDataTransferObject(request: IRequest): Category {
        return new Category({
            id: request.params.id,
            name: request.body.name,
            description: request.body.description,
        });
    }
}
