import { IDataTransferObject } from "@mosconautas/data";
import { IRequest } from "@mosconautas/mvc";
import { Launch } from "../../entities";

export class LaunchDataTransferObject implements IDataTransferObject<IRequest, Launch> {
    public toDataTransferObject(request: IRequest): Launch {
        return new Launch({
            id: request.params.id,
            value: request.body.value,
            historic: request.body.historic,
            issuedOn: request.body.issuedOn,
            categoryId: request.body.categoryId,
        });
    }
}
